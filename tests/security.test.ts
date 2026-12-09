import { afterAll, describe, expect, it } from "vitest";
import { readJson } from "../src/lib/api";
import { makeTestClient } from "../src/lib/db";
import { canReceiveGlobalEvent } from "../src/lib/events";
import { SAVED_VIEW_CONFIG_LIMITS, jsonLimitsViolation } from "../src/lib/jsonLimits";
import { rateLimitShared } from "../src/lib/rateLimit";

describe("global SSE — tenant isolation", () => {
  const mine = new Set(["p1"]);

  it("drops project events for a project the user is not in", () => {
    expect(canReceiveGlobalEvent({ type: "project:task_updated", payload: { projectId: "p2", id: "t" } }, mine)).toBe(false);
    expect(canReceiveGlobalEvent({ type: "projects_changed", payload: { projectId: "p2" } }, mine)).toBe(false);
  });

  it("allows the user's own project events", () => {
    expect(canReceiveGlobalEvent({ type: "project:task_updated", payload: { projectId: "p1" } }, mine)).toBe(true);
    expect(canReceiveGlobalEvent({ type: "projects_changed", payload: { projectId: "p1" } }, mine)).toBe(true);
  });

  it("allows a Super Admin (null = every project)", () => {
    expect(canReceiveGlobalEvent({ type: "project:task_updated", payload: { projectId: "p9" } }, null)).toBe(true);
  });

  it("rejects project-namespaced events that carry no projectId", () => {
    expect(canReceiveGlobalEvent({ type: "project:task_updated", payload: {} }, mine)).toBe(false);
  });

  it("keeps generic global events without a project", () => {
    expect(canReceiveGlobalEvent({ type: "hello", payload: null }, mine)).toBe(true);
  });
});

describe("readJson — application-level body limit", () => {
  it("rejects a body over the limit", async () => {
    const body = JSON.stringify({ notes: "x".repeat(2000) });
    const res = await readJson(new Request("http://localhost/x", { method: "POST", body }), 1000);
    expect(res.error?.status).toBe(413);
  });

  it("parses a body within the limit", async () => {
    const body = JSON.stringify({ name: "view" });
    const res = await readJson<{ name: string }>(new Request("http://localhost/x", { method: "POST", body }), 1000);
    expect(res.value).toEqual({ name: "view" });
  });
});

describe("saved-view config limits", () => {
  it("accepts a normal config", () => {
    expect(jsonLimitsViolation({ filters: { status: "todo" }, sort: ["serial"] }, SAVED_VIEW_CONFIG_LIMITS)).toBeNull();
  });

  it("rejects deep nesting", () => {
    let value: Record<string, unknown> = {};
    const root = value;
    for (let i = 0; i < 10; i++) {
      value.child = {};
      value = value.child as Record<string, unknown>;
    }
    expect(jsonLimitsViolation(root, SAVED_VIEW_CONFIG_LIMITS)).toMatch(/nested too deeply/);
  });

  it("rejects an over-long array", () => {
    expect(jsonLimitsViolation({ ids: Array.from({ length: 500 }, (_, i) => i) }, SAVED_VIEW_CONFIG_LIMITS)).toMatch(/over-long list/);
  });

  it("rejects an oversized serialized config", () => {
    // A single huge string is rejected by the string cap; many medium strings
    // still hit the serialized byte cap.
    expect(jsonLimitsViolation({ notes: "x".repeat(15_000) }, SAVED_VIEW_CONFIG_LIMITS)).toMatch(/over-long string|too large/);
    const many = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`k${i}`, "x".repeat(400)]));
    expect(jsonLimitsViolation(many, SAVED_VIEW_CONFIG_LIMITS)).toMatch(/too large/);
  });
});

describe("rateLimitShared — database-backed atomic counter", () => {
  const dbA = makeTestClient("file:./tests/test-ratelimit.db");
  const dbB = makeTestClient("file:./tests/test-ratelimit.db");
  const key = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  afterAll(async () => {
    await dbA.$disconnect();
    await dbB.$disconnect();
  });

  it("shares one counter across independent clients/instances", async () => {
    const k = key("shared");
    expect((await rateLimitShared(dbA, k, 2, 60_000)).ok).toBe(true);
    expect((await rateLimitShared(dbB, k, 2, 60_000)).ok).toBe(true);
    const blocked = await rateLimitShared(dbA, k, 2, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("resets after the window", async () => {
    const k = key("reset");
    expect((await rateLimitShared(dbA, k, 1, 20)).ok).toBe(true);
    expect((await rateLimitShared(dbA, k, 1, 20)).ok).toBe(false);
    await new Promise((r) => setTimeout(r, 40));
    expect((await rateLimitShared(dbA, k, 1, 20)).ok).toBe(true);
  });
});

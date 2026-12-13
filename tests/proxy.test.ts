import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";

/**
 * The proxy is the only thing standing between "the dashboard at `/`" and "a
 * public landing page for Google". These cases pin the routes down so a future
 * auth change cannot silently put a login redirect in front of the landing page
 * (or leak the landing page to signed-in users).
 */

function request(path: string, opts: { cookie?: string } = {}) {
  const headers = new Headers();
  if (opts.cookie) headers.set("cookie", opts.cookie);
  return new NextRequest(new URL(path, "http://localhost:3000"), { headers });
}

const rewriteOf = (res: Response) => res.headers.get("x-middleware-rewrite");
const locationOf = (res: Response) => res.headers.get("location");

describe("proxy: public landing vs. dashboard", () => {
  it("rewrites `/` to the landing page for signed-out visitors", () => {
    const res = proxy(request("/"));
    expect(rewriteOf(res)).toBe("http://localhost:3000/welcome");
  });

  it("keeps `/` on the dashboard for signed-in users", () => {
    const res = proxy(request("/", { cookie: "tt_session=token" }));
    expect(rewriteOf(res)).toBeNull();
    expect(locationOf(res)).toBeNull();
  });

  it("sends a signed-in visitor away from `/welcome`", () => {
    const res = proxy(request("/welcome", { cookie: "tt_session=token" }));
    expect(locationOf(res)).toBe("http://localhost:3000/");
  });

  it("serves `/welcome` itself to signed-out visitors", () => {
    const res = proxy(request("/welcome"));
    expect(rewriteOf(res)).toBeNull();
    expect(locationOf(res)).toBeNull();
  });

  it("ignores unrelated cookies", () => {
    const res = proxy(request("/", { cookie: "tt_theme=dark" }));
    expect(rewriteOf(res)).toBe("http://localhost:3000/welcome");
  });
});

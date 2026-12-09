import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { makeTestClient } from "../src/lib/db";
import { deleteTaskLink, listTaskLinks } from "../src/lib/taskLinks";

/**
 * Regression tests for the cross-project dependency-link vulnerability:
 * a member of project A must never read or delete a link that belongs to
 * project B, even with a valid B task id.
 */
const TEST_URL = "file:./tests/test-security.db";
const db = makeTestClient(TEST_URL);
const uniq = (p: string) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

async function makeProject() {
  const project = await db.project.create({
    data: { key: `S${Math.random().toString(36).slice(2, 8).toUpperCase()}`, name: uniq("proj"), hoursPerDay: 8 },
  });
  const status = await db.status.create({
    data: { projectId: project.id, name: "To Do", category: "todo", position: 0 },
  });
  const priority = await db.priority.create({
    data: { projectId: project.id, name: "Medium", level: 3 },
  });
  return { project, status, priority };
}

async function makeTask(
  p: { project: { id: string }; status: { id: string }; priority: { id: string } },
  serial: number,
) {
  return db.task.create({
    data: {
      projectId: p.project.id,
      serial,
      title: uniq("task"),
      statusId: p.status.id,
      priorityId: p.priority.id,
    },
  });
}

let A: Awaited<ReturnType<typeof makeProject>>;
let B: Awaited<ReturnType<typeof makeProject>>;
let a1: { id: string };
let a2: { id: string };
let b1: { id: string };
let b2: { id: string };

beforeAll(async () => {
  await db.$connect();
  A = await makeProject();
  B = await makeProject();
  a1 = await makeTask(A, 1);
  a2 = await makeTask(A, 2);
  b1 = await makeTask(B, 1);
  b2 = await makeTask(B, 2);
  // In-project link A1 -> A2.
  await db.taskLink.create({ data: { fromId: a1.id, toId: a2.id, kind: "blocks" } });
  // A (legacy/corrupt) cross-project link B1 -> B2.
  await db.taskLink.create({ data: { fromId: b1.id, toId: b2.id, kind: "blocks" } });
});

afterAll(async () => {
  await db.$disconnect();
});

describe("task links — project isolation", () => {
  it("returns links for a task in the requested project", async () => {
    const links = await listTaskLinks(db, A.project.id, a1.id);
    expect(links).not.toBeNull();
    expect(links!.map((l) => l.to.id)).toEqual([a2.id]);
  });

  it("refuses to list links for another project's task id", async () => {
    expect(await listTaskLinks(db, A.project.id, b1.id)).toBeNull();
  });

  it("refuses to delete a link whose tasks live in another project", async () => {
    const result = await deleteTaskLink(db, A.project.id, b1.id, b2.id);
    expect(result).toBeNull();
    // The foreign link is untouched.
    const still = await db.taskLink.findFirst({ where: { fromId: b1.id, toId: b2.id } });
    expect(still).not.toBeNull();
  });

  it("refuses a mixed pair (own task + foreign task)", async () => {
    expect(await deleteTaskLink(db, A.project.id, a1.id, b2.id)).toBeNull();
    const still = await db.taskLink.findFirst({ where: { fromId: a1.id, toId: a2.id } });
    expect(still).not.toBeNull();
  });

  it("deletes an in-project link", async () => {
    const result = await deleteTaskLink(db, A.project.id, a1.id, a2.id);
    expect(result?.removed).toBe(1);
    expect(await db.taskLink.findFirst({ where: { fromId: a1.id, toId: a2.id } })).toBeNull();
  });
});

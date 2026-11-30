import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { makeTestClient } from "../src/lib/db";
import { hashPassword } from "../src/lib/password";
import { fetchCalendarData } from "../src/lib/calendar";
import { dashboardSummary } from "../src/lib/dashboard";
import {
  parseDashboardFilters,
  resolveDashboardFilters,
  taskInSelectedPeriods,
} from "../src/lib/dashboardFilters";

const TEST_URL = "file:./tests/test-dashboard-filters.db";
const db = makeTestClient(TEST_URL);

const ADMIN = "df-admin";
const USER_ONE = "df-user-one";
const USER_TWO = "df-user-two";
const PROJECT_A = "df-project-a";
const PROJECT_H = "df-project-hidden";
const PROJECT_C = "df-project-completed";

const ALL_MONTHS = [1,2,3,4,5,6,7,8,9,10,11,12];
const ALL_YEARS = [2026,2027,2028,2029,2030,2031];
const MONTHS_EXCEPT_JAN = ALL_MONTHS.filter((m) => m !== 1);
const MONTHS_EXCEPT_JAN_FEB = MONTHS_EXCEPT_JAN.filter((m) => m !== 2);
const YEARS_EXCEPT_2026 = ALL_YEARS.filter((y) => y !== 2026);

const localDate = (year: number, month: number, day: number) => new Date(year, month - 1, day);

let statuses: Record<string, Record<string, string>> = {};
let priorities: Record<string, Record<string, string>> = {};
let ids: Record<string, string> = {};
let allIds: string[] = [];
let jan2026Ids: string[] = [];
let feb2026Id: string;
let jan2027Id: string;

const viewer = { id: ADMIN, isSuperAdmin: true };

async function cleanup() {
  await db.session.deleteMany();
  await db.loginAttempt.deleteMany();
  await db.passwordReset.deleteMany();
  await db.userAvatar.deleteMany();
  await db.notification.deleteMany();
  await db.auditLog.deleteMany();
  await db.comment.deleteMany();
  await db.activity.deleteMany();
  await db.taskStageTime.deleteMany();
  await db.taskLink.deleteMany();
  await db.task.deleteMany();
  await db.savedView.deleteMany();
  await db.automationRule.deleteMany();
  await db.customField.deleteMany();
  await db.statusDesignationTag.deleteMany();
  await db.statusTransition.deleteMany();
  await db.issueType.deleteMany();
  await db.epic.deleteMany();
  await db.priority.deleteMany();
  await db.status.deleteMany();
  await db.projectMemberRole.deleteMany();
  await db.projectMember.deleteMany();
  await db.project.deleteMany();
  await db.holiday.deleteMany();
  await db.workingDayException.deleteMany();
  await db.user.deleteMany();
  await db.role.deleteMany();
}

async function makeProject(id: string, key: string, name: string, flags: { isCompleted?: boolean; isHidden?: boolean } = {}) {
  await db.project.create({
    data: { id, key, name, hoursPerDay: 8, isCompleted: flags.isCompleted ?? false, isHidden: flags.isHidden ?? false },
  });
  const statusIds: Record<string, string> = {};
  const rows: [string, string, string][] = [
    ["todo", "To Do", "todo"],
    ["in_progress", "In Progress", "inprogress"],
    ["dev_done", "Development Done", "inprogress"],
    ["testing", "In Testing", "inprogress"],
    ["reopen", "Re-open", "todo"],
    ["done", "Done", "done"],
  ];
  for (const [position, [bucket, name, category]] of rows.entries()) {
    const row = await db.status.create({
      data: { id: `${id}-status-${bucket}`, projectId: id, name, category, color: "#888888", position },
    });
    statusIds[bucket] = row.id;
  }
  const priorityIds: Record<string, string> = {};
  for (const [name, level] of [["High", 4], ["Medium", 3], ["Low", 2]] as const) {
    const row = await db.priority.create({
      data: { id: `${id}-priority-${name.toLowerCase()}`, projectId: id, name, level, color: "#888888" },
    });
    priorityIds[name] = row.id;
  }
  statuses[id] = statusIds;
  priorities[id] = priorityIds;
}

beforeAll(async () => {
  await db.$connect();
  await cleanup();

  const passwordHash = await hashPassword("Demo1234!");
  for (const [id, name] of [[ADMIN, "Dashboard Admin"], [USER_ONE, "User One"], [USER_TWO, "User Two"]]) {
    await db.user.create({
      data: { id, name, username: id, email: `${id}@test.local`, passwordHash, mustChangePassword: false },
    });
  }
  await makeProject(PROJECT_A, "DFA", "Dashboard A");
  await makeProject(PROJECT_H, "DFH", "Dashboard Hidden", { isHidden: true });
  await makeProject(PROJECT_C, "DFC", "Dashboard Completed", { isCompleted: true });

  const defs: { key: string; bucket: string; priority: string; dates: Record<string, Date | null>; assignee?: string }[] = [
    ...Array.from({ length: 5 }, (_, i) => ({ key: `undated${i + 1}`, bucket: "todo", priority: "Low", dates: {} })),
    { key: "jan26a", bucket: "todo", priority: "High", dates: { startDate: localDate(2026, 1, 5), endDate: localDate(2026, 1, 9) }, assignee: USER_ONE },
    { key: "jan26b", bucket: "in_progress", priority: "Medium", dates: { startDate: localDate(2026, 1, 20) }, assignee: USER_TWO },
    { key: "feb26", bucket: "dev_done", priority: "High", dates: { endDate: localDate(2026, 2, 14) }, assignee: USER_ONE },
    { key: "aug26", bucket: "testing", priority: "Medium", dates: { startDate: localDate(2026, 8, 3) }, assignee: USER_TWO },
    { key: "sepnov26", bucket: "reopen", priority: "High", dates: { startDate: localDate(2026, 9, 20), endDate: localDate(2026, 11, 10) }, assignee: USER_ONE },
    { key: "oct26due", bucket: "done", priority: "Low", dates: { dueAt: localDate(2026, 10, 25) }, assignee: USER_TWO },
    { key: "dec26", bucket: "done", priority: "Medium", dates: { startDate: localDate(2026, 12, 2) }, assignee: USER_ONE },
    { key: "jan27", bucket: "todo", priority: "High", dates: { startDate: localDate(2027, 1, 8) }, assignee: USER_TWO },
    { key: "crossYear", bucket: "in_progress", priority: "Low", dates: { startDate: localDate(2026, 12, 15), endDate: localDate(2027, 3, 3) }, assignee: USER_ONE },
    ...Array.from({ length: 6 }, (_, i) => ({
      key: `oct26-${i + 1}`,
      bucket: i % 2 === 0 ? "todo" : "dev_done",
      priority: i % 2 === 0 ? "Low" : "Medium",
      dates: { startDate: localDate(2026, 10, 5 + i) },
      assignee: i % 2 === 0 ? USER_ONE : USER_TWO,
    })),
  ];

  for (const [serial, def] of defs.entries()) {
    const id = `df-${def.key}`;
    const projectId = serial % 7 === 6 ? PROJECT_H : PROJECT_A;
    ids[def.key] = id;
    await db.task.create({
      data: {
        id,
        projectId,
        serial: serial + 1,
        title: def.key,
        statusId: statuses[projectId][def.bucket],
        priorityId: priorities[projectId][def.priority],
        assigneeId: def.assignee ?? null,
        ...def.dates,
      },
    });
  }

  await db.task.create({
    data: {
      id: "df-completed",
      projectId: PROJECT_C,
      serial: 1,
      title: "completed workspace",
      statusId: statuses[PROJECT_C].done,
      priorityId: priorities[PROJECT_C].High,
      startDate: localDate(2026, 12, 1),
      endDate: localDate(2026, 12, 1),
    },
  });

  allIds = Object.values(ids).sort();
  jan2026Ids = [ids.jan26a, ids.jan26b].sort();
  feb2026Id = ids.feb26;
  jan2027Id = ids.jan27;
});

afterAll(async () => {
  await db.$disconnect();
});

type SearchParams = Record<string, string | string[] | undefined>;

async function run(sp: SearchParams) {
  const state = parseDashboardFilters(sp);
  const resolved = await resolveDashboardFilters(db, viewer, state);
  const summary = await dashboardSummary(db, viewer.id, viewer.isSuperAdmin, resolved);
  return {
    resolved,
    summary,
    ids: summary.lists.taskDetails.map((t: { id: string }) => t.id).sort(),
  };
}

const sorted = (...values: (string | string[])[]) => values.flat().sort();

describe("taskInSelectedPeriods", () => {
  it("uses only startDate with independent month AND year matching", () => {
    expect(taskInSelectedPeriods({}, null, null)).toBe(true); // All periods is unrestricted
    expect(taskInSelectedPeriods({}, ALL_MONTHS, ALL_YEARS)).toBe(false); // missing start date
    expect(taskInSelectedPeriods({}, [], ALL_YEARS)).toBe(false);
    expect(taskInSelectedPeriods({}, ALL_MONTHS, [])).toBe(false);
    expect(taskInSelectedPeriods({ startDate: "2026-09-15" }, [9], [2026])).toBe(true);
    expect(taskInSelectedPeriods({ startDate: "2026-09-15" }, [10], [2026])).toBe(false);
    expect(taskInSelectedPeriods({ startDate: localDate(2026, 9, 20) }, [9], [2026])).toBe(true);
    expect(taskInSelectedPeriods({ startDate: localDate(2026, 9, 20) }, [10], [2026])).toBe(false);
    expect(taskInSelectedPeriods({ startDate: localDate(2027, 1, 8) }, [1], [2026])).toBe(false);
    expect(taskInSelectedPeriods({ startDate: localDate(2026, 1, 5) }, null, null)).toBe(true);
  });

  it("treats an out-of-range stored year as invalid, never as 2026 or a future year", () => {
    const malformed = { startDate: "0026-09-22T00:00:00.000Z" };
    expect(taskInSelectedPeriods(malformed, ALL_MONTHS, [2026])).toBe(false);
    expect(taskInSelectedPeriods(malformed, ALL_MONTHS, [2027])).toBe(false);
    expect(taskInSelectedPeriods(malformed, ALL_MONTHS, [2031])).toBe(false);
    expect(taskInSelectedPeriods(malformed, null, null)).toBe(true); // All periods only
  });

  it("ignores completion dates and year-crossing end dates", () => {
    // Created Sep 2026, closed Oct 2026.
    const sepCreated = { startDate: localDate(2026, 9, 15), endDate: localDate(2026, 10, 10) };
    expect(taskInSelectedPeriods(sepCreated, [9], [2026])).toBe(true);
    expect(taskInSelectedPeriods(sepCreated, [10], [2026])).toBe(false);
    // Moving the completion date does not change its start-year classification.
    const closedLater = { startDate: localDate(2026, 9, 15), endDate: localDate(2027, 10, 10) };
    expect(taskInSelectedPeriods(closedLater, [9], [2026])).toBe(true);
    expect(taskInSelectedPeriods(closedLater, [10], [2027])).toBe(false);
    // Created 2026, closed 2027.
    const crossYear = { startDate: localDate(2026, 12, 15), endDate: localDate(2027, 3, 3) };
    expect(taskInSelectedPeriods(crossYear, [12], [2026])).toBe(true);
    expect(taskInSelectedPeriods(crossYear, [3], [2027])).toBe(false);
  });
});

describe("Dashboard Month & Year filtering", () => {
  it("1: All months + All years returns the complete dataset", async () => {
    const { resolved, ids: resultIds } = await run({ month: "all", year: "all" });
    expect(resolved.periods).toBeNull();
    expect(resolved.selectedMonths).toBeNull();
    expect(resolved.selectedYears).toBeNull();
    expect(resultIds).toEqual(allIds);
    expect(resultIds).toHaveLength(20);
  });

  it("2-3: deselecting January, then February, removes only tasks started in those months", async () => {
    const excluded = [...Array.from({ length: 5 }, (_, i) => ids[`undated${i + 1}`]), feb2026Id, ids.oct26due];

    const noJan = await run({ month: MONTHS_EXCEPT_JAN.map(String), year: "all" });
    expect(noJan.ids).toEqual(allIds.filter((id) => !excluded.includes(id) && id !== ids.jan26a && id !== ids.jan26b && id !== ids.jan27).sort());
    expect(noJan.ids).toHaveLength(10);

    const noJanFeb = await run({ month: MONTHS_EXCEPT_JAN_FEB.map(String), year: "all" });
    expect(noJanFeb.ids).toEqual(noJan.ids); // feb26 has no startDate
    expect(noJanFeb.ids).toHaveLength(10);
  });

  it("4: all months except 2026 removes only tasks started in 2026", async () => {
    const result = await run({ month: "all", year: YEARS_EXCEPT_2026.map(String) });
    expect(result.ids).toEqual(sorted(ids.jan27));
    expect(result.ids).toHaveLength(1);
    // crossYear was closed in 2027 but started in 2026, so it stays excluded.
    expect(result.ids).not.toContain(ids.crossYear);
  });

  it("Sep/Oct/Nov + 2031 has no matching records", async () => {
    const result = await run({ month: ["9", "10", "11"], year: ["2031"] });
    expect(result.ids).toEqual([]);
    expect(result.summary.totals.all).toBe(0);
  });

  it("5-6: January/February + 2026/2027, then Select All", async () => {
    const scoped = await run({ month: ["1", "2"], year: ["2026", "2027"] });
    expect(scoped.ids).toEqual(sorted(...jan2026Ids, jan2027Id));
    expect(scoped.ids).toHaveLength(3);

    const all = await run({ month: "all", year: "all" });
    expect(all.ids).toEqual(allIds);
    expect(all.ids).toHaveLength(20);
  });

  it("uses startDate for tasks closed in a later month/year", async () => {
    const sep = await run({ month: ["9"], year: ["2026"] });
    expect(sep.ids).toContain(ids.sepnov26);
    const nov = await run({ month: ["11"], year: ["2026"] });
    expect(nov.ids).not.toContain(ids.sepnov26);

    const y2026 = await run({ month: "all", year: ["2026"] });
    expect(y2026.ids).toContain(ids.crossYear);
    const y2027 = await run({ month: "all", year: ["2027"] });
    expect(y2027.ids).not.toContain(ids.crossYear);
  });

  it("synchronizes every Dashboard output from the filtered task set", async () => {
    const { summary, ids: resultIds } = await run({ month: MONTHS_EXCEPT_JAN.map(String), year: "all" });
    const excluded = [...Array.from({ length: 5 }, (_, i) => ids[`undated${i + 1}`]), feb2026Id, ids.oct26due];
    const expected = allIds.filter((id) => !excluded.includes(id) && id !== ids.jan26a && id !== ids.jan26b && id !== ids.jan27).sort();
    expect(resultIds).toEqual(expected);
    expect(summary.totals.all).toBe(expected.length);
    expect(summary.cards.all).toBe(expected.length);
    expect(summary.byStatus.reduce((sum, row) => sum + row.count, 0)).toBe(expected.length);
    expect(summary.byPriority.reduce((sum, row) => sum + row.count, 0)).toBe(expected.length);
    expect(summary.byWorkspace.reduce((sum, row) => sum + row.total, 0)).toBe(expected.length);
    expect(summary.byUser.reduce((sum, row) => sum + row.total, 0)).toBe(expected.length);
    expect(summary.lists.taskDetails.map((t: { id: string }) => t.id).sort()).toEqual(expected);
    expect(summary.lists.assigned.every((t: { id: string }) => expected.includes(t.id))).toBe(true);
    expect(summary.lists.qaQueue.every((t: { id: string }) => expected.includes(t.id))).toBe(true);
    expect(summary.lists.overdue.every((t: { id: string }) => expected.includes(t.id))).toBe(true);
  });

  it("composes with Workspace and User filters without losing either axis", async () => {
    const combined = await run({ ws: PROJECT_A, month: ["1"], year: ["2026"], user: USER_ONE });
    expect(combined.resolved.hasUserFilter).toBe(true);
    expect(combined.ids).toEqual([ids.jan26a]);
  });

  it("keeps Calendar and Dashboard consistent for the same dated selection", async () => {
    const calendar = await fetchCalendarData(db, viewer, {
      from: localDate(2026, 1, 1),
      to: new Date(2026, 1, 0, 23, 59, 59, 999),
    });
    expect(calendar.tasks.map((t: { id: string }) => t.id).sort()).toEqual(jan2026Ids);

    const dashboard = await run({ month: ["1"], year: ["2026"] });
    expect(dashboard.ids).toEqual(jan2026Ids);
  });
});

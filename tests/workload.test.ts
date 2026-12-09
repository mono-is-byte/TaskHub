import { describe, expect, it } from "vitest";
import {
  buildWorkloadCalendar,
  capacityHours,
  dayKeyInTimeZone,
  plannedHoursForPersonWeek,
  plannedHoursForWeek,
  taskDailyPlan,
  taskDayRange,
  weekDayKeys,
  weekStartKey,
  weeksCoveringTasks,
  workingDayKeysBetween,
  workingDaysInWeek,
  type WorkloadCalendar,
} from "../src/lib/workload";

/** Sunday 2026-12-06 → Saturday 2026-12-12 (Fri/Sat is the default weekend). */
const WEEK = "2026-12-06";
const NEXT_WEEK = "2026-12-13";
const TODAY = "2026-12-09";

function holiday(id: string, startDate: string, endDate: string = startDate) {
  return { id, startDate, endDate, name: id, description: "", type: "public" };
}
function exception(date: string) {
  return { id: date, date, note: "" };
}
function calendar(holidays: ReturnType<typeof holiday>[] = [], exceptions: ReturnType<typeof exception>[] = []): WorkloadCalendar {
  return buildWorkloadCalendar(holidays, exceptions);
}
const capacityOf = (cal: WorkloadCalendar, hoursPerDay = 8) =>
  capacityHours(workingDaysInWeek(WEEK, cal).length, hoursPerDay);

describe("week definition — Sunday start in Asia/Dhaka", () => {
  it("starts every week on Sunday and ends on Saturday", () => {
    expect(weekDayKeys(WEEK)).toEqual([
      "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
      "2026-12-10", "2026-12-11", "2026-12-12",
    ]);
    expect(weekStartKey("2026-12-09")).toBe(WEEK); // Wednesday
    expect(weekStartKey("2026-12-12")).toBe(WEEK); // Saturday
    expect(weekStartKey("2026-12-13")).toBe("2026-12-13"); // next Sunday
  });

  it("uses Dhaka only for 'which week is it now?', not for task dates", () => {
    // 18:00Z is already 00:00 on the next day in Dhaka (UTC+6). This helper is
    // used for TODAY, so the current week follows the user's Dhaka clock.
    expect(dayKeyInTimeZone("2026-11-27T18:00:00.000Z")).toBe("2026-11-28");
    expect(dayKeyInTimeZone("2026-12-05T18:30:00.000Z")).toBe("2026-12-06");
    expect(dayKeyInTimeZone("2026-12-06")).toBe("2026-12-06");
    expect(dayKeyInTimeZone("2026-12-06T00:00:00.000Z")).toBe("2026-12-06");
  });

  it("reads task dates exactly like the Board/Table (UTC day)", () => {
    // The Table's fmtDate is `toISOString().slice(0, 10)`. A seeded value at
    // 18:00Z must stay on the day shown in the Table, not shift to the next
    // Dhaka day (this is what made NM #1 read 0h).
    expect(taskDayRange({
      startDate: "2026-11-12T18:00:00.000Z",
      endDate: "2026-11-13T18:00:00.000Z",
    })).toEqual({ startKey: "2026-11-12", endKey: "2026-11-13" });
    expect(taskDayRange({ startDate: "2026-11-27T18:00:00.000Z" })).toEqual({
      startKey: "2026-11-27", endKey: "2026-11-27",
    });
  });
});

describe("capacity — working days × hours per day", () => {
  it("5 working days (Sun–Thu) = 40h", () => {
    expect(workingDaysInWeek(WEEK, calendar())).toHaveLength(5);
    expect(capacityOf(calendar())).toBe(40);
  });

  it("6 working days (Saturday marked ON) = 48h", () => {
    const cal = calendar([], [exception("2026-12-12")]);
    expect(workingDaysInWeek(WEEK, cal)).toHaveLength(6);
    expect(capacityOf(cal)).toBe(48);
  });

  it("only 2 working days = 16h", () => {
    // Sun 6th .. Tue 8th is a 3-day holiday, leaving Wed 9th + Thu 10th.
    const cal = calendar([holiday("eid", "2026-12-06", "2026-12-08")]);
    expect(workingDaysInWeek(WEEK, cal)).toEqual(["2026-12-09", "2026-12-10"]);
    expect(capacityOf(cal)).toBe(16);
  });

  it("a Sun–Thu day marked OFF (government holiday) = 32h", () => {
    expect(capacityOf(calendar([holiday("gov", "2026-12-10")]))).toBe(32);
  });

  it("one holiday plus one ON Saturday = 40h", () => {
    const cal = calendar([holiday("gov", "2026-12-10")], [exception("2026-12-12")]);
    expect(workingDaysInWeek(WEEK, cal)).toHaveLength(5);
    expect(capacityOf(cal)).toBe(40);
  });

  it("0 working days = 0h, with no crash or NaN", () => {
    const cal = calendar([holiday("shutdown", "2026-12-06", "2026-12-12")]);
    expect(workingDaysInWeek(WEEK, cal)).toHaveLength(0);
    expect(capacityOf(cal)).toBe(0);
    expect(capacityHours(0, 8)).toBe(0);
    expect(capacityHours(-3, 8)).toBe(0);
    expect(Number.isNaN(capacityOf(cal))).toBe(false);
    // A task placed in a fully closed week contributes nothing.
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-07", endDate: "2026-12-08" }, WEEK, cal, 8, TODAY)).toBe(0);
  });

  it("honours an existing per-person hours-per-day override", () => {
    expect(capacityOf(calendar(), 6)).toBe(30);
  });

  it("accepts the holiday feed's exception strings (not only rows)", () => {
    // /api/projects/[id]/holidays expands exceptions to YYYY-MM-DD strings.
    const cal = buildWorkloadCalendar([], ["2026-12-12"]);
    expect(workingDaysInWeek(WEEK, cal)).toHaveLength(6);
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-12" }, WEEK, cal, 8, TODAY)).toBe(8);
  });
});

describe("planned hours — spread over working days by date and time", () => {
  it("splits a task's time across its days (first/middle/last)", () => {
    // Mon 14:00 → Tue 11:00 on the same clock the Table formats dates from:
    // 3h on Monday, 2h on Tuesday (5h window).
    const task = { estHours: 10, startDate: "2026-12-07T14:00:00.000Z", endDate: "2026-12-08T11:00:00.000Z" };
    const plan = taskDailyPlan(task, calendar(), 8);
    expect(plan.map((d) => d.dayKey)).toEqual(["2026-12-07", "2026-12-08"]);
    expect(plan[0].hours).toBe(6); // 10 × 3/5
    expect(plan[1].hours).toBe(4); // 10 × 2/5
    expect(plan[0].hours + plan[1].hours).toBe(10);
  });

  it("a single-day task uses due time minus start time", () => {
    const task = { estHours: 2, startDate: "2026-12-07T14:00:00.000Z", endDate: "2026-12-07T16:00:00.000Z" };
    expect(taskDailyPlan(task, calendar(), 8)).toEqual([
      expect.objectContaining({ dayKey: "2026-12-07", hours: 2 }),
    ]);
  });

  it("never puts more than one daily capacity on a day for one task", () => {
    const task = { estHours: 20, startDate: "2026-12-07T09:00:00.000Z", endDate: "2026-12-07T17:00:00.000Z" };
    expect(taskDailyPlan(task, calendar(), 8)[0].hours).toBe(8);
  });

  it("splits a two-week task between the weeks", () => {
    // Mon 7th .. Tue 15th: 4 working days in week 1, 3 in week 2.
    const task = { estHours: 20, startDate: "2026-12-07", endDate: "2026-12-15" };
    const w1 = plannedHoursForWeek(task, WEEK, calendar(), 8, TODAY);
    const w2 = plannedHoursForWeek(task, NEXT_WEEK, calendar(), 8, TODAY);
    expect(w1).toBe(11.43); // 20 × 4/7
    expect(w2).toBe(8.57); // 20 × 3/7
    expect(w1 + w2).toBeCloseTo(20, 2); // never double-counted
  });

  it("puts no hours on a holiday", () => {
    const cal = calendar([holiday("gov", "2026-12-10")]);
    const task = { estHours: 32, startDate: "2026-12-06", endDate: "2026-12-10" };
    expect(workingDayKeysBetween("2026-12-06", "2026-12-10", cal)).toEqual([
      "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
    ]);
    expect(taskDailyPlan(task, cal, 8).map((d) => d.dayKey)).toEqual([
      "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09",
    ]);
    expect(plannedHoursForWeek(task, WEEK, cal, 8, TODAY)).toBe(32);
    // A task that falls only on the holiday gets nothing.
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-10" }, WEEK, cal, 8, TODAY)).toBe(0);
  });

  it("puts hours on a Saturday the calendar marked ON", () => {
    const cal = calendar([], [exception("2026-12-12")]);
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-12" }, WEEK, cal, 8, TODAY)).toBe(8);
    // Without the exception the same Saturday is a weekly holiday.
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-12" }, WEEK, calendar(), 8, TODAY)).toBe(0);
  });

  it("counts an undated task exactly once, in the current week", () => {
    const task = { estHours: 16 };
    expect(plannedHoursForWeek(task, WEEK, calendar(), 8, TODAY)).toBe(16);
    expect(plannedHoursForWeek(task, NEXT_WEEK, calendar(), 8, TODAY)).toBe(0);
    expect(plannedHoursForWeek(task, "2026-11-29", calendar(), 8, TODAY)).toBe(0);
  });

  it("uses the calendar's due fallback and single-day ranges", () => {
    expect(taskDayRange({ startDate: "2026-12-06", dueAt: "2026-12-08T10:00:00+06:00" })).toEqual({
      startKey: "2026-12-06", endKey: "2026-12-08",
    });
    expect(taskDayRange({ endDate: "2026-12-09T00:00:00.000Z" })).toEqual({
      startKey: "2026-12-09", endKey: "2026-12-09",
    });
    expect(taskDayRange({})).toBeNull();
  });

  it("ignores tasks without an estimate (existing default) and bad ranges", () => {
    expect(plannedHoursForWeek({ startDate: "2026-12-07" }, WEEK, calendar(), 8, TODAY)).toBe(0);
    expect(plannedHoursForWeek({ estHours: 8, startDate: "2026-12-12", endDate: "2026-12-06" }, WEEK, calendar(), 8, TODAY)).toBe(0);
  });

  it("counts a seeded 18:00Z task on the day the Table shows (NM #1 regression)", () => {
    // Table shows 2026-11-12 → 2026-11-13 (Thu → Fri). Only Thursday works,
    // so the 14h estimate is capped to one 8h day. It used to read 0h because
    // the code treated 18:00Z as the next Dhaka day (Fri → Sat).
    const task = {
      estHours: 14,
      startDate: "2026-11-12T18:00:00.000Z",
      endDate: "2026-11-13T18:00:00.000Z",
    };
    expect(plannedHoursForWeek(task, "2026-11-08", calendar(), 8, TODAY)).toBe(8);
  });

  it("counts a past-dated task in its own week (the 0h regression)", () => {
    // The live data had tasks in October while the page only showed December,
    // so every cell read 0. The task must still be picked up in its week.
    const task = { estHours: 12, startDate: "2026-10-04", endDate: "2026-10-10" };
    expect(plannedHoursForWeek(task, "2026-10-04", calendar(), 8, TODAY)).toBe(12);
    expect(plannedHoursForWeek(task, WEEK, calendar(), 8, TODAY)).toBe(0);
  });
});

describe("week columns follow the task dates", () => {
  it("covers every week a task touches plus the current week", () => {
    const weeks = weeksCoveringTasks(
      [{ startDate: "2026-10-04", endDate: "2026-10-10" }, { startDate: "2026-11-27", endDate: "2026-11-28" }],
      TODAY,
    );
    expect(weeks[0]).toEqual({ startKey: "2026-10-04", endKey: "2026-10-10" });
    expect(weeks[weeks.length - 1]).toEqual({ startKey: WEEK, endKey: "2026-12-12" });
    expect(weeks).toHaveLength(10);
    expect(weeks.every((w) => weekStartKey(w.startKey) === w.startKey)).toBe(true);
  });

  it("shows the current week even when there are no tasks", () => {
    expect(weeksCoveringTasks([], TODAY)).toEqual([{ startKey: WEEK, endKey: "2026-12-12" }]);
  });
});

describe("per-person week load", () => {
  it("a person with no matching tasks has 0h planned and full capacity", () => {
    const tasks = [
      { estHours: 8, startDate: "2026-12-07", assigneeId: "u1" },
      { estHours: 8, startDate: "2026-12-07", assigneeId: "u1" },
    ];
    const load = plannedHoursForPersonWeek(tasks, "u2", WEEK, calendar(), 8, TODAY);
    expect(load).toEqual({ planned: 0, capacity: 40, over: false, contributing: 0 });
  });

  it("sums only the tasks in the week and flags overload", () => {
    const tasks = [
      { estHours: 30, startDate: "2026-12-07", endDate: "2026-12-10", assigneeId: "u1" },
      { estHours: 20, startDate: "2026-12-08", endDate: "2026-12-10", assigneeId: "u1" },
      { estHours: 20, startDate: "2026-12-14", endDate: "2026-12-15", assigneeId: "u1" }, // next week
      { estHours: 40, startDate: "2026-12-07", endDate: "2026-12-10", assigneeId: "u2" },
    ];
    const load = plannedHoursForPersonWeek(tasks, "u1", WEEK, calendar(), 8, TODAY);
    expect(load.planned).toBe(50);
    expect(load.capacity).toBe(40);
    expect(load.over).toBe(true);
    expect(load.contributing).toBe(2);
  });
});

describe("calendar overrides are isolated per workspace input", () => {
  it("an exception in one calendar does not leak into another", () => {
    const workspaceA = calendar([], [exception("2026-12-12")]); // 6-day week
    const workspaceB = calendar(); // default 5-day week
    expect(workingDaysInWeek(WEEK, workspaceA)).toHaveLength(6);
    expect(workingDaysInWeek(WEEK, workspaceB)).toHaveLength(5);

    const task = { estHours: 8, startDate: "2026-12-12" };
    expect(plannedHoursForWeek(task, WEEK, workspaceA, 8, TODAY)).toBe(8);
    expect(plannedHoursForWeek(task, WEEK, workspaceB, 8, TODAY)).toBe(0);
  });
});

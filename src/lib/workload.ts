import { classifyDay, parseDayKey, type ExceptionRow, type HolidaySpan } from "./holidayDates";

/**
 * Workload capacity + planned-hours maths (pure, client-safe).
 *
 * This is the ONLY place the Workload page turns task dates into hours. The
 * numbers follow the dates the Board/Table/Drawer write (`startDate`,
 * `endDate`, and `endDate ?? dueAt` as the Calendar does):
 *
 *  - A task's day key is the SAME day the Board/Table/Drawer show. Those views
 *    format dates with `toISOString().slice(0, 10)` (lib/client `fmtDate`), so
 *    the workload uses that UTC day too. Seeded rows stored at 18:00Z (local
 *    midnight) therefore no longer shift one day: NM #1 (`2026-11-12T18:00Z`)
 *    is Thu 12 Nov in the Table and is counted on Thu 12 Nov here.
 *    (`dayKeyInTimeZone` is still used only for "which week is it now?".)
 *  - Whether a day is a working day is NOT re-implemented here: every date is
 *    judged by `classifyDay()` from lib/holidayDates — the same helper the
 *    Calendar page and its legend use. Precedence: working-day exception
 *    (office open) > holiday > Friday/Saturday weekly holiday > working day.
 *  - A task's estimate is spread over the WORKING days it covers, weighted by
 *    the time it actually spans on each day: the first day from the start time
 *    to the end of the working window, middle days a full working window, the
 *    last day from the window start to the due time. A single day is
 *    due − start. A day can never receive more than one daily capacity from a
 *    single task.
 *  - Each week only receives the shares whose days fall inside it, so a
 *    multi-week task is split instead of being counted in full every week.
 *  - An undated task contributes its whole estimate to the current week once.
 *  - A task with no estimate contributes 0 (the app's existing `estHours ?? 0`
 *    behaviour). This function never invents hours.
 */

/** The app's operating timezone for business dates. */
export const WORKLOAD_TIME_ZONE = "Asia/Dhaka";

/** Fallback hours per working day (used when no setting is available). */
export const HOURS_PER_WORKING_DAY = 8;

/**
 * Start of the working window (09:00 → 09:00 + hoursPerDay, e.g. 09:00–17:00
 * for the default 8h day), in the same clock as the task day keys. The app has
 * no stored "working hours" setting, so this is the single documented default.
 * Board/Table only store dates (whole days), so the window only affects an API
 * timestamp that carries a real time of day.
 */
export const WORK_START_MINUTES = 9 * 60;

/** Hard bounds so a corrupt date range can never spin the loop. */
const MAX_SPAN_DAYS = 3660;
const MAX_WEEK_COLUMNS = 104;

const DAY_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

const dayFormatters = new Map<string, Intl.DateTimeFormat>();

function dayFormatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = dayFormatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    dayFormatters.set(timeZone, f);
  }
  return f;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function localFallbackKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Normalise an API date into a `YYYY-MM-DD` day key in `timeZone`.
 * A plain `YYYY-MM-DD` string is already a day key and is returned as-is.
 */
export function dayKeyInTimeZone(
  value: string | Date | null | undefined,
  timeZone: string = WORKLOAD_TIME_ZONE,
): string | null {
  if (value == null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (DAY_KEY_RE.test(trimmed)) return trimmed;
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  try {
    const parts = dayFormatterFor(timeZone).formatToParts(date);
    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (!year || !month || !day) return null;
    return `${year}-${month}-${day}`;
  } catch {
    return localFallbackKey(date);
  }
}

/** Today's day key in the operating timezone. */
export function todayWorkloadKey(): string {
  return dayKeyInTimeZone(new Date()) ?? localFallbackKey(new Date());
}

/** UTC-midnight Date for a day key (leap-day-safe), or null when malformed. */
function utcDateOfKey(key: string): Date | null {
  const m = DAY_KEY_RE.exec(key);
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (
    date.getUTCFullYear() !== Number(m[1]) ||
    date.getUTCMonth() !== Number(m[2]) - 1 ||
    date.getUTCDate() !== Number(m[3])
  ) {
    return null;
  }
  return date;
}

function keyOfUtcDate(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Add whole days to a day key (calendar arithmetic, DST-free). */
export function addDaysToKey(key: string, days: number): string {
  const date = utcDateOfKey(key);
  if (!date) return key;
  date.setUTCDate(date.getUTCDate() + days);
  return keyOfUtcDate(date);
}

/** Weekday of a day key: 0 = Sunday … 6 = Saturday. */
export function weekdayOfKey(key: string): number | null {
  return utcDateOfKey(key)?.getUTCDay() ?? null;
}

/** Sunday start of the week containing `key` (Sunday–Saturday week). */
export function weekStartKey(key: string): string {
  const weekday = weekdayOfKey(key);
  if (weekday == null) return key;
  return addDaysToKey(key, -weekday);
}

/** The 7 day keys of the week starting at `startKey` (Sunday first). */
export function weekDayKeys(startKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDaysToKey(startKey, i));
}

/** Holiday spans + working-day exceptions, exactly as the Calendar API sends them. */
export interface WorkloadCalendar {
  holidays: Pick<HolidaySpan, "id" | "startDate" | "endDate" | "name" | "description" | "type">[];
  exceptions: Record<string, ExceptionRow>;
}

/**
 * Build the reusable day classifier from the calendar payload. Keeping the
 * inputs here (instead of reading globals) is what makes the maths testable and
 * keeps one workspace's overrides out of another workspace's numbers.
 *
 * The project holiday feed sends `exceptions` as plain `YYYY-MM-DD` strings
 * (expanded by lib/holidays); the Calendar settings list sends full rows. Both
 * shapes are accepted so an ON day is never silently dropped.
 */
export function buildWorkloadCalendar(
  holidays: WorkloadCalendar["holidays"] = [],
  exceptions: Array<ExceptionRow | string> = [],
): WorkloadCalendar {
  const map: Record<string, ExceptionRow> = {};
  for (const e of exceptions) {
    if (typeof e === "string") {
      if (e) map[e] = { id: e, date: e, note: "" };
    } else if (e?.date) {
      map[e.date] = e;
    }
  }
  return { holidays, exceptions: map };
}

/** Calendar truth for one day: exception ON, holiday OFF, Fri/Sat OFF, else ON. */
export function isWorkingDay(key: string, calendar: WorkloadCalendar): boolean {
  const date = parseDayKey(key);
  if (!date) return false;
  return classifyDay(key, date, calendar.holidays, calendar.exceptions).working;
}

/** Working day keys inside [startKey, endKey], inclusive (bounded scan). */
export function workingDayKeysBetween(
  startKey: string,
  endKey: string,
  calendar: WorkloadCalendar,
): string[] {
  if (endKey < startKey) return [];
  const out: string[] = [];
  let cursor = startKey;
  for (let guard = 0; cursor <= endKey && guard < MAX_SPAN_DAYS; guard += 1) {
    if (isWorkingDay(cursor, calendar)) out.push(cursor);
    cursor = addDaysToKey(cursor, 1);
  }
  return out;
}

/** Working day keys of the Sunday-based week starting at `startKey`. */
export function workingDaysInWeek(startKey: string, calendar: WorkloadCalendar): string[] {
  return workingDayKeysBetween(startKey, addDaysToKey(startKey, 6), calendar);
}

/** Valid hours/day, falling back to the app default (never 0 / NaN). */
export function normalizeHoursPerDay(hoursPerDay?: number | null): number {
  return typeof hoursPerDay === "number" && Number.isFinite(hoursPerDay) && hoursPerDay > 0
    ? hoursPerDay
    : HOURS_PER_WORKING_DAY;
}

/** Working days × hours/day. Zero working days → 0h (never negative/NaN). */
export function capacityHours(
  workingDays: number,
  hoursPerDay: number = HOURS_PER_WORKING_DAY,
): number {
  const days = Number.isFinite(workingDays) ? Math.max(0, workingDays) : 0;
  return round2(days * normalizeHoursPerDay(hoursPerDay));
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/** The parts of a task the workload maths needs. */
export interface WorkloadTaskInput {
  estHours?: number | null;
  startDate?: string | null;
  /** Planned end date; `dueAt` is the Calendar's fallback when this is null. */
  endDate?: string | null;
  dueAt?: string | null;
}

/** A task row with its owner, used for the per-person week maths. */
export interface WorkloadAssigneeTask extends WorkloadTaskInput {
  assigneeId?: string | null;
}

/** One Sunday→Saturday column. */
export interface WorkloadWeek {
  /** Sunday, YYYY-MM-DD. */
  startKey: string;
  /** Saturday, YYYY-MM-DD. */
  endKey: string;
}

/** One working day's share of a task. */
export interface WorkloadDayShare {
  dayKey: string;
  /** Hours this task plans on that day (≤ the person's daily capacity). */
  hours: number;
}

interface TaskBoundary {
  key: string;
  /** Minutes after local midnight in the operating timezone. */
  minutes: number;
  /** True when the value is a date with no real time (local midnight). */
  dateOnly: boolean;
}

function boundaryOf(value: string | Date | null | undefined): TaskBoundary | null {
  if (value == null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (DAY_KEY_RE.test(trimmed)) return { key: trimmed, minutes: 0, dateOnly: true };
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  // Same UTC slice the Board/Table/Drawer display, so the workload lands on
  // the exact date the user sees next to the task.
  const key = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  return { key, minutes, dateOnly: minutes === 0 && seconds === 0 };
}

function toHours(value: number | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/**
 * A task's inclusive day range in the operating timezone.
 * - both dates → [start, end] (an inverted range collapses to the start day)
 * - one date → that single day
 * - neither → null (undated)
 */
export function taskDayRange(
  task: WorkloadTaskInput,
): { startKey: string; endKey: string } | null {
  const start = boundaryOf(task.startDate);
  const end = boundaryOf(task.endDate ?? task.dueAt);
  if (!start && !end) return null;
  if (start && end) {
    return end.key < start.key
      ? { startKey: start.key, endKey: start.key }
      : { startKey: start.key, endKey: end.key };
  }
  const only = (start ?? end) as TaskBoundary;
  return { startKey: only.key, endKey: only.key };
}

/**
 * Spread a task's estimate across its working days, weighted by the time the
 * task spans on each day. Returns one entry per working day (empty when the
 * task has no estimate, no dates, or no working day in its range).
 */
export function taskDailyPlan(
  task: WorkloadTaskInput,
  calendar: WorkloadCalendar,
  hoursPerDay?: number | null,
): WorkloadDayShare[] {
  const estimate = toHours(task.estHours);
  if (estimate <= 0) return [];

  const start = boundaryOf(task.startDate);
  const end = boundaryOf(task.endDate ?? task.dueAt);
  if (!start && !end) return [];

  let from = start ?? (end as TaskBoundary);
  let to = end ?? (start as TaskBoundary);
  if (to.key < from.key) to = { ...from };

  const rate = normalizeHoursPerDay(hoursPerDay);
  const days = workingDayKeysBetween(from.key, to.key, calendar);
  if (days.length === 0) return [];

  const windowStart = WORK_START_MINUTES;
  const windowEnd = windowStart + rate * 60;

  const weighted = days.map((dayKey) => {
    const isFirst = dayKey === from.key;
    const isLast = dayKey === to.key;
    let startMin = isFirst ? from.minutes : windowStart;
    let endMin = isLast ? to.minutes : windowEnd;
    // A date-only start/end means the user picked whole days: the task starts
    // with the working window and is due at its end.
    if (isFirst && from.dateOnly) startMin = windowStart;
    if (isLast && to.dateOnly) endMin = windowEnd;
    startMin = normalizeStartMinute(startMin, windowStart, windowEnd);
    endMin = normalizeEndMinute(endMin, windowStart, windowEnd);
    const weight = Math.max(0, Math.min(rate, (endMin - startMin) / 60));
    return { dayKey, weight };
  });

  let totalWeight = weighted.reduce((sum, d) => sum + d.weight, 0);
  let effective = weighted;
  if (totalWeight <= 0) {
    // Times outside the working window (or a zero-length span): fall back to
    // one working day's weight per day so the estimate is not lost.
    effective = weighted.map((d) => ({ ...d, weight: rate }));
    totalWeight = rate * weighted.length;
  }

  return effective.map(({ dayKey, weight }) => ({
    dayKey,
    hours: Math.min(rate, (estimate * weight) / totalWeight),
  }));
}

function normalizeStartMinute(minute: number, windowStart: number, windowEnd: number): number {
  if (!Number.isFinite(minute)) return windowStart;
  return minute <= windowStart || minute >= windowEnd ? windowStart : minute;
}

function normalizeEndMinute(minute: number, windowStart: number, windowEnd: number): number {
  if (!Number.isFinite(minute)) return windowEnd;
  return minute <= windowStart || minute >= windowEnd ? windowEnd : minute;
}

/**
 * Planned hours a task contributes to the Sunday-based week starting at
 * `weekStart`. Undated tasks count once, in the current week.
 */
export function plannedHoursForWeek(
  task: WorkloadTaskInput,
  weekStart: string,
  calendar: WorkloadCalendar,
  hoursPerDay: number = HOURS_PER_WORKING_DAY,
  todayKey: string = todayWorkloadKey(),
): number {
  const estimate = toHours(task.estHours);
  if (estimate <= 0) return 0;

  if (!taskDayRange(task)) {
    return weekStartKey(todayKey) === weekStart ? round2(estimate) : 0;
  }

  const weekEnd = addDaysToKey(weekStart, 6);
  const total = taskDailyPlan(task, calendar, hoursPerDay)
    .filter((d) => d.dayKey >= weekStart && d.dayKey <= weekEnd)
    .reduce((sum, d) => sum + d.hours, 0);
  return round2(total);
}

export interface PersonWeekLoad {
  planned: number;
  capacity: number;
  over: boolean;
  /** How many of the person's tasks contribute hours to this week. */
  contributing: number;
}

/** One person's planned hours vs capacity for one week. */
export function plannedHoursForPersonWeek(
  tasks: WorkloadAssigneeTask[],
  assigneeId: string,
  weekStart: string,
  calendar: WorkloadCalendar,
  hoursPerDay: number = HOURS_PER_WORKING_DAY,
  todayKey: string = todayWorkloadKey(),
): PersonWeekLoad {
  let planned = 0;
  let contributing = 0;
  for (const task of tasks) {
    if (task.assigneeId !== assigneeId) continue;
    const hours = plannedHoursForWeek(task, weekStart, calendar, hoursPerDay, todayKey);
    if (hours > 0) {
      planned += hours;
      contributing += 1;
    }
  }
  const plannedHours = round2(planned);
  const capacity = capacityHours(workingDaysInWeek(weekStart, calendar).length, hoursPerDay);
  return { planned: plannedHours, capacity, over: plannedHours > capacity, contributing };
}

/**
 * Week columns: every Sunday-based week that a task touches, plus the current
 * week. The range is continuous, so the table never hides a task between two
 * visible weeks. Old data is bounded to the most recent 104 weeks.
 */
export function weeksCoveringTasks(
  tasks: WorkloadTaskInput[],
  todayKey: string = todayWorkloadKey(),
): WorkloadWeek[] {
  const currentStart = weekStartKey(todayKey);
  let minStart = currentStart;
  let maxStart = currentStart;

  for (const task of tasks) {
    const range = taskDayRange(task);
    if (!range) continue;
    const start = weekStartKey(range.startKey);
    const end = weekStartKey(range.endKey);
    if (start < minStart) minStart = start;
    if (end > maxStart) maxStart = end;
  }

  const minDate = utcDateOfKey(minStart);
  const maxDate = utcDateOfKey(maxStart);
  if (!minDate || !maxDate) return [{ startKey: currentStart, endKey: addDaysToKey(currentStart, 6) }];

  const count = Math.round((maxDate.getTime() - minDate.getTime()) / (7 * DAY_MS)) + 1;
  if (count > MAX_WEEK_COLUMNS) minStart = addDaysToKey(maxStart, -(MAX_WEEK_COLUMNS - 1) * 7);

  const weeks: WorkloadWeek[] = [];
  let cursor = minStart;
  for (let guard = 0; guard < MAX_WEEK_COLUMNS; guard += 1) {
    weeks.push({ startKey: cursor, endKey: addDaysToKey(cursor, 6) });
    if (cursor >= maxStart) break;
    cursor = addDaysToKey(cursor, 7);
  }
  return weeks;
}

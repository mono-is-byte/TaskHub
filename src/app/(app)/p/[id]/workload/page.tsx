"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/client";
import { useProject } from "@/hooks/useProject";
import { IconWarning } from "@/components/icons";
import type { HolidaySpan } from "@/lib/holidayDates";
import {
  buildWorkloadCalendar,
  normalizeHoursPerDay,
  plannedHoursForPersonWeek,
  todayWorkloadKey,
  weeksCoveringTasks,
  type WorkloadCalendar,
  type WorkloadTaskInput,
} from "@/lib/workload";

interface WTask extends WorkloadTaskInput {
  assigneeId: string | null;
}

export default function WorkloadPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const { data: lookups } = useProject(projectId);
  const [tasks, setTasks] = useState<WTask[]>([]);
  // The workspace calendar, read-only: holiday spans + working-day exceptions
  // (the "office open" toggles). Day classification itself lives in
  // lib/holidayDates (classifyDay), so this page cannot drift from the Calendar.
  const [calendar, setCalendar] = useState<WorkloadCalendar>(() => buildWorkloadCalendar());

  useEffect(() => {
    let alive = true;
    // Same rows the Board and Table render: every status, no archived filter.
    api<{ tasks: WTask[] }>(`/api/projects/${projectId}/tasks?take=1000`)
      .then((d) => { if (alive) setTasks(d.tasks); })
      .catch(() => {});
    // `exceptions` is a list of YYYY-MM-DD keys expanded by the holiday feed.
    api<{ holidays: HolidaySpan[]; exceptions: string[] }>(`/api/projects/${projectId}/holidays`)
      .then((d) => {
        if (alive) setCalendar(buildWorkloadCalendar(d.holidays ?? [], d.exceptions ?? []));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [projectId]);

  const todayKey = useMemo(() => todayWorkloadKey(), []);

  // One Sunday→Saturday column for every week a task touches, plus the
  // current week — so work dated before today is visible instead of reading 0.
  const weeks = useMemo(() => weeksCoveringTasks(tasks, todayKey), [tasks, todayKey]);

  const rows = useMemo(() => {
    if (!lookups) return [];
    // One row per project member, plus anyone with a task assigned in this
    // project (tasks can be assigned to a registered user who is not a project
    // member) — so no assignment is missing from the workload view.
    const assignedIds = new Set(tasks.map((t) => t.assigneeId).filter((id): id is string => Boolean(id)));
    const people = lookups.members.filter((m) => m.isMember || assignedIds.has(m.userId));

    return people.map((mem) => {
      // Existing per-person override, else the project setting, else 8h/day.
      const rate = normalizeHoursPerDay(mem.hoursPerDay ?? lookups.project.hoursPerDay);
      const total = tasks.filter((t) => t.assigneeId === mem.userId).length;
      const cells = weeks.map((w) =>
        plannedHoursForPersonWeek(tasks, mem.userId, w.startKey, calendar, rate, todayKey),
      );
      return { mem, cells, total };
    });
  }, [lookups, tasks, weeks, calendar, todayKey]);

  if (!lookups) return <p className="text-sm">Loading…</p>;

  return (
    <div>
      <h2 className="tt-title mb-1">Workload</h2>
      <p className="mb-2 text-xs text-muted">
        Workload is calculated based on each task&apos;s work date and time.
      </p>
      <div className="tt-card overflow-auto text-xs">
        <table className="w-full border-collapse">
          <thead className="bg-[var(--row-hover)] text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="border-b border-line p-2 font-semibold">Person</th>
              {weeks.map((w) => (
                <th key={w.startKey} className="border-b border-line p-2 font-semibold">
                  {w.startKey} → {w.endKey}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ mem, cells, total }) => (
              <tr key={mem.userId} className="border-t border-line">
                <td className="p-2 font-semibold">
                  {mem.name}
                  {!mem.isMember && <span className="ml-1 rounded bg-line px-1 text-[10px] font-normal text-muted" title="Assigned to work in this project without project membership">not a member</span>}
                  <br /><span className="font-normal text-muted">{total} task(s)</span>
                </td>
                {cells.map((c, i) => (
                  <td key={i} className={`p-2 ${c.over ? "bg-[rgba(239,68,68,0.12)] font-semibold text-[#EF4444]" : ""}`}>
                    {c.planned}h / {c.capacity}h{c.over && (
                      <span className="ml-1 inline-flex items-center gap-0.5 align-middle" title="Planned hours exceed the capacity for this week">
                        <IconWarning className="h-3 w-3" /> OVER
                      </span>
                    )} <span className="text-muted">({c.contributing})</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

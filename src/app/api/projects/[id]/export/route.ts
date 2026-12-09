import { fail, requireMember } from "@/lib/api";
import { db } from "@/lib/db";
import { loadProject } from "@/lib/server";
import { estDays } from "@/lib/domain";
import { buildTaskNotes, notesAsLines } from "@/lib/notes";
import { liveStageTimes, summarizeStageTimes } from "@/lib/stageTime";
import { fmtDur } from "@/lib/timerFormat";
import * as XLSX from "xlsx";

function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function parseCustomValues(raw: string | null): Record<string, unknown> {
  try {
    const value = JSON.parse(raw ?? "{}") as unknown;
    return value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Hard cap so one export cannot load the whole project into memory at once. */
const MAX_EXPORT_TASKS = 5000;

/**
 * Columns the table renders (same ids as the table page). The export mirrors
 * the table exactly: the client sends its currently visible columns in `cols`,
 * so hidden/extra columns never appear in the workbook.
 */
const BASE_COLUMNS = [
  "key", "title", "description", "status",
  "assignedBy", "assignee", "testedBy",
  "priority", "type",
  "startDate", "endDate", "estHours", "estDays", "rdTime",
  "notes",
  "devTime", "testTime", "totalTime",
  "createdAt", "updatedAt",
] as const;
type BaseColumn = (typeof BASE_COLUMNS)[number];

/** Visible-by-default table columns (mirrors the table's DEFAULT_HIDDEN). */
const DEFAULT_COLUMNS: BaseColumn[] = BASE_COLUMNS.filter(
  (c) => c !== "rdTime" && c !== "createdAt" && c !== "updatedAt",
);

const HEADERS: Record<BaseColumn, string> = {
  key: "SL / Key", title: "Task title", description: "Description", status: "Status",
  assignedBy: "Assigned by", assignee: "Assignee", testedBy: "Tested By",
  priority: "Priority", type: "Issue type", startDate: "Start", endDate: "End",
  estHours: "Est. Hrs", estDays: "Est. Days", rdTime: "R&D Hrs",
  notes: "Comments & notes",
  devTime: "Development time", testTime: "Testing time", totalTime: "Total time",
  createdAt: "Created", updatedAt: "Updated",
};

function isBaseColumn(col: string): col is BaseColumn {
  return (BASE_COLUMNS as readonly string[]).includes(col);
}

/**
 * Table download: the Excel sheet uses the SAME columns as the table view
 * (order, headers and hidden columns included), so it never shows fields the
 * table itself does not show. Active per-column filters are honoured too.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requireMember(req, id, "export");
  if ("response" in auth) return auth.response;
  const loaded = await loadProject(id, auth.user.id, auth.user.isSuperAdmin);
  if (!loaded) return fail(404, "not_found", "Project not found.");
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const fAssignee = url.searchParams.get("assignee") ?? "";
  const fStatus = url.searchParams.get("status") ?? "";
  const fEpic = url.searchParams.get("epic") ?? "";
  const fAssignedBy = url.searchParams.get("assignedBy") ?? "";

  // Custom fields the table can show. A field hidden for the viewer's role is
  // not exported, matching the table cell behaviour.
  const roleId = auth.membership.roleIds[0] ?? "";
  const customColumns = new Map(
    loaded.customFields
      .filter((f) => f.showIn.includes("table"))
      .filter((f) => ((f.roleVisibility as Record<string, string>)[roleId] ?? "editable") !== "hidden")
      .map((f) => [f.id, f] as const),
  );

  const requested = [...new Set((url.searchParams.get("cols") ?? "").split(",").map((c) => c.trim()).filter(Boolean))];
  const columns = requested.filter((c) => isBaseColumn(c) || (c.startsWith("cf:") && customColumns.has(c.slice(3))));
  const usedColumns = columns.length > 0 ? columns : DEFAULT_COLUMNS;

  const headerOf = (c: string) =>
    isBaseColumn(c) ? HEADERS[c] : (customColumns.get(c.slice(3))?.name ?? "Custom");

  const where = {
    projectId: id,
    ...(fAssignee ? { assigneeId: fAssignee } : {}),
    ...(fStatus ? { statusId: fStatus } : {}),
    ...(fEpic ? { epicId: fEpic } : {}),
    ...(fAssignedBy === "none" ? { assignedById: null } : fAssignedBy ? { assignedById: fAssignedBy } : {}),
  };
  const matching = await db.task.count({ where });
  if (matching > MAX_EXPORT_TASKS) {
    return fail(413, "too_large", `Too many tasks to export at once (max ${MAX_EXPORT_TASKS}). Narrow the status/assignee/epic filters.`);
  }
  const full = await db.task.findMany({
    where,
    include: {
      status: true, priority: true, type: true,
      assignee: { select: { name: true } }, testedBy: { select: { name: true } },
      assignedBy: { select: { name: true, deletedAt: true } },
      comments: { include: { author: { select: { id: true, name: true, deletedAt: true } } }, orderBy: { createdAt: "asc" } },
      stageTimes: {
        select: {
          statusId: true, seconds: true, enteredAt: true, leftAt: true,
          status: { select: { name: true } },
        },
      },
    },
    orderBy: { serial: "asc" },
  });
  const keyOf = (serial: number) => `${loaded.project.key}-${serial}`;
  // Same filter semantics as the table page's view filters.
  const filtered = full.filter((t) => {
    if (q && !`${keyOf(t.serial)} ${t.title}`.toLowerCase().includes(q)) return false;
    if (fAssignee && (t.assigneeId ?? "") !== fAssignee) return false;
    if (fStatus && t.statusId !== fStatus) return false;
    if (fEpic && (t.epicId ?? "") !== fEpic) return false;
    return true;
  });

  const now = new Date();
  const valueOf = (t: (typeof full)[number], col: string): string | number => {
    if (isBaseColumn(col)) {
      switch (col) {
        case "key": return keyOf(t.serial);
        case "title": return t.title;
        case "description": return t.description ?? "";
        case "status": return t.status.name;
        case "assignedBy":
          return t.assignedBy ? `${t.assignedBy.name}${t.assignedBy.deletedAt ? " (removed)" : ""}` : "";
        case "assignee": return t.assignee?.name ?? "";
        case "testedBy": return t.testedBy?.name ?? "";
        case "priority": return t.priority.name;
        case "type": return t.type?.name ?? "";
        case "startDate": return fmtDate(t.startDate);
        case "endDate": return fmtDate(t.endDate);
        case "estHours": return t.estHours ?? "";
        case "estDays": return estDays(t.estHours, loaded.project.hoursPerDay) ?? "";
        case "rdTime": return t.rdTime ?? "";
        case "notes": return notesAsLines(buildTaskNotes(t.comments)).join("\n");
        case "devTime":
        case "testTime":
        case "totalTime": {
          const closed = summarizeStageTimes(t.stageTimes);
          const live = liveStageTimes(
            {
              devTimeMs: closed.developmentMs,
              testTimeMs: closed.testingMs,
              stageEnteredAt: t.stageEnteredAt ? t.stageEnteredAt.toISOString() : null,
              status: { name: t.status.name },
            },
            now,
          );
          const ms = col === "devTime" ? live.developmentMs : col === "testTime" ? live.testingMs : live.totalMs;
          return ms > 0 ? fmtDur(ms) : "";
        }
        case "createdAt": return fmtDate(t.createdAt);
        case "updatedAt": return fmtDate(t.updatedAt);
        default: return "";
      }
    }
    const field = customColumns.get(col.slice(3));
    if (!field) return "";
    const raw = parseCustomValues(t.customValues)[field.id];
    switch (field.fieldType) {
      case "checkbox": return raw === true ? "Yes" : "No";
      case "multiselect": return Array.isArray(raw) ? raw.map(String).join(", ") : raw == null ? "" : String(raw);
      case "user": {
        const member = loaded.members.find((m) => m.userId === raw);
        return member?.name ?? (raw == null ? "" : String(raw));
      }
      case "date": return fmtDate(raw == null ? null : String(raw));
      case "number": return typeof raw === "number" ? raw : raw == null ? "" : String(raw);
      default: return raw == null ? "" : String(raw);
    }
  };

  const headers = usedColumns.map(headerOf);
  const aoa: (string | number)[][] = [headers, ...filtered.map((t) => usedColumns.map((c) => valueOf(t, c)))];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  // Readable default widths so long titles/descriptions do not hide in cells.
  const WIDE = new Set(["title", "description", "notes"]);
  ws["!cols"] = usedColumns.map((c, i) => ({
    wch: WIDE.has(c) ? 42 : Math.max(10, headers[i].length + 2),
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Tasks");
  const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return new Response(buf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${loaded.project.key}-tasks.xlsx"`,
    },
  });
}

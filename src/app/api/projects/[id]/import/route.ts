import { fail, ok, requireMember } from "@/lib/api";
import { db } from "@/lib/db";
import { loadProject } from "@/lib/server";
import { ctxFromLoad, createTask } from "@/lib/tasks";
import * as XLSX from "xlsx";

/**
 * Upload/parse resource bounds. Row count alone is not enough: a tiny file can
 * still expand to expensive parser work, and one row can carry huge strings.
 * These limits keep an authenticated import from consuming unbounded CPU,
 * memory or database storage (OWASP API4: Unrestricted Resource Consumption).
 */
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_MULTIPART_OVERHEAD = 1024 * 1024; // form boundary/headers allowance
const MAX_ROWS = 2000;
const MAX_SHEETS = 10;
const MAX_TITLE_CHARS = 300;
const MAX_DESCRIPTION_CHARS = 20000;
const MAX_NOTE_CHARS = 20000;
const MAX_SHORT_CHARS = 300;
const MAX_DEP_TOKENS = 50;
const MAX_TOTAL_CHARS = 5_000_000;

function bounded(value: string, max: number, label: string): string {
  if (value.length > max) throw new Error(`${label} is too long (max ${max} characters).`);
  return value;
}

function str(v: unknown): string {
  if (v == null) return "";
  return String(v).trim();
}

function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function findByName<T extends { id: string; name: string }>(arr: T[], name: string): T | undefined {
  const q = name.trim().toLowerCase();
  return arr.find((x) => x.name.toLowerCase() === q);
}

// CSV/XLSX import. Columns match TASK_CSV_COLUMNS so the current Excel sheet imports directly.
// SL and Est. Days are ignored (auto serial / always calculated).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await requireMember(req, id, "import");
  if ("response" in auth) return auth.response;
  const loaded = await loadProject(id, auth.user.id, auth.user.isSuperAdmin);
  if (!loaded) return fail(404, "not_found", "Project not found.");

  const declared = Number(req.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_IMPORT_BYTES + MAX_MULTIPART_OVERHEAD) {
    return fail(413, "payload_too_large", "Import file is too large (max 10 MB).");
  }
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return fail(400, "validation", "Upload a file as form field 'file'.");
  if (file.size > MAX_IMPORT_BYTES) return fail(413, "payload_too_large", "Import file is too large (max 10 MB).");
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.length > MAX_IMPORT_BYTES) return fail(413, "payload_too_large", "Import file is too large (max 10 MB).");
  let wb: XLSX.WorkBook;
  try {
    // `sheetRows` bounds parser work: only the first MAX_ROWS+2 rows of each
    // sheet are materialised, and one extra row still lets us detect/reject a
    // file that exceeds the row cap.
    wb = XLSX.read(buf, { type: "buffer", sheetRows: MAX_ROWS + 2 });
  } catch {
    return fail(400, "validation", "Could not parse file. Upload CSV or XLSX.");
  }
  if (wb.SheetNames.length === 0 || wb.SheetNames.length > MAX_SHEETS) {
    return fail(400, "validation", `Workbook must contain between 1 and ${MAX_SHEETS} sheets.`);
  }
  const ws = wb.Sheets[wb.SheetNames[0]];
  if (!ws) return fail(400, "validation", "The first sheet is empty.");
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: "" });
  if (rows.length === 0) return fail(400, "validation", "No rows found in file.");
  if (rows.length > MAX_ROWS) return fail(400, "validation", `Too many rows (max ${MAX_ROWS} per import).`);

  const ctx = ctxFromLoad(loaded.project, auth.membership, auth.user.id);
  const { statuses, priorities, members, epics } = loaded;

  const created: string[] = [];
  const errors: { row: number; error: string }[] = [];
  const pendingLinks: { fromSerial: number; depKeys: string[] }[] = [];
  const serialByKey = new Map<string, string>(); // PREFIX-N → taskId (existing + new)
  let totalChars = 0;

  const existing = await db.task.findMany({ where: { projectId: id }, select: { id: true, serial: true } });
  for (const t of existing) serialByKey.set(`${loaded.project.key}-${t.serial}`, t.id);

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const rowNo = i + 2; // header row = 1
    try {
      const title = bounded(str(r["Task title"] ?? r["Title"]), MAX_TITLE_CHARS, "Task title");
      if (!title) throw new Error("Task title is required.");
      const epicName = bounded(str(r["Epic"]), MAX_SHORT_CHARS, "Epic");
      const epic = epicName ? findByName(epics, epicName) : undefined;
      if (epicName && !epic) throw new Error(`Unknown Epic "${epicName}". Create it first.`);
      // PHASE 11.1: old "Story"/"User Story"/"Parent story" columns are ignored.
      const statusName = bounded(str(r["Status"]), MAX_SHORT_CHARS, "Status") || "To Do";
      const status = findByName(statuses, statusName);
      if (!status) throw new Error(`Unknown Status "${statusName}".`);
      const priorityName = bounded(str(r["Priority"]), MAX_SHORT_CHARS, "Priority") || "Medium";
      const priority = findByName(priorities, priorityName);
      if (!priority) throw new Error(`Unknown Priority "${priorityName}".`);
      const assigneeName = bounded(str(r["Assignee"]), MAX_SHORT_CHARS, "Assignee");
      const assignee = assigneeName
        ? members.find((m) => m.name.toLowerCase() === assigneeName.toLowerCase() || m.username.toLowerCase() === assigneeName.toLowerCase())
        : undefined;
      if (assigneeName && !assignee) throw new Error(`Unknown Assignee "${assigneeName}".`);
      const testerName = bounded(str(r["Tested By"]), MAX_SHORT_CHARS, "Tested By");
      const tester = testerName
        ? members.find((m) => m.name.toLowerCase() === testerName.toLowerCase() || m.username.toLowerCase() === testerName.toLowerCase())
        : undefined;
      if (testerName && !tester) throw new Error(`Unknown Tested By "${testerName}".`);

      const description = bounded(str(r["Description"]), MAX_DESCRIPTION_CHARS, "Description");
      const gitBranch = bounded(str(r["Git Branch"]), MAX_SHORT_CHARS, "Git Branch");
      const remarks = bounded(str(r["Remarks"]), MAX_NOTE_CHARS, "Remarks");
      const feedback = bounded(str(r["Feedback"]), MAX_NOTE_CHARS, "Feedback");
      const dep = bounded(str(r["Dependency"]), MAX_NOTE_CHARS, "Dependency");
      const depKeys = dep ? dep.split(/[,;\s]+/).filter(Boolean) : [];
      if (depKeys.length > MAX_DEP_TOKENS) throw new Error(`Too many dependencies (max ${MAX_DEP_TOKENS}).`);
      totalChars += title.length + description.length + gitBranch.length + remarks.length + feedback.length + dep.length;
      if (totalChars > MAX_TOTAL_CHARS) throw new Error("File content is too large.");

      const task = await createTask(db, ctx, {
        title,
        description: description || undefined,
        estHours: num(r["Est. Hours"] ?? r["Est. Hrs"]),
        priorityId: priority.id,
        statusId: status.id,
        assigneeId: assignee?.userId ?? null,
        testedById: tester?.userId ?? null,
        // The table's own export uses "Start"/"End"; older sheets use the
        // canonical "Start Date"/"End Date" headers.
        startDate: str(r["Start Date"] ?? r["Start"]) || null,
        endDate: str(r["End Date"] ?? r["End"]) || null,
        gitBranch: gitBranch || null,
        epicId: epic?.id ?? null,
      });
      created.push(task.id);
      const fresh = await db.task.findUniqueOrThrow({ where: { id: task.id } });
      serialByKey.set(`${loaded.project.key}-${fresh.serial}`, task.id);

      if (remarks) {
        await db.comment.create({ data: { taskId: task.id, authorId: auth.user.id, kind: "remark", body: remarks } });
      }
      if (feedback) {
        await db.comment.create({ data: { taskId: task.id, authorId: auth.user.id, kind: "feedback", body: feedback } });
      }
      if (depKeys.length > 0) {
        pendingLinks.push({ fromSerial: fresh.serial, depKeys });
      }
    } catch (e) {
      errors.push({ row: rowNo, error: e instanceof Error ? e.message : "Failed" });
    }
  }

  let links = 0;
  for (const p of pendingLinks) {
    const fromId = serialByKey.get(`${loaded.project.key}-${p.fromSerial}`);
    if (!fromId) continue;
    for (const key of p.depKeys) {
      const toId = serialByKey.get(key.toUpperCase());
      if (toId && toId !== fromId) {
        try {
          await db.taskLink.create({ data: { fromId, toId, kind: "blocks" } });
          links++;
        } catch { /* duplicate */ }
      }
    }
  }

  return ok({ created: created.length, links, errors: errors.slice(0, 50), errorCount: errors.length });
}

import { EventEmitter } from "events";

export interface ProjectEvent {
  seq: number;
  projectId: string;
  type: string;
  payload: unknown;
  at: number;
}

/** Change request Step 5: server-wide events (sidebar list refresh without reload). */
export interface GlobalEvent {
  seq: number;
  type: string;
  payload: unknown;
  at: number;
}

const emitter = new EventEmitter();
emitter.setMaxListeners(200);
let seq = 0;

/** In-process pub/sub for realtime updates (single-process self-hosted scale). */
export function publish(projectId: string, type: string, payload: unknown): ProjectEvent {
  const evt: ProjectEvent = { seq: ++seq, projectId, type, payload, at: Date.now() };
  emitter.emit(`project:${projectId}`, evt);
  emitter.emit("project:*", evt);
  // Mirror onto the global stream so aggregate views (Dashboard) keep their
  // counts live with ONE connection instead of one EventSource per workspace.
  // The type is namespaced (`project:task_updated`) so existing global
  // subscribers that care about `projects_changed` are unaffected.
  const mirrored: GlobalEvent = {
    seq: evt.seq,
    type: `project:${type}`,
    payload:
      payload && typeof payload === "object"
        ? { projectId, ...(payload as Record<string, unknown>) }
        : { projectId, payload },
    at: evt.at,
  };
  emitter.emit("global", mirrored);
  return evt;
}

export function subscribe(projectId: string, cb: (e: ProjectEvent) => void): () => void {
  const key = `project:${projectId}`;
  emitter.on(key, cb);
  return () => emitter.off(key, cb);
}

/**
 * Step 5: the global (not project-scoped) stream. Published when a project
 * moves between the active and Completed lists so the sidebar can refresh
 * itself without a full page reload.
 */
export function publishGlobal(type: string, payload: unknown): GlobalEvent {
  const evt: GlobalEvent = { seq: ++seq, type, payload, at: Date.now() };
  emitter.emit("global", evt);
  return evt;
}

export function subscribeGlobal(cb: (e: GlobalEvent) => void): () => void {
  emitter.on("global", cb);
  return () => emitter.off("global", cb);
}

/** Project id carried by a global event, or null for a genuinely global one. */
export function globalEventProjectId(e: Pick<GlobalEvent, "type" | "payload">): string | null {
  const payload = e.payload;
  if (payload && typeof payload === "object" && "projectId" in payload) {
    const id = (payload as { projectId?: unknown }).projectId;
    if (typeof id === "string" && id.length > 0) return id;
  }
  return null;
}

/**
 * Tenant isolation for the global stream: a subscriber may only receive an
 * event for a project it is a member of. `allowedProjectIds` is null for a
 * Super Admin (all projects). Project-namespaced events without a projectId
 * are rejected instead of guessed.
 */
export function canReceiveGlobalEvent(
  e: Pick<GlobalEvent, "type" | "payload">,
  allowedProjectIds: Set<string> | null,
): boolean {
  const projectId = globalEventProjectId(e);
  if (projectId) return allowedProjectIds === null || allowedProjectIds.has(projectId);
  return !e.type.startsWith("project:");
}


export function currentSeq(): number {
  return seq;
}

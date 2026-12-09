import { requireUser } from "@/lib/api";
import { db } from "@/lib/db";
import { canReceiveGlobalEvent, currentSeq, subscribeGlobal } from "@/lib/events";
import { listProjectIdsForUser } from "@/lib/projectAccess";

/**
 * Step 5: server-wide SSE stream. Published events are rare (a project moving
 * between the active and Completed lists), so the sidebar subscribes here to
 * refresh itself without a full page reload.
 * GET /api/events → text/event-stream of {seq,type,payload}
 *
 * This is a USER-SCOPED stream: project events are filtered to the projects the
 * authenticated user belongs to, so the global stream cannot leak another
 * tenant's project ids, task ids or activity timing.
 */
export async function GET(req: Request) {
  const auth = await requireUser(req);
  if ("response" in auth) return auth.response;

  // Snapshot of the user's projects at connect time; refreshed periodically so
  // a membership change (add/remove) takes effect on a long-lived connection.
  let allowedProjectIds = await listProjectIdsForUser(db, auth.user.id, auth.user.isSuperAdmin);

  const stream = new ReadableStream({
    start(controller) {
      const enc = new TextEncoder();
      const send = (data: string) => {
        try {
          controller.enqueue(enc.encode(data));
        } catch { /* closed */ }
      };
      send(`: connected\n\n`);
      send(`data: ${JSON.stringify({ seq: currentSeq(), type: "hello" })}\n\n`);
      const off = subscribeGlobal((e) => {
        if (!canReceiveGlobalEvent(e, allowedProjectIds)) return;
        send(`data: ${JSON.stringify({ seq: e.seq, type: e.type, payload: e.payload })}\n\n`);
      });
      const beat = setInterval(() => send(`: ping\n\n`), 25000);
      const refresh = setInterval(async () => {
        try {
          allowedProjectIds = await listProjectIdsForUser(db, auth.user.id, auth.user.isSuperAdmin);
        } catch { /* keep the previous snapshot */ }
      }, 60_000);
      const close = () => {
        clearInterval(beat);
        clearInterval(refresh);
        off();
        try { controller.close(); } catch { /* already closed */ }
      };
      // best-effort cleanup if client disconnects
      req.signal.addEventListener("abort", close, { once: true });
      setTimeout(close, 5 * 60 * 1000); // recycle connection every 5 min
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

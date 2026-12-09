import type { PrismaClient } from "@prisma/client";

/**
 * Task dependency links are PROJECT-BOUND: both endpoints of a link must be
 * tasks of the same project. These helpers enforce that invariant in the query
 * itself, so a caller can never read or delete a link just by knowing a task id
 * from another project (BOLA/IDOR). Routes must use them instead of calling
 * `taskLink.findMany` / `deleteMany` with caller-supplied task ids directly.
 */

const LINK_INCLUDE = {
  from: { select: { id: true, serial: true, title: true, projectId: true } },
  to: { select: { id: true, serial: true, title: true, projectId: true } },
} as const;

/**
 * Links touching `taskId`, or `null` when `taskId` does not belong to
 * `projectId` (the caller should then answer 404 — never reveal that the task
 * exists in another project).
 */
export async function listTaskLinks(client: PrismaClient, projectId: string, taskId: string) {
  const task = await client.task.findFirst({
    where: { id: taskId, projectId },
    select: { id: true },
  });
  if (!task) return null;
  return client.taskLink.findMany({
    where: {
      // Keep BOTH sides inside the project so a legacy/corrupt cross-project
      // row can never leak a foreign task's id, serial or title.
      from: { projectId },
      to: { projectId },
      OR: [{ fromId: taskId }, { toId: taskId }],
    },
    include: LINK_INCLUDE,
  });
}

/**
 * Deletes the link `fromId -> toId`. Returns `null` when either task is not in
 * `projectId` (nothing is deleted), otherwise the number of removed rows.
 */
export async function deleteTaskLink(
  client: PrismaClient,
  projectId: string,
  fromId: string,
  toId: string,
): Promise<{ removed: number } | null> {
  const [from, to] = await Promise.all([
    client.task.findFirst({ where: { id: fromId, projectId }, select: { id: true } }),
    client.task.findFirst({ where: { id: toId, projectId }, select: { id: true } }),
  ]);
  if (!from || !to) return null;
  // Both ids are now proven to live in this project, and TaskLink is unique on
  // (fromId, toId), so this delete cannot reach another project's rows.
  const res = await client.taskLink.deleteMany({ where: { fromId, toId } });
  return { removed: res.count };
}

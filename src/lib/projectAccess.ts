import type { PrismaClient } from "@prisma/client";

/**
 * Project ids a user may receive realtime events for.
 *
 * Returns `null` for a Super Admin (all projects), else the set of project ids
 * the user is a member of. Used by the global SSE stream so it never forwards
 * another tenant's event metadata.
 */
export async function listProjectIdsForUser(
  client: PrismaClient,
  userId: string,
  isSuperAdmin: boolean,
): Promise<Set<string> | null> {
  if (isSuperAdmin) return null;
  const rows = await client.projectMember.findMany({
    where: { userId },
    select: { projectId: true },
  });
  return new Set(rows.map((r) => r.projectId));
}

import type { PrismaClient } from "@prisma/client";

/**
 * Tiny fixed-window, in-process rate limiter for unauthenticated auth routes.
 *
 * The app is designed to run as a single Node process (same assumption as the
 * in-process event bus in `src/lib/events.ts`), so a Map is enough there. On a
 * multi-instance/serverless deployment that per-process state is NOT shared, so
 * security-sensitive callers should use {@link rateLimitShared}, which keeps the
 * counters in the application database (SQLite or Turso/libSQL) and is atomic
 * across instances. No schema change is needed: the table is created lazily
 * with portable SQLite SQL.
 *
 * Keys are caller-defined (e.g. `forgot:id:<identifier>`). Expired buckets are
 * swept when a new key arrives; the map is capped so rotating identifiers
 * cannot grow memory without bound.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_KEYS = 10_000;
const buckets = new Map<string, Bucket>();

function makeRoom(now: number): void {
  if (buckets.size < MAX_KEYS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  // Still full: drop the oldest keys (Map preserves insertion order).
  while (buckets.size >= MAX_KEYS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export interface RateLimitResult {
  ok: boolean;
  /** How long until the caller may retry, in milliseconds (0 when allowed). */
  retryAfterMs: number;
}

/**
 * Count one attempt against `key`. Allows `limit` attempts per `windowMs`;
 * the next attempt inside the same window is rejected.
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  if (limit <= 0) return { ok: false, retryAfterMs: windowMs };
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    makeRoom(now);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterMs: 0 };
  }
  if (existing.count >= limit) {
    return { ok: false, retryAfterMs: Math.max(0, existing.resetAt - now) };
  }
  existing.count += 1;
  return { ok: true, retryAfterMs: 0 };
}

/** Clients whose shared counter table has already been created this process. */
const tableReady = new WeakSet<object>();

const CREATE_TABLE_SQL = `CREATE TABLE IF NOT EXISTS "RateLimitBucket" (
  "key" TEXT NOT NULL PRIMARY KEY,
  "count" INTEGER NOT NULL,
  "resetAt" INTEGER NOT NULL
)`;

const UPSERT_SQL = `INSERT INTO "RateLimitBucket" ("key", "count", "resetAt")
VALUES (?, 1, ?)
ON CONFLICT("key") DO UPDATE SET
  "count" = CASE WHEN "RateLimitBucket"."resetAt" <= ? THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
  "resetAt" = CASE WHEN "RateLimitBucket"."resetAt" <= ? THEN excluded."resetAt" ELSE "RateLimitBucket"."resetAt" END
RETURNING "count", "resetAt"`;

async function ensureTable(client: PrismaClient): Promise<void> {
  if (tableReady.has(client)) return;
  await client.$executeRawUnsafe(CREATE_TABLE_SQL);
  tableReady.add(client);
}

/**
 * Distributed fixed-window limiter backed by the application database.
 *
 * The counter update is a single atomic `INSERT … ON CONFLICT … RETURNING`, so
 * every process/instance increments the SAME row. Works with both adapters
 * (better-sqlite3 and libSQL/Turso) because it only uses portable SQLite SQL.
 *
 * The lazily created table is intentionally outside the Prisma schema so no
 * migration is required; callers should still fall back to {@link rateLimit}
 * if the database rejects the statement (e.g. read-only credentials).
 */
export async function rateLimitShared(
  client: PrismaClient,
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  if (limit <= 0) return { ok: false, retryAfterMs: windowMs };
  await ensureTable(client);
  const now = Date.now();
  const resetAt = now + windowMs;
  const rows = await client.$queryRawUnsafe<{ count: number | bigint; resetAt: number | bigint }[]>(
    UPSERT_SQL,
    key,
    resetAt,
    now,
    now,
  );
  const row = rows[0];
  if (!row) return { ok: true, retryAfterMs: 0 };
  const count = Number(row.count);
  const expiresAt = Number(row.resetAt);
  const result = count <= limit
    ? { ok: true, retryAfterMs: 0 }
    : { ok: false, retryAfterMs: Math.max(0, expiresAt - now) };
  // Opportunistic housekeeping so expired buckets cannot grow the table.
  if (Math.random() < 0.01) {
    await client
      .$executeRawUnsafe(`DELETE FROM "RateLimitBucket" WHERE "resetAt" < ?`, now - 24 * 60 * 60 * 1000)
      .catch(() => {});
  }
  return result;
}

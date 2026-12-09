-- Cross-instance rate-limit counters (see src/lib/rateLimit.ts).
-- IF NOT EXISTS keeps this migration safe on databases where the application
-- already created the table lazily at runtime.
CREATE TABLE IF NOT EXISTS "RateLimitBucket" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "count" INTEGER NOT NULL DEFAULT 1,
    "resetAt" BIGINT NOT NULL
);

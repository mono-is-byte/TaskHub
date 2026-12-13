/**
 * The session cookie name lives in its own module so the Proxy can read it
 * without pulling Prisma/password code into the request-before-render bundle.
 * `src/lib/auth.ts` re-exports it, so every existing import keeps working.
 */
export const COOKIE_NAME = "tt_session";

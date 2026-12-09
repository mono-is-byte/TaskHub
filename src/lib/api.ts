import type { User } from "@prisma/client";
import { COOKIE_NAME, getSessionUser } from "./auth";
import { db } from "./db";
import { getMembership, type Action, type Membership } from "./permissions";

export function ok(data: unknown, status = 200): Response {
  return Response.json({ data }, { status });
}

export function fail(status: number, code: string, message: string, details?: unknown): Response {
  return Response.json({ error: { code, message, details } }, { status });
}

/** Default error code for a domain failure status (used by `failureResponse`). */
function failureCode(status: number): string {
  if (status === 403) return "forbidden";
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  return "validation";
}

/** Turn a domain failure ({ status, error }) into the matching JSON error response. */
export function failureResponse(res: { status: number; error: string }): Response {
  return fail(res.status, failureCode(res.status), res.error);
}

/**
 * Turn an unexpected route failure (database/schema mismatch, connection loss,
 * …) into a clean JSON 500. Without this, such a failure produced an EMPTY 500
 * body — the calendar page then showed nothing at all, with no hint why. The
 * real error still reaches the server log.
 */
export function serverError(e: unknown, message = "The server could not complete this request."): Response {
  console.error("[api] unhandled route error:", e);
  return fail(500, "server_error", message);
}

export async function readJson<T>(req: Request, maxBytes = DEFAULT_JSON_BODY_LIMIT): Promise<{ value?: T; error?: Response }> {
  const declared = Number(req.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return { error: fail(413, "payload_too_large", "Request body is too large.") };
  }
  let text: string;
  try {
    if (!req.body) {
      text = "";
    } else {
      // Stream with a running byte counter: a chunked body cannot make the
      // server buffer an unbounded payload before the limit is checked.
      const reader = req.body.getReader();
      const decoder = new TextDecoder();
      let total = 0;
      let out = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          return { error: fail(413, "payload_too_large", "Request body is too large.") };
        }
        out += decoder.decode(value, { stream: true });
      }
      text = out + decoder.decode();
    }
  } catch {
    return { error: fail(400, "bad_json", "Request body must be valid JSON.") };
  }
  try {
    return { value: JSON.parse(text) as T };
  } catch {
    return { error: fail(400, "bad_json", "Request body must be valid JSON.") };
  }
}

/**
 * Application-level JSON body cap (1 MB). Framework/proxy limits vary between
 * deployments, so every JSON endpoint enforces its own bound. Routes with
 * larger legitimate payloads can pass a bigger limit to `readJson`.
 */
export const DEFAULT_JSON_BODY_LIMIT = 1_000_000;


function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

export function tokenFromRequest(req: Request): string | null {
  return parseCookies(req.headers.get("cookie"))[COOKIE_NAME] ?? null;
}

/**
 * Client IP for audit rows and rate limits.
 *
 * `x-forwarded-for` is caller-controlled unless a trusted reverse proxy
 * OVERWRITES it. Only trust it when the deployment opts in
 * (`TRUST_PROXY_HEADERS=1`) or on Vercel, which sets the header itself.
 * Otherwise fall back to "local" instead of accepting a spoofable value.
 */
export function clientIp(req: Request): string {
  const trustProxy = process.env.TRUST_PROXY_HEADERS === "1" || process.env.VERCEL === "1";
  if (trustProxy) {
    const fwd = req.headers.get("x-forwarded-for");
    if (fwd) return fwd.split(",")[0].trim();
    const real = req.headers.get("x-real-ip");
    if (real) return real.trim();
  }
  return "local";
}

/**
 * Canonical external origin(s) for CSRF checks, e.g.
 * `APP_ORIGINS="https://tasks.example.com,https://tasks.example.org"`.
 * When configured, mutations must carry an Origin/Referer matching one of them
 * (fail closed). Without it the older host-header comparison is kept so local
 * development and tests need no configuration.
 */
function canonicalOrigins(): string[] {
  const raw = process.env.APP_ORIGINS ?? process.env.APP_ORIGIN ?? "";
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const value = part.trim();
    if (!value) continue;
    try {
      out.push(new URL(value).origin);
    } catch { /* ignore malformed entries */ }
  }
  return out;
}

/** CSRF: for cookie-authenticated mutations, require same-origin Origin/Referer. */
function checkSameOrigin(req: Request): boolean {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return true;
  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const allowed = canonicalOrigins();
  if (allowed.length > 0) {
    const candidate = origin ?? referer;
    // Fail closed: a browser mutation must state its origin, and it must match
    // the configured canonical origin — never a spoofable Host header.
    if (!candidate) return false;
    try {
      return allowed.includes(new URL(candidate).origin);
    } catch {
      return false;
    }
  }
  const host = req.headers.get("host") ?? req.headers.get("x-forwarded-host");
  if (!origin && !referer) return true; // non-browser client (curl, tests)
  if (!host) return true;
  const same = (url: string) => {
    try {
      return new URL(url).host === host;
    } catch {
      return false;
    }
  };
  if (origin && !same(origin)) return false;
  if (!origin && referer && !same(referer)) return false;
  return true;
}

export async function requireUser(req: Request): Promise<{ user: User; sessionId: string } | { response: Response }> {
  if (!checkSameOrigin(req)) return { response: fail(403, "csrf", "Cross-origin request blocked.") };
  const token = tokenFromRequest(req);
  const su = await getSessionUser(db, token);
  if (!su) return { response: fail(401, "unauthorized", "Login required.") };
  return su;
}

export async function requireMember(
  req: Request,
  projectId: string,
  action: Action,
): Promise<{ user: User; sessionId: string; membership: Membership } | { response: Response }> {
  const auth = await requireUser(req);
  if ("response" in auth) return auth;
  const membership = await getMembership(db, auth.user.id, auth.user.isSuperAdmin, projectId);
  if (!membership) return { response: fail(403, "forbidden", "No access to this project.") };
  if (!membership.perms[action]) return { response: fail(403, "forbidden", `Role "${membership.roleName}" cannot ${action}.`) };
  return { ...auth, membership };
}

export async function requireAdmin(req: Request): Promise<{ user: User; sessionId: string } | { response: Response }> {
  const auth = await requireUser(req);
  if ("response" in auth) return auth;
  if (!auth.user.isSuperAdmin) return { response: fail(403, "forbidden", "Super Admin only.") };
  return auth;
}

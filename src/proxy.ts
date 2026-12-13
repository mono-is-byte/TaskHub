import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME } from "./lib/sessionCookie";

/**
 * The dashboard owns `/`, and it lives inside the authenticated `(app)` shell.
 * Search engines (and anyone with a bookmark) therefore used to land on
 * `/login` and never saw what TaskHub is.
 *
 * This proxy keeps every existing behaviour intact:
 *  - signed in  → `/` renders the dashboard exactly as before
 *  - signed out → `/` is REWRITTEN to the public landing page, so the URL stays
 *    `/` (one canonical address, no redirect hop for crawlers)
 *  - `/welcome` is only the landing route; a signed-in visitor who asks for it
 *    directly is sent back to the dashboard
 *
 * It only reads the cookie's presence (never validates it), so no database work
 * happens before render — a stale cookie simply falls through to the dashboard,
 * which already redirects expired sessions to `/login`.
 */
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.has(COOKIE_NAME);
  const { pathname } = request.nextUrl;

  if (pathname === "/" && !signedIn) {
    return NextResponse.rewrite(new URL("/welcome", request.url));
  }
  if (pathname === "/welcome" && signedIn) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/welcome"],
};

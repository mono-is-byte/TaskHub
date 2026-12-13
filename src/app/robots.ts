import type { MetadataRoute } from "next";

/** Canonical public origin; `APP_URL` is set per environment (falls back to localhost). */
const SITE_URL = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/**
 * The workspace lives behind authentication, so only the public entry points are
 * crawlable. Indexing /p/*, /admin/* or /api/* would just add noise, or expose
 * URLs crawlers can only ever see as a redirect-to-login. `/welcome` is the
 * landing page's own route (served at `/`), so it stays out of the index to keep
 * exactly one canonical address.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/p/",
          "/welcome",
          "/calendar",
          "/users",
          "/profile",
          "/change-password",
          "/no-access",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

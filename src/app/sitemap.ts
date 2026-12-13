import type { MetadataRoute } from "next";

/** Canonical public origin; `APP_URL` is set per environment (falls back to localhost). */
const SITE_URL = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

/**
 * Only public pages belong here. `/` is the landing page for signed-out
 * visitors (signed-in users get the dashboard at the same URL). Every other
 * route needs a session, so it is not listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}

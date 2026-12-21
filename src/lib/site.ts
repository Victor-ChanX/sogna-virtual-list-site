/**
 * Where the site is published. Canonical links, alternate-language links,
 * the sitemap, robots.txt, llms.txt and share cards all need absolute URLs.
 *
 * Set VITE_SITE_URL at build time if the site lives somewhere else.
 */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL ?? "https://sogna.dev").replace(/\/+$/, "");

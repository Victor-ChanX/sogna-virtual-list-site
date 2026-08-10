export type Lang = "en" | "zh";

/** Pick the string for the active language. */
export function t(lang: Lang, en: string, zh: string): string {
  return lang === "zh" ? zh : en;
}

/** Route prefix for a language. Each language is its own static page, so the
 * generated HTML is fully translated (good for search engines and for readers
 * who land with JS disabled). */
export function langHref(lang: Lang, hash = ""): string {
  return (lang === "zh" ? "/zh/" : "/") + hash;
}

export const GITHUB_URL = "https://github.com/Victor-ChanX/sogna-virtual-list";
export const SITE_REPO_URL =
  "https://github.com/Victor-ChanX/sogna-virtual-list-site";
export const NPM_URL = "https://www.npmjs.com/package/sogna-virtual-list";

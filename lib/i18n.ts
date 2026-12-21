export type Lang = "en" | "zh";

/** Pick the string for the active language. */
export function t(lang: Lang, en: string, zh: string): string {
  return lang === "zh" ? zh : en;
}

/** Route of a language's page. Each language is its own static page, so the
 * generated HTML is fully translated (good for search engines and for readers
 * who land with JS disabled). `next/link` adds the base path. */
export function langHref(lang: Lang): string {
  return lang === "zh" ? "/zh/" : "/";
}

/** The deploy prefix (GitHub Pages serves the site under /<repository>/),
 * for the few URLs that do not go through `next/link`. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const REPO = "https://github.com/Victor-ChanX/sogna-virtual-list";

export const GITHUB_URL = REPO;
export const NPM_URL = "https://www.npmjs.com/package/sogna-virtual-list";

/** The README is the API reference; the site does not duplicate it. */
export function docsUrl(lang: Lang): string {
  return lang === "zh" ? `${REPO}/blob/main/README.zh-CN.md` : `${REPO}#readme`;
}

export function comparisonUrl(lang: Lang): string {
  return `${REPO}/blob/main/docs/comparison${lang === "zh" ? ".zh-CN" : ""}.md`;
}

export type Lang = "en" | "zh";

/** A string in both languages: [English, 中文]. */
export type Text = readonly [en: string, zh: string];

/** Pick the string for the active language. */
export function t(lang: Lang, en: string, zh: string): string {
  return lang === "zh" ? zh : en;
}

export function pick(lang: Lang, text: Text): string {
  return lang === "zh" ? text[1] : text[0];
}

/** The site path of a page in a language. English lives at the root,
 * Chinese under /zh. */
export function pathFor(lang: Lang, path: string): string {
  const clean = path.replace(/^\/+/, "");

  return lang === "zh" ? `/zh/${clean}` : `/${clean}`;
}

const REPO = "https://github.com/Victor-ChanX/sogna-virtual-list";

export const GITHUB_URL = REPO;
export const NPM_URL = "https://www.npmjs.com/package/sogna-virtual-list";
export const CHANGELOG_URL = `${REPO}/blob/main/CHANGELOG.md`;

export function comparisonUrl(lang: Lang): string {
  return `${REPO}/blob/main/docs/comparison${lang === "zh" ? ".zh-CN" : ""}.md`;
}

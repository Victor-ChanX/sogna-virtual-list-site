import { PAGES, pageByPath } from "../content";

import { GITHUB_URL, pathFor, pick, t, type Lang } from "./i18n";
import { LIBRARY_VERSION } from "./library";
import { SITE_URL } from "./site";

export const LANGS: Lang[] = ["en", "zh"];

/** Every prerendered page: the home page and each documentation page. */
export const PAGE_PATHS: string[] = ["", ...PAGES.map((page) => page.path)];

export interface PageMeta {
  lang: Lang;
  path: string;
  title: string;
  description: string;
  /** Absolute URL of this page. */
  url: string;
  /** Absolute URL of this page in each language. */
  alternates: Record<Lang, string>;
  image: string;
  /** Pages that should not be indexed, such as the 404 page. */
  noindex: boolean;
}

const HOME: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "sogna-virtual-list — the React virtual list for chat",
    description:
      "A React virtual list for chat and AI conversations. Replies stream in, history loads above, old messages go — and the message being read stays exactly where it is. MIT licensed.",
  },
  zh: {
    title: "sogna-virtual-list — 为聊天打造的 React 虚拟列表",
    description:
      "为聊天和 AI 对话打造的 React 虚拟列表。回复不断流入，历史在上方加载，旧消息被删除——而正在被阅读的那条消息始终停在原处。MIT 许可。",
  },
};

export const absolute = (path: string) => `${SITE_URL}${path}`;

/** Title, description and links for a page, or null if there is no such page. */
export function pageMeta(lang: Lang, path: string): PageMeta | null {
  const page = path === "" ? null : pageByPath(path);
  if (path !== "" && !page) return null;

  return {
    lang,
    path,
    title: page ? `${pick(lang, page.title)} — sogna-virtual-list` : HOME[lang].title,
    description: page ? pick(lang, page.description) : HOME[lang].description,
    url: absolute(pathFor(lang, path)),
    alternates: { en: absolute(pathFor("en", path)), zh: absolute(pathFor("zh", path)) },
    image: absolute(`/og-${lang}.png`),
    noindex: false,
  };
}

export function notFoundMeta(lang: Lang): PageMeta {
  return {
    lang,
    path: "404",
    title: t(lang, "Page not found — sogna-virtual-list", "页面不存在 — sogna-virtual-list"),
    description: HOME[lang].description,
    url: absolute("/404.html"),
    alternates: { en: absolute("/"), zh: absolute("/zh/") },
    image: absolute(`/og-${lang}.png`),
    noindex: true,
  };
}

const escape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** What the library is, for search engines: schema.org SoftwareSourceCode. */
function structuredData(meta: PageMeta): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: "sogna-virtual-list",
    description: meta.description,
    url: absolute(pathFor(meta.lang, "")),
    codeRepository: GITHUB_URL,
    programmingLanguage: "TypeScript",
    runtimePlatform: "React",
    license: "https://opensource.org/licenses/MIT",
    version: LIBRARY_VERSION,
    inLanguage: meta.lang === "zh" ? "zh-CN" : "en",
    author: { "@type": "Person", name: "Victor Chan" },
  };

  return `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`;
}

/** The `<head>` tags of a prerendered page. */
export function headTags(meta: PageMeta): string {
  const locale = meta.lang === "zh" ? "zh_CN" : "en_US";
  const tags = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}" />`,
    meta.noindex
      ? `<meta name="robots" content="noindex" />`
      : `<link rel="canonical" href="${meta.url}" />`,
    ...(meta.noindex
      ? []
      : [
          `<link rel="alternate" hreflang="en" href="${meta.alternates.en}" />`,
          `<link rel="alternate" hreflang="zh-CN" href="${meta.alternates.zh}" />`,
          `<link rel="alternate" hreflang="x-default" href="${meta.alternates.en}" />`,
        ]),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="sogna-virtual-list" />`,
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    `<meta property="og:url" content="${meta.url}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:locale" content="${locale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(meta.title)}" />`,
    `<meta name="twitter:description" content="${escape(meta.description)}" />`,
    `<meta name="twitter:image" content="${meta.image}" />`,
    ...(meta.path === "" ? [structuredData(meta)] : []),
  ];

  return tags.join("\n    ");
}

/** The site map, with each page's other-language version. */
export function sitemap(lastModified: string): string {
  const entries = PAGE_PATHS.flatMap((path) =>
    LANGS.map((lang) => {
      const meta = pageMeta(lang, path)!;

      return [
        "  <url>",
        `    <loc>${meta.url}</loc>`,
        `    <lastmod>${lastModified}</lastmod>`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${meta.alternates.en}" />`,
        `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${meta.alternates.zh}" />`,
        "  </url>",
      ].join("\n");
    }),
  );

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

export function robots(): string {
  // Everyone, AI crawlers included, may read the whole site.
  return ["User-agent: *", "Allow: /", "", `Sitemap: ${absolute("/sitemap.xml")}`, ""].join("\n");
}

/** llms.txt (llmstxt.org): what the library is and where everything is. */
export function llmsTxt(): string {
  const link = (path: string) => {
    const meta = pageMeta("en", path)!;
    const page = pageByPath(path)!;

    return `- [${pick("en", page.title)}](${meta.url}): ${pick("en", page.description)}`;
  };
  const docs = PAGES.filter((page) => !page.path.startsWith("examples/")).map((page) => link(page.path));
  const examples = PAGES.filter((page) => page.path.startsWith("examples/")).map((page) => link(page.path));

  return [
    "# sogna-virtual-list",
    "",
    "> A React virtual list for chat and AI conversations. Replies stream in, older messages load above, old ones are trimmed, and the message being read stays exactly where it is. MIT licensed, React 18 and 19, no other runtime dependencies.",
    "",
    `Version ${LIBRARY_VERSION}. Install with \`npm install sogna-virtual-list\`. The component is \`SognaVirtualList\`; scroll behavior after a data change is described with a \`scrollModifier\` ("prepend", "remove-from-start", { type: "items-change" }, ...). Test helpers are imported from \`sogna-virtual-list/testing\`. Every page also exists in Chinese under /zh/.`,
    "",
    "## Docs",
    "",
    ...docs,
    "",
    "## Examples",
    "",
    "Each example page has a live demo and its code.",
    "",
    ...examples,
    "",
    "## Optional",
    "",
    `- [Full documentation in one file](${absolute("/llms-full.txt")}): the complete README with every prop and method`,
    `- [Source code](${GITHUB_URL})`,
    `- [Changelog](${GITHUB_URL}/blob/main/CHANGELOG.md)`,
    "",
  ].join("\n");
}

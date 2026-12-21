import { useEffect, useMemo, useState } from "react";
import { Marked } from "marked";

import { highlightCode } from "./components/CodeBlock";
import { GITHUB_URL, t, type Lang } from "./lib/i18n";
import { LIBRARY_VERSION } from "./lib/library";
import readmeEn from "../node_modules/sogna-virtual-list/README.md?raw";
import readmeZh from "../node_modules/sogna-virtual-list/README.zh-CN.md?raw";

const readme = (lang: Lang) => (lang === "zh" ? readmeZh : readmeEn);

interface Heading {
  id: string;
  text: string;
}

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/**
 * The README is written for GitHub. Drop what the site already shows (the
 * title, the language switcher, the badges) and point relative links at the
 * repository.
 */
function prepare(markdown: string): string {
  const lines = markdown.split("\n");
  const firstSection = lines.findIndex((line) => line.startsWith("## "));
  const intro = lines
    .slice(1, firstSection)
    .filter((line) => !/^\s*(\*\*|\[!\[|\[English|English|\[简体中文)/.test(line.trim()) && !line.includes("](./README"));

  // Sections for people working on the library itself, not with it.
  const maintainerOnly = /^## (Development|Publishing|开发|发布)\s*$/;
  const sections = lines
    .slice(firstSection)
    .join("\n")
    .split(/\n(?=## )/)
    .filter((section) => !maintainerOnly.test(section.split("\n")[0] ?? ""));

  return [...intro, ...sections]
    .join("\n")
    .replace(/\]\(\.\/([^)]+)\)/g, `](${GITHUB_URL}/blob/main/$1)`);
}

function render(markdown: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const id = slug(text);
        if (depth === 2) headings.push({ id, text: text.replace(/<[^>]+>/g, "") });

        return `<h${depth} id="${id}">${text}</h${depth}>`;
      },
      code({ text, lang }) {
        const language = (lang ?? "").trim();
        const label = language === "bash" ? "Terminal" : language || "text";

        return (
          `<figure class="code-block"><figcaption class="code-block-header"><span>${label}</span></figcaption>` +
          `<pre><code>${highlightCode(text, language)}</code></pre></figure>`
        );
      },
    },
  });

  return { html: marked.parse(prepare(markdown), { async: false }), headings };
}

export function ApiPage({ lang }: { lang: Lang }) {
  const { html, headings } = useMemo(() => render(readme(lang)), [lang]);
  const [active, setActive] = useState<string | null>(null);

  // Highlight the section the reader is in.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );

    for (const heading of headings) {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [headings]);

  return (
    <div className="page-with-rail">
      <div>
        <header className="page-header">
          <p className="page-section-label">{t(lang, "Getting started", "开始")}</p>
          <h1 className="page-title">{t(lang, "API reference", "API 参考")}</h1>
          <p className="page-description">
            {t(
              lang,
              `Rendered from the README inside the installed package, version ${LIBRARY_VERSION}, so it always matches the code running on this site.`,
              `内容来自已安装 npm 包（版本 ${LIBRARY_VERSION}）中附带的 README，因此始终与本站运行的代码一致。`,
            )}
          </p>
        </header>
        <div className="markdown" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <nav className="toc" aria-label={t(lang, "On this page", "本页内容")}>
        <h2>{t(lang, "On this page", "本页内容")}</h2>
        <ol>
          {headings.map((heading) => (
            <li key={heading.id}>
              <a href={`#${heading.id}`} className={active === heading.id ? "active" : undefined}>
                {heading.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

import { useState } from "react";
import { Link } from "react-router";

import { ChatDemo } from "./components/ChatDemo";
import { CodeBlock } from "./components/CodeBlock";
import { CODE_QUICK_START, pageByPath, type PageDef } from "./content";
import { CHANGELOG_URL, GITHUB_URL, NPM_URL, comparisonUrl, pathFor, pick, t, type Lang } from "./lib/i18n";
import { LIBRARY_VERSION } from "./lib/library";

const INSTALL = "npm install sogna-virtual-list";

/** The example pages the home page introduces, in reading order. */
const FEATURED = [
  "examples/streaming",
  "examples/history",
  "examples/trimming",
  "examples/day-separators",
  "examples/window",
  "examples/jump",
]
  .map(pageByPath)
  .filter((page): page is PageDef => page !== undefined);

type Cell = string | readonly [en: string, zh: string];

/**
 * The comparison, condensed from docs/comparison.md in the library repo.
 * Claims about other libraries come from their own docs (checked 2026-12-21);
 * sizes were measured the same way for all of them.
 */
const LIBRARIES = ["sogna-virtual-list", "react-virtuoso", "Virtuoso Message List", "TanStack Virtual", "virtua", "react-window"];

const COMPARISON: { label: readonly [string, string]; cells: Cell[] }[] = [
  {
    label: ["License", "许可"],
    cells: ["MIT", "MIT", ["Commercial", "商业授权"], "MIT", "MIT", "MIT"],
  },
  {
    label: ["Frameworks", "框架"],
    cells: [
      "React",
      "React",
      "React",
      ["React, Vue, Svelte, Solid, Lit, Angular", "React、Vue、Svelte、Solid、Lit、Angular"],
      ["React, Vue, Solid, Svelte, Angular", "React、Vue、Solid、Svelte、Angular"],
      "React",
    ],
  },
  {
    label: ["Follow a streaming reply", "跟随流式回复"],
    cells: [["Built in", "内置"], "followOutput", ["Built in", "内置"], ["Chat guide (headless)", "聊天指南（无头）"], "—", "—"],
  },
  {
    label: ["Load history without a jump", "加载历史不跳动"],
    cells: [["Built in", "内置"], "firstItemIndex", ["Built in", "内置"], ["Chat guide (headless)", "聊天指南（无头）"], "shift", "—"],
  },
  {
    label: ["Sticky group headers", "吸顶分组标题"],
    cells: [["Yes", "支持"], "GroupedVirtuoso", "—", "—", "—", "—"],
  },
  {
    label: ["Grids, tables, horizontal", "网格、表格、横向"],
    cells: [["No", "不支持"], ["All three", "都支持"], "—", ["All three", "都支持"], ["Grid, horizontal", "网格、横向"], ["Grid", "网格"]],
  },
  {
    label: ["Size, min + gzip", "体积（压缩 + gzip）"],
    cells: ["8.7 kB", "21.2 kB", "27.2 kB", "13.1 kB", "4.1 kB", "6.9 kB"],
  },
];

function ComparisonTable({ lang }: { lang: Lang }) {
  const cell = (value: Cell) => (typeof value === "string" ? value : pick(lang, value));

  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label={t(lang, "Comparison table", "对比表")}>
      <table className="compare-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">{t(lang, "Feature", "特性")}</span>
            </th>
            {LIBRARIES.map((name, index) => (
              <th scope="col" key={name} className={index === 0 ? "ours" : undefined}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row) => (
            <tr key={row.label[0]}>
              <th scope="row">{pick(lang, row.label)}</th>
              {row.cells.map((value, index) => (
                <td key={index} className={index === 0 ? "ours" : undefined}>
                  {cell(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InstallLine({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="install-line">
      <code>{INSTALL}</code>
      <button
        type="button"
        className="btn btn-text"
        onClick={() => {
          void navigator.clipboard.writeText(INSTALL).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? t(lang, "Copied", "已复制") : t(lang, "Copy", "复制")}
      </button>
    </div>
  );
}

export function HomePage({ lang }: { lang: Lang }) {
  const tt = (en: string, zh: string) => t(lang, en, zh);

  const facts = [
    tt("MIT license", "MIT 许可"),
    tt("React 18 and 19", "支持 React 18 与 19"),
    tt("8.7 kB gzipped", "gzip 后 8.7 kB"),
    tt("No other dependencies", "无其他依赖"),
    tt("Tested in Chromium, Firefox and WebKit", "在 Chromium、Firefox、WebKit 中测试"),
  ];

  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-hero-inner">
          <div className="home-hero-copy">
            <h1>{tt("The React virtual list for chat", "为聊天打造的 React 虚拟列表")}</h1>
            <p className="home-lede">
              {tt(
                "Replies stream in, older messages load above, old ones are removed — and the message your reader is looking at stays exactly where it is. Built for chat apps and AI assistants.",
                "回复不断流入，更早的消息在上方加载，旧消息被删除——而读者正在看的那条消息始终停在原处。为聊天应用和 AI 助手而做。",
              )}
            </p>
            <div className="home-ctas">
              <Link className="btn btn-filled" to={pathFor(lang, "docs")}>
                {tt("Get started", "开始使用")}
              </Link>
              <Link className="btn btn-tonal" to={pathFor(lang, "examples/streaming")}>
                {tt("See the examples", "查看示例")}
              </Link>
              <a className="btn btn-outlined" href={GITHUB_URL}>
                GitHub
              </a>
            </div>
            <InstallLine lang={lang} />
            <ul className="home-facts" aria-label={tt("At a glance", "概览")}>
              {facts.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
          </div>
          <div className="home-hero-demo">
            <ChatDemo lang={lang} actions={["stream", "history", "jump"]} autoStream />
            <p className="home-demo-note">
              {tt(
                "This is the library running. Scroll up while the reply streams: the highlighted message is your place, and the log measures how far it moved.",
                "这就是库本身在运行。在回复输出时向上滚动：高亮的是你的阅读位置，下方记录会测量它移动了多少。",
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-features">
        <h2 id="home-features">{tt("What it handles for you", "它替你处理的事")}</h2>
        <p className="home-section-lede">
          {tt(
            "Each of these is one prop or one scroll modifier, not scroll code you write and debug. Each has a live example.",
            "每一项都只是一个 prop 或一个滚动修饰符，而不是需要你自己编写和调试的滚动代码。每一项都有在线示例。",
          )}
        </p>
        <div className="feature-grid">
          {FEATURED.map((page) => (
            <Link key={page.path} className="feature-card" to={pathFor(lang, page.path)}>
              <h3>{pick(lang, page.title)}</h3>
              <p>{pick(lang, page.description)}</p>
              <span className="feature-link">{tt("Open the example", "打开示例")}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-compare">
        <h2 id="home-compare">{tt("How it compares", "与其他方案对比")}</h2>
        <p className="home-section-lede">
          {tt(
            "Where this library sits among the virtual lists React developers usually consider. “—” means the library's documentation does not mention it.",
            "这个库在 React 开发者常用的虚拟列表中处于什么位置。“—” 表示该库的文档中没有提到。",
          )}
        </p>
        <ComparisonTable lang={lang} />
        <p className="home-table-note">
          {tt(
            "Checked against each library's own documentation on 21 December 2026. Sizes are the main entry bundled alone with esbuild, React excluded.",
            "依据各库自己的文档核对，时间为 2026 年 12 月 21 日。体积为用 esbuild 单独打包主入口（不含 React）的结果。",
          )}{" "}
          <a href={comparisonUrl(lang)}>{tt("Full comparison, with sources and method", "完整对比，含来源与测量方法")}</a>
        </p>
      </section>

      <section className="home-section home-split">
        <div className="home-split-main">
          <h2>{tt("Quick start", "快速开始")}</h2>
          <p className="home-section-lede">
            {tt(
              "Give the list a height, a stable key and a component for one message. A bottom-up flow opens on the latest message.",
              "给列表一个高度、一个稳定的 key 和渲染一条消息的组件。从下往上的排列会直接停在最新一条消息。",
            )}
          </p>
          <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_QUICK_START} />
          <p>
            <Link to={pathFor(lang, "docs")}>{tt("Read the introduction", "阅读简介")}</Link>
            {" · "}
            <Link to={pathFor(lang, "api")}>{tt("API reference", "API 参考")}</Link>
          </p>
        </div>
        <div className="home-fit">
          <h2>{tt("Is it the right list for you?", "它适合你吗？")}</h2>
          <h3>{tt("A good fit when", "适合的情况")}</h3>
          <ul>
            <li>{tt("you are building a chat, an AI assistant, a support inbox or a live feed in React", "你在用 React 做聊天、AI 助手、客服收件箱或实时信息流")}</li>
            <li>{tt("you want streaming, history loading and trimming to work without writing scroll code", "你希望流式输出、加载历史、删除旧消息都直接可用，不用自己写滚动代码")}</li>
            <li>{tt("you need an MIT license", "你需要 MIT 许可")}</li>
          </ul>
          <h3>{tt("Look elsewhere when", "不适合的情况")}</h3>
          <ul>
            <li>{tt("you need grids, tables or horizontal lists", "你需要网格、表格或横向列表")}</li>
            <li>{tt("you use a framework other than React", "你用的不是 React")}</li>
            <li>{tt("a list of a hundred thousand items changes on every streamed token", "十万条的列表需要在每个流式 token 时更新")}</li>
            <li>{tt("you need a library with years of production use — this one is young", "你需要经过多年生产检验的库——这个库还很年轻")}</li>
          </ul>
        </div>
      </section>

      <footer className="home-footer">
        <p>
          {tt(
            `sogna-virtual-list ${LIBRARY_VERSION}. MIT licensed. Some engine primitives are adapted from react-virtuoso, also MIT.`,
            `sogna-virtual-list ${LIBRARY_VERSION}。MIT 许可。部分引擎基础实现改编自同为 MIT 许可的 react-virtuoso。`,
          )}
        </p>
        <nav aria-label={tt("Project links", "项目链接")}>
          <a href={GITHUB_URL}>GitHub</a>
          <a href={NPM_URL}>npm</a>
          <a href={CHANGELOG_URL}>{tt("Changelog", "更新日志")}</a>
        </nav>
      </footer>
    </div>
  );
}

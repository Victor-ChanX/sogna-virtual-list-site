import { useState, type ReactNode } from "react";
import { Link } from "react-router";

import { ChatDemo } from "./components/ChatDemo";
import { DaySeparatorDemo, JumpDemo, LargeListDemo, PanelDemo } from "./components/Demos";
import { highlightCode } from "./components/CodeBlock";
import { CHANGELOG_URL, GITHUB_URL, NPM_URL, comparisonUrl, pathFor, pick, t, type Lang } from "./lib/i18n";
import { LIBRARY_VERSION } from "./lib/library";

const INSTALL = "npm install sogna-virtual-list";

type Text = readonly [en: string, zh: string];
type Cell = string | Text;

// ---------------------------------------------------------------- comparison

/**
 * Condensed from docs/comparison.md in the library repository. Claims about
 * other libraries come from their own documentation (checked 2026-12-21);
 * sizes were measured the same way for all six.
 */
const LIBRARIES = ["sogna-virtual-list", "react-virtuoso", "Virtuoso Message List", "TanStack Virtual", "virtua", "react-window"];

const COMPARISON: { label: Text; cells: Cell[] }[] = [
  { label: ["License", "许可"], cells: ["MIT", "MIT", ["Commercial", "商业授权"], "MIT", "MIT", "MIT"] },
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
  { label: ["Sticky group headers", "吸顶分组标题"], cells: [["Yes", "支持"], "GroupedVirtuoso", "—", "—", "—", "—"] },
  {
    label: ["Grids, tables, horizontal", "网格、表格、横向"],
    cells: [["No", "不支持"], ["All three", "都支持"], "—", ["All three", "都支持"], ["Grid, horizontal", "网格、横向"], ["Grid", "网格"]],
  },
  { label: ["Size, min + gzip", "体积（压缩 + gzip）"], cells: ["8.7 kB", "21.2 kB", "27.2 kB", "13.1 kB", "4.1 kB", "6.9 kB"] },
];

function ComparisonTable({ lang }: { lang: Lang }) {
  const cell = (value: Cell) => (typeof value === "string" ? value : pick(lang, value));

  return (
    <div className="table-card" tabIndex={0} role="region" aria-label={t(lang, "Comparison table", "对比表")}>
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

// ---------------------------------------------------------------- pieces

function InstallLine({ lang }: { lang: Lang }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="install-line">
      <code>
        <span aria-hidden="true">$ </span>
        {INSTALL}
      </code>
      <button
        type="button"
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

/** A short code sample, highlighted, without the copy chrome of CodeBlock. */
function Snippet({ code }: { code: string }) {
  return (
    <pre className="snippet">
      <code dangerouslySetInnerHTML={{ __html: highlightCode(code, "tsx") }} />
    </pre>
  );
}

/**
 * One scene, in the manner of glot.com: a single giant word, then what it
 * means, beside the thing itself running.
 */
function Scene({
  word,
  title,
  text,
  link,
  demo,
  flip = false,
}: {
  word: string;
  title: string;
  text: string;
  link: ReactNode;
  demo: ReactNode;
  flip?: boolean;
}) {
  return (
    <section className={flip ? "scene flip" : "scene"}>
      <p className="scene-word" aria-hidden="true">
        {word}
      </p>
      <div className="scene-body">
        <div className="scene-copy">
          <h2>{title}</h2>
          <p>{text}</p>
          {link}
        </div>
        <div className="scene-demo">{demo}</div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- page

export function HomePage({ lang }: { lang: Lang }) {
  const tt = (en: string, zh: string) => t(lang, en, zh);
  const exampleLink = (path: string) => (
    <Link className="text-link" to={pathFor(lang, path)}>
      {tt("See the example and its code", "查看示例与代码")}
    </Link>
  );

  return (
    <div className="home">
      {/* ------------------------------------------------ hero */}
      <section className="hero">
        <h1>
          {tt("The chat moves.", "聊天在动，")}
          <br />
          {tt("Your place doesn’t.", "你读到的地方不动。")}
        </h1>
        <p className="hero-lede">
          {tt(
            "A React virtual list for chat and AI conversations. Replies stream in, history loads above, old messages go — and the message being read stays exactly where it is.",
            "为聊天和 AI 对话打造的 React 虚拟列表。回复不断流入，历史在上方加载，旧消息被删除——而正在被阅读的那条消息，始终停在原处。",
          )}
        </p>
        <div className="hero-actions">
          <Link className="btn btn-filled" to={pathFor(lang, "docs")}>
            {tt("Get started", "开始使用")}
          </Link>
          <Link className="btn btn-tonal" to={pathFor(lang, "examples/streaming")}>
            {tt("See the examples", "查看示例")}
          </Link>
        </div>
        <InstallLine lang={lang} />
        <p className="hero-facts">
          {tt(
            `MIT licensed. React 18 and 19. 8.7 kB gzipped. Version ${LIBRARY_VERSION}.`,
            `MIT 许可。支持 React 18 与 19。gzip 后 8.7 kB。当前版本 ${LIBRARY_VERSION}。`,
          )}
        </p>
        <div className="hero-demo">
          <ChatDemo lang={lang} actions={["stream", "jump"]} autoStream />
          <p className="hero-demo-note">
            {tt(
              "This is the library, running. Scroll up while the reply streams: the highlighted message is your place, and the title bar reports how far it moved.",
              "这就是库本身在运行。在回复输出时向上滚动：高亮的是你的阅读位置，标题栏会报告它移动了多少。",
            )}
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ scenes */}
      <Scene
        word={tt("Rewind", "回溯")}
        title={tt("Load history without losing your place.", "加载历史，不丢失阅读位置。")}
        text={tt(
          "Reach the top and older messages arrive above you. Nothing you can see moves, and the loader fires once per visit, so it cannot loop. Removing old messages works the same way.",
          "滚到顶部，更早的消息会出现在你上方。你能看到的内容一动不动；加载回调每次到达顶部只触发一次，不会陷入循环。删除旧消息也是一样。",
        )}
        link={exampleLink("examples/history")}
        demo={<ChatDemo lang={lang} actions={["history", "trim"]} initialCount={30} title={tt("Older messages", "更早的消息")} />}
      />
      <Scene
        flip
        word={tt("Group", "分组")}
        title={tt("Day separators that stay in view.", "停留在视野里的日期分隔。")}
        text={tt(
          "Group messages by day. A separator sits above each day's first message, the current day stays pinned to the top, and the next day pushes it out.",
          "按天给消息分组。每天的第一条消息上方有分隔条，当天日期固定在顶部，下一天到来时把它顶出去。",
        )}
        link={exampleLink("examples/day-separators")}
        demo={<DaySeparatorDemo lang={lang} />}
      />
      <Scene
        word={tt("Jump", "跳转")}
        title={tt("Any message, even one never rendered.", "任意一条消息，哪怕从未渲染过。")}
        text={tt(
          "A smooth jump across a thousand messages lands exactly on its target while their real heights arrive. If the reader scrolls on the way, it stops where they took over.",
          "在一千条消息中平滑跳转，边滚动边修正真实高度，准确落在目标上。读者中途滚动，它就停在读者接手的位置。",
        )}
        link={exampleLink("examples/jump")}
        demo={<JumpDemo lang={lang} />}
      />
      <Scene
        flip
        word={tt("Embed", "嵌入")}
        title={tt("In its own box, in a panel, or in the page.", "自己的容器、面板里，或整个页面。")}
        text={tt(
          "Hand the list the element that scrolls, or let the whole page scroll, with anything you like above it. Streaming, history and jumps behave the same in all three.",
          "把会滚动的元素交给列表，或让整个页面来滚动，上方放什么都可以。流式输出、加载历史和跳转在三种方式下表现一致。",
        )}
        link={exampleLink("examples/panel")}
        demo={<PanelDemo lang={lang} />}
      />

      {/* ------------------------------------------------ dark band */}
      <section className="band-wrap">
        <div className="band scope-dark">
          <div className="band-copy">
            <h2>{tt("Ten thousand messages. A handful in the DOM.", "一万条消息，DOM 里只有几条。")}</h2>
            <p>
              {tt(
                "Only the rows near the viewport are rendered, so scrolling a long thread costs what a short one does. Each data change is proportional to the list's length — about 1–2 ms per streamed token at ten thousand messages.",
                "只渲染视口附近的行，所以滚动一段长对话的成本和短对话差不多。每次数据变化的耗时与列表长度成正比——一万条消息时，每个流式 token 约 1–2 ms。",
              )}
            </p>
            <Link className="text-link" to={pathFor(lang, "examples/ten-thousand")}>
              {tt("Where the limits are", "上限在哪里")}
            </Link>
          </div>
          <div className="band-demo">
            <LargeListDemo lang={lang} />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ steps */}
      <section className="section">
        <div className="section-head">
          <h2>{tt("Three steps to a chat list", "三步接入聊天列表")}</h2>
          <p>
            {tt(
              "Install it, render your thread, and describe each change with a scroll modifier. The scroll code is the part you no longer write.",
              "安装，渲染你的对话，用滚动修饰符描述每一次变化。滚动相关的代码，就是你不用再写的部分。",
            )}
          </p>
        </div>
        <ol className="steps">
          <li className="step">
            <span className="step-number">01</span>
            <h3>{tt("Install", "安装")}</h3>
            <p>{tt("React 18 or 19 is the only requirement.", "只需要 React 18 或 19。")}</p>
            <Snippet code={INSTALL} />
          </li>
          <li className="step">
            <span className="step-number">02</span>
            <h3>{tt("Render your thread", "渲染你的对话")}</h3>
            <p>{tt("A height, a stable key, and one component per message.", "一个高度、一个稳定的 key、一个渲染消息的组件。")}</p>
            <Snippet
              code={`<SognaVirtualList
  data={{ data: messages }}
  messageFlow="bottom-up"
  computeItemKey={byId}
  ItemContent={Bubble}
/>`}
            />
          </li>
          <li className="step step-dark scope-dark">
            <span className="step-number">03</span>
            <span className="step-tag">{tt("The part you don't write", "你不用写的部分")}</span>
            <h3>{tt("Say what changed", "说明发生了什么")}</h3>
            <p>{tt("The list keeps the reader's place, follows the bottom, or anchors history.", "列表负责保持阅读位置、跟随底部或锚定历史。")}</p>
            <Snippet
              code={`data={{
  data: messages,
  scrollModifier: "prepend",
}}`}
            />
          </li>
        </ol>
      </section>

      {/* ------------------------------------------------ comparison */}
      <section className="section">
        <div className="section-head">
          <h2>{tt("How it compares", "与其他方案对比")}</h2>
          <p>
            {tt(
              "Where it sits among the virtual lists React developers usually consider. A dash means that library's documentation does not mention it.",
              "它在 React 开发者常用的虚拟列表中处于什么位置。“—” 表示该库的文档中没有提到。",
            )}
          </p>
        </div>
        <ComparisonTable lang={lang} />
        <p className="fine-print">
          {tt(
            "Checked against each library's own documentation on 21 December 2026. Sizes: the main entry bundled alone with esbuild, React excluded.",
            "依据各库自己的文档核对，时间为 2026 年 12 月 21 日。体积：用 esbuild 单独打包主入口，不含 React。",
          )}{" "}
          <a href={comparisonUrl(lang)}>{tt("Full comparison, sources and method", "完整对比、来源与测量方法")}</a>
        </p>
      </section>

      {/* ------------------------------------------------ scope */}
      <section className="section">
        <div className="scope">
          <div>
            <h2>{tt("Clear about what it is for", "清楚它适合做什么")}</h2>
            <p>
              {tt(
                "It does one kind of list well. For everything else, the libraries in the table above are the better choice.",
                "它只把一种列表做好。其他场景，上表中的库会是更好的选择。",
              )}
            </p>
          </div>
          <ul className="scope-list">
            <li className="yes">{tt("Chats, AI assistants, support inboxes and live feeds in React", "用 React 做的聊天、AI 助手、客服收件箱和实时信息流")}</li>
            <li className="yes">{tt("Streaming, history and trimming without writing scroll code", "不写滚动代码就能做好流式输出、历史加载和删除旧消息")}</li>
            <li className="no">{tt("Grids, tables and horizontal lists: react-virtuoso or TanStack Virtual", "网格、表格、横向列表：用 react-virtuoso 或 TanStack Virtual")}</li>
            <li className="no">{tt("Vue, Svelte, Solid or Angular: TanStack Virtual or virtua", "Vue、Svelte、Solid、Angular：用 TanStack Virtual 或 virtua")}</li>
            <li className="no">{tt("A hundred thousand items changing on every token: trim, or look elsewhere", "十万条且每个 token 都在变化：先删除旧消息，或换用其他方案")}</li>
            <li className="no">{tt("Years of production use: this library is young", "多年的生产环境检验：这个库还很年轻")}</li>
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ closing */}
      <section className="closing">
        <h2>{tt("Keep your reader's place.", "让读者的位置留在原处。")}</h2>
        <div className="hero-actions">
          <Link className="btn btn-filled" to={pathFor(lang, "docs")}>
            {tt("Get started", "开始使用")}
          </Link>
          <a className="btn btn-tonal" href={GITHUB_URL}>
            GitHub
          </a>
        </div>
        <p className="hero-facts">{tt("Free and open source, MIT licensed.", "免费开源，MIT 许可。")}</p>
      </section>

      <footer className="home-footer">
        <p>
          {tt(
            "sogna-virtual-list. Some engine primitives are adapted from react-virtuoso, also MIT.",
            "sogna-virtual-list。部分引擎基础实现改编自同为 MIT 许可的 react-virtuoso。",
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

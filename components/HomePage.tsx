import Link from "next/link";

import { CodeBlock } from "./CodeBlock";
import { HeroChat } from "./HeroChat";
import { BottomUpDemo, DaySeparatorDemo, JumpDemo, PanelDemo } from "./Scenarios";
import {
  GITHUB_URL,
  NPM_URL,
  comparisonUrl,
  docsUrl,
  langHref,
  t,
  type Lang,
} from "@/lib/i18n";

const INSTALL = "npm install sogna-virtual-list";

const CODE_HERO = `<SognaVirtualList<Message, null>
  data={{
    data: messages,
    // follow a stream only at the bottom
    scrollModifier: {
      type: "items-change",
      behavior: "auto",
    },
  }}
  messageFlow="bottom-up"
  computeItemKey={({ data }) => data.id}
  onStartReached={loadOlderMessages}
  ItemContent={MessageBubble}
/>`;

const CODE_BOTTOM_UP = `<SognaVirtualList
  messageFlow="bottom-up"
  data={{ data: messages }}
  …
/>`;

const CODE_DAYS = `<SognaVirtualList
  computeItemGroup={({ data }) => data.day}
  GroupHeader={({ group, sticky }) => (
    <DayLabel day={group} pinned={sticky} />
  )}
  …
/>`;

const CODE_PANEL = `const [panel, setPanel] = useState(null);

<div ref={setPanel} className="panel">
  <TripSummary />
  <SognaVirtualList
    customScrollParent={panel}
    …
  />
</div>`;

const CODE_JUMP = `list.scrollToItem({
  index: 499,
  behavior: "smooth",
  // not called if the reader takes over
  done: () => setStatus("arrived"),
});`;

interface Scenario {
  id: string;
  title: [string, string];
  body: [string, string];
  code: string;
  Demo: (props: { lang: Lang }) => React.ReactNode;
}

const SCENARIOS: Scenario[] = [
  {
    id: "bottom-up",
    title: ["Short conversations sit at the bottom", "短对话贴在底部"],
    body: [
      "A new chat has two messages, not two hundred. With a bottom-up flow they sit just above the input, like in every messaging app, and the list starts scrolling once they fill it. Add a few messages to see the switch.",
      "新会话只有两条消息，而不是两百条。用从下往上的排列，它们会像所有聊天应用一样贴在输入框上方；消息填满之后，列表才开始滚动。多添加几条看看这个切换。",
    ],
    code: CODE_BOTTOM_UP,
    Demo: BottomUpDemo,
  },
  {
    id: "days",
    title: ["Day separators that stay in view", "停留在视野里的日期分隔"],
    body: [
      "Group messages by day and the list renders a separator above each day's first message. While you scroll through a day, its date stays pinned at the top, and the next day's separator pushes it out.",
      "按天给消息分组，列表会在每天第一条消息上方显示分隔条。在某一天的消息里滚动时，日期会固定在顶部；下一天的分隔条到来时会把它顶出去。",
    ],
    code: CODE_DAYS,
    Demo: DaySeparatorDemo,
  },
  {
    id: "panel",
    title: ["Inside a panel, with content above it", "放在面板里，上方还有别的内容"],
    body: [
      "The list does not need its own scroll box. Hand it the panel that scrolls and it virtualizes inside it, below whatever else the panel shows. The same works with the whole page through useWindowScroll.",
      "列表不必有自己的滚动容器。把会滚动的面板交给它，它就在面板里、在面板其他内容的下方做虚拟化。用 useWindowScroll 也可以让整个页面来滚动。",
    ],
    code: CODE_PANEL,
    Demo: PanelDemo,
  },
  {
    id: "jump",
    title: ["Jump to any message, and let the reader take over", "跳到任意消息，并让读者随时接手"],
    body: [
      "A smooth jump across a thousand messages lands exactly on its target, even though most of them were never measured. If the reader scrolls on the way, the jump stops where they took over instead of dragging them along.",
      "在一千条消息里平滑跳转，即使其中大部分从未被测量过，也能准确落在目标上。如果读者在途中滚动，跳转会停在他接手的位置，而不是继续拖着他走。",
    ],
    code: CODE_JUMP,
    Demo: JumpDemo,
  },
];

function Header({ lang }: { lang: Lang }) {
  return (
    <header className="topbar">
      <Link href={langHref(lang)} className="wordmark">
        sogna-virtual-list
      </Link>
      <nav className="topnav" aria-label={t(lang, "Site", "站点")}>
        <a href={docsUrl(lang)}>{t(lang, "Docs", "文档")}</a>
        <a href={comparisonUrl(lang)}>{t(lang, "Compare", "对比")}</a>
        <a href={GITHUB_URL}>GitHub</a>
        <a href={NPM_URL}>npm</a>
      </nav>
      <nav className="langs" aria-label={t(lang, "Language", "语言")}>
        <Link href="/" aria-current={lang === "en" ? "page" : undefined} lang="en">
          English
        </Link>
        <Link href="/zh/" aria-current={lang === "zh" ? "page" : undefined} lang="zh-CN">
          中文
        </Link>
      </nav>
    </header>
  );
}

export function HomePage({ lang }: { lang: Lang }) {
  const tt = (en: string, zh: string) => t(lang, en, zh);

  return (
    <>
      <Header lang={lang} />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>
              {tt(
                "The chat moves. Your place doesn’t.",
                "聊天在动，你读到的地方不动。",
              )}
            </h1>
            <p className="lede">
              {tt(
                "sogna-virtual-list is a React virtual list for chat and AI conversations. Replies stream in, older messages load above, old ones get trimmed — and the message you are reading stays exactly where it is.",
                "sogna-virtual-list 是为聊天和 AI 对话做的 React 虚拟列表。回复不断流入，更早的消息在上方加载，旧消息被删掉——而你正在读的那条消息，始终停在原处。",
              )}
            </p>
            <CodeBlock code={INSTALL} lang={lang} compact />
            <p className="facts">
              {tt(
                "MIT licensed. React 18 and 19. 8.7 kB gzipped, no other dependencies.",
                "MIT 许可。支持 React 18 和 19。gzip 后 8.7 kB，没有其他依赖。",
              )}
            </p>
            <p className="hero-links">
              <a className="button primary" href={docsUrl(lang)}>
                {tt("Read the docs", "阅读文档")}
              </a>
              <a className="button" href={comparisonUrl(lang)}>
                {tt("How it compares", "与其他方案对比")}
              </a>
            </p>
            <details className="hero-code">
              <summary>{tt("The code behind this demo", "这个演示的核心代码")}</summary>
              <CodeBlock code={CODE_HERO} lang={lang} />
            </details>
          </div>

          <HeroChat lang={lang} />
        </section>

        <section className="scenarios" aria-labelledby="scenarios-title">
          <h2 id="scenarios-title">
            {tt("More of what a chat list has to get right", "聊天列表还得做好的几件事")}
          </h2>

          {SCENARIOS.map(({ id, title, body, code, Demo }) => (
            <article className="scenario" id={id} key={id}>
              <div className="scenario-copy">
                <h3>{tt(...title)}</h3>
                <p>{tt(...body)}</p>
                <CodeBlock code={code} lang={lang} />
              </div>
              <Demo lang={lang} />
            </article>
          ))}
        </section>

        <section className="fit" aria-labelledby="fit-title">
          <h2 id="fit-title">{tt("Is it the right list for you?", "它适合你吗？")}</h2>
          <div className="fit-columns">
            <div>
              <h3>{tt("A good fit when", "适合的情况")}</h3>
              <ul>
                <li>{tt("you are building a chat, an AI assistant, a support inbox or a live feed in React", "你在用 React 做聊天、AI 助手、客服收件箱或实时信息流")}</li>
                <li>{tt("you want streaming, history loading and trimming to work without writing scroll code", "你希望流式输出、加载历史、删除旧消息都能正常工作，而不用自己写滚动代码")}</li>
                <li>{tt("you need an MIT license", "你需要 MIT 许可")}</li>
              </ul>
            </div>
            <div>
              <h3>{tt("Look elsewhere when", "不适合的情况")}</h3>
              <ul>
                <li>{tt("you need grids, tables or horizontal lists", "你需要网格、表格或横向列表")}</li>
                <li>{tt("you use a framework other than React, or want to render all the markup yourself", "你用的不是 React，或者想自己渲染全部标记")}</li>
                <li>{tt("a list of a hundred thousand items changes at every streamed token", "十万条的列表需要在每个流式 token 时更新")}</li>
                <li>{tt("you want a library with years of production use behind it — this one is young", "你需要经过多年生产环境检验的库——这个库还很年轻")}</li>
              </ul>
            </div>
          </div>
          <p>
            <a href={comparisonUrl(lang)}>
              {tt(
                "See the comparison with react-virtuoso, TanStack Virtual, virtua and react-window",
                "查看与 react-virtuoso、TanStack Virtual、virtua 和 react-window 的对比",
              )}
            </a>
          </p>
        </section>
      </main>

      <footer className="footer">
        <p>
          {tt(
            "MIT licensed. Some engine primitives are adapted from react-virtuoso, also MIT.",
            "MIT 许可。部分引擎基础实现改编自同为 MIT 许可的 react-virtuoso。",
          )}
        </p>
        <p>
          <a href={GITHUB_URL}>GitHub</a>
          <a href={NPM_URL}>npm</a>
          <a href={`${GITHUB_URL}/blob/main/CHANGELOG.md`}>{tt("Changelog", "更新日志")}</a>
        </p>
      </footer>
    </>
  );
}

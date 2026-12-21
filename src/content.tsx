import type { ReactNode } from "react";

import { ChatDemo } from "./components/ChatDemo";
import { CodeBlock } from "./components/CodeBlock";
import { ComparisonTable, SimpleTable } from "./comparison";
import {
  BottomUpDemo,
  DaySeparatorDemo,
  JumpDemo,
  LargeListDemo,
  PanelDemo,
  WindowDemo,
} from "./components/Demos";
import type { Lang, Text } from "./lib/i18n";

export type SectionId = "start" | "chat" | "layout" | "scale";

export const SECTIONS: { id: SectionId; title: Text }[] = [
  { id: "start", title: ["Getting started", "开始"] },
  { id: "chat", title: ["Chat behavior", "聊天行为"] },
  { id: "layout", title: ["Layout", "布局"] },
  { id: "scale", title: ["Navigation and scale", "导航与规模"] },
];

export interface PageDef {
  /** Path without the language prefix: "docs", "api", "examples/streaming".
   * The home page ("") is not a documentation page and is not listed here. */
  path: string;
  section: SectionId;
  title: Text;
  description: Text;
  /** The page body below the header. Omitted for pages with their own layout. */
  body?: (lang: Lang) => ReactNode;
}

const prose = (lang: Lang, en: ReactNode, zh: ReactNode) => (lang === "zh" ? zh : en);

// ------------------------------------------------------------------ code

const CODE_INSTALL = "npm install sogna-virtual-list";

export const CODE_QUICK_START = `import { SognaVirtualList } from "sogna-virtual-list";

type Message = { id: string; role: "user" | "assistant"; text: string };

export function Chat({ messages }: { messages: Message[] }) {
  return (
    <SognaVirtualList<Message, null>
      data={{ data: messages }}
      messageFlow="bottom-up"
      computeItemKey={({ data }) => data.id}
      itemIdentity={(message) => message.id}
      ItemContent={({ data }) => <Bubble message={data} />}
      style={{ height: 480 }}
    />
  );
}`;

const CODE_STREAMING = `export function Chat({ messages }: { messages: Message[] }) {
  // \`messages\` is new on every token: the reply grows in place.
  return (
    <SognaVirtualList<Message, null>
      data={{
        data: messages,
        // Follow the reply only while the reader is at the bottom.
        scrollModifier: { type: "items-change", behavior: "auto" },
      }}
      messageFlow="bottom-up"
      computeItemKey={({ data }) => data.id}
      itemIdentity={(message) => message.id}
      ItemContent={({ data }) => <Bubble message={data} />}
    />
  );
}`;

const CODE_HISTORY = `const [state, setState] = useState<DataWithScrollModifier<Message>>({
  data: initialMessages,
});

async function loadOlder() {
  const older = await fetchMessagesBefore(state.data![0].id);

  setState((current) => ({
    data: [...older, ...current.data!],
    // Keep the message the reader is looking at where it is.
    scrollModifier: "prepend",
  }));
}

<SognaVirtualList<Message, null>
  data={state}
  onStartReached={loadOlder} // once per visit to the top
  messageFlow="bottom-up"
  computeItemKey={({ data }) => data.id}
  ItemContent={({ data }) => <Bubble message={data} />}
/>`;

const CODE_TRIM = `// With the data prop:
setState((current) => ({
  data: current.data!.slice(100), // keep memory bounded
  scrollModifier: "remove-from-start",
}));

// Or through the ref:
listRef.current?.data.removeFromStart(100);`;

const CODE_BOTTOM_UP = `<SognaVirtualList<Message, null>
  messageFlow="bottom-up"
  data={{ data: messages }}
  computeItemKey={({ data }) => data.id}
  ItemContent={({ data }) => <Bubble message={data} />}
/>`;

const CODE_DAYS = `<SognaVirtualList<Message, null>
  data={{ data: messages }}
  computeItemGroup={({ data }) => data.sentAt.slice(0, 10)}
  GroupHeader={({ group, sticky }) => (
    <DayLabel day={String(group)} pinned={sticky} />
  )}
  computeItemKey={({ data }) => data.id}
  ItemContent={({ data }) => <Bubble message={data} />}
/>`;

const CODE_WINDOW = `<main>
  <PageHeader />
  <SognaVirtualList<Message, null>
    useWindowScroll
    data={{ data: messages }}
    computeItemKey={({ data }) => data.id}
    ItemContent={({ data }) => <Bubble message={data} />}
  />
</main>`;

const CODE_PANEL = `const [panel, setPanel] = useState<HTMLElement | null>(null);

<div ref={setPanel} style={{ height: 440, overflowY: "auto" }}>
  <TripSummary />
  {panel ? (
    <SognaVirtualList<Message, null>
      customScrollParent={panel}
      data={{ data: messages }}
      computeItemKey={({ data }) => data.id}
      ItemContent={({ data }) => <Bubble message={data} />}
    />
  ) : null}
</div>`;

const CODE_JUMP = `listRef.current?.scrollToItem({
  index: 499,
  align: "start",
  behavior: "smooth",
  // Called on arrival; not called if the reader takes over.
  done: () => setStatus("arrived"),
});`;

const CODE_LARGE = `<SognaVirtualList<Message, null>
  data={{ data: tenThousandMessages }}
  computeItemKey={({ data }) => data.id}
  itemIdentity={(message) => message.id}
  onRenderedDataChange={(rendered) => setInDom(rendered.length)}
  ItemContent={({ data, index }) => <Bubble message={data} n={index + 1} />}
/>`;

// ------------------------------------------------------------------ pages

export const PAGES: PageDef[] = [
  {
    path: "docs",
    section: "start",
    title: ["Introduction", "简介"],
    description: [
      "sogna-virtual-list is a React virtual list for chat and AI conversations. Replies stream in, older messages load above, old ones are removed — and the message the reader is looking at stays where it is.",
      "sogna-virtual-list 是为聊天和 AI 对话做的 React 虚拟列表。回复不断流入，更早的消息在上方加载，旧消息被删除——而读者正在看的那条消息始终停在原处。",
    ],
    body: (lang) => (
      <div className="prose">
        <ChatDemo lang={lang} actions={["stream", "history", "trim", "jump"]} autoStream />
        <p>
          {prose(
            lang,
            <>
              The marked message is your place. Scroll up while a reply streams, load older messages, or remove old ones:
              the log under the example measures how far your place moved, every frame. It should always say 0 px.
            </>,
            <>
              被标记的消息就是你的阅读位置。在回复输出时向上滚动、加载更早的消息或删除旧消息：示例下方的记录会逐帧测量这个位置移动了多少。它应该始终显示 0 px。
            </>,
          )}
        </p>
        <h2>{prose(lang, "Install", "安装")}</h2>
        <CodeBlock lang={lang} filename={prose(lang, "Terminal", "终端") as string} language="bash" code={CODE_INSTALL} />
        <p>
          {prose(
            lang,
            "React 18 or 19 is required. The package has no other runtime dependencies and is 9.0 kB minified and gzipped.",
            "需要 React 18 或 19。除此之外没有其他运行时依赖，压缩并 gzip 后为 9.0 kB。",
          )}
        </p>
        <h2>{prose(lang, "Quick start", "快速开始")}</h2>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_QUICK_START} />
        <p>
          {prose(
            lang,
            "Give the list a height (or let it scroll with the page), a stable key, and a component for one message. Everything else on this site is one prop or one scroll modifier away from this.",
            "给列表一个高度（或让它随页面滚动）、一个稳定的 key，以及渲染一条消息的组件。本站其他示例都只是在此基础上多加一个 prop 或一个滚动修饰符。",
          )}
        </p>
      </div>
    ),
  },
  {
    path: "api",
    section: "start",
    title: ["API reference", "API 参考"],
    description: [
      "Every prop and method, rendered from the README that ships inside the installed package.",
      "全部 prop 与方法，内容来自已安装 npm 包中附带的 README。",
    ],
  },
  {
    path: "compare",
    section: "start",
    title: ["How it compares", "与其他方案对比"],
    description: [
      "When to use this library — and when another one is the better choice. Claims about other projects come from their own documentation, checked on 21 December 2026; sizes and timings were measured, and the method is at the end.",
      "什么时候该用这个库——以及什么时候其他库是更好的选择。关于其他项目的说法都来自它们自己的文档，核对日期为 2026 年 12 月 21 日；体积和耗时为实测，测量方法见文末。",
    ],
    body: (lang) => (
      <div className="prose">
        <h2>{prose(lang, "The short version", "简短结论")}</h2>
        <SimpleTable
          lang={lang}
          label={["When to use which library", "什么时候选哪个库"]}
          head={[["If you need…", "如果你需要……"], ["Consider", "可以考虑"]]}
          rows={[
            [
              ["A chat or AI-conversation list in React — streaming, loading history, keeping the reader's place — under the MIT license", "用 React 做聊天或 AI 对话列表——流式输出、加载历史、保持阅读位置——并且要 MIT 许可"],
              "sogna-virtual-list",
            ],
            [
              ["The most complete chat list component, with a company behind it, and a budget for it", "功能最完整、有公司支持的聊天列表组件，并且有预算"],
              ["Virtuoso Message List (commercial)", "Virtuoso Message List（商业授权）"],
            ],
            [
              ["Grids, tables, grouped lists or horizontal lists, from a library with years of production use", "网格、表格、分组列表或横向列表，并且看重多年的生产环境检验"],
              "react-virtuoso",
            ],
            [
              ["Full control over the markup, or a framework other than React", "完全掌控渲染的标记，或使用 React 以外的框架"],
              ["TanStack Virtual or virtua", "TanStack Virtual 或 virtua"],
            ],
            [["The smallest possible bundle", "尽可能小的打包体积"], ["virtua or react-window", "virtua 或 react-window"]],
          ]}
        />

        <h2>{prose(lang, "Feature by feature", "逐项对比")}</h2>
        <p>
          {prose(
            lang,
            "A dash means the documentation we checked does not mention it, not that it is impossible.",
            "“—” 表示我们查阅的文档中没有提到，不代表做不到。",
          )}
        </p>
        <ComparisonTable lang={lang} />

        <h2>{prose(lang, "Where sogna-virtual-list is the weaker choice", "sogna-virtual-list 不如别人的地方")}</h2>
        <ul>
          <li>
            {prose(
              lang,
              "It is young: 1.0 is recent, and there is one maintainer. react-virtuoso and TanStack Virtual have years of reports from many applications; this library has been used in its maintainer's own projects, a much smaller sample.",
              "它还很年轻：1.0 刚发布不久，只有一位维护者。react-virtuoso 和 TanStack Virtual 经历了多年、大量应用的反馈；这个库只在维护者自己的项目中用过，样本要小得多。",
            )}
          </li>
          <li>
            {prose(
              lang,
              "Vertical lists in React only. No grids, tables or horizontal lists, and none are planned. Group headers are separators: no collapsing, no group-level API.",
              "只做 React 的纵向列表。没有网格、表格或横向列表，也没有这方面的计划。分组标题只是分隔条：不能折叠，没有组级别的 API。",
            )}
          </li>
          <li>
            {prose(
              lang,
              "Mobile coverage is emulated, not on real devices. Besides the desktop suite, a phone suite runs in Pixel 7 and iPhone 15 profiles (touch input, phone viewports, pixel densities of 2.625 and 3), including real touch flings with momentum in Chromium. iOS Safari's own momentum scrolling, rubber-band overscroll and collapsing toolbar are not covered by automated tests. TanStack Virtual's core includes a module for iOS gestures.",
              "移动端测试是模拟的，不是真机。除桌面测试外，还有一套手机测试运行在 Pixel 7 和 iPhone 15 的设备配置下（触摸输入、手机视口、2.625 与 3 倍像素密度），并在 Chromium 中用带惯性的真实触摸滑动做测试。iOS Safari 自身的惯性滚动、边缘橡皮筋回弹和会收起的工具栏，目前没有自动化测试覆盖。作为对比，TanStack Virtual 的核心包里带有处理 iOS 手势的模块。",
            )}
          </li>
          <li>{prose(lang, "It is not the smallest: virtua and react-window are smaller.", "它不是最小的：virtua 和 react-window 更小。")}</li>
          <li>
            {prose(
              lang,
              "Very large lists cost more per update. Scrolling is O(log n), about 1 µs per scroll update at any size, but every data change — a streamed token, a prepended page — is O(n) in the list's length:",
              "超长列表每次更新的开销更大。滚动是 O(log n)，任何规模下每次滚动更新都在 1 µs 左右；但每一次数据变化——一个流式 token、一页前插的历史——都与列表长度成正比，是 O(n)：",
            )}
          </li>
        </ul>
        <SimpleTable
          lang={lang}
          numeric
          label={["Engine time per update", "每次更新的引擎耗时"]}
          head={[["Messages", "消息数"], ["Per streamed token", "每个流式 token"], ["Per prepended page of 50", "每次前插 50 条"]]}
          rows={[
            ["1,000", "0.1 ms", "0.2–0.4 ms"],
            ["10,000", "0.9–1.7 ms", "2 ms"],
            ["100,000", "11–20 ms", "22–25 ms"],
          ]}
        />
        <p>
          {prose(
            lang,
            "Engine time only, before React renders. Up to about ten thousand messages it is negligible; at a hundred thousand, one streamed token can take a whole 60 fps frame. For streamed tokens, the higher figure is with the default itemIdentity; passing (item) => item.id is cheaper.",
            "这只是引擎本身的耗时，不含 React 渲染。一万条以内可以忽略不计；到十万条时，一个流式 token 就可能用掉 60 fps 的一整帧。流式 token 一栏中较大的数字对应默认的 itemIdentity；传入 (item) => item.id 会更快。",
          )}
        </p>

        <h2>{prose(lang, "Where it is the stronger choice", "它更有优势的地方")}</h2>
        <ul>
          <li>
            {prose(
              lang,
              "The chat behaviors are built in, and free: following a stream only while the reader is at the bottom, keeping the viewport still when history is prepended or old messages are trimmed, and firing onStartReached once per visit to the top so loading history cannot loop. Each is one prop or one scroll modifier.",
              "聊天行为是内置的，而且免费：只在读者位于底部时跟随流式输出；前插历史或删除旧消息时保持视口不动；每次到达顶部只触发一次 onStartReached，加载历史不会陷入循环。每一项都只是一个 prop 或一个滚动修饰符。",
            )}
          </li>
          <li>
            {prose(
              lang,
              "Those behaviors are tested in real browsers, frame by frame: the Playwright suite samples row positions on every animation frame in Chromium, Firefox and WebKit, and fails if the content moves for even one frame.",
              "这些行为在真实浏览器中逐帧测试：Playwright 测试套件在 Chromium、Firefox 和 WebKit 中每一帧采样行的位置，内容哪怕只移动一帧也会失败。",
            )}
          </li>
          <li>
            {prose(
              lang,
              "It works in the three common layouts — its own scroll box, the window, or a parent element — with other content above the list.",
              "适用于三种常见布局——自己的滚动容器、窗口或父元素——列表上方可以有其他内容。",
            )}
          </li>
          <li>{prose(lang, "It ships test helpers, so you can test your own list in jsdom.", "自带测试工具，方便你在 jsdom 中测试自己的列表。")}</li>
        </ul>

        <h2>{prose(lang, "A note on Virtuoso", "关于 Virtuoso")}</h2>
        <p>
          {prose(
            lang,
            "Some internal engine primitives are adapted from MIT-licensed react-virtuoso. If you know Virtuoso Message List, the data + scrollModifier model will look familiar. This library is not affiliated with or endorsed by Virtuoso, and it is not a drop-in replacement for the Message List: its props and behavior differ, and it has not been tested as one. If you need vendor support or the Message List's feature set, its license is the better buy.",
            "部分内部引擎基础实现改编自 MIT 许可的 react-virtuoso。如果你熟悉 Virtuoso Message List，会觉得 data + scrollModifier 的用法很眼熟。本库与 Virtuoso 没有任何关联，也未获其认可；它也不是 Message List 的直接替代品：props 和行为都有差异，也没有按替代品的标准测试过。如果你需要厂商支持或 Message List 的完整功能，购买它的授权是更好的选择。",
          )}
        </p>

        <h2>{prose(lang, "How the numbers were measured", "数据是怎么测的")}</h2>
        <p>
          {prose(
            lang,
            "Bundle size: each library was installed from npm (react-virtuoso 4.18.27, Virtuoso Message List 1.25.4, TanStack Virtual 3.15.4, virtua 0.56.1, react-window 2.5.7, sogna-virtual-list 1.0.0), and its main entry was bundled alone with esbuild — minified, ESM, React excluded — then gzipped at level 9. Your bundler and the parts you import will change the numbers; the ratios are what matter.",
            "打包体积：每个库都从 npm 安装（react-virtuoso 4.18.27、Virtuoso Message List 1.25.4、TanStack Virtual 3.15.4、virtua 0.56.1、react-window 2.5.7、sogna-virtual-list 1.0.0），单独用 esbuild 打包主入口——压缩、ESM、不含 React——再以 9 级 gzip 压缩。你的打包工具和实际导入的部分会让数字有所不同，重要的是它们之间的比例。",
          )}
        </p>
        <p>
          {prose(
            lang,
            "Engine cost: the list engine was driven directly, without the DOM or React, on an Apple M2 Max with Node.js 26 — 200 streamed tokens each replacing the last message with a new object, one prepended page of 50, and 1,000 scroll updates, at each list size.",
            "引擎耗时：在 Apple M2 Max、Node.js 26 上直接驱动列表引擎（不含 DOM 和 React）——在每种列表规模下进行 200 次流式 token 更新（每次用新对象替换最后一条消息）、一次前插 50 条、1,000 次滚动更新。",
          )}
        </p>

        <h2>{prose(lang, "Sources", "来源")}</h2>
        <ul>
          <li>
            <a href="https://github.com/petyosi/react-virtuoso">react-virtuoso</a>
            {prose(lang, " and its ", " 及其")}
            <a href="https://virtuoso.dev/react-virtuoso/api-reference/virtuoso/">{prose(lang, "API reference", "API 文档")}</a>
          </li>
          <li>
            <a href="https://virtuoso.dev/message-list/">Virtuoso Message List</a>
            {prose(lang, ", its ", "，及其")}
            <a href="https://virtuoso.dev/message-list/licensing/">{prose(lang, "licensing", "授权说明")}</a>
            {prose(lang, " and ", "和")}
            <a href="https://virtuoso.dev/pricing/">{prose(lang, "pricing", "价格")}</a>
            {prose(lang, " pages", "页面")}
          </li>
          <li>
            <a href="https://tanstack.com/virtual/latest/docs/introduction">TanStack Virtual</a>
            {prose(lang, " and its ", " 及其")}
            <a href="https://tanstack.com/virtual/latest/docs/chat">{prose(lang, "chat guide", "聊天指南")}</a>
          </li>
          <li>
            <a href="https://github.com/inokawa/virtua">virtua</a>
          </li>
          <li>
            <a href="https://github.com/bvaughn/react-window">react-window</a>
          </li>
        </ul>
      </div>
    ),
  },
  {
    path: "examples/streaming",
    section: "chat",
    title: ["Streaming replies", "流式回复"],
    description: [
      "Follow a reply as it grows, token by token — but only while the reader is at the bottom. Someone who scrolled up to read is left alone.",
      "随回复逐个 token 增长而跟随——但只在读者位于底部时。向上滚动去阅读的人不会被打扰。",
    ],
    body: (lang) => (
      <div className="prose">
        <ChatDemo lang={lang} actions={["stream", "jump"]} />
        <p>
          {prose(
            lang,
            <>
              Start a reply, then scroll up while it streams. The list stops following, and the message you are reading does not
              move even though the reply below keeps growing. Scroll back to the bottom and it follows again.
            </>,
            <>开始一条回复，然后在输出时向上滚动。列表会停止跟随；尽管下方的回复还在增长，你正在读的消息也不会移动。滚回底部，它又会继续跟随。</>,
          )}
        </p>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_STREAMING} />
        <p>
          {prose(
            lang,
            <>
              Keep the message's <code>id</code> stable while its text grows. If you replace the array on every token, pass{" "}
              <code>itemIdentity</code> so measured heights follow messages by id.
            </>,
            <>
              文本增长时保持消息的 <code>id</code> 不变。如果每个 token 都会替换数组，请传入 <code>itemIdentity</code>，让测量过的高度按 id 跟随消息。
            </>,
          )}
        </p>
      </div>
    ),
  },
  {
    path: "examples/history",
    section: "chat",
    title: ["Loading history", "加载历史"],
    description: [
      "Load older messages above the viewport when the reader reaches the top, without the content jumping and without loading twice.",
      "读者到达顶部时，在视口上方加载更早的消息——内容不跳动，也不会重复加载。",
    ],
    body: (lang) => (
      <div className="prose">
        <ChatDemo lang={lang} actions={["history"]} initialCount={24} />
        <p>
          {prose(
            lang,
            <>
              Scroll to the top of the thread: a page of older messages arrives a moment later, as it would from a server, and the
              message you were reading stays put. <code>onStartReached</code> fires once per visit to the top — loading a page moves
              you out of the zone, so it cannot loop.
            </>,
            <>
              滚到对话顶部：稍后会像从服务器返回一样加载一页更早的消息，而你正在读的消息保持不动。<code>onStartReached</code>{" "}
              每次到达顶部只触发一次——加载一页后你就离开了顶部区域，所以不会陷入循环。
            </>,
          )}
        </p>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_HISTORY} />
      </div>
    ),
  },
  {
    path: "examples/trimming",
    section: "chat",
    title: ["Trimming old messages", "删除旧消息"],
    description: [
      "Remove the oldest messages to keep a long session's memory bounded, while the reader keeps their place.",
      "删除最早的消息，让长会话的内存保持有限，同时读者的位置不变。",
    ],
    body: (lang) => (
      <div className="prose">
        <ChatDemo lang={lang} actions={["trim", "history"]} initialCount={60} />
        <p>
          {prose(
            lang,
            "Scroll up a little so you are reading somewhere in the middle, then remove the ten oldest messages. They disappear above you; nothing you can see moves.",
            "先向上滚动一点，让自己停在中间某处，然后删除最早的十条消息。它们会在你上方消失；你能看到的内容都不会移动。",
          )}
        </p>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_TRIM} />
      </div>
    ),
  },
  {
    path: "examples/bottom-up",
    section: "chat",
    title: ["Short conversations", "短对话贴底"],
    description: [
      "A new conversation has two messages, not two hundred. With a bottom-up flow they sit at the bottom, next to the input, as in every messaging app.",
      "新会话只有两条消息，而不是两百条。用从下往上的排列，它们会像所有聊天应用一样贴在底部、靠近输入框。",
    ],
    body: (lang) => (
      <div className="prose">
        <BottomUpDemo lang={lang} />
        <p>
          {prose(
            lang,
            "Add messages until they fill the box: the list switches from bottom-aligned to scrolling on its own, and opens on the latest message.",
            "不断添加消息直到填满：列表会自动从贴底切换为可滚动，并停在最新一条。",
          )}
        </p>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_BOTTOM_UP} />
      </div>
    ),
  },
  {
    path: "examples/day-separators",
    section: "layout",
    title: ["Day separators", "日期分隔"],
    description: [
      "Group messages by day. A separator sits above each day's first message, and the current day stays pinned to the top while you scroll through it.",
      "按天给消息分组。每天的第一条消息上方有一个分隔条；在某一天里滚动时，当天的日期会固定在顶部。",
    ],
    body: (lang) => (
      <div className="prose">
        <DaySeparatorDemo lang={lang} />
        <p>
          {prose(
            lang,
            <>
              The same <code>GroupHeader</code> renders both: inline with <code>sticky</code> set to false, pinned with it set to
              true. The next day's separator pushes the pinned one out. Pass <code>stickyGroupHeader={"{false}"}</code> to keep only
              the inline ones.
            </>,
            <>
              同一个 <code>GroupHeader</code> 负责两种形态：<code>sticky</code> 为 false 时内联显示，为 true 时固定在顶部。下一天的分隔条会把固定的那个顶出去。传入{" "}
              <code>stickyGroupHeader={"{false}"}</code> 可以只保留内联分隔条。
            </>,
          )}
        </p>
        <CodeBlock lang={lang} filename="Chat.tsx" code={CODE_DAYS} />
      </div>
    ),
  },
  {
    path: "examples/window",
    section: "layout",
    title: ["Scrolling with the page", "随页面滚动"],
    description: [
      "No scroll box of its own: the list is part of the page, and the page scrolls. The example below is 500 messages long — scroll this page.",
      "列表没有自己的滚动容器：它是页面的一部分，由页面来滚动。下面的示例有 500 条消息——直接滚动这个页面。",
    ],
    body: (lang) => (
      <div className="prose">
        <CodeBlock lang={lang} filename="Page.tsx" code={CODE_WINDOW} />
        <p>
          {prose(
            lang,
            "Content above and below the list is fine; the list works out where it is on the page. Only the messages near the viewport are in the DOM.",
            "列表上方和下方都可以有其他内容；列表会自己算出它在页面中的位置。只有视口附近的消息会出现在 DOM 中。",
          )}
        </p>
        <WindowDemo lang={lang} />
      </div>
    ),
  },
  {
    path: "examples/panel",
    section: "layout",
    title: ["Inside a panel", "放在面板里"],
    description: [
      "Virtualize inside an element that already scrolls — a side panel, a drawer, a card — with other content above the list.",
      "在一个本身就会滚动的元素里做虚拟化——侧边面板、抽屉、卡片——列表上方还可以有其他内容。",
    ],
    body: (lang) => (
      <div className="prose">
        <PanelDemo lang={lang} />
        <p>
          {prose(
            lang,
            <>
              Keep the panel element in state, so the list renders once it exists. While <code>customScrollParent</code> is{" "}
              <code>null</code>, the list falls back to its own scroller.
            </>,
            <>
              把面板元素存在 state 里，这样元素就绪后列表才会渲染。<code>customScrollParent</code> 为 <code>null</code> 时，列表会退回使用自己的滚动容器。
            </>,
          )}
        </p>
        <CodeBlock lang={lang} filename="Panel.tsx" code={CODE_PANEL} />
      </div>
    ),
  },
  {
    path: "examples/jump",
    section: "scale",
    title: ["Jumping to a message", "跳转到消息"],
    description: [
      "Scroll smoothly to any message — even one that has never been rendered — and stop the moment the reader takes over.",
      "平滑滚动到任意一条消息——即使它从未被渲染过——并在读者接手的那一刻停下。",
    ],
    body: (lang) => (
      <div className="prose">
        <JumpDemo lang={lang} />
        <p>
          {prose(
            lang,
            "Most of these thousand messages have never been measured, so their heights are estimates. The jump corrects itself as real heights arrive and lands exactly on its target. Scroll during the jump and it stops where you are.",
            "这一千条消息大多从未被测量过，高度只是估计值。跳转过程中会随着真实高度的到来不断修正，最终准确落在目标上。在跳转途中滚动，它就会停在你所在的位置。",
          )}
        </p>
        <CodeBlock lang={lang} filename="Thread.tsx" code={CODE_JUMP} />
      </div>
    ),
  },
  {
    path: "examples/ten-thousand",
    section: "scale",
    title: ["Ten thousand messages", "一万条消息"],
    description: [
      "Only the messages near the viewport are rendered, so a very long thread costs about the same to scroll as a short one.",
      "只渲染视口附近的消息，所以滚动一段很长的对话，成本和滚动一段短对话差不多。",
    ],
    body: (lang) => (
      <div className="prose">
        <LargeListDemo lang={lang} />
        <CodeBlock lang={lang} filename="Thread.tsx" code={CODE_LARGE} />
        <h2>{prose(lang, "Where the limits are", "上限在哪里")}</h2>
        <p>
          {prose(
            lang,
            "Scrolling stays cheap at any length. Changing the data does not: each change — a streamed token, a prepended page — costs time proportional to the number of messages. Measured on an Apple M2 Max, in the list's engine alone:",
            "滚动在任何长度下都很便宜，但修改数据不是：每一次变化——一个流式 token、一页前插的历史——耗时都与消息总数成正比。在 Apple M2 Max 上只测引擎本身的结果如下：",
          )}
        </p>
        <ul>
          <li>{prose(lang, "10,000 messages: about 1–2 ms per streamed token.", "10,000 条：每个流式 token 约 1–2 ms。")}</li>
          <li>{prose(lang, "100,000 messages: 11–20 ms per token, which can take a whole frame.", "100,000 条：每个 token 11–20 ms，可能占满一整帧。")}</li>
        </ul>
        <p>
          {prose(
            lang,
            "For a thread that streams, keep it in the low tens of thousands, or trim old messages as new ones arrive.",
            "对于需要流式输出的对话，建议控制在几万条以内，或者在新消息到来时删除旧消息。",
          )}
        </p>
      </div>
    ),
  },
];

export function pageByPath(path: string): PageDef | undefined {
  return PAGES.find((page) => page.path === path);
}

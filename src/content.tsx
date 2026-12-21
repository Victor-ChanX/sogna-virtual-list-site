import type { ReactNode } from "react";

import { ChatDemo } from "./components/ChatDemo";
import { CodeBlock } from "./components/CodeBlock";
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
            "React 18 or 19 is required. The package has no other runtime dependencies and is 8.7 kB minified and gzipped.",
            "需要 React 18 或 19。除此之外没有其他运行时依赖，压缩并 gzip 后为 8.7 kB。",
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

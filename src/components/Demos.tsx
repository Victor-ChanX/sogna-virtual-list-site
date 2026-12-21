import { useEffect, useRef, useState } from "react";
import { SognaVirtualList } from "sogna-virtual-list";
import type { SognaVirtualListMethods } from "sogna-virtual-list";

import { conversation, formatDay, multiDayConversation, type Message } from "../lib/conversation";
import { t, type Lang } from "../lib/i18n";

import { Bubble, NumberedBubble } from "./Bubble";
import { Example } from "./Example";

const byId = (message: Message) => message.id;
const keyOf = ({ data }: { data: Message }) => data.id;

/** A short thread that sits at the bottom until it is long enough to scroll. */
export function BottomUpDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [initial] = useState(() => conversation(lang, 2));
  const [count, setCount] = useState(2);

  return (
    <Example
      lang={lang}
      title={t(lang, "New conversation", "新对话")}
      meta={t(lang, `${count} messages`, `${count} 条消息`)}
      actions={
        <button
          type="button"
          className="btn btn-filled"
          onClick={() => {
            ref.current?.data.append(conversation(lang, 1, count), "smooth");
            setCount((n) => n + 1);
          }}
        >
          {t(lang, "Add a message", "添加一条消息")}
        </button>
      }
    >
      <SognaVirtualList<Message, null>
        ref={ref}
        initialData={initial}
        messageFlow="bottom-up"
        computeItemKey={keyOf}
        itemIdentity={byId}
        ItemContent={Bubble}
        className="list-viewport short"
        aria-label={t(lang, "Short conversation", "简短对话")}
        tabIndex={0}
      />
    </Example>
  );
}

/** A thread over five days, with the current day pinned to the top. */
export function DaySeparatorDemo({ lang }: { lang: Lang }) {
  const [data] = useState(() => multiDayConversation(lang));

  return (
    <Example lang={lang} title={t(lang, "Five days of planning", "五天的计划")} meta={t(lang, `${data.length} messages`, `${data.length} 条消息`)}>
      <SognaVirtualList<Message, Lang>
        initialData={data}
        context={lang}
        messageFlow="bottom-up"
        computeItemKey={({ data: message }) => message.id}
        itemIdentity={byId}
        computeItemGroup={({ data: message }) => message.day}
        GroupHeader={({ group, sticky, context }) => (
          <div className={sticky ? "day day-pinned" : "day"}>
            <span>{formatDay(context, String(group))}</span>
          </div>
        )}
        ItemContent={({ data: message }) => <Bubble data={message} />}
        className="list-viewport"
        aria-label={t(lang, "Conversation over several days", "跨越数天的对话")}
        tabIndex={0}
      />
    </Example>
  );
}

/** The list inside a scrolling panel, with a trip summary above it. */
export function PanelDemo({ lang }: { lang: Lang }) {
  const [parent, setParent] = useState<HTMLElement | null>(null);
  const [data] = useState(() => conversation(lang, 40));

  return (
    <Example lang={lang} title={t(lang, "Trip panel", "行程面板")} meta={t(lang, "scrolls as one", "整体滚动")}>
      <div className="panel-scroller" ref={setParent} tabIndex={0}>
        <div className="panel-card">
          <strong>{t(lang, "Lake Verda ridge loop", "绿湖山脊环线")}</strong>
          <p>
            {t(
              lang,
              "Two days, 23 km, one night in a staffed hut. This summary belongs to the panel, not the list, and scrolls away with the conversation.",
              "两天，23 公里，在有人值守的山屋住一晚。这段摘要属于面板而不是列表，会随对话一起滚走。",
            )}
          </p>
        </div>
        {parent ? (
          <SognaVirtualList<Message, null>
            customScrollParent={parent}
            initialData={data}
            computeItemKey={keyOf}
            itemIdentity={byId}
            ItemContent={Bubble}
          />
        ) : null}
      </div>
    </Example>
  );
}

/** Five hundred messages that scroll with the page itself. */
export function WindowDemo({ lang }: { lang: Lang }) {
  const [data] = useState(() => conversation(lang, 500));
  const [range, setRange] = useState<[number, number]>([0, 0]);

  return (
    <Example
      lang={lang}
      title={t(lang, "The whole page scrolls", "整个页面在滚动")}
      meta={t(lang, "500 messages", "500 条消息")}
      status={
        <>
          {t(lang, "Showing messages ", "正在显示第 ")}
          <span className="metric">
            {range[0] + 1}–{range[1] + 1}
          </span>
          {t(lang, " of 500. Scroll the page.", " 条，共 500 条。滚动页面试试。")}
        </>
      }
    >
      <div className="window-list">
        <SognaVirtualList<Message, null>
          useWindowScroll
          initialData={data}
          computeItemKey={keyOf}
          itemIdentity={byId}
          ItemContent={NumberedBubble}
          onScroll={(location) =>
            setRange([location.firstVisibleItemIndex, location.lastVisibleItemIndex])
          }
        />
      </div>
    </Example>
  );
}

type JumpState = "idle" | "moving" | "arrived" | "stopped";

/** A thousand messages, a smooth jump, and a reader who can take over. */
export function JumpDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [data] = useState(() => conversation(lang, 1000));
  const [state, setState] = useState<JumpState>("idle");
  const [target, setTarget] = useState(0);
  const moving = useRef(false);

  // A wheel, touch or key press during the jump hands control to the reader.
  useEffect(() => {
    const scroller = ref.current?.scrollerElement();
    if (!scroller) return;

    const takeOver = () => {
      if (!moving.current) return;
      moving.current = false;
      setState("stopped");
    };

    scroller.addEventListener("wheel", takeOver, { passive: true });
    scroller.addEventListener("touchstart", takeOver, { passive: true });
    scroller.addEventListener("keydown", takeOver);

    return () => {
      scroller.removeEventListener("wheel", takeOver);
      scroller.removeEventListener("touchstart", takeOver);
      scroller.removeEventListener("keydown", takeOver);
    };
  }, []);

  const jump = (index: number) => {
    moving.current = true;
    setTarget(index + 1);
    setState("moving");
    ref.current?.scrollToItem({
      index,
      align: "start",
      behavior: "smooth",
      done: () => {
        moving.current = false;
        setState("arrived");
      },
    });
  };

  const status: Record<JumpState, string> = {
    idle: t(lang, "Pick a message to jump to.", "选择要跳转的消息。"),
    moving: t(lang, `On the way to message ${target}…`, `正在前往第 ${target} 条……`),
    arrived: t(lang, `Arrived at message ${target}.`, `已到达第 ${target} 条。`),
    stopped: t(lang, "You scrolled, so the jump stopped where you took over.", "你滚动了，所以跳转在你接手的位置停下。"),
  };

  return (
    <Example
      lang={lang}
      title={t(lang, "A long thread", "一段长对话")}
      meta={t(lang, "1,000 messages", "1,000 条消息")}
      actions={
        <>
          <button type="button" className="btn btn-filled" onClick={() => jump(499)}>
            {t(lang, "Go to message 500", "跳到第 500 条")}
          </button>
          <button type="button" className="btn btn-tonal" onClick={() => jump(999)}>
            {t(lang, "Go to message 1,000", "跳到第 1000 条")}
          </button>
          <button type="button" className="btn btn-outlined" onClick={() => jump(0)}>
            {t(lang, "Back to the first", "回到第一条")}
          </button>
        </>
      }
      status={status[state]}
    >
      <SognaVirtualList<Message, null>
        ref={ref}
        initialData={data}
        computeItemKey={keyOf}
        itemIdentity={byId}
        ItemContent={NumberedBubble}
        className="list-viewport"
        aria-label={t(lang, "A thousand messages", "一千条消息")}
        tabIndex={0}
      />
    </Example>
  );
}

/** Ten thousand messages, and how few of them are in the DOM. */
export function LargeListDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [data] = useState(() => conversation(lang, 10_000));
  const [rendered, setRendered] = useState(0);

  return (
    <Example
      lang={lang}
      title={t(lang, "Ten thousand messages", "一万条消息")}
      meta={t(lang, `${rendered} in the DOM`, `DOM 中 ${rendered} 条`)}
      actions={
        <>
          <button
            type="button"
            className="btn btn-tonal"
            onClick={() => ref.current?.scrollToItem({ index: 0, behavior: "auto" })}
          >
            {t(lang, "First message", "第一条")}
          </button>
          <button
            type="button"
            className="btn btn-tonal"
            onClick={() => ref.current?.scrollToItem({ index: "LAST", align: "end", behavior: "auto" })}
          >
            {t(lang, "Last message", "最后一条")}
          </button>
        </>
      }
      status={
        <>
          {t(lang, "In the DOM right now: ", "当前在 DOM 中：")}
          <span className="metric">{rendered}</span>
          {t(lang, " of 10,000 messages.", " 条，共 10,000 条消息。")}
        </>
      }
    >
      <SognaVirtualList<Message, null>
        ref={ref}
        initialData={data}
        computeItemKey={keyOf}
        itemIdentity={byId}
        ItemContent={NumberedBubble}
        onRenderedDataChange={(items) => setRendered(items.length)}
        className="list-viewport"
        aria-label={t(lang, "Ten thousand messages", "一万条消息")}
        tabIndex={0}
      />
    </Example>
  );
}

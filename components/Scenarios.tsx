"use client";

import { useEffect, useRef, useState } from "react";
import { SognaVirtualList } from "sogna-virtual-list";
import type { SognaVirtualListMethods } from "sogna-virtual-list";

import {
  conversation,
  formatDay,
  multiDayConversation,
  type Message,
} from "@/lib/conversation";
import { t, type Lang } from "@/lib/i18n";

import { Bubble } from "./Bubble";

const byId = (message: Message) => message.id;
const keyOf = ({ data }: { data: Message }) => data.id;

/** A short thread that sits at the bottom until it is long enough to scroll. */
export function BottomUpDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [initial] = useState(() => conversation(lang, 2));
  const next = useRef(2);

  return (
    <div className="mini">
      <SognaVirtualList<Message, null>
        ref={ref}
        initialData={initial}
        messageFlow="bottom-up"
        computeItemKey={keyOf}
        itemIdentity={byId}
        ItemContent={Bubble}
        className="mini-scroller"
        aria-label={t(lang, "Short conversation", "简短对话")}
        tabIndex={0}
      />
      <div className="mini-controls">
        <button
          type="button"
          className="button"
          onClick={() => {
            ref.current?.data.append(conversation(lang, 1, next.current), "smooth");
            next.current += 1;
          }}
        >
          {t(lang, "Add a message", "添加一条消息")}
        </button>
      </div>
    </div>
  );
}

function DayHeader({
  group,
  sticky,
  lang,
}: {
  group: React.Key;
  sticky: boolean;
  lang: Lang;
}) {
  return (
    <div className={sticky ? "day day-pinned" : "day"}>
      <span>{formatDay(lang, String(group))}</span>
    </div>
  );
}

/** A thread over five days, with the current day pinned to the top. */
export function DaySeparatorDemo({ lang }: { lang: Lang }) {
  const [data] = useState(() => multiDayConversation(lang));

  return (
    <div className="mini">
      <SognaVirtualList<Message, Lang>
        initialData={data}
        context={lang}
        messageFlow="bottom-up"
        computeItemKey={({ data: message }) => message.id}
        itemIdentity={byId}
        computeItemGroup={({ data: message }) => message.day}
        GroupHeader={({ group, sticky, context }) => (
          <DayHeader group={group} sticky={sticky} lang={context} />
        )}
        ItemContent={({ data: message }) => <Bubble data={message} />}
        className="mini-scroller"
        aria-label={t(lang, "Conversation over several days", "跨越数天的对话")}
        tabIndex={0}
      />
    </div>
  );
}

/** The list inside a panel that scrolls, with a trip summary above it. */
export function PanelDemo({ lang }: { lang: Lang }) {
  const [parent, setParent] = useState<HTMLElement | null>(null);
  const [data] = useState(() => conversation(lang, 40));

  return (
    <div className="mini">
      <div className="panel-scroller" ref={setParent} tabIndex={0}>
        <div className="panel-card">
          <p className="panel-title">
            {t(lang, "Lake Verda ridge loop", "绿湖山脊环线")}
          </p>
          <p className="panel-meta">
            {t(
              lang,
              "Two days, 23 km, one night in a staffed hut. This summary scrolls away with the conversation below it.",
              "两天，23 公里，在有人值守的山屋住一晚。这段摘要会和下面的对话一起滚走。",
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
    </div>
  );
}

function NumberedBubble({ data, index }: { data: Message; index: number }) {
  return (
    <div className={`bubble-row ${data.role}`}>
      <p className="bubble">
        <span className="bubble-index">{index + 1}</span>
        {data.text}
      </p>
    </div>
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
    stopped: t(
      lang,
      "You scrolled, so the jump stopped where you took over.",
      "你滚动了，所以跳转在你接手的位置停下。",
    ),
  };

  return (
    <div className="mini">
      <SognaVirtualList<Message, null>
        ref={ref}
        initialData={data}
        computeItemKey={keyOf}
        itemIdentity={byId}
        ItemContent={NumberedBubble}
        className="mini-scroller"
        aria-label={t(lang, "A thousand messages", "一千条消息")}
        tabIndex={0}
      />
      <div className="mini-controls">
        <button type="button" className="button" onClick={() => jump(499)}>
          {t(lang, "Go to message 500", "跳到第 500 条")}
        </button>
        <button type="button" className="button" onClick={() => jump(999)}>
          {t(lang, "Go to message 1000", "跳到第 1000 条")}
        </button>
        <button type="button" className="button" onClick={() => jump(0)}>
          {t(lang, "Back to the first", "回到第一条")}
        </button>
        <p className="mini-status" aria-live="polite">
          {status[state]}
        </p>
      </div>
    </div>
  );
}

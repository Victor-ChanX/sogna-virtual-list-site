"use client";

import { useCallback, useRef, useState } from "react";
import { SognaVirtualList } from "sogna-virtual-list";
import type { SognaVirtualListMethods } from "sogna-virtual-list";

import { t, type Lang } from "@/lib/i18n";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

let idCounter = 0;
const nextId = () => `msg-${idCounter++}`;

const LOREM_EN =
  "Virtual lists keep long conversations fast by rendering only what is visible. " +
  "Scroll position repair keeps the reading experience stable while messages stream in, " +
  "history loads above the viewport, and old items get trimmed away. ";

const LOREM_ZH =
  "虚拟列表只渲染可见部分，让超长会话保持流畅。滚动位置修复让阅读体验稳定：" +
  "消息流式输出、历史在视口上方加载、旧消息被裁剪时，视口都不会跳动。";

function makeMessage(role: Message["role"], text: string): Message {
  return { id: nextId(), role, text };
}

function historyPage(count: number, lorem: string): Message[] {
  return Array.from({ length: count }, (_, i) =>
    makeMessage(
      i % 2 === 0 ? "user" : "assistant",
      lorem.slice(0, 40 + ((i * 53) % (lorem.length - 40))),
    ),
  );
}

function Bubble({ data }: { data: Message }) {
  return (
    <div className={`bubble-row ${data.role}`}>
      <div className="bubble">{data.text}</div>
    </div>
  );
}

/** Streaming chat: token growth, history auto-load, trims, jump-to-bottom. */
export function StreamingChatDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [streaming, setStreaming] = useState(false);
  const [pages, setPages] = useState(0);
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const lorem = t(lang, LOREM_EN, LOREM_ZH);

  const stopStream = useCallback(() => {
    if (streamTimer.current) {
      clearInterval(streamTimer.current);
      streamTimer.current = null;
    }
    setStreaming(false);
  }, []);

  const startStream = useCallback(() => {
    if (streamTimer.current) return;

    const id = nextId();
    // Split into words (EN) or short runs (ZH) to imitate token streaming.
    const chunks =
      lang === "zh"
        ? (lorem + lorem).match(/.{1,3}/g) ?? []
        : (lorem + lorem + lorem).split(/(?<=\s)/);
    let index = 0;

    ref.current?.data.append(
      [{ id, role: "assistant", text: chunks[0] ?? "" }],
      "auto",
    );
    setStreaming(true);

    streamTimer.current = setInterval(() => {
      index += 1;

      if (index >= chunks.length) {
        stopStream();

        return;
      }

      ref.current?.data.map(
        (message) =>
          message.id === id
            ? { ...message, text: `${message.text}${chunks[index]}` }
            : message,
        "auto",
      );
    }, 35);
  }, [lang, lorem, stopStream]);

  const loadOlder = useCallback(() => {
    setPages((n) => n + 1);
    ref.current?.data.prepend(historyPage(15, lorem));
  }, [lorem]);

  return (
    <div className="demo-frame">
      <div className="demo-body">
        <SognaVirtualList<Message, null>
          ref={ref}
          messageFlow="bottom-up"
          initialData={[
            makeMessage(
              "user",
              t(
                lang,
                "Hey! Show me how the list behaves.",
                "嘿！演示一下这个列表的行为。",
              ),
            ),
            makeMessage(
              "assistant",
              t(
                lang,
                "Try the buttons below — stream a reply, scroll up to auto-load history, trim the backlog. The viewport never jumps.",
                "试试下面的按钮——流式输出回复、上滑自动加载历史、裁剪旧消息。视口永远不会跳动。",
              ),
            ),
          ]}
          computeItemKey={({ data }) => data.id}
          itemIdentity={(m) => m.id}
          ItemContent={Bubble}
          onStartReached={loadOlder}
          increaseViewportBy={200}
          style={{ height: 420, width: "100%" }}
        />
      </div>
      <div className="demo-toolbar">
        <button
          type="button"
          className="primary"
          onClick={streaming ? stopStream : startStream}
        >
          {streaming
            ? t(lang, "Stop stream", "停止流式")
            : t(lang, "Stream reply", "流式回复")}
        </button>
        <button
          type="button"
          onClick={() =>
            ref.current?.data.append(
              [
                makeMessage(
                  "user",
                  t(
                    lang,
                    "Another question about virtual lists?",
                    "再问一个关于虚拟列表的问题？",
                  ),
                ),
              ],
              "smooth",
            )
          }
        >
          {t(lang, "Send message", "发送消息")}
        </button>
        <button
          type="button"
          onClick={() => ref.current?.data.removeFromStart(10)}
        >
          {t(lang, "Trim oldest 10", "裁剪最旧 10 条")}
        </button>
        <button
          type="button"
          onClick={() =>
            ref.current?.scrollToItem({
              index: "LAST",
              align: "end",
              behavior: "smooth",
            })
          }
        >
          {t(lang, "Jump to bottom", "跳到底部")}
        </button>
        <span className="status">
          {t(
            lang,
            `history pages loaded: ${pages}`,
            `已加载历史页数：${pages}`,
          )}
        </span>
      </div>
    </div>
  );
}

/** Prepend anchoring: load history while reading mid-list. */
export function PrependDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [loaded, setLoaded] = useState(0);
  const lorem = t(lang, LOREM_EN, LOREM_ZH);

  return (
    <div className="demo-frame">
      <div className="demo-body">
        <SognaVirtualList<Message, null>
          ref={ref}
          initialData={historyPage(30, lorem)}
          computeItemKey={({ data }) => data.id}
          itemIdentity={(m) => m.id}
          ItemContent={Bubble}
          increaseViewportBy={200}
          style={{ height: 320, width: "100%" }}
        />
      </div>
      <div className="demo-toolbar">
        <button
          type="button"
          className="primary"
          onClick={() => {
            setLoaded((n) => n + 20);
            ref.current?.data.prepend(historyPage(20, lorem));
          }}
        >
          {t(lang, "Prepend 20 older items", "向上插入 20 条历史")}
        </button>
        <span className="status">
          {t(
            lang,
            `Scroll anywhere, then prepend — the view stays put. (${loaded} prepended)`,
            `滚到任意位置再插入——视口纹丝不动。（已插入 ${loaded} 条）`,
          )}
        </span>
      </div>
    </div>
  );
}

/** Scroll API playground with a live location readout. */
export function ScrollApiDemo({ lang }: { lang: Lang }) {
  const ref = useRef<SognaVirtualListMethods<Message, null>>(null);
  const [location, setLocation] = useState("");
  const lorem = t(lang, LOREM_EN, LOREM_ZH);

  return (
    <div className="demo-frame">
      <div className="demo-body">
        <SognaVirtualList<Message, null>
          ref={ref}
          initialData={Array.from({ length: 200 }, (_, i) =>
            makeMessage(
              i % 3 === 0 ? "user" : "assistant",
              `#${i} — ${lorem.slice(0, 40 + ((i * 29) % 90))}`,
            ),
          )}
          computeItemKey={({ data }) => data.id}
          itemIdentity={(m) => m.id}
          ItemContent={Bubble}
          onScroll={(loc) =>
            setLocation(
              `first ${loc.firstVisibleItemIndex} · last ${loc.lastVisibleItemIndex}` +
                `${loc.isAtTop ? " · top" : ""}${loc.isAtBottom ? " · bottom" : ""}`,
            )
          }
          style={{ height: 320, width: "100%" }}
        />
      </div>
      <div className="demo-toolbar">
        <button
          type="button"
          onClick={() =>
            ref.current?.scrollToItem({
              index: 0,
              align: "start",
              behavior: "smooth",
            })
          }
        >
          {t(lang, "First", "第一条")}
        </button>
        <button
          type="button"
          onClick={() =>
            ref.current?.scrollToItem({
              index: 100,
              align: "center",
              behavior: "smooth",
            })
          }
        >
          {t(lang, "#100 centered", "#100 居中")}
        </button>
        <button
          type="button"
          onClick={() =>
            ref.current?.scrollToItem({
              index: -1,
              align: "end",
              behavior: "smooth",
            })
          }
        >
          {t(lang, "Last (index -1)", "最后一条（-1）")}
        </button>
        <span className="status">{location}</span>
      </div>
    </div>
  );
}

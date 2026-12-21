import { useCallback, useEffect, useRef, useState } from "react";
import { SognaVirtualList } from "sogna-virtual-list";
import type { SognaVirtualListMethods } from "sogna-virtual-list";

import { conversation, nextId, replyTokens, type Message } from "../lib/conversation";
import { t, type Lang } from "../lib/i18n";

import { Bubble } from "./Bubble";
import { Example } from "./Example";

const HISTORY_PAGE = 20;
const TRIM = 10;
const TOKEN_MS = 45;

export type ChatAction = "stream" | "history" | "trim" | "jump";

interface LogEntry {
  id: number;
  /** Short label for the leading badge, or the measured shift. */
  badge: string;
  measured: boolean;
  text: string;
}

/** What the measuring loop knows about the reader's place. */
interface Watch {
  anchorId: string | null;
  lastTop: number;
  /** Largest unexplained movement since the episode began, in px. */
  maxShift: number;
  /** Frames in this episode in which the place could be measured. */
  measured: number;
}

const formatPx = (px: number) => (px < 0.5 ? "0 px" : `${px.toFixed(1)} px`);

/**
 * A chat thread with a marker on the message the reader is looking at, and a
 * log of what the list did — each entry with the measured movement of that
 * message.
 *
 * Movement is sampled once per animation frame, and only in frames where the
 * reader is neither scrolling nor pinned to the bottom (where following the
 * reply is the point). What is left is movement the reader did not ask for.
 */
export function ChatDemo({
  lang,
  actions,
  autoStream = false,
  initialCount = 16,
  title,
}: {
  lang: Lang;
  actions: ChatAction[];
  /** Title bar text; defaults to the trip the conversation is about. */
  title?: string;
  /** Stream one reply on arrival (skipped when reduced motion is preferred). */
  autoStream?: boolean;
  initialCount?: number;
}) {
  const listRef = useRef<SognaVirtualListMethods<Message, null>>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);

  const [initial] = useState(() => conversation(lang, initialCount));
  const [log, setLog] = useState<LogEntry[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [count, setCount] = useState(initial.length);
  /** The latest measured movement of the reader's place, for the title bar. */
  const [lastShift, setLastShift] = useState<string | null>(null);

  const watch = useRef<Watch>({ anchorId: null, lastTop: 0, maxShift: 0, measured: 0 });
  const lastInputAt = useRef(-Infinity);
  const pointerDown = useRef(false);
  const touching = useRef(false);
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const historyOffset = useRef(0);
  const wasAtBottom = useRef(true);
  const logId = useRef(0);

  const tt = useCallback((en: string, zh: string) => t(lang, en, zh), [lang]);
  const has = (action: ChatAction) => actions.includes(action);

  const addLog = useCallback((badge: string, text: string, measured = false) => {
    logId.current += 1;
    const entry: LogEntry = { id: logId.current, badge, text, measured };
    setLog((entries) => [...entries.slice(-3), entry]);
    if (measured) setLastShift(badge);
  }, []);

  const beginEpisode = () => {
    watch.current.maxShift = 0;
    watch.current.measured = 0;
  };

  const userActive = () =>
    pointerDown.current ||
    touching.current ||
    performance.now() - lastInputAt.current < 250;

  // ---- input tracking: anything the reader does is not a jump ----
  useEffect(() => {
    const scroller = listRef.current?.scrollerElement();
    if (!scroller) return;

    const mark = () => {
      lastInputAt.current = performance.now();
    };
    const onScroll = () => {
      // Momentum after a wheel or a touch keeps arriving as scroll events.
      if (performance.now() - lastInputAt.current < 250) mark();
    };
    const onTouchStart = () => {
      touching.current = true;
      mark();
    };
    const onTouchEnd = () => {
      touching.current = false;
      mark();
    };
    const onPointerDown = () => {
      pointerDown.current = true;
      mark();
    };
    const onPointerUp = () => {
      pointerDown.current = false;
    };

    scroller.addEventListener("wheel", mark, { passive: true });
    scroller.addEventListener("keydown", mark);
    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller.addEventListener("touchend", onTouchEnd, { passive: true });
    scroller.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      scroller.removeEventListener("wheel", mark);
      scroller.removeEventListener("keydown", mark);
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchend", onTouchEnd);
      scroller.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  // ---- the measuring loop, and the marker ----
  useEffect(() => {
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);

      const list = listRef.current;
      const scroller = list?.scrollerElement();
      const marker = markerRef.current;
      const body = bodyRef.current;
      if (!list || !scroller || !marker || !body) return;

      const location = list.getScrollLocation();
      const w = watch.current;
      const viewTop = scroller.getBoundingClientRect().top;

      if (location.isAtBottom) {
        w.anchorId = null;
        marker.style.opacity = "0";
      } else {
        let row = w.anchorId
          ? scroller.querySelector<HTMLElement>(`[data-msg-id="${w.anchorId}"]`)
          : null;

        if (!row || userActive()) {
          // Re-pick the reader's place: the first message that starts inside
          // the viewport.
          row =
            Array.from(scroller.querySelectorAll<HTMLElement>("[data-msg-id]")).find(
              (candidate) => candidate.getBoundingClientRect().top >= viewTop - 0.5,
            ) ?? null;
          w.anchorId = row?.dataset.msgId ?? null;
          w.lastTop = row ? row.getBoundingClientRect().top - viewTop : 0;
        } else {
          const top = row.getBoundingClientRect().top - viewTop;
          w.maxShift = Math.max(w.maxShift, Math.abs(top - w.lastTop));
          w.measured += 1;
          w.lastTop = top;
        }

        if (row) {
          const rect = row.getBoundingClientRect();
          marker.style.opacity = "1";
          marker.style.transform = `translateY(${rect.top - body.getBoundingClientRect().top}px)`;
          marker.style.height = `${rect.height}px`;
        } else {
          marker.style.opacity = "0";
        }
      }

      // Narrate the moments the reader leaves and rejoins a streaming reply.
      if (streamTimer.current && wasAtBottom.current !== location.isAtBottom) {
        if (location.isAtBottom) {
          addLog(tt("Follow", "跟随"), tt("Back at the bottom. Following the reply again.", "回到底部，继续跟随回复。"));
        } else {
          addLog(
            tt("Scroll", "滚动"),
            tt("You scrolled up. The reply keeps streaming without moving you.", "你向上滚动了。回复继续输出，但不会带着你走。"),
          );
        }
        beginEpisode();
      }
      wasAtBottom.current = location.isAtBottom;
    };

    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, [addLog, tt]);

  /** Report an action once the list has settled, with the measured shift. */
  const afterSettle = (label: string, measuredText: (px: string) => string, plainText: string) => {
    beginEpisode();
    let frames = 0;
    const tick = () => {
      frames += 1;
      if (frames < 12) {
        requestAnimationFrame(tick);

        return;
      }

      const w = watch.current;
      if (w.measured > 0 && w.anchorId) {
        addLog(formatPx(w.maxShift), measuredText(formatPx(w.maxShift)), true);
      } else {
        addLog(label, plainText);
      }
    };
    requestAnimationFrame(tick);
  };

  // ---- actions ----
  const stopStream = useCallback(
    (finished: boolean) => {
      if (!streamTimer.current) return;

      clearInterval(streamTimer.current);
      streamTimer.current = null;
      setStreaming(false);

      const w = watch.current;
      if (!finished) {
        addLog(tt("Stream", "输出"), tt("Stopped the reply.", "已停止回复。"));
      } else if (wasAtBottom.current) {
        addLog(tt("Stream", "输出"), tt("Reply finished. Followed it to the end.", "回复完成，一路跟随到底。"));
      } else if (w.measured > 0) {
        addLog(
          formatPx(w.maxShift),
          tt(
            `Reply finished. Your place moved ${formatPx(w.maxShift)} while you read.`,
            `回复完成。你阅读期间，所读位置移动了 ${formatPx(w.maxShift)}。`,
          ),
          true,
        );
      } else {
        addLog(tt("Stream", "输出"), tt("Reply finished.", "回复完成。"));
      }
    },
    [addLog, tt],
  );

  const startStream = useCallback(() => {
    if (streamTimer.current) return;

    const tokens = replyTokens(lang);
    const id = nextId("r");
    let index = 0;

    listRef.current?.data.append(
      [{ id, role: "assistant", text: tokens[0] ?? "", day: "2026-12-12" }],
      "auto",
    );
    setCount((n) => n + 1);
    setStreaming(true);
    beginEpisode();
    addLog(
      tt("Stream", "输出"),
      tt("Streaming a reply. Following it while you are at the bottom.", "正在流式输出回复。你在底部时，列表会跟随它。"),
    );

    streamTimer.current = setInterval(() => {
      index += 1;
      if (index >= tokens.length) {
        stopStream(true);

        return;
      }

      const token = tokens[index];
      listRef.current?.data.map(
        (message) => (message.id === id ? { ...message, text: message.text + token } : message),
        "auto",
      );
    }, TOKEN_MS);
  }, [addLog, lang, stopStream, tt]);

  const loadOlder = () => {
    historyOffset.current += HISTORY_PAGE;
    afterSettle(
      tt("History", "历史"),
      (px) => tt(`Loaded ${HISTORY_PAGE} older messages above. Your place moved ${px}.`, `在上方加载了 ${HISTORY_PAGE} 条更早的消息，所读位置移动了 ${px}。`),
      tt(`Loaded ${HISTORY_PAGE} older messages above.`, `在上方加载了 ${HISTORY_PAGE} 条更早的消息。`),
    );
    listRef.current?.data.prepend(conversation(lang, HISTORY_PAGE, 1000 - historyOffset.current));
    setCount((n) => n + HISTORY_PAGE);
  };

  const trim = () => {
    afterSettle(
      tt("Trim", "删除"),
      (px) => tt(`Removed the ${TRIM} oldest messages. Your place moved ${px}.`, `删除了最早的 ${TRIM} 条消息，所读位置移动了 ${px}。`),
      tt(`Removed the ${TRIM} oldest messages.`, `删除了最早的 ${TRIM} 条消息。`),
    );
    listRef.current?.data.removeFromStart(TRIM);
    setCount((n) => n - TRIM);
  };

  const jumpToLatest = () => {
    // A programmatic scroll is movement the reader asked for.
    lastInputAt.current = performance.now() + 1000;
    listRef.current?.scrollToItem({
      index: "LAST",
      align: "end",
      behavior: "smooth",
      done: () => addLog(tt("Jump", "跳转"), tt("Jumped to the latest message.", "已跳到最新消息。")),
    });
  };

  // History arrives a moment later, as it would from a server.
  const loadOlderRef = useRef(loadOlder);
  loadOlderRef.current = loadOlder;
  const onStartReached = useCallback(() => {
    window.setTimeout(() => loadOlderRef.current(), 350);
  }, []);

  const opened = useRef(false);
  useEffect(() => {
    // Logged once, even when StrictMode runs this effect twice in development.
    if (!opened.current) {
      opened.current = true;
      addLog(tt("Open", "打开"), tt("Opened on the latest message.", "已定位到最新消息。"));
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = autoStream && !reduced ? window.setTimeout(startStream, 900) : undefined;

    return () => {
      window.clearTimeout(timer);
      if (streamTimer.current) clearInterval(streamTimer.current);
      streamTimer.current = null;
    };
    // Once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Example
      lang={lang}
      title={title ?? tt("Lake Verda trip", "绿湖徒步")}
      meta={
        lastShift
          ? tt(`Your place moved ${lastShift}`, `所读位置移动 ${lastShift}`)
          : tt(`${count} messages`, `${count} 条消息`)
      }
      actions={
        <>
          {has("stream") ? (
            <button type="button" className="btn btn-filled" onClick={() => (streaming ? stopStream(false) : startStream())}>
              {streaming ? tt("Stop the reply", "停止回复") : tt("Stream a reply", "流式输出回复")}
            </button>
          ) : null}
          {has("history") ? (
            <button type="button" className="btn btn-tonal" onClick={loadOlder}>
              {tt("Load older messages", "加载更早的消息")}
            </button>
          ) : null}
          {has("trim") ? (
            <button type="button" className="btn btn-tonal" onClick={trim} disabled={count <= TRIM + 6}>
              {tt(`Remove ${TRIM} oldest`, `删除最早的 ${TRIM} 条`)}
            </button>
          ) : null}
          {has("jump") ? (
            <button type="button" className="btn btn-outlined" onClick={jumpToLatest}>
              {tt("Jump to latest", "跳到最新")}
            </button>
          ) : null}
        </>
      }
      footer={
        <section className="event-log" aria-live="polite">
          <h3>{tt("What the list did", "列表做了什么")}</h3>
          <ol>
            {log.map((entry) => (
              <li key={entry.id}>
                <span className={entry.measured ? "badge measured" : "badge"}>{entry.badge}</span>
                {entry.text}
              </li>
            ))}
          </ol>
        </section>
      }
    >
      <div ref={bodyRef}>
        <SognaVirtualList<Message, null>
          ref={listRef}
          initialData={initial}
          messageFlow="bottom-up"
          computeItemKey={({ data }) => data.id}
          itemIdentity={(message) => message.id}
          ItemContent={Bubble}
          onStartReached={has("history") ? onStartReached : undefined}
          increaseViewportBy={300}
          className="list-viewport"
          aria-label={tt("Demo conversation", "演示对话")}
          tabIndex={0}
        />
        <div className="place-marker" ref={markerRef} aria-hidden="true" />
      </div>
    </Example>
  );
}

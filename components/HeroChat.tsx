"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SognaVirtualList } from "sogna-virtual-list";
import type { SognaVirtualListMethods } from "sogna-virtual-list";

import { conversation, nextId, replyTokens, type Message } from "@/lib/conversation";
import { t, type Lang } from "@/lib/i18n";

import { Bubble } from "./Bubble";

const HISTORY_PAGE = 20;
const TRIM = 10;
const TOKEN_MS = 45;

interface LogEntry {
  id: number;
  text: string;
  /** Set when the entry reports a measured shift of the reader's place. */
  shift?: number;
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

function formatPx(px: number) {
  return px < 0.5 ? "0" : px.toFixed(1);
}

/**
 * The hero demo: a real chat thread with a highlighter on the message the
 * reader is looking at, and a log of what the list did — each entry with the
 * measured movement of that message.
 *
 * Movement is measured once per animation frame, and only in frames where
 * the reader is neither scrolling nor pinned to the bottom (where following
 * the reply is the point). Anything left is movement the reader did not ask
 * for: a jump.
 */
export function HeroChat({ lang }: { lang: Lang }) {
  const listRef = useRef<SognaVirtualListMethods<Message, null>>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLDivElement>(null);

  const [initial] = useState(() => conversation(lang, 16));
  const [log, setLog] = useState<LogEntry[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [count, setCount] = useState(initial.length);

  const watch = useRef<Watch>({ anchorId: null, lastTop: 0, maxShift: 0, measured: 0 });
  const lastInputAt = useRef(-Infinity);
  const pointerDown = useRef(false);
  const touching = useRef(false);
  const streamTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const historyOffset = useRef(0);
  const wasAtBottom = useRef(true);
  const logId = useRef(0);

  const tt = useCallback((en: string, zh: string) => t(lang, en, zh), [lang]);

  const addLog = useCallback((text: string, shift?: number) => {
    logId.current += 1;
    const entry: LogEntry = { id: logId.current, text, shift };
    setLog((entries) => [...entries.slice(-3), entry]);
  }, []);

  const beginEpisode = () => {
    watch.current.maxShift = 0;
    watch.current.measured = 0;
  };

  /** Resolve after the list has settled: a few frames with no movement. */
  const afterSettle = (run: () => void) => {
    let frames = 0;
    const tick = () => {
      frames += 1;
      if (frames >= 12) run();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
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
      // Momentum after a wheel or touch keeps arriving as scroll events.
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
      mark();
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

  // ---- the measuring loop, and the highlighter ----
  useEffect(() => {
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);

      const list = listRef.current;
      const scroller = list?.scrollerElement();
      const marker = markerRef.current;
      const container = frameRef.current;
      if (!list || !scroller || !marker || !container) return;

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
          // Re-pick the reader's place: the first message that starts
          // inside the viewport.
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
          const origin = container.getBoundingClientRect().top;
          marker.style.opacity = "1";
          marker.style.transform = `translateY(${rect.top - origin}px)`;
          marker.style.height = `${rect.height}px`;
        } else {
          marker.style.opacity = "0";
        }
      }

      // Narrate the moments the reader leaves and rejoins a streaming reply.
      if (streamTimer.current && wasAtBottom.current !== location.isAtBottom) {
        addLog(
          location.isAtBottom
            ? tt("Back at the bottom. Following the reply again.", "回到底部，继续跟随回复。")
            : tt(
                "You scrolled up. The reply keeps streaming without moving you.",
                "你向上滚动了。回复继续输出，但不会带着你走。",
              ),
        );
        beginEpisode();
      }
      wasAtBottom.current = location.isAtBottom;
    };

    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
  }, [addLog, tt]);

  // ---- actions ----
  const stopStream = useCallback(
    (finished: boolean) => {
      if (!streamTimer.current) return;

      clearInterval(streamTimer.current);
      streamTimer.current = null;
      setStreaming(false);

      const w = watch.current;
      if (!finished) {
        addLog(tt("Stopped the reply.", "已停止回复。"));
      } else if (wasAtBottom.current) {
        addLog(tt("Reply finished. Followed it to the end.", "回复完成，一路跟随到底。"));
      } else if (w.measured > 0) {
        addLog(
          tt(
            `Reply finished. Your place moved ${formatPx(w.maxShift)} px while you read.`,
            `回复完成。你阅读期间，所读位置移动了 ${formatPx(w.maxShift)} px。`,
          ),
          w.maxShift,
        );
      } else {
        addLog(tt("Reply finished.", "回复完成。"));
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
      tt(
        "Streaming a reply. Following it while you are at the bottom.",
        "正在流式输出回复。你在底部时，列表会跟随它。",
      ),
    );

    streamTimer.current = setInterval(() => {
      index += 1;
      if (index >= tokens.length) {
        stopStream(true);

        return;
      }

      const token = tokens[index];
      listRef.current?.data.map(
        (message) =>
          message.id === id ? { ...message, text: message.text + token } : message,
        "auto",
      );
    }, TOKEN_MS);
  }, [addLog, lang, stopStream, tt]);

  const measured = (label: (px: string) => string, plain: string) => {
    beginEpisode();
    afterSettle(() => {
      const w = watch.current;
      if (w.measured > 0 && w.anchorId) addLog(label(formatPx(w.maxShift)), w.maxShift);
      else addLog(plain);
    });
  };

  const loadOlder = useCallback(() => {
    historyOffset.current += HISTORY_PAGE;
    const older = conversation(
      lang,
      HISTORY_PAGE,
      1000 - historyOffset.current,
    );

    measured(
      (px) =>
        tt(
          `Loaded ${HISTORY_PAGE} older messages above. Your place moved ${px} px.`,
          `在上方加载了 ${HISTORY_PAGE} 条更早的消息。所读位置移动了 ${px} px。`,
        ),
      tt(
        `Loaded ${HISTORY_PAGE} older messages above.`,
        `在上方加载了 ${HISTORY_PAGE} 条更早的消息。`,
      ),
    );
    listRef.current?.data.prepend(older);
    setCount((n) => n + HISTORY_PAGE);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, tt]);

  const trim = () => {
    measured(
      (px) =>
        tt(
          `Removed the ${TRIM} oldest messages. Your place moved ${px} px.`,
          `删除了最早的 ${TRIM} 条消息。所读位置移动了 ${px} px。`,
        ),
      tt(`Removed the ${TRIM} oldest messages.`, `删除了最早的 ${TRIM} 条消息。`),
    );
    listRef.current?.data.removeFromStart(TRIM);
    setCount((n) => n - TRIM);
  };

  const jumpToLatest = () => {
    lastInputAt.current = performance.now() + 1000;
    listRef.current?.scrollToItem({
      index: "LAST",
      align: "end",
      behavior: "smooth",
      done: () => addLog(tt("Jumped to the latest message.", "已跳到最新消息。")),
    });
  };

  // History arrives a moment later, as it would from a server.
  const onStartReached = useCallback(() => {
    window.setTimeout(loadOlder, 350);
  }, [loadOlder]);

  // The page's one piece of unprompted motion: a reply streams in once, on
  // arrival — unless the reader prefers reduced motion.
  useEffect(() => {
    addLog(tt("Opened on the latest message.", "已定位到最新消息。"));

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setTimeout(startStream, 900);

    return () => {
      window.clearTimeout(timer);
      if (streamTimer.current) clearInterval(streamTimer.current);
      streamTimer.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="hero-chat">
      <div className="thread" ref={frameRef}>
        <SognaVirtualList<Message, null>
          ref={listRef}
          initialData={initial}
          messageFlow="bottom-up"
          computeItemKey={({ data }) => data.id}
          itemIdentity={(message) => message.id}
          ItemContent={Bubble}
          onStartReached={onStartReached}
          increaseViewportBy={300}
          className="thread-scroller"
          aria-label={tt("Demo conversation", "演示对话")}
          tabIndex={0}
        />
        <div className="place-marker" ref={markerRef} aria-hidden="true" />
      </div>

      <div className="thread-controls">
        <button
          type="button"
          className="button primary"
          onClick={() => (streaming ? stopStream(false) : startStream())}
        >
          {streaming ? tt("Stop the reply", "停止回复") : tt("Stream a reply", "流式输出回复")}
        </button>
        <button type="button" className="button" onClick={loadOlder}>
          {tt("Load older messages", "加载更早的消息")}
        </button>
        <button
          type="button"
          className="button"
          onClick={trim}
          disabled={count <= TRIM + 6}
        >
          {tt(`Remove ${TRIM} oldest`, `删除最早的 ${TRIM} 条`)}
        </button>
        <button type="button" className="button" onClick={jumpToLatest}>
          {tt("Jump to latest", "跳到最新")}
        </button>
      </div>

      <p className="thread-hint">
        <span className="swatch" aria-hidden="true" />
        {tt(
          "Scroll up while a reply streams. The highlighted message is your place; watch it stay put.",
          "在回复输出时向上滚动。高亮的就是你正在读的位置，看看它会不会动。",
        )}
      </p>

      <section className="recorder" aria-live="polite" aria-label={tt("What the list did", "列表做了什么")}>
        <h2 className="recorder-title">{tt("What the list just did", "列表刚刚做了什么")}</h2>
        <ol>
          {log.map((entry) => (
            <li key={entry.id} className={entry.shift !== undefined ? "measured" : undefined}>
              {entry.text}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

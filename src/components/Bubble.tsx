import type { Message } from "../lib/conversation";

/** One chat message. `data-msg-id` lets the chat demo find the reader's place. */
export function Bubble({ data }: { data: Message }) {
  return (
    <div className={`bubble-row ${data.role}`} data-msg-id={data.id}>
      <p className="bubble">{data.text}</p>
    </div>
  );
}

/** A message with its position in the thread, for the long-list examples. */
export function NumberedBubble({ data, index }: { data: Message; index: number }) {
  return (
    <div className={`bubble-row ${data.role}`} data-msg-id={data.id}>
      <p className="bubble">
        <span className="bubble-index">{(index + 1).toLocaleString()}</span>
        {data.text}
      </p>
    </div>
  );
}

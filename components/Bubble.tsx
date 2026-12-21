import type { Message } from "@/lib/conversation";

/** One chat message. `data-msg-id` lets the hero demo find the reader's place. */
export function Bubble({ data }: { data: Message }) {
  return (
    <div className={`bubble-row ${data.role}`} data-msg-id={data.id}>
      <p className="bubble">{data.text}</p>
    </div>
  );
}

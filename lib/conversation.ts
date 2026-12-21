import type { Lang } from "./i18n";

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** ISO date (yyyy-mm-dd), used by the day-separator demo. */
  day: string;
}

/**
 * The demo conversation: someone planning a weekend hike with an assistant.
 * Lines vary from a few words to a full paragraph, because uneven heights are
 * exactly what the list has to handle.
 */
const LINES: Record<Lang, [Message["role"], string][]> = {
  en: [
    ["user", "I want to do a two-day hike next weekend. Somewhere with a lake, not too crowded."],
    ["assistant", "Good brief. How far are you willing to drive, and do you want to camp or stay in a hut?"],
    ["user", "Three hours max. Hut, if there's one with beds."],
    ["assistant", "Then the ridge loop above Lake Verda fits well: 14 km on the first day, a staffed hut with bunks at the halfway point, and a shorter 9 km descent on Sunday. Huts on that route take reservations up to two weeks ahead, so book soon."],
    ["user", "How steep is it?"],
    ["assistant", "About 900 m of climbing on day one, most of it in the first 5 km. After the saddle it's a gentle traverse along the ridge."],
    ["user", "Ok. What do I actually need to pack for one night in a hut?"],
    ["assistant", "A sleeping-bag liner (huts provide blankets, not sheets), earplugs, a headlamp, cash for dinner, and layers — it can be 15 degrees colder up there than in the valley."],
    ["user", "Is the water at the hut drinkable?"],
    ["assistant", "Yes, the hut has treated water. Carry 1.5 litres for the climb; there's no reliable stream before the saddle."],
    ["user", "Nice."],
    ["assistant", "One more thing: the last bus back from the trailhead leaves at 17:40 on Sundays. If you start the descent by 13:00 you'll have plenty of margin."],
    ["user", "Can you check the forecast closer to the date?"],
    ["assistant", "I can't look ahead yet — the forecast only becomes reliable about three days out. Ask me again on Wednesday and I'll compare the valley and ridge forecasts."],
    ["user", "What if it rains?"],
    ["assistant", "The lake shore path is a good bad-weather alternative: same start, stays below the treeline, and you can still reach the hut by a forest track. It adds 3 km but avoids the exposed ridge."],
  ],
  zh: [
    ["user", "下周末想走一条两天的徒步线，最好有湖，人别太多。"],
    ["assistant", "明白。你最多愿意开多久的车？想露营还是住山屋？"],
    ["user", "最多三小时。住山屋，最好有床位。"],
    ["assistant", "那绿湖上方的山脊环线很合适：第一天 14 公里，半途有一座有人值守、带床位的山屋；周日下山 9 公里，比较轻松。这条线上的山屋最早提前两周开放预订，建议尽快订。"],
    ["user", "坡陡吗？"],
    ["assistant", "第一天累计爬升约 900 米，大部分集中在前 5 公里。过了垭口以后就是沿山脊的缓坡横切。"],
    ["user", "好。山屋住一晚，到底要带些什么？"],
    ["assistant", "睡袋内胆（山屋提供被子，不提供床单）、耳塞、头灯、晚饭用的现金，还有分层的衣服——山上可能比谷底冷 15 度。"],
    ["user", "山屋的水能直接喝吗？"],
    ["assistant", "可以，山屋有处理过的饮用水。爬升路上带 1.5 升，垭口之前没有稳定的溪水。"],
    ["user", "不错。"],
    ["assistant", "还有一点：周日从登山口回城的末班车是 17:40。13 点前开始下山，时间就很充裕。"],
    ["user", "临近出发时能帮我看看天气吗？"],
    ["assistant", "现在还看不了——天气预报大概提前三天才比较可靠。周三再问我，我帮你对比谷底和山脊的预报。"],
    ["user", "要是下雨呢？"],
    ["assistant", "湖边步道是不错的雨天备选：起点相同，全程在林线以下，也能走林道到达山屋。多走 3 公里，但避开了暴露的山脊。"],
  ],
};

/** The reply the hero demo streams, one token at a time. */
const REPLY: Record<Lang, string> = {
  en:
    "Here's a plan for Saturday. Leave town by 7:00 so you're on the trail before 10:00 — the climb is in shade until about noon, which makes the first 5 km much easier. " +
    "Take the left fork at the old quarry; the signposted route is longer and joins the same path anyway. " +
    "You should reach the saddle around 13:00. Stop there for lunch: it's the last sheltered spot before the ridge, and the view down to the lake is the best of the whole loop. " +
    "From the saddle it's two easy hours to the hut. Dinner is served at 18:30, so there's time for a swim if the weather holds. " +
    "On Sunday, have breakfast at 7:00 and start down by 8:30. That leaves you four hours of margin for the 17:40 bus, enough for a long coffee in the village at the trailhead.",
  zh:
    "周六可以这样安排：7 点前出城，10 点前上山——中午之前爬升段都在树荫里，前 5 公里会轻松很多。" +
    "到旧采石场的岔口走左边；有路标的那条更长，最后也会汇到同一条路上。" +
    "大约 13 点到达垭口，在那里吃午饭：那是上山脊前最后一个能避风的地方，也是整条环线俯瞰湖面视野最好的位置。" +
    "从垭口到山屋是两小时的轻松路段。晚饭 18:30 开始，天气好的话还来得及下湖游个泳。" +
    "周日 7 点吃早饭，8:30 前开始下山。离 17:40 的末班车还有四个小时的余量，足够在登山口的小村里慢慢喝杯咖啡。",
};

let counter = 0;

/** A fresh id. Ids only need to be unique within a page view. */
export function nextId(prefix = "m"): string {
  counter += 1;

  return `${prefix}${counter}`;
}

/** `count` consecutive messages from the conversation, starting at `from`. */
export function conversation(
  lang: Lang,
  count: number,
  from = 0,
  day = "2026-12-12",
): Message[] {
  const lines = LINES[lang];

  return Array.from({ length: count }, (_, i) => {
    const [role, text] = lines[(from + i) % lines.length]!;

    return { id: nextId(), role, text, day };
  });
}

/**
 * Split the reply into the chunks a model would stream: words in English,
 * two or three characters at a time in Chinese.
 */
export function replyTokens(lang: Lang): string[] {
  const reply = REPLY[lang];

  return lang === "zh"
    ? (reply.match(/.{1,3}/gu) ?? [])
    : reply.split(/(?<=\s)/u);
}

/** A thread spread over several days, for the day-separator demo. */
export function multiDayConversation(lang: Lang): Message[] {
  const days = ["2026-12-08", "2026-12-09", "2026-12-11", "2026-12-12", "2026-12-14"];
  const out: Message[] = [];

  days.forEach((day, d) => {
    out.push(...conversation(lang, 6 + ((d * 3) % 5), d * 4, day));
  });

  return out;
}

export function formatDay(lang: Lang, day: string): string {
  const date = new Date(`${day}T12:00:00Z`);

  return new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-GB", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

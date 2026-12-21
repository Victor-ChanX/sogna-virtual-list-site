import type { Metadata } from "next";

import { sans } from "@/lib/fonts";
import { BASE_PATH } from "@/lib/i18n";

import "../globals.css";

export const metadata: Metadata = {
  title: "sogna-virtual-list — 保持阅读位置的 React 聊天虚拟列表",
  description:
    "为聊天和 AI 对话做的 React 虚拟列表。回复流式输出、更早的消息在上方加载、旧消息被删除时，你正在读的消息都停在原处。MIT 许可。",
  alternates: { languages: { en: `${BASE_PATH}/` } },
  openGraph: {
    title: "sogna-virtual-list",
    description: "聊天在动，你读到的地方不动。为聊天和 AI 对话做的 React 虚拟列表。",
    type: "website",
  },
};

export default function ChineseRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}

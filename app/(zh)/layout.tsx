import type { Metadata } from "next";

import "../globals.css";

export const metadata: Metadata = {
  title: "sogna-virtual-list — 为聊天与流式场景而生的 React 虚拟列表",
  description:
    "轻量、MIT 协议的 React 虚拟列表，为聊天、信息流与动态高度消息 UI 调优。流式回复、历史加载、消息裁剪都不会让视口跳动。",
  keywords: [
    "react",
    "虚拟列表",
    "虚拟滚动",
    "聊天",
    "流式输出",
    "无限滚动",
    "动态高度",
  ],
  alternates: {
    languages: {
      en: "/",
    },
  },
};

export default function ChineseRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

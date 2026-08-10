import type { Metadata } from "next";

import "../globals.css";

export const metadata: Metadata = {
  title: "sogna-virtual-list — React virtual list for chat & streaming UIs",
  description:
    "A lightweight MIT-licensed React virtual list tuned for chat, feeds, and dynamic-height message UIs. Streaming replies, history loading and trims without the viewport ever jumping.",
  keywords: [
    "react",
    "virtual list",
    "virtualized",
    "chat",
    "streaming",
    "infinite scroll",
    "dynamic height",
  ],
  alternates: {
    languages: {
      "zh-CN": "/zh/",
    },
  },
  openGraph: {
    title: "sogna-virtual-list",
    description:
      "The chat-native React virtual list — streaming, history loading and trims without jumps.",
    type: "website",
  },
};

export default function EnglishRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

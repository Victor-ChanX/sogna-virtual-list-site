import type { Metadata } from "next";

import { sans } from "@/lib/fonts";
import { BASE_PATH } from "@/lib/i18n";

import "../globals.css";

export const metadata: Metadata = {
  title: "sogna-virtual-list — a React virtual list for chat that keeps your place",
  description:
    "A React virtual list for chat and AI conversations. Replies stream in, older messages load above, old ones are trimmed, and the message you are reading stays where it is. MIT licensed.",
  alternates: { languages: { "zh-CN": `${BASE_PATH}/zh/` } },
  openGraph: {
    title: "sogna-virtual-list",
    description: "The chat moves. Your place doesn’t. A React virtual list for chat and AI conversations.",
    type: "website",
  },
};

export default function EnglishRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}

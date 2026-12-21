import { Schibsted_Grotesk } from "next/font/google";

/**
 * Latin text. Chinese falls through to the system's CJK face (PingFang SC,
 * Noto Sans SC, Microsoft YaHei) — shipping a CJK web font would weigh
 * several megabytes.
 */
export const sans = Schibsted_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

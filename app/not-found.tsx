import Link from "next/link";

import { sans } from "@/lib/fonts";

import "./globals.css";

/**
 * With one root layout per language, Next has no layout to fall back on for
 * the 404 page, so this one carries its own html/body shell.
 */
export default function NotFound() {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <main className="not-found">
          <h1>This page does not exist.</h1>
          <p lang="zh-CN">页面不存在。</p>
          <p>
            <Link href="/">Go to the demo</Link>
            <Link href="/zh/" lang="zh-CN">
              前往演示
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}

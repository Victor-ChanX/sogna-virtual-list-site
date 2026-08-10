import Link from "next/link";

import "./globals.css";

/**
 * With multiple root layouts (one per language) Next has no layout to fall
 * back on for the 404 page, so this one carries its own html/body shell.
 */
export default function NotFound() {
  return (
    <html lang="en">
      <body>
        <main className="content" style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 style={{ marginBottom: 8 }}>404</h1>
          <p style={{ color: "var(--text-soft)" }}>
            This page does not exist. / 页面不存在。
          </p>
          <p>
            <Link href="/">Documentation</Link> · <Link href="/zh/">中文文档</Link>
          </p>
        </main>
      </body>
    </html>
  );
}

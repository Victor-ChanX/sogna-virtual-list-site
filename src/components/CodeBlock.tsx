import { useMemo, useState } from "react";
import { highlight } from "sugar-high";

import { t, type Lang } from "../lib/i18n";

/** Highlight JS/TS/TSX; anything else is shown as plain text. */
export function highlightCode(code: string, language: string): string {
  if (/^(tsx?|jsx?|typescript|javascript)$/i.test(language)) {
    return highlight(code);
  }

  return code
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function CodeBlock({
  code,
  lang,
  filename,
  language = "tsx",
}: {
  code: string;
  lang: Lang;
  /** Shown in the header, e.g. "Chat.tsx" or "Terminal". */
  filename: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => highlightCode(code, language), [code, language]);

  return (
    <figure className="code-block">
      <figcaption className="code-block-header">
        <span>{filename}</span>
        <button
          type="button"
          className="btn btn-text"
          onClick={() => {
            void navigator.clipboard.writeText(code).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? t(lang, "Copied", "已复制") : t(lang, "Copy", "复制")}
        </button>
      </figcaption>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  );
}

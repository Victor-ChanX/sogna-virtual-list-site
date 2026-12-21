"use client";

import { useState } from "react";

import { t, type Lang } from "@/lib/i18n";

export function CodeBlock({
  code,
  lang,
  compact = false,
}: {
  code: string;
  lang: Lang;
  /** A single command line, such as the install command. */
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className={compact ? "codeblock compact" : "codeblock"}>
      <pre>
        <code>{code}</code>
      </pre>
      <button
        type="button"
        className="copy"
        onClick={() => {
          void navigator.clipboard.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          });
        }}
      >
        {copied ? t(lang, "Copied", "已复制") : t(lang, "Copy", "复制")}
      </button>
    </div>
  );
}

"use client";

import { useState } from "react";

import { t, type Lang } from "@/lib/i18n";

export function CodeBlock({ code, lang }: { code: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="codeblock">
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
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

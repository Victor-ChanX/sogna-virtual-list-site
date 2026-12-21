import type { ReactNode } from "react";

import { t, type Lang } from "../lib/i18n";

/**
 * The frame every live example sits in: an M3 outlined card with a title
 * row, the running example, an action row and an optional status line.
 */
export function Example({
  lang,
  children,
  actions,
  status,
  footer,
}: {
  lang: Lang;
  children: ReactNode;
  actions?: ReactNode;
  status?: ReactNode;
  /** Extra content under the actions, such as the event log. */
  footer?: ReactNode;
}) {
  return (
    <section className="example" aria-label={t(lang, "Live example", "在线示例")}>
      <div className="example-header">
        <span className="live-dot" aria-hidden="true" />
        {t(lang, "Live example", "在线示例")}
      </div>
      <div className="example-body">{children}</div>
      {actions ? <div className="example-actions">{actions}</div> : null}
      {status ? (
        <p className="example-status" aria-live="polite">
          {status}
        </p>
      ) : null}
      {footer}
    </section>
  );
}

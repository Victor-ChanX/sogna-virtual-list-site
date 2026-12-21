import type { ReactNode } from "react";

import { t, type Lang } from "../lib/i18n";

/**
 * The frame every live example sits in: an app window, as product UI is shown
 * on topographlab.com — a title bar with a live indicator and a short meta
 * line, the running example, then its controls.
 */
export function Example({
  lang,
  title,
  meta,
  children,
  actions,
  status,
  footer,
}: {
  lang: Lang;
  /** Shown in the title bar; defaults to "Live example". */
  title?: string;
  /** Right side of the title bar: a live figure such as a count. */
  meta?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  status?: ReactNode;
  /** Extra content under the controls, such as the event log. */
  footer?: ReactNode;
}) {
  const label = title ?? t(lang, "Live example", "在线示例");

  return (
    <section className="window" aria-label={label}>
      <div className="window-bar">
        <span className="window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="window-title">
          <span className="live-dot" aria-hidden="true" />
          {label}
        </span>
        {meta ? <span className="window-meta">{meta}</span> : null}
      </div>
      <div className="window-body">{children}</div>
      {actions ? <div className="window-actions">{actions}</div> : null}
      {status ? (
        <p className="window-status" aria-live="polite">
          {status}
        </p>
      ) : null}
      {footer}
    </section>
  );
}

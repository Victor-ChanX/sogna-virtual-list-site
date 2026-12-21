/** Material Symbols-style outline icons, drawn on a 24px grid. */

export function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function OpenInNewIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/** The brand mark: three message bars, the middle one sent by "you". Fixed
 * colors, so it reads the same on light and dark app bars. */
export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" className="brand-mark" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2d6e9e" />
      <rect x="7" y="8" width="14" height="4" rx="2" fill="#ceefcc" />
      <rect x="11" y="14" width="14" height="4" rx="2" fill="#ffffff" />
      <rect x="7" y="20" width="11" height="4" rx="2" fill="#aceefe" />
    </svg>
  );
}

import type { CSSProperties } from 'react';

/**
 * Pola mikro di sudut kartu layanan. Tiap kategori punya bentuk berbeda
 * supaya kategori langsung terbaca tanpa harus baca teksnya.
 */
export function CategoryPattern({ pattern, accent }: { pattern: string; accent: string }) {
  const style = { '--pattern-accent': accent } as CSSProperties;

  if (pattern === 'frame') {
    return (
      <svg viewBox="0 0 44 44" aria-hidden className="h-11 w-11" style={style}>
        <g stroke="var(--pattern-accent)" strokeWidth="1.6" fill="none" opacity="0.55">
          <path d="M4 14V8a4 4 0 0 1 4-4h6" />
          <path d="M40 14V8a4 4 0 0 0-4-4h-6" />
          <path d="M4 30v6a4 4 0 0 0 4 4h6" />
          <path d="M40 30v6a4 4 0 0 1-4 4h-6" />
        </g>
        <g fill="var(--pattern-accent)" opacity="0.4">
          <rect x="9" y="20" width="4" height="4" />
          <rect x="15" y="20" width="4" height="4" />
          <rect x="21" y="20" width="4" height="4" />
          <rect x="27" y="20" width="4" height="4" />
          <rect x="9" y="26" width="4" height="4" />
          <rect x="15" y="26" width="4" height="4" />
          <rect x="21" y="26" width="4" height="4" />
          <rect x="27" y="26" width="4" height="4" />
        </g>
      </svg>
    );
  }

  if (pattern === 'grid') {
    return (
      <svg viewBox="0 0 44 44" aria-hidden className="h-11 w-11" style={style}>
        <g fill="none" stroke="var(--pattern-accent)" strokeWidth="1.5" opacity="0.5">
          <rect x="6" y="6" width="13" height="13" rx="2.5" />
          <rect x="25" y="6" width="13" height="13" rx="2.5" />
          <rect x="6" y="25" width="13" height="13" rx="2.5" />
        </g>
        <rect x="25" y="25" width="13" height="13" rx="2.5" fill="var(--pattern-accent)" opacity="0.28" />
        <g fill="var(--pattern-accent)" opacity="0.75">
          <rect x="10" y="10" width="5" height="5" rx="1.2" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 44 44" aria-hidden className="h-11 w-11" style={style}>
      <g fill="var(--pattern-accent)">
        <rect x="4" y="30" width="6" height="10" rx="1.5" opacity="0.28" />
        <rect x="14" y="24" width="6" height="16" rx="1.5" opacity="0.42" />
        <rect x="24" y="16" width="6" height="24" rx="1.5" opacity="0.58" />
        <rect x="34" y="6" width="6" height="34" rx="1.5" opacity="0.8" />
      </g>
    </svg>
  );
}

import type { CSSProperties } from 'react';

/** Style untuk animasi reveal (jeda dalam milidetik). */
export const revealStyle = (delay = 0): CSSProperties =>
  ({ '--reveal-delay': `${delay}ms` }) as CSSProperties;

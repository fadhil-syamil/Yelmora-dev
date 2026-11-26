'use client';

import Image from 'next/image';
import { useSite } from '@/components/data-provider';

type BrandProps = {
  /** Tinggi logo dalam piksel. Lebar menyesuaikan rasio logo (512:379). */
  height?: number;
  /** Tampilan di atas latar gelap (navy) memakai logo knock-out. */
  onDark?: boolean;
  className?: string;
};

/** Logo + wordmark. Di atas navy, mark dipakai versi knock-out supaya tetap terbaca. */
export function Brand({ height = 30, onDark = false, className = '' }: BrandProps) {
  const site = useSite();
  const width = Math.round((height * 128) / 95);
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src={onDark ? '/logo-mark-light.png' : '/logo-mark.png'}
        alt=""
        width={width}
        height={height}
        priority
        style={{ width: `${width}px`, height: `${height}px` }}
        className="shrink-0"
      />
      <span
        className={`font-display text-[1.05rem] font-semibold tracking-[-0.025em] ${
          onDark ? 'text-on-navy' : 'text-ink-900'
        }`}
      >
        {site.brand}
      </span>
    </span>
  );
}

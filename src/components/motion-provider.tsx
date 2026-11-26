'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * Fitur Motion dimuat asynchronous supaya bundle awal tetap kecil.
 * File fiturnya sendiri (`src/lib/motion-features.ts`) cuma diunduh
 * saat provider ini dimuat.
 */
const loadFeatures = () =>
  import('@/lib/motion-features')
    .then((res) => {
      (window as unknown as { __motionReady?: boolean }).__motionReady = true;
      return res.default;
    })
    .catch(async () => {
      // Fallback: fitur minimal. Animasi layout nggak jalan, tapi sisanya tetap.
      const { domAnimation } = await import('motion/react');
      (window as unknown as { __motionReady?: boolean }).__motionReady = true;
      document.documentElement.classList.add('no-reveal');
      return domAnimation;
    });

export function MotionProvider({ children }: { children?: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {/* reducedMotion="user": kalau user minta kurangi animasi, transform
          dimatikan otomatis; animasi opacity tetap jalan. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { anim } from '@/lib/motion-config';

/**
 * Angka yang berubah halus dari nilai lama ke nilai baru.
 * Dibuat sendiri (requestAnimationFrame) — tanpa library tambahan.
 * Kalau user minta reduced motion, angka langsung berganti.
 */
export function useAnimatedNumber(target: number, duration = anim.duration.base): number {
  const [display, setDisplay] = useState(target);
  const displayRef = useRef(target);
  const frameRef = useRef(0);

  useEffect(() => {
    const from = displayRef.current;
    if (from === target) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayRef.current = target;
      setDisplay(target);
      return;
    }

    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (target - from) * eased);
      displayRef.current = value;
      setDisplay(value);
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return display;
}

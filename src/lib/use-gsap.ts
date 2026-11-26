'use client';

import { useEffect, useRef } from 'react';
import { loadGsap, type GsapLibs } from '@/lib/gsap';

/**
 * Hook scoped untuk GSAP: efek dibatasi pada elemen yang diberikan, dan
 * semua animasi di dalamnya dibersihkan (revert) saat komponen unmount.
 *
 * Mirip `useGSAP` dari @gsap/react, tapi GSAP-nya sendiri dimuat lazy
 * supaya tidak masuk bundle awal (bikin LCP naik di HP).
 */
export function useGsapScope<T extends HTMLElement = HTMLDivElement>(
  callback: (libs: GsapLibs, scope: T | null) => void,
) {
  const scope = useRef<T>(null);

  useEffect(() => {
    let context: { revert: () => void } | undefined;
    let cancelled = false;

    loadGsap().then((libs) => {
      if (cancelled || !scope.current) return;
      context = libs.gsap.context(() => callback(libs, scope.current), scope);
    });

    return () => {
      cancelled = true;
      context?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return scope;
}

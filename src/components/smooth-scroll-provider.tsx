'use client';

import { useEffect } from 'react';
import { loadGsap } from '@/lib/gsap';
import { setLenis } from '@/lib/smooth-scroll';
import { anim } from '@/lib/motion-config';

/**
 * Smooth scroll (Lenis) untuk seluruh halaman, disinkronkan dengan GSAP
 * supaya semua animasi scroll membaca sumber posisi yang sama.
 *
 * - `lenis.on('scroll', ScrollTrigger.update)` → ScrollTrigger selalu tahu
 *   posisi scroll terbaru.
 * - `gsap.ticker.add(...)` → Lenis digerakkan oleh ticker GSAP.
 * - `gsap.ticker.lagSmoothing(0)` → tidak ada "lompat" waktu saat tab berat.
 *
 * Scroll sentuhan di HP sengaja TIDAK diambil alih (`syncTouch: false`)
 * supaya tetap native — lebih ringan dan nggak interfere dengan gestur HP.
 *
 * GSAP dan Lenis dimuat LAZY (setelah halaman tampil) supaya tidak menambah
 * beban parse JavaScript sebelum LCP ter-render.
 *
 * Kalau `prefers-reduced-motion` aktif, Lenis tidak dijalankan sama sekali
 * dan browser pakai scroll bawaan.
 */
export function SmoothScrollProvider() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      const [{ default: Lenis }, { gsap }] = await Promise.all([
        import('lenis'),
        loadGsap(),
      ]);
      if (cancelled) return;

      const lenis = new Lenis({
        duration: anim.scroll.lenisDuration,
        easing: anim.scroll.lenisEase,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
        // Elemen yang punya scroll sendiri (mis. baris filter kategori)
        // dibiarkan normal — Lenis nggak merebut scroll di dalamnya.
        prevent: (node: Element) => node.hasAttribute?.('data-lenis-prevent') ?? false,
      });

      setLenis(lenis);

      const { ScrollTrigger } = await loadGsap();
      lenis.on('scroll', ScrollTrigger.update);

      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      // Font sudah termuat? Refresh trigger supaya posisi ScrollTrigger akurat
      // (SplitText + webfont bisa mengubah tinggi halaman).
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }

      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}

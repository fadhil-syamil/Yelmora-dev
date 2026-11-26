'use client';

import type { gsap as GsapType } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextType } from 'gsap/SplitText';

export type GsapLibs = {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
  SplitText: typeof SplitTextType;
};

let promise: Promise<GsapLibs> | null = null;

/**
 * GSAP (core + ScrollTrigger + SplitText) dimuat LAZY — hanya plugin yang
 * dipakai yang di-import, dan semuanya baru diunduh setelah halaman tampil.
 *
 * Alasannya: GSAP di bundle awal menambah ±36 KB gzip yang harus diparse
 * sebelum LCP ter-render, dan itu membuat LCP naik hampir 1 detik di HP.
 * Dimuat lazy, halamannya tetap tampil cepat lalu animasi menyusul.
 */
export function loadGsap(): Promise<GsapLibs> {
  if (!promise) {
    promise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
    ]).then(([gsapModule, scrollTriggerModule, splitTextModule]) => {
      gsapModule.gsap.registerPlugin(scrollTriggerModule.ScrollTrigger, splitTextModule.SplitText);
      return {
        gsap: gsapModule.gsap,
        ScrollTrigger: scrollTriggerModule.ScrollTrigger,
        SplitText: splitTextModule.SplitText,
      };
    });
  }
  return promise;
}

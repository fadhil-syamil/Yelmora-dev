'use client';

import type Lenis from 'lenis';
import { anim, headerOffset } from '@/lib/motion-config';

/**
 * Satu instance Lenis untuk seluruh halaman, dipakai provider (mulai/berhenti)
 * dan semua pemanggil scrollToSection.
 */
let instance: Lenis | null = null;
const pending = new Set<(lenis: Lenis) => void>();

export function setLenis(next: Lenis | null): void {
  instance = next;
  if (next) {
    pending.forEach((callback) => callback(next));
    pending.clear();
  }
}

export function getLenis(): Lenis | null {
  return instance;
}

/**
 * Daftarkan callback yang dipakai begitu Lenis siap.
 * Dipakai komponen yang mungkin dimuat sebelum Lenis aktif (Lenis dimuat lazy).
 */
export function whenLenis(callback: (lenis: Lenis) => void): () => void {
  if (instance) {
    callback(instance);
    return () => {};
  }
  pending.add(callback);
  return () => {
    pending.delete(callback);
  };
}

/**
 * Scroll halus ke sebuah section, dengan offset tinggi header sticky.
 * URL hash ikut diperbarui. Kalau Lenis tidak aktif (mis. reduced motion),
 * dipakai scroll bawaan browser.
 */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;

  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset();
  const lenis = getLenis();

  if (lenis) {
    lenis.scrollTo(top, { duration: anim.duration.base });
  } else {
    window.scrollTo({ top, behavior: 'auto' });
  }

  window.history.replaceState(null, '', `#${id}`);
}

/** Scroll halus ke atas halaman. */
export function scrollToTop(): void {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(0, { duration: anim.duration.base });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

'use client';

import { useEffect, type CSSProperties, type ElementType, type ReactNode } from 'react';

/**
 * Satu observer untuk seluruh halaman.
 * Elemen mana pun bisa ikut animasi dengan menambahkan `data-reveal`
 * (opsional `style={{ '--reveal-delay': '80ms' }}`).
 *
 * Kalau JavaScript dimatikan, class `js` tidak pernah ditambahkan ke <html>
 * sehingga aturan CSS menyembunyikan elemen tidak berlaku dan semua konten
 * tetap terlihat.
 */
export function RevealObserver() {
  useEffect(() => {
    // Observer siap: jaring pengaman di <head> tidak perlu dipakai lagi.
    (window as unknown as { __revealReady?: boolean }).__revealReady = true;
    const timer = (window as unknown as { __revealTimer?: number }).__revealTimer;
    if (timer) clearTimeout(timer);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer: IntersectionObserver | null = null;

    const revealAll = () => {
      document
        .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
        .forEach((el) => el.classList.add('is-revealed'));
    };

    const scan = () => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)'));
      if (nodes.length === 0) return;

      if (reduceMotion.matches || !('IntersectionObserver' in window)) {
        nodes.forEach((el) => el.classList.add('is-revealed'));
        return;
      }

      if (!observer) {
        try {
          observer = new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  entry.target.classList.add('is-revealed');
                  observer?.unobserve(entry.target);
                }
              }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
          );
        } catch {
          revealAll();
          return;
        }
      }

      nodes.forEach((el) => observer!.observe(el));
    };

    scan();

    const mutation = new MutationObserver(scan);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutation.disconnect();
      observer?.disconnect();
    };
  }, []);

  return null;
}

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: ElementType;
};

/** Pembungkus convenience kalau butuh elemen reveal dengan delay tertentu. */
export function Reveal({ children, delay = 0, className, as }: RevealProps) {
  const Comp = (as ?? 'div') as ElementType;
  return (
    <Comp
      data-reveal=""
      className={className}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Comp>
  );
}

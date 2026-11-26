'use client';

import { type ElementType, type ReactNode } from 'react';
import { useGsapScope } from '@/lib/use-gsap';
import { anim } from '@/lib/motion-config';

type Props = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Jeda sebelum animasi mulai. */
  delay?: number;
};

/**
 * Judul section yang muncul per kata (SplitText) saat masuk viewport.
 *
 * Teksnya tetap ada di HTML — kalau JavaScript gagal atau dimatikan, judul
 * tetap terbaca normal, cuma tanpa animasi.
 */
export function SplitReveal({ children, className, as, delay = 0 }: Props) {
  const scope = useGsapScope<HTMLDivElement>(({ gsap, SplitText }, root) => {
    const mm = gsap.matchMedia();

    // Efek berat hanya di layar 768px ke atas, dan hanya kalau reduced-motion mati.
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const heading = root?.querySelector('h1, h2, h3');
      if (!heading) return;

      const split = new SplitText(heading, { type: 'words', mask: 'words' });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: anim.duration.base,
        ease: anim.ease.gsapEnter,
        stagger: anim.stagger,
        delay,
        scrollTrigger: {
          trigger: heading,
          start: 'top 85%',
          once: true,
        },
      });

      return () => split.revert();
    });
  });

  const Tag = (as ?? 'div') as ElementType;

  return (
    <Tag ref={scope} className={className}>
      {children}
    </Tag>
  );
}

/**
 * Teks yang dipecah per kata lalu dinaikkan — dipakai untuk headline hero.
 * Langsung main (bukan menunggu scroll), dan mulai setelah font siap.
 *
 * TIDAK pakai mask dan TIDAK pakai opacity supaya teksnya tetap ter-paint
 * sejak awal — kalau tidak, LCP ( Largest Contentful Paint ) bakal melambat.
 */
export function SplitWords({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const scope = useGsapScope<HTMLDivElement>(({ gsap, SplitText }, root) => {
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const target = root?.querySelector('h1, h2');
      if (!target) return;

      const split = new SplitText(target, { type: 'words' });

      // Mulai setelah font siap supaya tidak ada lompatan layout.
      const run = () => {
        gsap.from(split.words, {
          yPercent: 100,
          duration: 0.45,
          ease: anim.ease.gsapEnter,
          stagger: 0.045,
          delay,
        });
      };

      if (document.fonts?.ready) {
        document.fonts.ready.then(run);
      } else {
        run();
      }

      return () => split.revert();
    });
  });

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}

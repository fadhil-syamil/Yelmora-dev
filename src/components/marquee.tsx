'use client';

import { useServices } from '@/components/data-provider';
import { useGsapScope } from '@/lib/use-gsap';
import { whenLenis } from '@/lib/smooth-scroll';

/**
 * Strip berjalan tipis berisi nama layanan.
 *
 * Gerakannya digerakkan GSAP (bukan CSS animation) supaya kecepatannya bisa
 * naik sedikit saat user scroll cepat, lalu balik normal setelah berhenti.
 * Kalau `prefers-reduced-motion` aktif, stripnya diam dan hanya menampilkan
 * daftar sekali.
 */
export function Marquee() {
  const services = useServices();
  const items = services.map((service) => service.name);

  const scope = useGsapScope<HTMLDivElement>(({ gsap }, root) => {
    {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const track = root?.querySelector('[data-marquee-track]');
        if (!track) return;

        const tween = gsap.to(track, {
          xPercent: -50,
          duration: 42,
          ease: 'none',
          repeat: -1,
        });

        let resetTimer = 0;
        let detach: (() => void) | undefined;

        // Lenis dimuat lazy, jadi mungkin belum siap — tunggu dulu.
        const stopWaiting = whenLenis((lenis) => {
          const onScroll = (event: { velocity?: number }) => {
            const boost = Math.min(3, 1 + Math.abs(event.velocity ?? 0) * 0.06);
            tween.timeScale(boost);
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(() => tween.timeScale(1), 220);
          };

          lenis.on('scroll', onScroll);
          detach = () => lenis.off('scroll', onScroll);
        });

        return () => {
          detach?.();
          stopWaiting();
          window.clearTimeout(resetTimer);
        };
      });
    }
  });

  if (items.length === 0) return null;

  const row = (duplicate: boolean) => (
    <ul
      className="flex shrink-0 items-center"
      aria-hidden={duplicate ? true : undefined}
      {...(duplicate ? { 'data-marquee-duplicate': '' } : {})}
    >
      {items.map((name) => (
        <li key={name} className="flex items-center">
          <span className="text-[0.75rem] font-medium tracking-[0.2em] whitespace-nowrap text-on-navy-dim uppercase">
            {name}
          </span>
          <span aria-hidden className="mx-6 h-1 w-1 shrink-0 rounded-full bg-cyan-300/70" />
        </li>
      ))}
    </ul>
  );

  return (
    <div
      ref={scope}
      className="relative overflow-hidden border-y border-on-navy/10 bg-navy-900 py-3.5"
    >
      <div data-marquee-track="" className="flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

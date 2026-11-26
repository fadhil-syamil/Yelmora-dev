'use client';

import { useGsapScope } from '@/lib/use-gsap';

/**
 * Latar hero: motif huruf Y dari logo (ke-crop, sebagian keluar frame, opacity
 * rendah, sudut miring) + garis grid tipis + tekstur noise halus.
 *
 * Motifnya bergerak parallax halus (maks 40px) mengikuti scroll.
 * Murni dekoratif, jadi disembunyikan dari screen reader.
 */
export function HeroBackdrop() {
  const scope = useGsapScope<HTMLDivElement>(({ gsap }, root) => {
    {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const motif = root?.querySelector('[data-motif]');
        const hero = root?.closest('section');
        if (!motif || !hero) return;

        // Hanya transform — bukan transform + opacity.
        gsap.to(motif, {
          y: 40,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }
  });

  return (
    <div ref={scope} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-grid-lines" />

      {/* motif Y besar, sebagian keluar frame.
          Dipakai sebagai mask-image (bukan background-image) supaya tidak
          jadi kandidat LCP — LCP harusnya berisi judul, bukan gambar dekoratif. */}
      <div
        data-motif=""
        className="absolute -top-[14%] -right-[16%] h-[760px] w-[660px] -rotate-[16deg] opacity-[0.07]"
        style={{
          backgroundColor: '#F2F7FB',
          WebkitMaskImage: 'url(/logo-full-light.png)',
          maskImage: 'url(/logo-full-light.png)',
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
        }}
      />

      <div className="absolute inset-0 bg-noise opacity-[0.22] mix-blend-overlay" />

      {/* garis aksen tipis di sisi kiri atas */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" />
    </div>
  );
}

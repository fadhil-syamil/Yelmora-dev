'use client';

import { type CSSProperties } from 'react';
import { useGsapScope } from '@/lib/use-gsap';
import { anim } from '@/lib/motion-config';
import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { site } from '@/data/site';

export function OrderSteps() {
  const scope = useGsapScope<HTMLDivElement>(({ gsap }) => {
    {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const list = scope.current?.querySelector('ol');
        if (!list) return;

        const steps = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'));
        const numbers = steps.map((step) => step.querySelector<HTMLElement>('[data-step-number]'));
        const connectors = steps
          .map((step) => step.querySelector<HTMLElement>('[data-step-connector]'))
          .filter((el): el is HTMLElement => el !== null);

        // 1) Langkah masuk satu per satu saat section terlihat.
        gsap.from(steps, {
          y: 22,
          opacity: 0,
          duration: anim.duration.base,
          ease: anim.ease.gsapEnter,
          stagger: anim.stagger,
          scrollTrigger: { trigger: list, start: 'top 82%', once: true },
        });

        // 2) Garis penghubung terisi mengikuti scroll (scrub).
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: list,
            start: 'top 72%',
            end: 'bottom 58%',
            scrub: 0.6,
          },
        });

        timeline.to(
          connectors,
          { scaleX: 1, ease: 'none', duration: 0.6, stagger: 0.4 },
          0,
        );

        // 3) Angka menyala saat garis sudah sampai ke langkah itu.
        timeline.fromTo(
          numbers,
          { opacity: 0.45 },
          { opacity: 1, ease: 'none', duration: 0.18, stagger: 0.4 },
          0.35,
        );
      });
    }
  });

  return (
    <section
      id="cara-order"
      data-theme="dark"
      className="on-navy scroll-mt-24 bg-navy-800 py-20 sm:py-28"
    >
      <Shell>
        <div ref={scope}>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-eyebrow font-semibold uppercase text-cyan-300" data-reveal="">
                Alur pemesanan
              </p>
              <SplitReveal className="mt-4">
                <h2 className="text-h2 font-display text-on-navy">
                  Tiga <span className="font-serif italic">langkah</span>, tanpa checkout.
                </h2>
              </SplitReveal>
            </div>
            <div className="lg:col-span-5 lg:pt-9" data-reveal="">
              <p className="text-[0.9375rem] leading-relaxed text-on-navy-dim">
                Nggak ada akun yang harus dibuat, nggak ada password yang harus diingat. Semua lewat chat,
                dan yang penting: harga dan durasinya sudah tertulis.
              </p>
            </div>
          </div>

          <ol className="mt-16 grid gap-14 md:grid-cols-3 md:gap-8">
            {site.orderSteps.map((step, index) => (
              <li key={step.title} data-step="" className="relative">
                <span className="relative inline-block">
                  <span
                    data-step-number=""
                    aria-hidden
                    className="text-outline font-display text-[6rem] leading-[0.82] font-semibold tracking-[-0.04em] sm:text-[7rem]"
                    style={{ '--outline-stroke': 'rgba(7,221,247,0.62)' } as CSSProperties}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  {/* garis penghubung ke langkah berikutnya */}
                  {index < site.orderSteps.length - 1 && (
                    <span
                      data-step-connector=""
                      aria-hidden
                      className="absolute top-1/2 left-full ml-6 hidden h-px w-8 origin-left scale-x-0 bg-on-navy/35 md:block"
                    />
                  )}
                </span>

                <h3 className="mt-6 font-display text-[1.1875rem] font-semibold text-on-navy">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs text-[0.9375rem] leading-relaxed text-on-navy-dim">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Shell>
    </section>
  );
}

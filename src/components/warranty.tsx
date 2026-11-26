'use client';

import type { CSSProperties } from 'react';
import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';
import { revealStyle } from '@/lib/reveal';

/** Ukuran tiap kotak dalam bento grid (6 kolom). */
function spanFor(index: number): string {
  return index === 0 ? 'lg:col-span-4' : 'lg:col-span-2';
}

export function Warranty() {
  const site = useSite();

  return (
    <section id="garansi" data-theme="dark" className="on-navy scroll-mt-24 bg-navy-950 py-20 sm:py-28">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-eyebrow font-semibold uppercase text-cyan-300" data-reveal="">
              Ketentuan
            </p>
            <SplitReveal className="mt-4">
              <h2 className="text-h2 font-display text-on-navy">
                <span className="font-serif italic">Garansi</span> &amp; kebijakan kerja sama.
              </h2>
            </SplitReveal>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-on-navy-dim" data-reveal="">
              {site.warranty.intro}
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(150px,auto)]">
              {site.warranty.points.map((point, index) => {
                const feature = index === 0;

                if (feature) {
                  return (
                    <div
                      key={point.title}
                      data-reveal=""
                      className={`flex items-center gap-6 rounded-lg border border-on-navy/12 bg-navy-900/70 p-6 transition-colors hover:border-cyan-300/30 ${spanFor(index)}`}
                    >
                      <span
                        aria-hidden
                        className="text-outline font-display text-[4.5rem] leading-[0.8] font-semibold tracking-[-0.04em]"
                        style={{ '--outline-stroke': 'rgba(7,221,247,0.62)' } as CSSProperties}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <h3 className="font-display text-[1.25rem] font-semibold text-on-navy">
                          {point.title}
                        </h3>
                        <p className="mt-2 max-w-sm text-[0.9375rem] leading-relaxed text-on-navy-dim">
                          {point.body}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={point.title}
                    data-reveal=""
                    style={revealStyle(index * 80)}
                    className={`rounded-lg border border-on-navy/12 bg-navy-900/70 p-5 transition-colors hover:border-cyan-300/30 ${spanFor(index)}`}
                  >
                    <span className="font-display text-[0.75rem] font-semibold tracking-[0.16em] text-cyan-300">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="mt-3 font-display text-[1.0625rem] font-semibold text-on-navy">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-on-navy-dim">{point.body}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Shell>
    </section>
  );
}

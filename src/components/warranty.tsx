'use client';

import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';
import { revealStyle } from '@/lib/reveal';

export function Warranty() {
  const site = useSite();

  return (
    <section id="garansi" data-theme="dark" className="on-navy scroll-mt-24 bg-navy-950 py-20 sm:py-28">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <SplitReveal>
              <h2 className="text-h2 font-display text-on-navy">Ketentuan garansi</h2>
            </SplitReveal>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-on-navy-dim" data-reveal="">
              {site.warranty.intro}
            </p>
          </div>

          <div className="lg:col-span-8">
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {site.warranty.points.map((point, index) => (
                <li
                  key={point.title}
                  data-reveal=""
                  style={revealStyle(index * 80)}
                  className="border-t border-on-navy/15 py-5"
                >
                  <h3 className="font-display text-[1.0625rem] font-semibold text-on-navy">
                    {point.title}
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-on-navy-dim">
                    {point.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Shell>
    </section>
  );
}

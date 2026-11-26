'use client';

import { useState } from 'react';
import { m } from 'motion/react';
import { ChevronDownIcon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { SplitReveal } from '@/components/split-reveal';
import { useSite } from '@/components/data-provider';
import { anim } from '@/lib/motion-config';

export function Faq() {
  const site = useSite();
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section id="faq" data-theme="light" className="scroll-mt-24 bg-paper py-20 sm:py-28">
      <Shell>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-eyebrow font-semibold uppercase text-blue-600" data-reveal="">
              Pertanyaan
            </p>
            <SplitReveal className="mt-4">
              <h2 className="text-h2 font-display text-ink-900">
                Yang <span className="font-serif italic">sering</span> ditanyain.
              </h2>
            </SplitReveal>
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-ink-600" data-reveal="">
              Kalau jawabannya belum ada di sini, langsung chat aja — biasanya dibalas di hari yang sama.
            </p>
          </div>

          <div className="lg:col-span-8" data-reveal="">
            <div className="border-y border-line-300">
              {site.faq.map((item, index) => {
                const isOpen = open === item.q;
                const buttonId = `faq-button-${index}`;
                const panelId = `faq-panel-${index}`;

                return (
                  <div key={item.q} className="border-b border-line-200 last:border-b-0">
                    <h3>
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpen(isOpen ? null : item.q)}
                        className="flex w-full cursor-pointer items-center gap-5 py-5 text-left text-[1.0625rem] font-medium text-ink-900"
                      >
                        <span className="shrink-0 font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-blue-600 tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="flex-1">{item.q}</span>
                        <m.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: anim.duration.fast, ease: anim.ease.motion }}
                          className="shrink-0 text-ink-500"
                        >
                          <ChevronDownIcon width={20} height={20} />
                        </m.span>
                      </button>
                    </h3>

                    <m.div
                      id={panelId}
                      data-faq-panel=""
                      role="region"
                      aria-labelledby={buttonId}
                      initial={false}
                      animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                      transition={{ duration: anim.duration.base, ease: anim.ease.motion }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pr-10 pb-6 pl-[3.1rem] text-[0.9375rem] leading-relaxed text-ink-600">
                        {item.a}
                      </p>
                    </m.div>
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

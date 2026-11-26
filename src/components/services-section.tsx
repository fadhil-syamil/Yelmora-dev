'use client';

import { useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { CountUp } from '@/components/count-up';
import { ServiceCard } from '@/components/service-card';
import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { useServices } from '@/components/data-provider';
import { selectActive, selectCategories } from '@/lib/data';
import { categoryStyle } from '@/lib/category-style';
import { anim } from '@/lib/motion-config';

export function ServicesSection() {
  const services = useServices();
  const [filter, setFilter] = useState<string | null>(null);

  const active = selectActive(services);
  const visible = filter ? active.filter((s) => s.category === filter) : active;

  const counts = selectCategories(services).map((category) => ({
    category,
    count: active.filter((s) => s.category === category).length,
    accent: categoryStyle(category).accent,
  }));

  return (
    <section id="layanan" data-theme="light" className="scroll-mt-24 bg-paper py-20 sm:py-28">
      <Shell>
        {/* --- Judul asimetris: judul di kiri, penjelasan di kolom kanan --- */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-eyebrow font-semibold uppercase text-blue-600" data-reveal="">
              Katalog
            </p>
            <SplitReveal className="mt-4">
              <h2 className="text-h2 font-display text-ink-900">
                Semua layanan, harga <span className="font-serif italic">terbuka</span> di depan.
              </h2>
            </SplitReveal>
          </div>
          <div className="lg:col-span-5 lg:pt-9" data-reveal="">
            <p className="text-[0.9375rem] leading-relaxed text-ink-600">
              Tidak ada tombol “lihat detail” atau keranjang. Pilih layanannya, atur jumlahnya kalau perlu,
              lalu kirim lewat WhatsApp.
            </p>
            <p className="mt-4 flex items-baseline gap-2 text-[0.8125rem] text-ink-500">
              <CountUp
                value={active.length}
                className="font-display text-[1.375rem] font-semibold text-ink-900"
              />
              layanan aktif
              <span aria-hidden className="mx-1 h-1 w-1 rounded-full bg-cyan-300" />
              <CountUp
                value={selectCategories(services).length}
                className="font-display text-[1.375rem] font-semibold text-ink-900"
              />
              kategori
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* --- Filter: rail vertikal di desktop, chip mendatar di mobile --- */}
          <div className="lg:col-span-3">
            <p className="text-eyebrow mb-3 font-semibold uppercase text-ink-500 lg:hidden">
              Filter kategori
            </p>
            <div data-lenis-prevent="" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:hidden">
              <button
                type="button"
                onClick={() => setFilter(null)}
                aria-pressed={filter === null}
                className={`shrink-0 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  filter === null
                    ? 'border-navy-800 bg-navy-800 text-on-navy'
                    : 'border-line-300 bg-white text-ink-600'
                }`}
              >
                Semua ({active.length})
              </button>
              {counts.map(({ category, count }) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilter(category)}
                  aria-pressed={filter === category}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                    filter === category
                      ? 'border-navy-800 bg-navy-800 text-on-navy'
                      : 'border-line-300 bg-white text-ink-600'
                  }`}
                >
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: categoryStyle(category).accent }}
                  />
                  {category} ({count})
                </button>
              ))}
            </div>

            <div className="hidden lg:sticky lg:top-24 lg:block">
              <p className="text-eyebrow mb-3 font-semibold uppercase text-ink-500">Filter kategori</p>

              <FilterRow
                label="Semua layanan"
                count={active.length}
                active={filter === null}
                accent="var(--color-blue-600)"
                onClick={() => setFilter(null)}
                indicatorId="filter-indicator-semua"
              />
              {counts.map(({ category, count, accent }) => (
                <FilterRow
                  key={category}
                  label={category}
                  count={count}
                  active={filter === category}
                  accent={accent}
                  onClick={() => setFilter(category)}
                  indicatorId="filter-indicator"
                />
              ))}

              <p className="mt-5 text-[0.8125rem] leading-relaxed text-ink-500">
                Butuh paket khusus atau jumlah besar? Chat aja, nanti dihitungin.
              </p>
            </div>
          </div>

          {/* --- Kartu layanan --- */}
          <div className="lg:col-span-9">
            <m.div layout className="grid items-stretch gap-4 sm:grid-cols-2" initial={false}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((service, index) => (
                  <ServiceCard key={service.id} service={service} index={index} />
                ))}
              </AnimatePresence>
            </m.div>
            {visible.length === 0 && (
              <p className="rounded-lg border border-dashed border-line-300 p-8 text-center text-ink-600">
                Belum ada layanan aktif di kategori ini.
              </p>
            )}
          </div>
        </div>
      </Shell>
    </section>
  );
}

/** Satu baris filter di rail desktop. Indikator aktifnya geser mulus (layoutId). */
function FilterRow({
  label,
  count,
  active,
  accent,
  onClick,
  indicatorId,
}: {
  label: string;
  count: number;
  active: boolean;
  accent: string;
  onClick: () => void;
  indicatorId: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex w-full items-center gap-3 border-b border-line-200 py-2.5 text-left transition-colors ${
        active ? 'text-ink-900' : 'text-ink-600 hover:text-ink-900'
      }`}
    >
      <span className="relative flex h-5 w-[3px] shrink-0 items-center justify-center">
        {active && (
          <m.span
            layoutId={indicatorId}
            transition={{ duration: anim.duration.base, ease: anim.ease.motion }}
            className="absolute inset-0 rounded-full"
            style={{ backgroundColor: accent }}
          />
        )}
      </span>
      <span className={`flex-1 text-sm ${active ? 'font-semibold' : 'font-medium'}`}>{label}</span>
      <span className="text-[0.8125rem] tabular-nums text-ink-500">{count}</span>
    </button>
  );
}

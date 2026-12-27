'use client';

import { useEffect, useId, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { CountUp } from '@/components/count-up';
import { CloseIcon, SearchIcon, WhatsAppIcon } from '@/components/icons';
import { ServiceCard } from '@/components/service-card';
import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { useServices, useSite } from '@/components/data-provider';
import { selectActive, selectCategories } from '@/lib/data';
import { categoryStyle } from '@/lib/category-style';
import { anim } from '@/lib/motion-config';
import { normalizeSearch, serviceMatches } from '@/lib/search';
import { generalMessage, waUrl } from '@/lib/whatsapp';

export function ServicesSection() {
  const services = useServices();
  const site = useSite();
  const searchId = useId();
  const [filter, setFilter] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce ringan: hasil pencarian tidak dihitung tiap ketikan.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 200);
    return () => window.clearTimeout(timer);
  }, [query]);

  const normalizedQuery = normalizeSearch(debouncedQuery);
  const active = selectActive(services);
  const searched = active.filter((service) => serviceMatches(service, normalizedQuery));
  const visible = filter
    ? searched.filter((service) => service.category === filter)
    : searched;

  const counts = selectCategories(services).map((category) => ({
    category,
    count: searched.filter((service) => service.category === category).length,
    accent: categoryStyle(category).accent,
  }));

  const hasSearch = normalizedQuery.length > 0;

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
                Daftar layanan dan harga
              </h2>
            </SplitReveal>
          </div>
          <div className="lg:col-span-5 lg:pt-9" data-reveal="">
            <p className="text-[0.9375rem] leading-relaxed text-ink-600">
              Pilih layanan dan atur jumlahnya jika tersedia. Untuk jasa edit, konsultasi lewat WhatsApp.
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
                Semua ({searched.length})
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
                count={searched.length}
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
            {/* Pencarian katalog — bekerja bersama tab kategori. */}
            <div className="mb-5">
              <label htmlFor={searchId} className="sr-only">
                Cari layanan
              </label>
              <div className="relative">
                <SearchIcon
                  width={18}
                  height={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-500"
                />
                <input
                  id={searchId}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari layanan…"
                  autoComplete="off"
                  className="h-11 w-full rounded-lg border border-line-300 bg-white pr-10 pl-11 text-sm text-ink-900 placeholder:text-ink-500 focus:border-navy-700 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute top-1/2 right-2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-500 transition-colors hover:bg-line-200 hover:text-ink-900"
                  >
                    <CloseIcon width={16} height={16} />
                  </button>
                )}
              </div>

              <p aria-live="polite" className="mt-2 text-[0.8125rem] text-ink-500">
                {searched.length} layanan ditemukan
              </p>
            </div>

            <m.div layout className="grid items-stretch gap-4 sm:grid-cols-2" initial={false}>
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((service, index) => (
                  <ServiceCard key={service.id} service={service} index={index} />
                ))}
              </AnimatePresence>
            </m.div>

            {visible.length === 0 && (
              <div className="rounded-lg border border-dashed border-line-300 p-8 text-center">
                <p className="text-ink-900">
                  {hasSearch ? 'Layanan tidak ditemukan' : 'Belum ada layanan di kategori ini.'}
                </p>
                <p className="mx-auto mt-2 max-w-sm text-[0.875rem] leading-relaxed text-ink-600">
                  {hasSearch
                    ? 'Coba kata kunci lain atau tanya via WhatsApp.'
                    : 'Pilih kategori lain, atau chat aja untuk request khusus.'}
                </p>
                <a
                  href={waUrl(site.whatsapp, generalMessage(site.brand))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-navy-800 px-4 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-800 hover:text-white"
                >
                  <WhatsAppIcon width={16} height={16} />
                  Tanya via WhatsApp
                </a>
              </div>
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

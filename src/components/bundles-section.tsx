'use client';

import { useState } from 'react';
import { CheckIcon, PackageIcon } from '@/components/icons';
import { OrderModal } from '@/components/order-modal';
import { Shell } from '@/components/shell';
import { SplitReveal } from '@/components/split-reveal';
import { useBundles, useServices } from '@/components/data-provider';
import type { Service } from '@/data/services';
import { bundleSavings, selectActiveBundles } from '@/lib/data';
import { formatIDR } from '@/lib/format';
import { bundleTarget } from '@/lib/order-target';

/**
 * Section "Paket Hemat".
 *
 * Isinya diambil dari tabel `bundles` (lewat snapshot lalu refresh dari
 * Supabase). Kalau tidak ada paket yang aktif, section ini disembunyikan
 * altogether.
 */
export function BundlesSection() {
  const bundles = useBundles();
  const services = useServices();
  const [orderBundleId, setOrderBundleId] = useState<string | null>(null);

  const activeBundles = selectActiveBundles(bundles);
  if (activeBundles.length === 0) return null;

  return (
    <section id="paket-hemat" data-theme="light" className="scroll-mt-24 bg-paper py-20 sm:py-28">
      <Shell>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-eyebrow font-semibold uppercase text-blue-600" data-reveal="">
              Paket hemat
            </p>
            <SplitReveal className="mt-4">
              <h2 className="text-h2 font-display text-ink-900">
                Paket langganan aplikasi
              </h2>
            </SplitReveal>
          </div>
          <div className="lg:col-span-5 lg:pt-9" data-reveal="">
            <p className="text-[0.9375rem] leading-relaxed text-ink-600">
              Cek aplikasi yang termasuk dalam paket dan pesan langsung dari halaman ini.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {activeBundles.map((bundle) => {
            const members = bundle.items
              .map((id) => services.find((service) => service.id === id))
              .filter((service): service is Service => Boolean(service));
            const savings = bundleSavings(bundle, services);

            return (
              <article
                key={bundle.id}
                data-reveal=""
                className="flex flex-col rounded-lg border border-line-300 bg-white p-6 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-sm bg-navy-950 px-2 py-1 text-[0.625rem] font-semibold tracking-[0.14em] text-on-navy-dim uppercase">
                      <PackageIcon width={12} height={12} />
                      Paket hemat
                    </span>
                    <h3 className="mt-3 font-display text-[1.375rem] font-semibold text-ink-900">
                      {bundle.name}
                    </h3>
                  </div>
                </div>

                {bundle.description && (
                  <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-600">
                    {bundle.description}
                  </p>
                )}

                {members.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-line-200 pt-4">
                    {members.map((service) => (
                      <li key={service.id} className="flex items-start gap-2.5 text-[0.9375rem]">
                        <CheckIcon
                          width={16}
                          height={16}
                          className="mt-1 shrink-0 text-blue-600"
                        />
                        <span className="text-ink-700">
                          {service.name}
                          <span className="ml-1.5 text-[0.8125rem] text-ink-500">
                            {formatIDR(service.price)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-line-200 pt-5">
                  <div>
                    <p className="text-[0.6875rem] tracking-[0.12em] text-ink-500 uppercase">
                      Harga paket
                    </p>
                    <p className="mt-1 font-display text-2xl font-semibold text-ink-900 tabular-nums">
                      {formatIDR(bundle.price)}
                    </p>
                    {savings > 0 && (
                      <p className="mt-1.5 inline-flex items-center rounded-md bg-emerald-500/12 px-2 py-1 text-[0.75rem] font-semibold text-emerald-700">
                        Hemat {formatIDR(savings)}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOrderBundleId(bundle.id)}
                    className="gradient-brand inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    Pesan paket
                  </button>
                </div>

                <OrderModal
                  target={bundleTarget(bundle)}
                  initialQty={1}
                  open={orderBundleId === bundle.id}
                  onClose={() => setOrderBundleId(null)}
                />
              </article>
            );
          })}
        </div>
      </Shell>
    </section>
  );
}

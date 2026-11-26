'use client';

import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';

/**
 * Section testimoni hanya muncul kalau site.testimonials berisi data.
 * Kalau arraynya kosong, section ini disembunyikan sepenuhnya — tidak ada
 * testimoni, jumlah pelanggan, atau statistik yang dikarang.
 */
export function Testimonials() {
  const site = useSite();
  const items = site.testimonials;
  if (items.length === 0) return null;

  return (
    <section
      id="testimoni"
      data-theme="dark"
      className="on-navy scroll-mt-24 bg-navy-800 py-20 sm:py-28"
    >
      <Shell>
        <div className="grid gap-6 lg:grid-cols-12" data-reveal="">
          <div className="lg:col-span-7">
            <p className="text-eyebrow font-semibold uppercase text-cyan-300">Testimoni</p>
            <h2 className="text-h2 mt-4 font-display text-on-navy">Kata mereka yang pernah pesan.</h2>
          </div>
          <div className="lg:col-span-5 lg:pt-9">
            <p className="text-[0.9375rem] leading-relaxed text-on-navy-dim">
              Semua testimoni di bawah ini dari pelanggan asli, boleh dicek kalau perlu.
            </p>
          </div>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.name} className="rounded-lg border border-on-navy/12 bg-navy-900/70 p-6">
              <blockquote className="text-[0.9375rem] leading-relaxed text-on-navy-dim">
                “{item.quote}”
              </blockquote>
              <div className="mt-5 border-t border-on-navy/12 pt-4">
                <p className="text-sm font-semibold text-on-navy">{item.name}</p>
                <p className="text-[0.8125rem] text-on-navy-faint">{item.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Shell>
    </section>
  );
}

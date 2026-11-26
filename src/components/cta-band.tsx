'use client';

import { AnchorLink } from '@/components/anchor-link';
import { ArrowRightIcon, WhatsAppIcon } from '@/components/icons';
import { SplitReveal } from '@/components/split-reveal';
import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';
import { generalMessage, waUrl } from '@/lib/whatsapp';

export function CtaBand() {
  const site = useSite();

  return (
    <section
      id="kontak"
      data-theme="dark"
      className="on-navy scroll-mt-24 bg-navy-900 py-16 sm:py-20"
    >
      <Shell>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SplitReveal>
              <h2 className="text-h2 font-display text-on-navy">
                Punya yang lagi <span className="font-serif italic">mikirin</span> hari ini?
              </h2>
            </SplitReveal>
            <p className="mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-on-navy-dim">
              Sebut aja mau ngepush konten apa. Kalau di luar daftar layanan, tetap boleh tanya — nanti
              dikasih estimasi biaya dan caranya.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <a
              href={waUrl(site.whatsapp, generalMessage(site.brand))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-300 px-5 py-3 text-sm font-semibold text-navy-950 transition-transform hover:-translate-y-0.5"
            >
              <WhatsAppIcon width={17} height={17} />
              Chat {site.brand}
            </a>
            <AnchorLink
              href="#layanan"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-on-navy-faint/45 px-5 py-3 text-sm font-semibold text-on-navy transition-colors hover:bg-on-navy/10"
            >
              Lihat layanan
              <ArrowRightIcon width={17} height={17} />
            </AnchorLink>
          </div>
        </div>
      </Shell>
    </section>
  );
}

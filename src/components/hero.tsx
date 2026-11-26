'use client';

import { AnchorLink } from '@/components/anchor-link';
import { ArrowRightIcon, WhatsAppIcon } from '@/components/icons';
import { CountUp } from '@/components/count-up';
import { HeroBackdrop } from '@/components/hero-backdrop';
import { PhoneMockup, TrendCard } from '@/components/phone-mockup';
import { Shell } from '@/components/shell';
import { SplitWords } from '@/components/split-reveal';
import { useServices, useSite } from '@/components/data-provider';
import { selectActive, selectCategories, selectPopular } from '@/lib/data';
import { formatIDR, unitLabel } from '@/lib/format';
import { generalMessage, waUrl } from '@/lib/whatsapp';

export function Hero() {
  const site = useSite();
  const services = useServices();
  const active = selectActive(services);
  const popular = selectPopular(services);
  const categories = selectCategories(services);

  return (
    <section data-theme="dark" className="on-navy relative overflow-hidden bg-navy-950 text-on-navy">
      <HeroBackdrop />

      <Shell className="relative pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid items-start gap-16 lg:grid-cols-12 lg:gap-12">
          {/* --- Copy block (rata kiri, 7 dari 12 kolom) --- */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3">
              <span aria-hidden className="gradient-cyan h-[3px] w-10 rounded-full" />
              <p className="text-eyebrow font-semibold uppercase text-cyan-300">{site.hero.eyebrow}</p>
            </div>

            <SplitWords className="mt-6">
              <h1 className="text-display font-display text-on-navy [text-wrap:normal]">
                Konten rapi,{' '}
                <span className="whitespace-nowrap text-cyan-300">follower naik</span>, olshop tetap jalan.
              </h1>
            </SplitWords>

            <p className="mt-6 max-w-[38rem] text-[1.0625rem] leading-relaxed text-on-navy-dim">
              {site.hero.body}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AnchorLink
                href="#layanan"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-300 px-5 py-3 text-sm font-semibold text-navy-950 transition-transform hover:-translate-y-0.5"
              >
                {site.hero.ctaPrimary}
                <ArrowRightIcon width={17} height={17} />
              </AnchorLink>
              <a
                href={waUrl(site.whatsapp, generalMessage(site.brand))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-on-navy-faint/45 px-5 py-3 text-sm font-semibold text-on-navy transition-colors hover:bg-on-navy/10"
              >
                <WhatsAppIcon width={16} height={16} />
                {site.hero.ctaSecondary}
              </a>
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-on-navy/15 pt-6 sm:grid-cols-3">
              {site.hero.highlights.map((item) => (
                <div key={item.label}>
                  <dt className="text-eyebrow font-semibold uppercase text-on-navy-faint">{item.label}</dt>
                  <dd className="mt-1.5 text-sm font-medium text-on-navy">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* --- Komposisi visual (5 dari 12 kolom) --- */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[340px] pb-8 lg:max-w-none">
              {/* kartu tren, melayang di pojok atas mockup */}
              <div className="absolute -top-6 right-0 z-30 w-[112px] rounded-lg border border-on-navy/18 bg-navy-900/95 p-2.5 shadow-panel backdrop-blur-sm">
                <p className="text-[0.5625rem] font-semibold tracking-[0.18em] text-on-navy-faint uppercase">
                  Tren
                </p>
                <TrendCard className="mt-1 w-full" />
              </div>

              {/* mockup bingkai HP */}
              <div className="relative z-10 ml-auto mt-16 w-[160px] -rotate-[4deg] sm:w-[172px] xl:-mr-8">
                <PhoneMockup className="w-full drop-shadow-[0_30px_60px_rgba(2,13,32,0.85)]" />
              </div>

              {/* panel harga, menimpa kaki mockup */}
              <div className="relative z-20 -mt-16 w-[90%] rounded-xl border border-on-navy/18 bg-navy-900/95 p-5 shadow-panel backdrop-blur-sm">
                <div className="flex items-baseline justify-between gap-3 border-b border-on-navy/12 pb-3">
                  <h2 className="font-display text-[0.8125rem] font-semibold text-on-navy">
                    Paling sering dipesan
                  </h2>
                  <p className="shrink-0 text-[0.6875rem] text-on-navy-faint">
                    <CountUp value={active.length} /> layanan ·{' '}
                    <CountUp value={categories.length} /> kategori
                  </p>
                </div>

                <ul className="divide-y divide-on-navy/10">
                  {popular.map((service) => (
                    <li key={service.id} className="flex items-start justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <p className="text-[0.875rem] font-medium text-on-navy">{service.name}</p>
                        <p className="mt-0.5 text-[0.6875rem] text-on-navy-faint">
                          {service.eta} · {service.warranty}
                        </p>
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="font-display text-[0.875rem] font-semibold text-cyan-300">
                          {service.priceType === 'consult' ? 'Konsultasi' : formatIDR(service.price)}
                        </span>
                        <span className="mt-0.5 block text-[0.625rem] text-on-navy-faint">
                          {unitLabel(service)}
                        </span>
                      </p>
                    </li>
                  ))}
                </ul>

                <AnchorLink
                  href="#layanan"
                  className="mt-4 inline-flex items-center gap-2 text-[0.8125rem] font-semibold text-cyan-300 transition-colors hover:text-sky-400"
                >
                  Lihat semua layanan
                  <ArrowRightIcon width={15} height={15} />
                </AnchorLink>
              </div>
            </div>

            <p className="mx-auto mt-6 max-w-[340px] text-[0.6875rem] leading-relaxed text-on-navy-faint lg:max-w-none">
              Harga di bawah adalah estimasi. Harga final dikonfirmasi lewat WhatsApp sebelum pengerjaan.
            </p>
          </div>
        </div>
      </Shell>
    </section>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { DataProvider } from '@/components/data-provider';
import { Shell } from '@/components/shell';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { TrackOrderProvider } from '@/components/track-order';
import { TERMS_BODY_HTML, TERMS_LAST_UPDATED, TERMS_SECTIONS } from '@/data/legal';
import { getInitialData } from '@/lib/data';

export const metadata: Metadata = {
  title: 'Syarat, Garansi & Refund',
  description:
    'Ketentuan layanan, cakupan garansi, aturan refund, dan cara penghapusan data pesanan.',
  alternates: {
    canonical: '/syarat-ketentuan',
  },
};

export default function TermsPage() {
  const { site, services, bundles } = getInitialData();

  return (
    <DataProvider initialSite={site} initialServices={services} initialBundles={bundles}>
      <TrackOrderProvider>
        <SiteHeader />
        <main id="main" className="bg-paper">
          <Shell className="py-16 sm:py-20">
            <div className="max-w-3xl">
              <p className="text-eyebrow font-semibold uppercase text-blue-600" data-reveal="">
                Ketentuan layanan
              </p>
              <h1
                className="mt-4 font-display text-3xl font-semibold text-ink-900 sm:text-4xl"
                data-reveal=""
              >
                Syarat, Garansi &amp; Refund
              </h1>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-600" data-reveal="">
                Halaman ini menjelaskan apa yang jadi tanggung jawab kami, apa yang bisa diklaim, dan
                bagaimana pesananmu ditangani kalau ada kendala.
              </p>
              <p className="mt-3 text-[0.8125rem] text-ink-500" data-reveal="">
                Terakhir diperbarui: {TERMS_LAST_UPDATED}
              </p>
            </div>

            {/* Menu anchor —empermobile, biar nggak perlu scroll jauh. */}
            <nav
              aria-label="Bagian halaman"
              className="mt-10 border-y border-line-200 py-4"
              data-reveal=""
            >
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {TERMS_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="text-[0.875rem] font-medium text-navy-800 underline decoration-line-300 underline-offset-4 transition-colors hover:decoration-navy-800"
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link
                    href="/"
                    className="text-[0.875rem] font-medium text-navy-800 underline decoration-line-300 underline-offset-4 transition-colors hover:decoration-navy-800"
                  >
                    Kembali ke beranda
                  </Link>
                </li>
              </ul>
            </nav>

            <article
              className="mt-12 max-w-3xl"
              data-reveal=""
              dangerouslySetInnerHTML={{ __html: TERMS_BODY_HTML }}
            />

            <div className="mt-14 max-w-3xl rounded-xl border border-line-200 bg-white p-6 sm:p-7" data-reveal="">
              <h2 className="font-display text-[1.25rem] font-semibold text-ink-900">
                Masih ada yang belum jelas?
              </h2>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-600">
                Tanya dulu lewat WhatsApp sebelum memesan — lebih hemat daripada klaim garansi
                setelah pesanan berjalan.
              </p>
              <a
                href={`https://wa.me/${site.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center justify-center rounded-md border border-navy-800 px-4 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-navy-800 hover:text-white"
              >
                Tanya via WhatsApp
              </a>
            </div>
          </Shell>
        </main>
        <SiteFooter />
      </TrackOrderProvider>
    </DataProvider>
  );
}

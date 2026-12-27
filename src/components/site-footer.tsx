'use client';

import Link from 'next/link';
import { AnchorLink } from '@/components/anchor-link';
import { Brand } from '@/components/brand';
import { InstagramIcon, WhatsAppIcon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';
import { useTrackOrder } from '@/components/track-order';
import { generalMessage, waUrl } from '@/lib/whatsapp';

export function SiteFooter() {
  const site = useSite();
  const trackOrder = useTrackOrder();
  const paymentMethods = site.paymentMethods ?? [];

  return (
    <footer data-theme="dark" className="on-navy bg-navy-950 text-on-navy">
      <Shell className="py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Brand height={30} onDark />
            <p className="mt-5 max-w-sm text-[0.9375rem] leading-relaxed text-on-navy-dim">
              {site.footer.note}
            </p>
            <p className="mt-5 text-[0.8125rem] text-on-navy-faint">{site.addressLine}</p>
          </div>

          <nav aria-label="Navigasi footer" className="lg:col-span-3">
            <h2 className="text-eyebrow font-semibold uppercase text-on-navy-faint">Halaman</h2>
            <ul className="mt-4 space-y-2.5">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <AnchorLink
                    href={item.href}
                    className="text-[0.9375rem] text-on-navy-dim transition-colors hover:text-cyan-300"
                  >
                    {item.label}
                  </AnchorLink>
                </li>
              ))}
              <li>
                <Link
                  href="/syarat-ketentuan"
                  className="text-[0.9375rem] text-on-navy-dim transition-colors hover:text-cyan-300"
                >
                  Syarat, Garansi &amp; Refund
                </Link>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h2 className="text-eyebrow font-semibold uppercase text-on-navy-faint">Hubungi</h2>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href={waUrl(site.whatsapp, generalMessage(site.brand))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[0.9375rem] text-on-navy-dim transition-colors hover:text-cyan-300"
                >
                  <WhatsAppIcon width={17} height={17} className="shrink-0 text-cyan-300" />
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`https://instagram.com/${site.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[0.9375rem] text-on-navy-dim transition-colors hover:text-cyan-300"
                >
                  <InstagramIcon width={17} height={17} className="shrink-0 text-cyan-300" />
                  @{site.instagram}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={trackOrder.open}
                  className="text-[0.9375rem] text-on-navy-dim transition-colors hover:text-cyan-300"
                >
                  Cek pesanan
                </button>
              </li>
            </ul>

            {/* Metode pembayaran — hanya tampil kalau memang ada yang diterima. */}
            {paymentMethods.length > 0 && (
              <div className="mt-8">
                <h2 className="text-eyebrow font-semibold uppercase text-on-navy-faint">
                  Metode pembayaran
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {paymentMethods.map((method) => (
                    <li
                      key={method}
                      className="rounded-md border border-on-navy/15 px-2.5 py-1 text-[0.75rem] text-on-navy-dim"
                    >
                      {method}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-on-navy/12 pt-6 text-[0.8125rem] text-on-navy-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.footer.year} {site.brand}. Semua hak dilindungi.
          </p>
          <p>{site.tagline}</p>
        </div>
      </Shell>
    </footer>
  );
}

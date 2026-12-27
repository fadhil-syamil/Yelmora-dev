'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { AnchorLink } from '@/components/anchor-link';
import { Brand } from '@/components/brand';
import { CloseIcon, MenuIcon, WhatsAppIcon } from '@/components/icons';
import { Shell } from '@/components/shell';
import { useSite } from '@/components/data-provider';
import { useTrackOrder } from '@/components/track-order';
import { anim } from '@/lib/motion-config';
import { generalMessage, waUrl } from '@/lib/whatsapp';

export function SiteHeader() {
  const site = useSite();
  const trackOrder = useTrackOrder();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-line-300 bg-paper shadow-soft'
          : 'border-transparent bg-paper'
      }`}
    >
      {/* Pengumuman singkat. Kosong = tidak tampil sama sekali. */}
      {site.announcement ? (
        <div className="bg-cyan-300 px-5 py-2 text-center text-[0.75rem] font-semibold tracking-wide text-navy-950">
          {site.announcement}
        </div>
      ) : null}

      <Shell className="flex h-16 items-center justify-between gap-6 sm:h-[4.5rem]">
        <Link href="/" aria-label={`${site.brand} — beranda`} onClick={() => setOpen(false)}>
          <Brand height={28} />
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-5 md:flex lg:gap-7">
          {site.nav.map((item) => (
            <AnchorLink
              key={item.href}
              href={item.href}
              className="text-sm font-medium whitespace-nowrap text-ink-600 transition-colors hover:text-ink-900"
            >
              {item.label}
            </AnchorLink>
          ))}
          <button
            type="button"
            onClick={trackOrder.open}
            className="rounded-md border border-line-300 px-3 py-2 text-sm font-medium whitespace-nowrap text-ink-700 transition-colors hover:border-navy-700 hover:text-ink-900"
          >
            Cek pesanan
          </button>
          <a
            href={waUrl(site.whatsapp, generalMessage(site.brand))}
            target="_blank"
            rel="noopener noreferrer"
            className="gradient-brand inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white transition-opacity hover:opacity-90"
          >
            <WhatsAppIcon width={16} height={16} />
            Tanya via WhatsApp
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          className="relative -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink-700 transition-colors hover:bg-white md:hidden"
        >
          <m.span
            animate={{ rotate: open ? 90 : 0, opacity: open ? 0 : 1 }}
            transition={{ duration: anim.duration.fast, ease: anim.ease.motion }}
            className="absolute"
          >
            <MenuIcon />
          </m.span>
          <m.span
            animate={{ rotate: open ? 0 : -90, opacity: open ? 1 : 0 }}
            transition={{ duration: anim.duration.fast, ease: anim.ease.motion }}
            className="absolute"
          >
            <CloseIcon />
          </m.span>
        </button>
      </Shell>

      <AnimatePresence initial={false}>
        {open && (
          <m.div
            id="menu-mobile"
            key="menu-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: anim.duration.base, ease: anim.ease.motion }}
            className="overflow-hidden border-t border-line-200 bg-paper md:hidden"
          >
            <nav aria-label="Navigasi mobile" className="flex flex-col px-5 py-3 sm:px-8">
            {site.nav.map((item) => (
              <AnchorLink
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-line-200 py-3.5 text-[0.95rem] font-medium text-ink-700 last:border-b-0"
              >
                {item.label}
              </AnchorLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                trackOrder.open();
              }}
              className="border-b border-line-200 py-3.5 text-left text-[0.95rem] font-medium text-ink-700"
            >
              Cek pesanan
            </button>
            <a
              href={waUrl(site.whatsapp, generalMessage(site.brand))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="gradient-brand mt-4 mb-2 inline-flex items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold text-white"
            >
              <WhatsAppIcon width={16} height={16} />
              Tanya via WhatsApp
            </a>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}

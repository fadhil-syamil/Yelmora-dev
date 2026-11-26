'use client';

import Image from 'next/image';
import { useEffect, useId, useState } from 'react';
import { m } from 'motion/react';
import { ClockIcon, MinusIcon, PlusIcon, ShieldIcon, WhatsAppIcon } from '@/components/icons';
import { OrderModal } from '@/components/order-modal';
import { CategoryPattern } from '@/components/patterns';
import { useSite } from '@/components/data-provider';
import type { Service } from '@/data/services';
import { categoryStyle, hasThumbnail } from '@/lib/category-style';
import { formatIDR, needsQuantity, qtyLabel, unitLabel } from '@/lib/format';
import { anim } from '@/lib/motion-config';
import { useAnimatedNumber } from '@/lib/use-animated-number';
import { consultMessage, waUrl } from '@/lib/whatsapp';

type Props = {
  service: Service;
  /** Urutan kartu, dipakai untuk jeda animasi masuk. */
  index?: number;
};

export function ServiceCard({ service, index = 0 }: Props) {
  const site = useSite();
  const inputId = useId();
  const showQuantity = needsQuantity(service);
  const style = categoryStyle(service.category);
  const popular = service.badges.some((badge) => badge.toLowerCase() === 'populer');

  const [raw, setRaw] = useState(String(service.min));
  const [orderOpen, setOrderOpen] = useState(false);

  const parsed = Number.parseInt(raw, 10);
  const valid = Number.isFinite(parsed) && parsed >= service.min && parsed <= service.max;
  const qty = valid ? parsed : service.min;

  const clamp = (n: number) => Math.min(service.max, Math.max(service.min, n));

  const stepSize =
    service.priceType === 'per1000' ? (service.min >= 1000 ? 1000 : service.min >= 100 ? 100 : 1) : 1;

  const step = (delta: number) => {
    const base = Number.isFinite(parsed) ? parsed : service.min;
    setRaw(String(clamp(base + delta * stepSize)));
  };

  const getCalculatedPrice = (q: number) => {
    if (service.priceType === 'consult') return 0;
    if (service.priceType === 'per1000') return Math.round((q / 1000) * service.price);
    return service.price * q;
  };

  // Total terakhir yang valid — supaya angkanya tidak lompat saat input sementara kosong
  const [total, setTotal] = useState(getCalculatedPrice(service.min));
  useEffect(() => {
    if (valid) setTotal(getCalculatedPrice(qty));
  }, [valid, qty, service.price, service.priceType]);
  const animatedTotal = useAnimatedNumber(total);

  const errorText = !valid
    ? Number.isFinite(parsed) && parsed > service.max
      ? `Maksimal ${service.max.toLocaleString('id-ID')} unit.`
      : `Minimal ${service.min.toLocaleString('id-ID')} unit.`
    : null;

  return (
    <m.div
      data-motion-card=""
      layout
      initial={false}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: anim.duration.base,
          ease: anim.ease.motion,
          delay: (index % 2) * anim.stagger,
        },
      }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={{ y: -4, transition: anim.spring }}
      className={`flex rounded-lg ${
        popular
          ? 'bg-[linear-gradient(135deg,#04387E_0%,#09AEF4_45%,#07DDF7_100%)] p-px'
          : 'border border-line-300'
      }`}
    >
      <article className="relative flex w-full flex-col overflow-hidden rounded-[11px] bg-white">
        {/* garis aksen muncul saat hover */}
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
          style={{ backgroundColor: style.accent }}
        />

        {/* pola kecil penanda kategori */}
        <span
          aria-hidden
          className="pointer-events-none absolute top-3 right-3 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
        >
          <CategoryPattern pattern={style.pattern} accent={style.accent} />
        </span>

        {hasThumbnail(service) && (
          <div className="relative -mx-5 mb-5 aspect-[16/9] overflow-hidden border-b border-line-200 sm:-mx-6">
            <Image
              src={service.image as string}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 380px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 pr-12">
            <span className="inline-flex items-center gap-2 rounded-sm bg-navy-950 px-2 py-1 text-[0.625rem] font-semibold tracking-[0.14em] uppercase">
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: style.accent }}
              />
              <span className="text-on-navy-dim">{service.category}</span>
            </span>

            <div className="flex shrink-0 flex-nowrap gap-1.5">
              {service.badges.map((badge) => (
                <span
                  key={badge}
                  className={`rounded-sm border px-1.5 py-1 text-[0.625rem] font-semibold tracking-[0.1em] whitespace-nowrap uppercase ${
                    badge.toLowerCase() === 'populer'
                      ? 'border-navy-800/40 text-navy-800'
                      : 'border-line-300 text-ink-500'
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          <h3 className="mt-3.5 font-display text-[1.1875rem] font-semibold text-ink-900">
            {service.name}
          </h3>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-600">{service.description}</p>

          {/* Aturan pemakaian (rules) jika tersedia */}
          {service.rules && service.rules.length > 0 && (
            <div className="mt-3 rounded-md border border-line-200 bg-paper/70 p-2.5 text-xs text-ink-600">
              <span className="font-semibold text-ink-800 block text-[0.75rem] mb-1">
                Ketentuan Layanan:
              </span>
              <ul className="space-y-0.5 list-disc list-inside text-[0.75rem] leading-relaxed">
                {service.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Info tambahan yang dibutuhkan (needsInfo) */}
          {service.needsInfo && (
            <p className="mt-2 text-[0.75rem] text-ink-500">
              <span className="font-semibold text-ink-700">Dibutuhkan:</span> {service.needsInfo}
            </p>
          )}

          {/* Harga & garansi = fokus visual utama */}
          <div className="mt-5 rounded-lg border border-line-200 bg-paper p-4">
            {service.priceType === 'consult' ? (
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[1.25rem] leading-none font-semibold text-ink-900">
                  Konsultasi
                </span>
                <span className="text-[0.6875rem] text-ink-500">Kirim brief & dapatkan penawaran</span>
              </div>
            ) : (
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[1.5rem] leading-none font-semibold text-ink-900">
                  {formatIDR(service.price)}
                </span>
                <span className="text-[0.6875rem] text-ink-500">{unitLabel(service)}</span>
              </div>
            )}

            <dl className="mt-3 space-y-1.5 border-t border-line-200 pt-3">
              <div className="flex items-center gap-2">
                <ClockIcon width={15} height={15} className="shrink-0 text-ink-500" />
                <dt className="sr-only">Durasi</dt>
                <dd className="text-[0.8125rem] text-ink-600">{service.eta}</dd>
              </div>

              {service.processingHours && (
                <div className="flex items-center gap-2">
                  <ClockIcon width={15} height={15} className="shrink-0 text-sky-600" />
                  <dt className="sr-only">Jam Proses</dt>
                  <dd className="text-[0.8125rem] text-ink-600">Jam proses: {service.processingHours}</dd>
                </div>
              )}

              <div className="flex items-center gap-2">
                <ShieldIcon width={15} height={15} className="shrink-0 text-navy-700" />
                <dt className="sr-only">Garansi</dt>
                <dd className="text-[0.8125rem] font-medium text-ink-900">{service.warranty}</dd>
              </div>

              {service.payment && (
                <div className="flex items-center gap-2 pt-1 border-t border-line-200/60 text-[0.75rem] text-ink-500">
                  <span>
                    Pembayaran:{' '}
                    <strong className="text-ink-800 capitalize">{service.payment}</strong>
                  </span>
                </div>
              )}
            </dl>
          </div>

          {showQuantity && (
            <div className="mt-4">
              <label htmlFor={inputId} className="text-[0.8125rem] font-medium text-ink-600">
                {qtyLabel(service)}
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center rounded-md border border-line-300 bg-paper">
                  <m.button
                    type="button"
                    onClick={() => step(-1)}
                    disabled={qty <= service.min}
                    aria-label={`Kurangi jumlah ${service.name}`}
                    whileTap={{ scale: 0.88 }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-l-md text-ink-600 transition-colors hover:bg-line-200 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <MinusIcon width={16} height={16} />
                  </m.button>
                  <input
                    id={inputId}
                    type="number"
                    inputMode="numeric"
                    value={raw}
                    min={service.min}
                    max={service.max}
                    onChange={(e) => setRaw(e.target.value)}
                    onBlur={() =>
                      setRaw(String(clamp(Number.isFinite(parsed) ? parsed : service.min)))
                    }
                    aria-invalid={!valid}
                    aria-describedby={errorText ? `${inputId}-error` : undefined}
                    className="h-10 w-20 border-x border-line-300 bg-white text-center text-sm font-semibold text-ink-900 [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none font-mono"
                  />
                  <m.button
                    type="button"
                    onClick={() => step(1)}
                    disabled={qty >= service.max}
                    aria-label={`Tambah jumlah ${service.name}`}
                    whileTap={{ scale: 0.88 }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-r-md text-ink-600 transition-colors hover:bg-line-200 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <PlusIcon width={16} height={16} />
                  </m.button>
                </div>

                <p className="text-[0.8125rem] text-ink-500">
                  {service.priceType === 'per1000' ? 'Estimasi total' : 'Total'}{' '}
                  <span className="font-semibold text-ink-900 tabular-nums">
                    {formatIDR(animatedTotal)}
                  </span>
                </p>
              </div>
              <p className="mt-1.5 text-[0.6875rem] text-ink-500">
                Boleh {service.min.toLocaleString('id-ID')}–{service.max.toLocaleString('id-ID')} unit
              </p>
              {errorText && (
                <p
                  id={`${inputId}-error`}
                  role="alert"
                  className="mt-1.5 text-[0.8125rem] font-medium text-alert-600"
                >
                  {errorText}
                </p>
              )}
            </div>
          )}

          <div className="mt-auto pt-5">
            {service.priceType === 'consult' ? (
              <m.a
                href={waUrl(site.whatsapp, consultMessage(site.brand, service))}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.97 }}
                className="gradient-brand inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                <WhatsAppIcon width={16} height={16} />
                Konsultasi via WhatsApp
              </m.a>
            ) : (
              <m.button
                type="button"
                onClick={() => setOrderOpen(true)}
                disabled={!valid}
                whileTap={{ scale: 0.97 }}
                className="gradient-brand inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Pesan Sekarang
              </m.button>
            )}
          </div>
        </div>
      </article>

      <OrderModal
        service={service}
        initialQty={qty}
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
      />
    </m.div>
  );
}

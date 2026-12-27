'use client';

import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { CheckIcon, CloseIcon, CopyIcon, MinusIcon, PlusIcon, WhatsAppIcon } from '@/components/icons';
import { useSite } from '@/components/data-provider';
import {
  formatIDR,
  needsQuantity,
  qtyLabel,
  qtySummary,
  quickAmounts,
  unitLabel,
} from '@/lib/format';
import {
  calculateTotal,
  isValidWhatsapp,
  normalizeWhatsapp,
  saveLastOrderCode,
  submitOrder,
  type SubmitOrderResult,
} from '@/lib/orders';
import type { OrderTarget } from '@/lib/order-target';
import { anim } from '@/lib/motion-config';
import { getLenis } from '@/lib/smooth-scroll';
import { useAnimatedNumber } from '@/lib/use-animated-number';
import { orderConfirmationMessage, waUrl } from '@/lib/whatsapp';

type Props = {
  /** Yang dipesan: layanan biasa atau paket hemat. */
  target: OrderTarget;
  /** Jumlah yang sedang dipilih di kartu. */
  initialQty: number;
  open: boolean;
  onClose: () => void;
};

type Phase = 'form' | 'submitting' | 'success' | 'error';

type BodyProps = {
  target: OrderTarget;
  initialQty: number;
  onClose: () => void;
};

/**
 * Modal pemesanan.
 *
 * Dirender lewat portal ke `document.body` supaya tidak ikut terkunci di
 * dalam kartu yang sedang dianimasikan Motion (transform bikin `position:
 * fixed` jadi terikat ke elemen itu).
 */
export function OrderModal({ target, initialQty, open, onClose }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <OrderModalBody target={target} initialQty={initialQty} onClose={onClose} />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function OrderModalBody({ target, initialQty, onClose }: BodyProps) {
  const site = useSite();
  const titleId = useId();
  const nameId = useId();
  const waId = useId();
  const emailId = useId();
  const qtyId = useId();
  const notesId = useId();
  const termsId = useId();
  const nameRef = useRef<HTMLInputElement>(null);

  const startQty = Math.min(target.max, Math.max(target.min, initialQty || target.min));

  const [phase, setPhase] = useState<Phase>('form');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitOrderResult | null>(null);

  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [rawQty, setRawQty] = useState(String(startQty));
  const [agreed, setAgreed] = useState(false);

  const parsedQty = Number.parseInt(rawQty, 10);
  const qtyValid =
    Number.isFinite(parsedQty) && parsedQty >= target.min && parsedQty <= target.max;
  const qty = qtyValid ? parsedQty : target.min;

  const total = calculateTotal(target, qty);
  const animatedTotal = useAnimatedNumber(total);

  const nameValid = name.trim().length > 0;
  const waValid = isValidWhatsapp(whatsapp);
  const canSubmit = nameValid && waValid && qtyValid && agreed && phase !== 'submitting';

  const stepSize =
    target.priceType === 'per1000' ? (target.min >= 1000 ? 1000 : target.min >= 100 ? 100 : 1) : 1;
  const showQty = needsQuantity(target);
  const paymentMethods = site.paymentMethods ?? [];

  const clamp = (n: number) => Math.min(target.max, Math.max(target.min, n));

  const setQty = (n: number) => setRawQty(String(clamp(n)));

  const step = (delta: number) => {
    const base = Number.isFinite(parsedQty) ? parsedQty : target.min;
    setQty(base + delta * stepSize);
  };

  // Kunci scroll halaman + matikan Lenis selama modal terbuka
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const lenis = getLenis();
    lenis?.stop();

    return () => {
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, []);

  // Fokus ke field pertama, dan tutup dengan Escape
  useEffect(() => {
    const focusTimer = window.setTimeout(() => nameRef.current?.focus(), 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    setPhase('submitting');
    setError(null);

    try {
      const order = await submitOrder({
        serviceId: target.kind === 'service' ? target.id : undefined,
        bundleId: target.kind === 'bundle' ? target.id : undefined,
        qty,
        customerName: name,
        customerWhatsapp: whatsapp,
        customerEmail: email,
        notes,
      });
      setResult(order);
      saveLastOrderCode(order.code);
      setPhase('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pesanan belum terkirim. Coba lagi.');
      setPhase('error');
    }
  };

  const waFallback = waUrl(
    site.whatsapp,
    orderConfirmationMessage(site.brand, {
      code: result?.code ?? 'belum masuk',
      serviceName: target.name,
      qty,
      totalPrice: total,
      customerName: name || 'saya',
      notes,
    }),
  );

  const quickAmountList = quickAmounts(target);

  return (
    <m.div
      className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-navy-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: anim.duration.fast, ease: anim.ease.motion }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <m.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: anim.duration.base, ease: anim.ease.motionEnter }}
        className="relative my-auto w-full max-w-lg rounded-t-2xl border border-navy-800 bg-navy-900 shadow-2xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-navy-800 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[0.625rem] font-semibold tracking-[0.16em] text-cyan-300 uppercase">
              Form pemesanan
            </p>
            <h2 id={titleId} className="mt-1 truncate font-display text-lg font-semibold text-white">
              {target.name}
            </h2>
            <p className="mt-0.5 text-[0.75rem] text-on-navy-dim">
              {(target.unit ?? unitLabel(target))
                ? `${formatIDR(target.price)} ${target.unit ?? unitLabel(target)}`
                : formatIDR(target.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pemesanan"
            className="-mt-1 -mr-1 shrink-0 rounded-md p-2 text-on-navy-dim transition-colors hover:bg-navy-800 hover:text-white"
          >
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        {phase === 'success' && result ? (
          <SuccessPanel result={result} target={target} onClose={onClose} />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-3 text-[0.8125rem] text-red-200"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={nameId} className="block text-[0.75rem] font-medium text-on-navy-dim">
                  Nama <span className="text-cyan-300">*</span>
                </label>
                <input
                  id={nameId}
                  ref={nameRef}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama kamu"
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor={waId}
                  className="block text-[0.75rem] font-medium text-on-navy-dim"
                >
                  No. WhatsApp <span className="text-cyan-300">*</span>
                </label>
                <input
                  id={waId}
                  type="tel"
                  inputMode="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  onBlur={() => {
                    if (whatsapp.trim()) setWhatsapp(normalizeWhatsapp(whatsapp));
                  }}
                  placeholder="6281234567890"
                  autoComplete="tel"
                  aria-invalid={whatsapp.length > 0 && !waValid}
                  className="mt-1.5 w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none font-mono"
                />
                <p className="mt-1 text-[0.6875rem] text-on-navy-dim">
                  Boleh pakai 08xx — otomatis jadi format 62xx.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor={emailId} className="block text-[0.75rem] font-medium text-on-navy-dim">
                Email (opsional)
              </label>
              <input
                id={emailId}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@kamu.com"
                autoComplete="email"
                className="mt-1.5 w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
              />
            </div>

            {showQty && (
              <div>
                <label htmlFor={qtyId} className="block text-[0.75rem] font-medium text-on-navy-dim">
                  {target.qty ?? (qtyLabel(target) || 'Jumlah pesanan')}
                </label>
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-navy-700 bg-navy-950">
                    <m.button
                      type="button"
                      onClick={() => step(-1)}
                      disabled={qty <= target.min}
                      aria-label="Kurangi jumlah"
                      whileTap={{ scale: 0.88 }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-l-lg text-on-navy-dim transition-colors hover:bg-navy-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <MinusIcon width={16} height={16} />
                    </m.button>
                    <input
                      id={qtyId}
                      type="number"
                      inputMode="numeric"
                      value={rawQty}
                      min={target.min}
                      max={target.max}
                      onChange={(e) => setRawQty(e.target.value)}
                      onBlur={() => setQty(Number.isFinite(parsedQty) ? parsedQty : target.min)}
                      aria-invalid={!qtyValid}
                      className="h-10 w-24 border-x border-navy-700 bg-navy-950 text-center font-mono text-sm font-semibold text-white focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <m.button
                      type="button"
                      onClick={() => step(1)}
                      disabled={qty >= target.max}
                      aria-label="Tambah jumlah"
                      whileTap={{ scale: 0.88 }}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-r-lg text-on-navy-dim transition-colors hover:bg-navy-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <PlusIcon width={16} height={16} />
                    </m.button>
                  </div>

                  {quickAmountList.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {quickAmountList.map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => setQty(amount)}
                          className={`rounded-md border px-2.5 py-1.5 font-mono text-[0.6875rem] transition-colors ${
                            qty === amount
                              ? 'border-sky-400 bg-sky-400/15 text-sky-300'
                              : 'border-navy-700 bg-navy-950 text-on-navy-dim hover:border-navy-600 hover:text-white'
                          }`}
                        >
                          {amount.toLocaleString('id-ID')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="mt-1.5 text-[0.6875rem] text-on-navy-dim">
                  Boleh {target.min.toLocaleString('id-ID')}–{target.max.toLocaleString('id-ID')}{' '}
                  {target.kind === 'bundle' ? 'paket' : 'unit'}
                </p>
              </div>
            )}

            <div>
              <label htmlFor={notesId} className="block text-[0.75rem] font-medium text-on-navy-dim">
                {target.needsInfo ? target.needsInfo : 'Catatan / kebutuhan (opsional)'}
              </label>
              <textarea
                id={notesId}
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  target.needsInfo
                    ? `Tulis ${target.needsInfo.toLowerCase()} di sini`
                    : 'Contoh: username target, deadline, atau permintaan khusus'
                }
                className="mt-1.5 w-full resize-y rounded-lg border border-navy-700 bg-navy-950 px-3 py-2.5 text-sm text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
              />
            </div>

            {/* Total harga */}
            <div className="flex items-center justify-between gap-4 rounded-lg border border-navy-800 bg-navy-950/70 px-4 py-3.5">
              <div>
                <p className="text-[0.6875rem] tracking-[0.12em] text-on-navy-dim uppercase">
                  Total harga
                </p>
                <p className="mt-0.5 text-[0.75rem] text-on-navy-dim">
                  {showQty
                    ? `${qtySummary(target, qty)} × ${formatIDR(target.price)}`
                    : 'Harga sudah final untuk 1 pesanan'}
                </p>
              </div>
              <p className="font-display text-2xl font-semibold text-white tabular-nums">
                {formatIDR(animatedTotal)}
              </p>
            </div>

            {/* Metode pembayaran — hanya tampil kalau memang ada yang diterima. */}
            {paymentMethods.length > 0 && (
              <div>
                <p className="text-[0.75rem] font-medium text-on-navy-dim">Metode pembayaran</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {paymentMethods.map((method) => (
                    <li
                      key={method}
                      className="rounded-md border border-navy-700 bg-navy-950 px-2.5 py-1 text-[0.6875rem] text-on-navy"
                    >
                      {method}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Persetujuan syarat — tautan ke halaman Syarat, Garansi & Refund. */}
            <div className="flex items-start gap-2.5">
              <input
                id={termsId}
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-navy-600 bg-navy-950 accent-sky-400"
              />
              <label htmlFor={termsId} className="text-[0.75rem] leading-relaxed text-on-navy-dim">
                Saya sudah membaca dan setuju dengan{' '}
                <Link
                  href="/syarat-ketentuan"
                  target="_blank"
                  className="font-medium text-sky-300 underline underline-offset-2 hover:text-cyan-300"
                >
                  Syarat, Garansi &amp; Refund
                </Link>
                .
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-3 text-sm font-semibold text-navy-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {phase === 'submitting' ? 'Menyimpan pesanan...' : 'Kirim pesanan'}
              </button>
              <a
                href={waFallback}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-navy-700 bg-navy-800/70 px-4 py-3 text-sm font-medium text-on-navy transition-colors hover:bg-navy-700 hover:text-white"
              >
                <WhatsAppIcon width={16} height={16} />
                Tanya via WhatsApp
              </a>
            </div>

            <p className="text-[0.6875rem] leading-relaxed text-on-navy-dim">
              Pesanan langsung masuk ke daftar kami. Harga final dikonfirmasi sebelum pengerjaan
              dimulai.
            </p>
          </form>
        )}
      </m.div>
    </m.div>
  );
}

function SuccessPanel({
  result,
  target,
  onClose,
}: {
  result: SubmitOrderResult;
  target: OrderTarget;
  onClose: () => void;
}) {
  const site = useSite();
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="px-5 py-6 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
          <CheckIcon width={22} height={22} />
        </span>
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Pesanan tersimpan</h3>
          <p className="text-[0.8125rem] text-on-navy-dim">
            Pesanan sudah masuk. Kami kabari lewat WhatsApp.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-navy-800 bg-navy-950/70 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.6875rem] tracking-[0.12em] text-on-navy-dim uppercase">
              Kode pesanan
            </p>
            <p className="mt-1 font-mono text-lg font-semibold break-all tracking-wider text-cyan-300 sm:text-xl">
              {result.code}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-800/70 px-2.5 py-1.5 text-[0.6875rem] font-medium text-on-navy transition-colors hover:bg-navy-700 hover:text-white"
          >
            <CopyIcon width={14} height={14} />
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>
        <p className="mt-2 text-[0.75rem] leading-relaxed text-on-navy-dim">
          Simpan kode ini untuk cek pesanan.
        </p>

        <dl className="mt-4 space-y-2 border-t border-navy-800 pt-3 text-[0.8125rem]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-on-navy-dim">{target.kind === 'bundle' ? 'Paket' : 'Layanan'}</dt>
            <dd className="text-right font-medium text-white">
              {result.serviceName || target.name}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-on-navy-dim">Jumlah</dt>
            <dd className="text-right font-medium text-white tabular-nums">
              {result.qty.toLocaleString('id-ID')} {target.kind === 'bundle' ? 'paket' : 'unit'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-on-navy-dim">Total</dt>
            <dd className="text-right font-display text-lg font-semibold text-white tabular-nums">
              {formatIDR(result.totalPrice)}
            </dd>
          </div>
          {result.notes && (
            <div className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-on-navy-dim">Catatan</dt>
              <dd className="text-right text-white">{result.notes}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <a
          href={waUrl(
            site.whatsapp,
            orderConfirmationMessage(site.brand, {
              code: result.code,
              serviceName: result.serviceName || target.name,
              qty: result.qty,
              totalPrice: result.totalPrice,
              customerName: result.customerName,
              notes: result.notes,
            }),
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-3 text-sm font-semibold text-navy-950 transition hover:bg-cyan-300"
        >
          <WhatsAppIcon width={16} height={16} />
          Lanjut via WhatsApp
        </a>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-navy-700 bg-navy-800/70 px-4 py-3 text-sm font-medium text-on-navy transition-colors hover:bg-navy-700 hover:text-white"
        >
          Selesai
        </button>
      </div>
    </div>
  );
}

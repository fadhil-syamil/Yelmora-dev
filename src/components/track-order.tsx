'use client';

import Link from 'next/link';
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m } from 'motion/react';
import { CheckIcon, CloseIcon, SearchIcon, WhatsAppIcon } from '@/components/icons';
import { useSite } from '@/components/data-provider';
import { loadLastOrderCode, trackOrder, type TrackOrderResult } from '@/lib/orders';
import { ORDER_STATUS_FLOW, STATUS_HINT, STATUS_LABEL } from '@/lib/order-status';
import { anim } from '@/lib/motion-config';
import { getLenis } from '@/lib/smooth-scroll';
import { waUrl } from '@/lib/whatsapp';

type TrackOrderContextValue = {
  /** Buka modal cek status pesanan. */
  open: () => void;
};

const TrackOrderContext = createContext<TrackOrderContextValue | null>(null);

/**
 * Pembungkus modal "Cek pesanan".
 *
 * Dipakai di level halaman supaya tombol di header, di menu mobile, dan di
 * footer bisa membuka modal yang sama (cuma ada satu instance di DOM).
 */
export function TrackOrderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const value = useMemo<TrackOrderContextValue>(() => ({ open: () => setOpen(true) }), []);

  return (
    <TrackOrderContext.Provider value={value}>
      {children}
      <TrackOrderModal open={open} onClose={() => setOpen(false)} />
    </TrackOrderContext.Provider>
  );
}

/** Hook untuk membuka modal cek pesanan. */
export function useTrackOrder(): TrackOrderContextValue {
  const context = useContext(TrackOrderContext);
  if (!context) {
    throw new Error('useTrackOrder() harus dipakai di dalam <TrackOrderProvider>');
  }
  return context;
}

function TrackOrderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && <TrackOrderModalBody onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function TrackOrderModalBody({ onClose }: { onClose: () => void }) {
  const site = useSite();
  const titleId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [code, setCode] = useState('');
  const [lastCode, setLastCode] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [result, setResult] = useState<TrackOrderResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Kunci scroll + matikan Lenis selama modal terbuka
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

  // Fokus ke input, tutup dengan Escape, dan cek kode pesanan terakhir
  useEffect(() => {
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    setLastCode(loadLastOrderCode());
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleCheck = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;

    setPhase('loading');
    setError(null);

    try {
      const data = await trackOrder(trimmed);
      setResult(data);
      setPhase('done');
    } catch {
      setResult(null);
      setError('Status belum bisa dicek. Coba lagi nanti.');
      setPhase('error');
    }
  };

  const waHelp = waUrl(site.whatsapp, `Halo ${site.brand}, saya mau cek status pesanan saya.`);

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
        className="relative my-auto w-full max-w-md rounded-t-2xl border border-navy-800 bg-navy-900 shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-navy-800 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[0.625rem] font-semibold tracking-[0.16em] text-cyan-300 uppercase">
              Status pesanan
            </p>
            <h2 id={titleId} className="mt-1 font-display text-lg font-semibold text-white">
              Cek pesanan
            </h2>
            <p className="mt-0.5 text-[0.75rem] text-on-navy-dim">
              Masukkan kode pesanan kamu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup cek pesanan"
            className="-mt-1 -mr-1 shrink-0 rounded-md p-2 text-on-navy-dim transition-colors hover:bg-navy-800 hover:text-white"
          >
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <form onSubmit={handleCheck} className="space-y-3">
            <div>
              <label htmlFor={inputId} className="block text-[0.75rem] font-medium text-on-navy-dim">
                Kode pesanan
              </label>
              <input
                id={inputId}
                ref={inputRef}
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ORD-20261201-XXXXXXXX"
                autoComplete="off"
                spellCheck={false}
                className="mt-1.5 w-full rounded-lg border border-navy-700 bg-navy-950 px-3 py-2.5 font-mono text-sm tracking-wider text-white placeholder-navy-700 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={phase === 'loading' || code.trim() === ''}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-400 px-4 py-3 text-sm font-semibold text-navy-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <SearchIcon width={16} height={16} />
              {phase === 'loading' ? 'Mencari...' : 'Cek status'}
            </button>

            {lastCode && (
              <button
                type="button"
                onClick={() => setCode(lastCode)}
                className="text-[0.75rem] text-on-navy-dim underline underline-offset-2 transition-colors hover:text-sky-300"
              >
                Pakai pesanan terakhir saya ({lastCode})
              </button>
            )}
          </form>

          <div aria-live="polite" className="mt-4">
            {phase === 'error' && (
              <div
                role="alert"
                className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-3.5 py-3 text-[0.8125rem] text-amber-100"
              >
                <p>{error}</p>
                <a
                  href={waHelp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-medium text-cyan-300 underline underline-offset-2"
                >
                  <WhatsAppIcon width={14} height={14} />
                  Tanya via WhatsApp
                </a>
              </div>
            )}

            {phase === 'done' && result && !result.found && (
              <div className="rounded-lg border border-navy-700 bg-navy-950/70 px-3.5 py-3 text-[0.8125rem] text-on-navy-dim">
                <p>Pesanan tidak ditemukan. Cek lagi kodenya.</p>
                <a
                  href={waHelp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-medium text-cyan-300 underline underline-offset-2"
                >
                  <WhatsAppIcon width={14} height={14} />
                  Tanya via WhatsApp
                </a>
              </div>
            )}

            {phase === 'done' && result?.found && result.status && (
              <TrackResultPanel result={result} />
            )}
          </div>

          <p className="mt-5 border-t border-navy-800 pt-4 text-[0.6875rem] leading-relaxed text-on-navy-dim">
            Detail garansi, refund, dan ketentuan layanan ada di halaman{' '}
            <Link
              href="/syarat-ketentuan"
              className="font-medium text-sky-300 underline underline-offset-2 hover:text-cyan-300"
            >
              Syarat, Garansi &amp; Refund
            </Link>
            .
          </p>
        </div>
      </m.div>
    </m.div>
  );
}

/** Hasil pengecekan: status bertahap, tanggal, dan catatan publik. */
function TrackResultPanel({ result }: { result: TrackOrderResult }) {
  const status = result.status ?? 'pending';
  const cancelled = status === 'cancelled';
  const currentStep = ORDER_STATUS_FLOW.indexOf(status);

  return (
    <div className="rounded-lg border border-navy-700 bg-navy-950/70 p-4">
      <p className="text-[0.6875rem] tracking-[0.12em] text-on-navy-dim uppercase">Layanan</p>
      <p className="mt-0.5 text-sm font-medium text-white">{result.serviceName}</p>
      <p className="mt-0.5 text-[0.75rem] text-on-navy-dim">
        Jumlah: {Number(result.quantity ?? 0).toLocaleString('id-ID')} unit
      </p>

      {cancelled ? (
        <div className="mt-4 rounded-lg border border-red-500/40 bg-red-950/30 px-3.5 py-3">
          <p className="text-sm font-semibold text-red-200">{STATUS_LABEL.cancelled}</p>
          <p className="mt-1 text-[0.75rem] leading-relaxed text-red-100/80">{STATUS_HINT.cancelled}</p>
        </div>
      ) : (
        <ol className="mt-4 space-y-2.5">
          {ORDER_STATUS_FLOW.map((step, index) => {
            const done = index < currentStep;
            const active = index === currentStep;
            return (
              <li key={step} className="flex items-start gap-2.5">
                <span
                  aria-hidden
                  className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border text-[0.625rem] ${
                    done
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                      : active
                        ? 'border-sky-400 bg-sky-400/20 text-sky-300'
                        : 'border-navy-600 text-on-navy-faint'
                  }`}
                >
                  {done ? <CheckIcon width={11} height={11} /> : index + 1}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-[0.8125rem] ${
                      active ? 'font-semibold text-white' : done ? 'text-on-navy' : 'text-on-navy-faint'
                    }`}
                  >
                    {STATUS_LABEL[step]}
                  </span>
                  {active && (
                    <span className="mt-0.5 block text-[0.75rem] leading-relaxed text-on-navy-dim">
                      {STATUS_HINT[step]}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <dl className="mt-4 space-y-1.5 border-t border-navy-800 pt-3 text-[0.75rem] text-on-navy-dim">
        <div className="flex justify-between gap-3">
          <dt>Dipesan</dt>
          <dd className="text-right text-on-navy">{formatDate(result.createdAt)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Diperbarui</dt>
          <dd className="text-right text-on-navy">{formatDate(result.updatedAt)}</dd>
        </div>
      </dl>

      {result.publicNote && (
        <div className="mt-3 rounded-lg border border-navy-700 bg-navy-900/60 px-3.5 py-3">
          <p className="text-[0.6875rem] tracking-[0.12em] text-on-navy-dim uppercase">
            Catatan dari kami
          </p>
          <p className="mt-1 text-[0.8125rem] leading-relaxed text-white">{result.publicNote}</p>
        </div>
      )}
    </div>
  );
}

/** Tanggal pesanan dalam format Indonesia. */
function formatDate(iso?: string): string {
  if (!iso) return '-';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

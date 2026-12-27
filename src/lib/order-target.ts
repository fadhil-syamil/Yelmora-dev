import type { Bundle } from '@/data/bundles';
import type { Service } from '@/data/services';

/**
 * Bentuk "yang bisa dipesan" untuk form pemesanan.
 *
 * Layanan biasa dan paket hemat punya kolom berbeda, tapi form-nya sama:
 * isi jadi bentuk ini dulu, baru dikirim ke server.
 */
export type OrderTarget = {
  kind: 'service' | 'bundle';
  id: string;
  name: string;
  description: string;
  price: number;
  priceType: 'fixed' | 'per1000' | 'consult';
  min: number;
  max: number;
  /** Estimasi durasi (boleh kosong). */
  eta: string;
  /** Garansi singkat (boleh kosong). */
  warranty: string;
  /** Kapan dibayar. */
  payment: string;
  /** Keterangan data yang dibutuhkan (label field catatan). */
  needsInfo: string;
  /** Ketentuan pemakaian, ditampilkan sebagai daftar kecil. */
  rules: string[];
  /** Label satuan harga (kalau perlu beda dari bawaan layanan). */
  unit?: string;
  /** Label kolom jumlah (kalau perlu beda dari bawaan layanan). */
  qty?: string;
};

/** Batas jumlah paket yang boleh dipesan. */
export const BUNDLE_MIN_QTY = 1;
export const BUNDLE_MAX_QTY = 10;

/** Ubah layanan jadi target form pemesanan. */
export function serviceTarget(service: Service): OrderTarget {
  return {
    kind: 'service',
    id: service.id,
    name: service.name,
    description: service.description,
    price: service.price,
    priceType: service.priceType,
    min: service.min,
    max: service.max,
    eta: service.eta,
    warranty: service.warranty,
    payment: service.payment ?? 'di awal',
    needsInfo: service.needsInfo ?? '',
    rules: service.rules ?? [],
  };
}

/** Ubah paket hemat jadi target form pemesanan. */
export function bundleTarget(bundle: Bundle): OrderTarget {
  return {
    kind: 'bundle',
    id: bundle.id,
    name: bundle.name,
    description: bundle.description,
    price: bundle.price,
    priceType: 'fixed',
    min: BUNDLE_MIN_QTY,
    max: BUNDLE_MAX_QTY,
    eta: '',
    warranty: '',
    payment: 'di awal',
    needsInfo: '',
    rules: [],
    unit: 'per paket',
    qty: 'Jumlah paket',
  };
}

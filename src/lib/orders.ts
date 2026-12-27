'use client';

import type { Service } from '@/data/services';
import { getSupabaseClient } from '@/lib/supabase';
import type { OrderStatus } from '@/lib/order-status';

/**
 * Lapisan pesanan (order).
 *
 * Alur: customer isi form di website → data dikirim ke fungsi RPC
 * `create_order` di Supabase. Harga dihitung ulang di server dari baris
 * `services` / `bundles`, jadi angka total tidak bisa dimanipulasi dari browser.
 *
 * Status & label-nya ada di `@/lib/order-status` (satu file untuk semua).
 */

export type OrderRow = {
  id: string;
  code: string;
  service_id: string | null;
  service_name: string;
  bundle_id: string | null;
  bundle_name: string;
  qty: number;
  unit_price: number;
  total_price: number;
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  notes: string;
  public_note: string | null;
  admin_note: string | null;
  status: OrderStatus;
  payment_status: string;
  created_at: string;
  updated_at: string;
};

export type SubmitOrderInput = {
  /** id layanan (untuk pesanan layanan biasa). */
  serviceId?: string;
  /** id paket hemat (untuk pesanan paket). Tidak boleh dipakai bersama serviceId. */
  bundleId?: string;
  qty: number;
  customerName: string;
  customerWhatsapp: string;
  customerEmail?: string;
  notes?: string;
};

export type SubmitOrderResult = {
  code: string;
  serviceName: string;
  bundleName: string;
  qty: number;
  totalPrice: number;
  unitPrice: number;
  priceType: string;
  customerName: string;
  customerWhatsapp: string;
  notes: string;
};

/** Hasil pengecekan status pesanan lewat kode. */
export type TrackOrderResult = {
  found: boolean;
  status?: OrderStatus;
  serviceName?: string;
  quantity?: number;
  createdAt?: string;
  updatedAt?: string;
  publicNote?: string;
};

/** Kunci localStorage untuk kode pesanan terakhir. */
const LAST_ORDER_KEY = 'yelmora:last-order-code';

/**
 * Simpan kode pesanan terakhir supaya modal "Cek Pesanan" bisa menawarkannya.
 * Kalau localStorage tidak tersedia (mode privat, browser lama), ini diam-diam
 * dilewati — fitur lainnya tetap jalan.
 */
export function saveLastOrderCode(code: string): void {
  try {
    window.localStorage.setItem(LAST_ORDER_KEY, code);
  } catch {
    // Diabaikan: penyimpanan lokal bukan hal penting.
  }
}

/** Ambil kode pesanan terakhir, atau null kalau belum ada / tidak bisa diakses. */
export function loadLastOrderCode(): string | null {
  try {
    return window.localStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
}

/** Normalisasi nomor WhatsApp ke format internasional tanpa tanda "+". */
export function normalizeWhatsapp(raw: string): string {
  let digits = (raw || '').replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith('8')) digits = `62${digits}`;
  return digits;
}

/** Nomor WhatsApp valid: 8–15 digit (format internasional). */
export function isValidWhatsapp(raw: string): boolean {
  const digits = normalizeWhatsapp(raw);
  return /^\d{8,15}$/.test(digits);
}

/**
 * Total harga. `ceil` dipakai supaya sama persis dengan perhitungan server
 * (fungsi `create_order`).
 */
export function calculateTotal(
  target: { priceType: Service['priceType']; price: number },
  qty: number,
): number {
  if (target.priceType === 'per1000') {
    return Math.ceil((qty / 1000) * target.price);
  }
  return target.price * qty;
}

/**
 * Kirim pesanan ke Supabase lewat RPC `create_order`.
 * Balikin data pesanan kalau berhasil, atau lempar Error dengan pesan yang
 * bisa ditampilkan ke customer.
 */
export async function submitOrder(input: SubmitOrderInput): Promise<SubmitOrderResult> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Layanan sedang tidak tersedia. Coba lagi nanti.');
  }

  const { data, error } = await supabase.rpc('create_order', {
    p_service_id: input.serviceId ?? null,
    p_bundle_id: input.bundleId ?? null,
    p_qty: input.qty,
    p_customer_name: input.customerName.trim(),
    p_customer_whatsapp: normalizeWhatsapp(input.customerWhatsapp),
    p_notes: (input.notes || '').trim(),
    p_customer_email: (input.customerEmail || '').trim(),
  });

  if (error) {
    console.error('[submitOrder] Gagal memanggil create_order:', error);
    throw new Error(cleanPgError(error.message));
  }
  if (!data) {
    throw new Error('Pesanan tidak bisa disimpan. Coba lagi.');
  }

  const row = data as Record<string, unknown>;
  return {
    code: String(row.order_code ?? ''),
    serviceName: String(row.service_name ?? ''),
    bundleName: String(row.bundle_name ?? ''),
    qty: Number(row.qty ?? 1),
    totalPrice: Number(row.total_price ?? 0),
    unitPrice: Number(row.unit_price ?? 0),
    priceType: String(row.price_type ?? 'fixed'),
    customerName: String(row.customer_name ?? ''),
    customerWhatsapp: String(row.customer_whatsapp ?? ''),
    notes: String(row.notes ?? ''),
  };
}

/**
 * Cek status pesanan pakai kode.
 *
 * Server hanya mengembalikan data yang aman (status, nama layanan, jumlah,
 * tanggal, dan catatan publik). Kode yang tidak ditemukan dan kode dengan
 * format salah sengaja dibalas sama oleh fungsi `track_order`.
 */
export async function trackOrder(code: string): Promise<TrackOrderResult> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Layanan sedang tidak tersedia. Coba lagi nanti.');
  }

  const { data, error } = await supabase.rpc('track_order', {
    p_code: (code || '').trim().toUpperCase(),
  });

  if (error) {
    console.error('[trackOrder] Gagal memanggil track_order:', error);
    throw new Error('Status pesanan belum bisa dicek. Coba lagi sebentar.');
  }

  const row = data as Record<string, unknown> | null;
  if (!row || row.found !== true) {
    return { found: false };
  }

  return {
    found: true,
    status: String(row.status ?? 'pending') as OrderStatus,
    serviceName: String(row.service_name ?? ''),
    quantity: Number(row.quantity ?? 0),
    createdAt: String(row.created_at ?? ''),
    updatedAt: String(row.updated_at ?? ''),
    publicNote: String(row.public_note ?? ''),
  };
}

/** Bersihkan pesan error Postgres jadi kalimat yang enak dibaca. */
function cleanPgError(message: string): string {
  const text = (message || '').trim();
  if (!text) return 'Pesanan gagal disimpan. Coba lagi.';
  if (text.includes('Layanan tidak ditemukan')) {
    return 'Layanan ini sudah tidak tersedia. Pilih layanan lain.';
  }
  if (text.includes('Paket tidak ditemukan')) {
    return 'Paket ini sudah tidak tersedia. Pilih paket lain.';
  }
  if (text.includes('satu layanan atau satu paket')) {
    return 'Pesanan belum lengkap. Pilih layanan atau paket dulu.';
  }
  if (text.includes('konsultasi')) {
    return 'Pesan layanan konsultasi lewat WhatsApp.';
  }
  if (text.includes('kurang dari batas minimum')) {
    return 'Jumlah pesanan masih di bawah batas minimum.';
  }
  if (text.includes('melebihi batas maksimum') || text.includes('di luar jangkauan')) {
    return 'Jumlah pesanan melebihi batas maksimum.';
  }
  if (text.includes('Nomor WhatsApp')) {
    return 'Nomor WhatsApp belum benar. Format internasional, misal 6281234567890.';
  }
  if (text.includes('Nama wajib diisi')) {
    return 'Nama belum diisi.';
  }
  return 'Pesanan gagal disimpan. Coba lagi atau hubungi kami via WhatsApp.';
}

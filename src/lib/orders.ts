'use client';

import type { Service } from '@/data/services';
import { getSupabaseClient } from '@/lib/supabase';

/**
 * Lapisan pesanan (order).
 *
 * Alur: customer isi form di website → data dikirim ke fungsi RPC
 * `create_order` di Supabase. Harga dihitung ulang di server dari baris
 * `services`, jadi angka total tidak bisa dimanipulasi dari browser.
 */

export type OrderStatus = 'pending' | 'processing' | 'completed' | 'cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'processing',
  'completed',
  'cancelled',
];

/** Label Bahasa Indonesia untuk tiap status. */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  processing: 'Diproses',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

/** Warna badge status di dashboard admin (latar gelap). */
export const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
  processing: 'bg-sky-500/20 text-sky-300 border border-sky-500/30',
  completed: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border border-red-500/30',
};

export type OrderRow = {
  id: string;
  code: string;
  service_id: string | null;
  service_name: string;
  qty: number;
  unit_price: number;
  total_price: number;
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string;
  notes: string;
  status: OrderStatus;
  payment_status: string;
  created_at: string;
  updated_at: string;
};

export type SubmitOrderInput = {
  serviceId: string;
  qty: number;
  customerName: string;
  customerWhatsapp: string;
  customerEmail?: string;
  notes?: string;
};

export type SubmitOrderResult = {
  code: string;
  serviceName: string;
  qty: number;
  totalPrice: number;
  unitPrice: number;
  priceType: string;
  customerName: string;
  customerWhatsapp: string;
  notes: string;
};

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
export function calculateTotal(service: Service, qty: number): number {
  if (service.priceType === 'per1000') {
    return Math.ceil((qty / 1000) * service.price);
  }
  return service.price * qty;
}

/**
 * Kirim pesanan ke Supabase lewat RPC `create_order`.
 * Balikin data pesanan kalau berhasil, atau lempar Error dengan pesan yang
 * bisa ditampilkan ke customer.
 */
export async function submitOrder(input: SubmitOrderInput): Promise<SubmitOrderResult> {
  const supabase = await getSupabaseClient();
  if (!supabase) {
    throw new Error('Database belum terhubung. Coba lagi nanti.');
  }

  const { data, error } = await supabase.rpc('create_order', {
    p_service_id: input.serviceId,
    p_qty: input.qty,
    p_customer_name: input.customerName.trim(),
    p_customer_whatsapp: normalizeWhatsapp(input.customerWhatsapp),
    p_notes: (input.notes || '').trim(),
    p_customer_email: (input.customerEmail || '').trim(),
  });

  if (error) {
    throw new Error(cleanPgError(error.message));
  }
  if (!data) {
    throw new Error('Pesanan tidak bisa disimpan. Coba lagi.');
  }

  const row = data as Record<string, unknown>;
  return {
    code: String(row.order_code ?? ''),
    serviceName: String(row.service_name ?? ''),
    qty: Number(row.qty ?? 1),
    totalPrice: Number(row.total_price ?? 0),
    unitPrice: Number(row.unit_price ?? 0),
    priceType: String(row.price_type ?? 'fixed'),
    customerName: String(row.customer_name ?? ''),
    customerWhatsapp: String(row.customer_whatsapp ?? ''),
    notes: String(row.notes ?? ''),
  };
}

/** Bersihkan pesan error Postgres jadi kalimat yang enak dibaca. */
function cleanPgError(message: string): string {
  const text = (message || '').trim();
  if (!text) return 'Pesanan gagal disimpan. Coba lagi.';
  if (text.includes('Layanan tidak ditemukan')) {
    return 'Layanan ini sudah tidak tersedia. Pilih layanan lain.';
  }
  if (text.includes('konsultasi')) {
    return 'Layanan konsultasi dipesan lewat WhatsApp, bukan form.';
  }
  if (text.includes('kurang dari batas minimum')) {
    return 'Jumlah pesanan masih di bawah batas minimum.';
  }
  if (text.includes('melebihi batas maksimum')) {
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

/**
 * KONSTANTA STATUS PESANAN — satu-satunya sumber untuk label & urutan status.
 *
 * Dipakai oleh: dashboard admin, form pemesanan, dan modal "Cek Pesanan".
 * Kalau status baru ditambah, cukup di sini — semua tempat ikut berubah.
 */

export type OrderStatus =
  | 'pending'
  | 'awaiting_payment'
  | 'paid'
  | 'processing'
  | 'completed'
  | 'cancelled';

/** Semua status, urut dari awal sampai selesai. */
export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'awaiting_payment',
  'paid',
  'processing',
  'completed',
  'cancelled',
];

/**
 * Alur normal (tanpa "Dibatalkan"). Dipakai untuk linimasa status di modal
 * "Cek Pesanan" supaya pelanggan tahu sedang di tahap mana.
 */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'pending',
  'awaiting_payment',
  'paid',
  'processing',
  'completed',
];

/** Label Bahasa Indonesia untuk tiap status. */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pesanan diterima',
  awaiting_payment: 'Menunggu pembayaran',
  paid: 'Pembayaran diterima',
  processing: 'Sedang diproses',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

/** Keterangan singkat per status, ditampilkan di modal cek status. */
export const STATUS_HINT: Record<OrderStatus, string> = {
  pending: 'Pesanan kamu sudah masuk daftar kami.',
  awaiting_payment: 'Pesanan diterima. Menunggu pembayaran sesuai ketentuan layanan.',
  paid: 'Pembayaran sudah kami terima. Pesanan masuk antrean pengerjaan.',
  processing: 'Pesanan sedang kami kerjakan.',
  completed: 'Pesanan sudah selesai. Cek detailnya di WhatsApp.',
  cancelled: 'Pesanan dibatalkan. Kalau ini tidak sesuai, hubungi kami ya.',
};

/** Warna badge status di dashboard admin (latar gelap). */
export const STATUS_BADGE_CLASS: Record<OrderStatus, string> = {
  pending: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
  awaiting_payment: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  paid: 'bg-teal-500/20 text-teal-300 border border-teal-500/30',
  processing: 'bg-sky-500/20 text-sky-300 border border-sky-500/30',
  completed: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
  cancelled: 'bg-red-500/20 text-red-300 border border-red-500/30',
};

/** Status dianggap "berakhir" (tidak akan berubah lagi). */
export function isFinalStatus(status: OrderStatus): boolean {
  return status === 'completed' || status === 'cancelled';
}

/**
 * Posisi status di alur normal. Status di luar alur (mis. "Dibatalkan")
 * mengembalikan -1 supaya tidak dianggap sebagai tahap yang sudah dilalui.
 */
export function statusStep(status: OrderStatus): number {
  return ORDER_STATUS_FLOW.indexOf(status);
}

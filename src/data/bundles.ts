/**
 * DAFTAR PAKET HEMAT — data cadangan kalau tabel `bundles` di Supabase kosong.
 *
 * Sumber utama tetap tabel `bundles` di Supabase (lewat snapshot + refresh).
 */

export type Bundle = {
  id: string;
  name: string;
  description: string;
  /** Harga paket (bukan per unit). */
  price: number;
  /** Id layanan yang termasuk di paket ini. */
  items: string[];
  sortOrder: number;
  active: boolean;
};

export const bundles: Bundle[] = [
  {
    id: 'paket-editor',
    name: 'Paket Editor',
    description: 'Paket ini berisi CapCut Pro private 30 hari untuk satu pengguna, Canva Pro 1 bulan, dan Alight Motion Pro 1 bulan. Estimasi proses 10–30 menit pada jam layanan.',
    price: 28000,
    items: ['capcut-pro-30d', 'canva-pro-1m', 'alight-motion-pro-1m'],
    sortOrder: 0,
    active: true,
  },
];

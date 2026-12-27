/**
 * KONFIGURASI SITUS — semua teks & info kontak ada di file ini.
 *
 * Ganti nilai yang ditandai "GANTI" sebelum situs ditayangkan.
 */

export type SiteSection = {
  /** id element section di halaman (harus sama dengan id di komponennya). */
  id: string;
  /** Label yang tampil di menu dan di sidebar scroll-spy. */
  label: string;
  /** Kalau false, section ini tidak dipakai di menu header. */
  nav?: boolean;
};

/**
 * Testimoni asli. Section Testimoni otomatis disembunyikan kalau array ini kosong.
 * Isi baru dengan testimoni nyata (nama + isi + peran), jangan dibuat-buat.
 */
const testimonials: { name: string; role: string; quote: string }[] = [];

/**
 * Daftar section halaman. Ini satu-satunya sumber untuk:
 *   - menu navigasi di header
 *   - sidebar scroll-spy (titik-titik di tepi kanan layar)
 * Tambah section baru? Tambah satu baris di sini, lalu pastikan section-nya
 * di halaman punya id yang sama.
 */
const sectionList: SiteSection[] = [
  { id: 'layanan', label: 'Layanan' },
  { id: 'paket-hemat', label: 'Paket Hemat', nav: false },
  { id: 'cara-order', label: 'Cara Order' },
  { id: 'garansi', label: 'Garansi' },
  { id: 'faq', label: 'FAQ' },
  ...(testimonials.length > 0 ? [{ id: 'testimoni', label: 'Testimoni' }] : []),
  { id: 'kontak', label: 'Kontak', nav: false },
];

export const site = {
  brand: 'Yelmora',

  /** GANTI: domain asli. Dipakai untuk canonical, sitemap, dan share link. */
  siteUrl: 'https://namadomain.com',

  /** GANTI: nomor WhatsApp format internasional tanpa "+" dan tanpa spasi (62 = Indonesia). */
  whatsapp: '6285180835846',

  /** GANTI: username Instagram tanpa "@". */
  instagram: 'yelmora.dev',

  /**
   * Metode pembayaran yang benar-benar diterima.
   *
   * Isi HANYA metode yang memang dipakai — jangan mengarang. Kalau array ini
   * kosong, bagian metode pembayaran tidak tampil sama sekali (di form order
   * maupun di footer).
   *
   * Bisa juga diisi dari Supabase (Table Editor → site_settings → key
   * "paymentMethods"), nilainya harus berupa array JSON, contoh:
   *   ["Transfer Bank", "QRIS", "GoPay"]
   */
  paymentMethods: [] as string[],

  tagline: 'Lisensi aplikasi, boost sosmed, dan jasa edit',

  /** Pengumuman singkat (mis. "Diskon 20% sampai akhir bulan"). Kosong = tidak tampil. */
  announcement: '',

  description:
    'Pesan lisensi aplikasi atau layanan followers, likes, dan views di Yelmora. Untuk edit foto atau video, konsultasi lewat WhatsApp.',

  /** GANTI: dipakai di footer & meta. */
  addressLine: 'Bandung, Indonesia',

  /** Semua section halaman. Dipakai menu header + sidebar scroll-spy. */
  sections: sectionList,

  /** Menu header (section yang nav-nya tidak dimatikan). */
  nav: sectionList
    .filter((section) => section.nav !== false)
    .map((section) => ({ label: section.label, href: `#${section.id}` })),

  hero: {
    eyebrow: 'Yelmora',
    headline: 'Lisensi aplikasi, boost sosmed, dan jasa edit',
    body: 'Pesan lisensi aplikasi dan layanan boost sosmed dari katalog. Untuk edit foto atau video, kirim brief lewat WhatsApp.',
    ctaPrimary: 'Lihat layanan',
    ctaSecondary: 'Tanya via WhatsApp',
    /** Tiga poin ringkas di bawah hero. */
    highlights: [
      { label: 'Harga', value: 'Tertera di halaman ini' },
      { label: 'Pembayaran', value: 'Sesuai layanan' },
      { label: 'Garansi', value: 'Tercantum di tiap layanan' },
    ],
  },

  orderSteps: [
    {
      title: 'Pilih layanan',
      body: 'Cek harga dan ketentuannya di kartu layanan. Atur jumlah jika tersedia.',
    },
    {
      title: 'Isi formulir pesanan',
      body: 'Klik Pesan sekarang dan lengkapi formulir. Untuk jasa edit, kirim brief lewat WhatsApp.',
    },
    {
      title: 'Tunggu konfirmasi',
      body: 'Simpan kode pesanan untuk cek status. Kami cek detail pesanan dan kabari kamu lewat WhatsApp.',
    },
  ],

  warranty: {
    intro:
      'Cek syarat dan masa berlaku garansi di kartu layanan yang kamu pesan.',
    points: [
      {
        title: 'Revisi sesuai catatan layanan',
        body: 'Kalau hasil tidak sesuai, tulis detailnya di WhatsApp. Revisi minor gratis sesuai jumlah yang tertulis di layanan.',
      },
      {
        title: 'Garansi punya batas waktu',
        body: 'Garansi berakhir 30 hari setelah pesanan selesai, kecuali ada keterangan lain di layanan terkait.',
      },
      {
        title: 'Tidak semua bisa di-refill',
        body: 'Layanan berbasis views atau jumlah tayangan tidak bisa di-refill, karena itu tidak diberi garansi.',
      },
      {
        title: 'Harga di halaman ini perkiraan',
        body: 'Harga final dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai.',
      },
      {
        title: 'Data pelanggan tidak disimpan',
        body: 'Akun dan password tidak pernah disimpan atau dipakai setelah pesanan selesai.',
      },
    ],
  },

  faq: [
    {
      q: 'Bagaimana cara pesan?',
      a: 'Pilih layanan, lalu isi formulir untuk mendapat kode pesanan. Untuk jasa edit, konsultasi lewat WhatsApp.',
    },
    {
      q: 'Berapa lama pengerjaannya?',
      a: 'Cek estimasi proses di kartu layanan yang kamu pilih.',
    },
    {
      q: 'Bagaimana cara minta revisi?',
      a: 'Kirim catatan revisi lewat WhatsApp. Cek batas revisi di kartu layanan.',
    },
    {
      q: 'Pembayarannya bagaimana?',
      a: 'Lisensi aplikasi dan layanan boost sosmed dibayar di awal. Untuk jasa edit, pembayaran setelah penawaran disetujui.',
    },
    {
      q: 'Harga di halaman ini sudah termasuk pajak?',
      a: 'Belum. Harga yang tertera adalah harga layanan. Biaya transfer/admin ditambahkan kalau memang diperlukan, dan sudah dikonfirmasi dulu sebelum bayar.',
    },
    {
      q: 'Bisa pesan di luar katalog?',
      a: 'Bisa. Kirim kebutuhanmu lewat WhatsApp untuk mendapat perkiraan biaya.',
    },
  ],

  testimonials,

  footer: {
    note: 'Lisensi aplikasi, boost sosmed, dan jasa edit foto atau video.',
    /** GANTI: tahun outro. */
    year: new Date().getFullYear(),
  },
};

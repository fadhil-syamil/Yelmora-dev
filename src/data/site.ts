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

  tagline: 'Layanan digital untuk kreator, UMKM, dan olshop',

  /** Pengumuman singkat (mis. "Diskon 20% sampai akhir bulan"). Kosong = tidak tampil. */
  announcement: '',

  description:
    'Yelmora menyediakan jasa social media growth, edit foto & video, serta lisensi aplikasi. Harga terbuka, pesan langsung dari halaman ini.',

  /** GANTI: dipakai di footer & meta. */
  addressLine: 'Bandung, Indonesia',

  /** Semua section halaman. Dipakai menu header + sidebar scroll-spy. */
  sections: sectionList,

  /** Menu header (section yang nav-nya tidak dimatikan). */
  nav: sectionList
    .filter((section) => section.nav !== false)
    .map((section) => ({ label: section.label, href: `#${section.id}` })),

  hero: {
    eyebrow: 'Studio digital buat kreator, UMKM, dan olshop',
    headline: 'Konten rapi, follower naik, olshop tetap jalan.',
    body: 'Dari lisensi aplikasi, social media growth, sampai jasa edit foto & video — semuanya bisa dipesan langsung dari halaman ini. Harga tertera di depan, garansi ditulis jelas, tidak ada checkout yang bikin ribet.',
    ctaPrimary: 'Lihat daftar layanan',
    ctaSecondary: 'Chat WhatsApp',
    /** Tiga poin ringkas di bawah hero. */
    highlights: [
      { label: 'Harga', value: 'Tertera di halaman ini' },
      { label: 'Pembayaran', value: 'Setelah hasil disetujui' },
      { label: 'Garansi', value: 'Tulis per layanan' },
    ],
  },

  orderSteps: [
    {
      title: 'Pilih layanan',
      body: 'Cek harga, durasi, dan garansinya di daftar layanan. Kalau butuh jumlah tertentu, atur jumlahnya.',
    },
    {
      title: 'Isi form pemesanan',
      body: 'Klik tombol Pesan Sekarang, lalu isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Total harga langsung terhitung.',
    },
    {
      title: 'Konfirmasi & Proses',
      body: 'Pesanan masuk ke daftar kami lengkap dengan kode pesanan. Kami verifikasi ketersediaan dan detail target, lalu kabari lewat WhatsApp.',
    },
  ],

  warranty: {
    intro:
      'Garansi di halaman ini berlaku kalau nama, isi, dan durasinya masih sama seperti yang tertulis di daftar layanan.',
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
        body: 'Harga final dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai. Tidak ada biaya tersembunyi.',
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
      a: 'Pilih layanan yang cocok, atur jumlahnya kalau perlu, lalu klik tombol Pesan Sekarang. Isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Pesanan langsung masuk ke daftar kami dengan kode pesanan, dan total harganya sudah dihitung otomatis.',
    },
    {
      q: 'Berapa lama pengerjaannya?',
      a: 'Setiap layanan menuliskan estimasi durasinya sendiri, mulai dari instan sampai 3 hari kerja. Durasi yang tertera sudah memperhitungkan hari paling sibuk.',
    },
    {
      q: 'Kalau hasilnya kurang sesuai gimana?',
      a: 'Kirim catatan revisi lewat WhatsApp. Garansi tertulis di tiap layanan, jadi bebas revisi minor sesuai ketentuan di sana.',
    },
    {
      q: 'Pembayarannya bagaimana?',
      a: 'Transfer bank atau e-wallet. Pembayaran dilakukan sesuai ketentuan pada tiap layanan (di awal untuk lisensi/growth, atau setelah disetujui untuk jasa konsultasi/edit).',
    },
    {
      q: 'Harga di halaman ini sudah termasuk pajak?',
      a: 'Belum. Harga yang tertera adalah harga layanan. Biaya transfer/admin ditambahkan kalau memang diperlukan, dan sudah dikonfirmasi dulu sebelum bayar.',
    },
    {
      q: 'Bisa request di luar daftar layanan?',
      a: 'Bisa. Kirim detail lewat WhatsApp, nanti kami hitung dan kabari berapa biayanya atau bagaimana cara pengerjaannya.',
    },
  ],

  testimonials,

  footer: {
    note: 'Dibuat untuk kreator, UMKM, dan toko online yang mau urus konten tanpa ribet.',
    /** GANTI: tahun outro. */
    year: new Date().getFullYear(),
  },
};

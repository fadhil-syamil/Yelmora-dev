/**
 * ISI HALAMAN SYARAT, GARANSI & REFUND.
 *
 * Isi halaman disimpan sebagai HTML supaya komentar
 * `<!-- KEPUTUSAN PEMILIK: ... -->` benar-benar ada di file hasil build.
 * Every keputusan yang milik pemilik ditandai di teksnya, dan daftarnya
 * juga ada di README bagian "Yang harus saya tentukan".
 *
 * Tanggal "Terakhir diperbarui" dibaca dari satu konstanta:
 * `TERMS_LAST_UPDATED`.
 */

/** Tanggal terakhir halaman ini diperbarui. */
export const TERMS_LAST_UPDATED = '1 Desember 2026';

/** Anchor tiap bagian, untuk menu di atas halaman. */
export const TERMS_SECTIONS = [
  { id: 'garansi', label: 'Garansi' },
  { id: 'refund', label: 'Refund' },
  { id: 'ketentuan-layanan', label: 'Ketentuan Layanan' },
  { id: 'privasi', label: 'Privasi' },
] as const;

/**
 * Isi halaman. Kelas Tailwind-nya memakai token yang sudah ada di
 * `src/app/globals.css` (ink-*, line-*, paper) supaya tampilan konsisten
 * dengan halaman utama dan tidak нужно CSS baru.
 */
export const TERMS_BODY_HTML = `
<section id="garansi" class="scroll-mt-28">
  <h2 class="font-display text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">Garansi</h2>
  <p class="mt-4 text-[0.9375rem] leading-relaxed text-ink-600">
    Garansi berlaku kalau nama layanan, isi, durasi, dan target yang kamu pesan masih sama seperti saat
    pesanan dibuat. Kalau ada yang berubah di sisi kamu, garansi untuk bagian itu tidak berlaku.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Garansi dimulai setelah pesanan selesai, dan berlangsung sesuai keterangan yang tertulis di tiap layanan (umumnya 30 hari).</li>
    <li>Untuk layanan yang berbasis jumlah tayangan (views), tidak ada isi ulang (refill) — hasilnya di luar kendali kami, jadi layanan itu ditulis tanpa garansi.</li>
    <li>Untuk layanan akun, garansi berlaku selama masa aktif akun dan selama kamu tidak mengubah email, password, atau data login-nya.</li>
  </ul>
  <p class="mt-6 text-[0.9375rem] leading-relaxed text-ink-600">Garansi hangus kalau salah satu hal ini terjadi:</p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Akun target di-private, di-rename, atau datanya diubah setelah pesanan diproses.</li>
    <li>Link atau username target yang dikirim ternyata salah, sehingga pesanan tidak bisa dikerjakan.</li>
    <li>Kamu mengubah data akun lisensi (email, password, atau profil) selama masa aktif.</li>
    <li>Akun dipakai di perangkat atau jaringan yang melanggar ketentuan layanan, misalnya memakai VPN pada akun sharing.</li>
    <li>Ada pihak ketiga yang melakukan hal yang dilarang oleh penjual asli, sehingga akun ikut diblokir atau dinonaktifkan.</li>
    <li>Pelanggaran aturan seller atau ketentuan layanan yang tertulis di halaman ini.</li>
  </ul>
  <p class="mt-6 text-[0.9375rem] leading-relaxed text-ink-600">
    Cara klaim: kirim detailnya lewat WhatsApp, apa yang dikeluhkan, dan kapan hasilnya kamu terima.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>
      Batas waktu klaim: 7 hari sejak hasil dikirim.
      <!-- KEPUTUSAN PEMILIK: batas waktu klaim. Ubah angka ini kalau mau lebih longgar atau lebih ketat. -->
    </li>
    <li>
      Bentuk perbaikan: revisi minor gratis sesuai jumlah yang tertulis di layanan. Kalau tidak bisa
      diperbaiki di masa garansi, layanan yang mendukung isi ulang akan diisi ulang; selebihnya mengikuti
      bagian Refund.
      <!-- KEPUTUSAN PEMILIK: urutan perbaikan (revisi → isi ulang → refund). Setuju dengan urutan ini? -->
    </li>
    <li>Kalau klaim menyangkut akun yang gagal login, kami ganti dengan akun baru selama masa aktifnya masih berlaku.</li>
  </ul>
</section>

<section id="refund" class="mt-14 scroll-mt-28 border-t border-line-200 pt-10">
  <h2 class="font-display text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">Refund</h2>
  <p class="mt-4 text-[0.9375rem] leading-relaxed text-ink-600">
    Refund diberikan kalau pesanan tidak bisa kami kerjakan atau kalau masih ada bagian yang bisa
    diperbaiki. Urutannya selalu begini: revisi dulu, baru isi ulang (refill), baru refund.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Pesanan yang belum sempat dikerjakan: refund penuh, setelah konfirmasi lewat WhatsApp.</li>
    <li>Layanan yang tiba-tiba tidak tersedia, misalnya penjual asal menutup programnya: refund penuh.</li>
    <li>Pesanan yang sedang atau sudah dikerjakan: kami utamakan revisi atau isi ulang. Refund penuh hanya kalau pekerjaannya memang tidak bisa dilanjutkan.</li>
    <li>Pesanan yang dibatalkan oleh kami: refund penuh, dan kode pesanannya ditandai dibatalkan.</li>
    <li>Biaya transfer atau admin yang sudah keluar menjadi tanggung jawabmu dan tidak dikembalikan, kecuali biaya itu memang salah kami tagih.</li>
  </ul>
  <p class="mt-6 text-[0.9375rem] leading-relaxed text-ink-600">
    Kalau jumlah pesanan turun di tengah jalan, misalnya follower atau tayangan berkurang, itu ditangani
    sebagai isi ulang selama masih di masa garansi dan selama link target-nya masih valid. Sesuai
    ketentuan layanan, isi ulang tidak berlaku untuk layanan views.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Refund dikirim ke metode pembayaran yang sama dengan yang dipakai untuk membayar.</li>
    <li>
      Pengerjaan refund paling lama 3x24 jam kerja setelah keputusan dikonfirmasi.
      <!-- KEPUTUSAN PEMILIK: jangka waktu pengerjaan refund. Ubah kalau kebijakanmu berbeda. -->
    </li>
    <li>
      Tidak ada biaya admin untuk refund.
      <!-- KEPUTUSAN PEMILIK: biaya admin refund. Kalau ada, sebutkan nominalnya di sini. -->
    </li>
    <li>
      Untuk pesanan yang sebagian sudah dikerjakan, refund diberikan penuh atau sebagian?
      <!-- KEPUTUSAN PEMILIK: persentase refund untuk pesanan yang sudah sebagian dikerjakan. Default di teks ini: refund penuh hanya kalau pekerjaan tidak bisa dilanjutkan. -->
    </li>
  </ul>
</section>

<section id="ketentuan-layanan" class="mt-14 scroll-mt-28 border-t border-line-200 pt-10">
  <h2 class="font-display text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">Ketentuan Layanan</h2>
  <p class="mt-4 text-[0.9375rem] leading-relaxed text-ink-600">
    Pesanan dibuat lewat form pemesanan di website ini. Setelah kamu mengirim form, pesanan masuk ke
    daftar kami dengan kode pesanan, dan harga sudah dihitung otomatis dari data layanan.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Harga yang tertulis di halaman ini adalah harga layanan. Ongkos transfer atau biaya admin ditambahkan kalau memang ada, dan selalu dikonfirmasi dulu sebelum pembayaran.</li>
    <li>Untuk layanan yang tertulis “setelah disetujui”, pengerjaan baru mulai setelah kamu menyetujui hasil dan pembayaran diterima.</li>
    <li>Untuk layanan yang tertulis “di awal”, pembayaran dilakukan sebelum pengerjaan dimulai.</li>
    <li>Layanan jasa dan konsultasi, misalnya edit foto dan video, tidak punya harga final di halaman ini. Harga dan estimasinya kami kirim lewat WhatsApp setelah brief diterima.</li>
    <li>Harga final dikonfirmasi sebelum pengerjaan dimulai. Setelah pengerjaan berjalan, harga tidak berubah.</li>
    <li>Kode pesanan dipakai sebagai rujukan di semua komunikasi — simpan kode itu kalau perlu mengecek status.</li>
    <li>Kalau pesanan batal karena kamu, kode pesanan ditandai dibatalkan dan tidak bisa dipakai lagi.</li>
  </ul>
</section>

<section id="privasi" class="mt-14 scroll-mt-28 border-t border-line-200 pt-10">
  <h2 class="font-display text-2xl font-semibold text-ink-900 sm:text-[1.75rem]">Privasi</h2>
  <p class="mt-4 text-[0.9375rem] leading-relaxed text-ink-600">
    Supaya pesanan bisa diproses, kami butuh data berikut: kode pesanan, nama, nomor WhatsApp, email
    (opsional), link atau username target untuk layanan yang butuh, serta catatan permintaan kamu. Tidak
    ada data lain yang diminta.
  </p>
  <ul class="mt-4 list-disc space-y-2.5 pl-5 text-[0.9375rem] leading-relaxed text-ink-600 marker:text-ink-500">
    <li>Data itu dipakai untuk memproses pesanan, mengabari statusnya, dan kalau perlu menghubungi kamu.</li>
    <li>Password dan data login akun target tidak pernah diminta, tidak pernah disimpan, dan tidak pernah dipakai.</li>
    <li>Data pelanggan tidak dijual dan tidak dibagikan ke pihak lain di luar proses pengerjaan pesanan.</li>
    <li>
      Riwayat pesanan disimpan paling lama 6 bulan setelah pesanan selesai, lalu dihapus.
      <!-- KEPUTUSAN PEMILIK: masa simpan data pesanan. Ubah kalau kebijakanmu berbeda. -->
    </li>
    <li>Untuk mengecek status, kamu cukup memasukkan kode pesanan. Yang tampil hanya status, nama layanan, jumlah, tanggal, dan catatan publik dari kami — nama, kontak, dan total harga tidak ditampilkan.</li>
  </ul>
  <p class="mt-6 text-[0.9375rem] leading-relaxed text-ink-600">
    Kalau kamu mau data pesananmu dihapus, kirim permintaannya lewat WhatsApp dengan menyertakan kode
    pesanan. Kami hapus data yang memang bisa dihapus; sebagian catatan pembukuan tetap disimpan karena
    memang dibutuhkan untuk pembukuan.
  </p>
</section>
`;

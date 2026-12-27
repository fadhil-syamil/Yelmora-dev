-- Opsional. Jalankan di SQL Editor untuk menerapkan copy baru ke data aktif.
-- Setiap penggantian cocok dengan teks lama dari proyek agar salinan admin yang
-- sudah berbeda tetap dipakai. Periksa hasilnya sebelum menjalankan snapshot.
begin;

update public.services as service
set description = revision.new_copy
from (values
  ('ig-followers', 'Layanan penambahan followers Instagram. Akun target wajib bersifat publik dan tidak boleh mengganti username selama proses pesanan berjalan. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.', 'Tambah followers Instagram dalam 1–24 jam, dengan refill selama masa garansi jika jumlahnya turun. Akun harus publik dan username tetap sama selama proses.'),
  ('ig-likes', 'Layanan likes untuk postingan Instagram. Postingan target wajib publik. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.', 'Tambah likes pada postingan Instagram publik dalam 1–12 jam. Jika jumlahnya turun, refill berlaku selama masa garansi.'),
  ('ig-views', 'Layanan penambahan views untuk video atau Reels Instagram. Video target harus publik. Layanan views bersifat langsung tanpa garansi refill.', 'Tambah views pada video atau Reels Instagram publik dalam 1–6 jam. Layanan ini tanpa garansi refill.'),
  ('tiktok-followers', 'Layanan penambahan followers akun TikTok. Akun target wajib publik dan tidak di-private selama proses. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.', 'Tambah followers TikTok dalam 1–24 jam, dengan refill selama masa garansi jika jumlahnya turun. Akun harus publik dan username tetap sama selama proses.'),
  ('tiktok-likes', 'Layanan likes untuk konten video TikTok. Video target wajib publik. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.', 'Tambah likes pada video TikTok publik dalam 1–12 jam. Jika jumlahnya turun, refill berlaku selama masa garansi.'),
  ('tiktok-views', 'Layanan penambahan views video TikTok. Video target wajib publik. Layanan views bersifat langsung tanpa garansi refill.', 'Tambah views pada video TikTok publik dalam 1–6 jam. Layanan ini tanpa garansi refill.'),
  ('youtube-views', 'Layanan penambahan views video YouTube. Video target wajib publik dan tidak memiliki batasan penayangan. Refill berlaku sesuai ketentuan layanan.', 'Tambah views YouTube dalam 1–48 jam untuk video publik tanpa batasan tayang dan dengan embedding aktif. Refill mengikuti ketentuan layanan.'),
  ('capcut-pro-7d', 'Akun CapCut Pro tipe private (1 akun 1 pengguna) durasi 7 hari. Akses fitur editing premium tanpa watermark.', 'Akun CapCut Pro private aktif 7 hari untuk satu pengguna, dengan fitur edit tanpa watermark. Estimasi proses 10–30 menit pada jam layanan.'),
  ('capcut-pro-30d', 'Akun CapCut Pro tipe private (1 akun 1 pengguna) durasi 30 hari. Akses lengkap fitur pro dan cloud editing.', 'Akun CapCut Pro private aktif 30 hari untuk satu pengguna, termasuk fitur Pro dan cloud editing. Estimasi proses 10–30 menit pada jam layanan.'),
  ('canva-pro-1m', 'Akses Canva Pro durasi 1 bulan via undangan tim / akun. Akses jutaan aset premium, template, dan brand kit.', 'Akses Canva Pro 1 bulan lewat undangan tim atau akun, termasuk template dan aset Pro. Estimasi proses 10–30 menit pada jam layanan.'),
  ('alight-motion-pro-1m', 'Akun Alight Motion Pro durasi aktif 1 bulan untuk mobile editor. Ekspor tanpa watermark dan buka semua preset.', 'Akses Alight Motion Pro 1 bulan untuk buka preset dan ekspor tanpa watermark. Estimasi proses 10–30 menit pada jam layanan.'),
  ('spotify-premium-1m', 'Langganan Spotify Premium durasi 1 bulan. Dengarkan musik tanpa jeda iklan, skip tanpa batas, dan unduh lagu offline.', 'Spotify Premium 1 bulan untuk dengar musik tanpa iklan dan unduh lagu. Siapkan email akun Spotify, dengan estimasi proses 10–30 menit pada jam layanan.'),
  ('netflix-sharing-1m', 'Akses streaming Netflix durasi 1 bulan tipe profil sharing (1 perangkat per pengguna).', 'Profil Netflix sharing aktif 1 bulan untuk satu perangkat, tanpa VPN. Estimasi proses 10–30 menit pada jam layanan.'),
  ('getcontact-premium-1m', 'Akses Getcontact Premium durasi 1 bulan. Cek identitas nomor penelepon dan lihat penanda tag profil.', 'Akses Getcontact Premium 1 bulan untuk melihat tag profil dan info nomor penelepon. Estimasi proses 10–30 menit pada jam layanan.'),
  ('zoom-pro-1m', 'Akun Zoom Pro durasi aktif 1 bulan. Meeting tanpa batas 40 menit hingga 100 peserta dan penyimpanan rekaman cloud.', 'Akun Zoom Pro aktif 1 bulan untuk rapat hingga 100 peserta dan rekaman cloud. Estimasi proses 10–30 menit pada jam layanan.'),
  ('paket-editor', 'Paket bundel hemat: CapCut Pro Private 30 hari + Canva Pro 1 bulan + Alight Motion Pro 1 bulan. Hemat otomatis dari total harga satuan Rp 31.500.', 'Paket ini berisi CapCut Pro private 30 hari untuk satu pengguna, Canva Pro 1 bulan, dan Alight Motion Pro 1 bulan. Estimasi proses 10–30 menit pada jam layanan.'),
  ('edit-video-reels', 'Jasa editing video pendek Reels, TikTok, atau Shorts. Alur: kirim brief & materi, dapat penawaran harga & estimasi, pembayaran, pengerjaan & revisi, file final selesai.', 'Kami edit video pendek untuk Reels, TikTok, atau Shorts dalam 1–3 hari kerja, termasuk satu revisi sesuai brief. Kirim brief dan bahan video lewat WhatsApp untuk mendapat penawaran.'),
  ('edit-foto-produk', 'Jasa pembersihan background, perapihan warna, dan retouch foto produk katalog olshop. Alur: kirim foto & brief, dapat penawaran harga & estimasi, pembayaran, pengerjaan & revisi, file siap pakai selesai.', 'Kami bersihkan background, rapikan warna, dan retouch foto produk dalam 1–2 hari kerja, termasuk satu revisi minor. Kirim foto beresolusi memadai dan brief lewat WhatsApp untuk mendapat penawaran.')
) as revision(id, old_copy, new_copy)
where service.id = revision.id and service.description = revision.old_copy;

update public.bundles
set description = 'Paket ini berisi CapCut Pro private 30 hari untuk satu pengguna, Canva Pro 1 bulan, dan Alight Motion Pro 1 bulan. Estimasi proses 10–30 menit pada jam layanan.'
where id = 'paket-editor' and description = 'CapCut Pro 30 hari + Canva Pro 1 bulan + Alight Motion Pro 1 bulan';

do $copy$
declare
  revision record;
begin
  for revision in
    select * from (values
      ('tagline', 'Layanan digital untuk kreator, UMKM, dan olshop', 'Lisensi aplikasi, boost sosmed, dan jasa edit'),
      ('description', 'Yelmora menyediakan jasa social media growth, edit foto & video, serta lisensi aplikasi. Harga terbuka, pesan langsung dari halaman ini.', 'Pesan lisensi aplikasi atau layanan followers, likes, dan views di Yelmora. Untuk edit foto atau video, konsultasi lewat WhatsApp.'),
      ('description', 'Yelmora menyediakan jasa social media growth, edit foto & video, serta lisensi aplikasi. Harga terbuka, pesan langsung lewat WhatsApp.', 'Pesan lisensi aplikasi atau layanan followers, likes, dan views di Yelmora. Untuk edit foto atau video, konsultasi lewat WhatsApp.'),
      ('hero', 'Studio digital buat kreator, UMKM, dan olshop', 'Yelmora'),
      ('hero', 'Konten rapi, follower naik, olshop tetap jalan.', 'Lisensi aplikasi, boost sosmed, dan jasa edit'),
      ('hero', 'Dari lisensi aplikasi, social media growth, sampai jasa edit foto & video — semuanya bisa dipesan langsung dari halaman ini. Harga tertera di depan, garansi ditulis jelas, tidak ada checkout yang bikin ribet.', 'Pesan lisensi aplikasi dan layanan boost sosmed dari katalog. Untuk edit foto atau video, kirim brief lewat WhatsApp.'),
      ('hero', 'Dari edit foto produk, grow Instagram, sampai lisensi aplikasi — semuanya dipesan lewat WhatsApp. Harga tertera di depan, garansi ditulis jelas, tidak ada checkout yang bikin ribet.', 'Pesan lisensi aplikasi dan layanan boost sosmed dari katalog. Untuk edit foto atau video, kirim brief lewat WhatsApp.'),
      ('hero', 'Lihat daftar layanan', 'Lihat layanan'),
      ('hero', 'Chat WhatsApp', 'Tanya via WhatsApp'),
      ('hero', 'Jelas per layanan', 'Sesuai layanan'),
      ('hero', 'Setelah hasil disetujui', 'Sesuai layanan'),
      ('hero', 'Tulis per layanan', 'Tercantum di tiap layanan'),
      ('footer', 'Dibuat untuk kreator, UMKM, dan toko online yang mau urus konten tanpa ribet.', 'Lisensi aplikasi, boost sosmed, dan jasa edit foto atau video.'),
      ('faq', 'Pilih layanan yang cocok, atur jumlahnya kalau perlu, lalu klik tombol Pesan Sekarang. Isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Pesanan langsung masuk ke daftar kami dengan kode pesanan, dan total harganya sudah dihitung otomatis.', 'Pilih layanan, lalu isi formulir untuk mendapat kode pesanan. Untuk jasa edit, konsultasi lewat WhatsApp.'),
      ('faq', 'Pilih layanan yang cocok, atur jumlahnya kalau perlu, lalu klik tombol Pesan. WhatsApp terbuka dengan pesan yang sudah keisi otomatis: nama layanan, jumlah, dan perkiraan harga. Tinggal kirim.', 'Pilih layanan, lalu isi formulir untuk mendapat kode pesanan. Untuk jasa edit, konsultasi lewat WhatsApp.'),
      ('faq', 'Setiap layanan menuliskan estimasi durasinya sendiri, mulai dari instan sampai 3 hari kerja. Durasi yang tertera sudah memperhitungkan hari paling sibuk.', 'Cek estimasi proses di kartu layanan yang kamu pilih.'),
      ('faq', 'Kalau hasilnya kurang sesuai gimana?', 'Bagaimana cara minta revisi?'),
      ('faq', 'Kirim catatan revisi lewat WhatsApp. Garansi tertulis di tiap layanan, jadi bebas revisi minor sesuai ketentuan di sana.', 'Kirim catatan revisi lewat WhatsApp. Cek batas revisi di kartu layanan.'),
      ('faq', 'Transfer bank atau e-wallet. Pembayaran dilakukan sesuai ketentuan pada tiap layanan (di awal untuk lisensi/growth, atau setelah disetujui untuk jasa konsultasi/edit).', 'Lisensi aplikasi dan layanan boost sosmed dibayar di awal. Untuk jasa edit, pembayaran setelah penawaran disetujui.'),
      ('faq', 'Transfer bank atau e-wallet. Pembayaran dilakukan setelah kamu lihat dan setuju dengan hasilnya, kecuali untuk lisensi yang memang instan.', 'Lisensi aplikasi dan layanan boost sosmed dibayar di awal. Untuk jasa edit, pembayaran setelah penawaran disetujui.'),
      ('faq', 'Bisa request di luar daftar layanan?', 'Bisa pesan di luar katalog?'),
      ('faq', 'Bisa. Kirim detail lewat WhatsApp, nanti kami hitung dan kabari berapa biayanya atau bagaimana cara pengerjaannya.', 'Bisa. Kirim kebutuhanmu lewat WhatsApp untuk mendapat perkiraan biaya.'),
      ('faq', 'Bisa. Kirim detail keburu lewat WhatsApp, nanti kami hitung dan kabari berapa biayanya atau bagaimana cara pengerjaannya.', 'Bisa. Kirim kebutuhanmu lewat WhatsApp untuk mendapat perkiraan biaya.'),
      ('orderSteps', 'Cek harga, durasi, dan garansinya di daftar layanan. Kalau butuh jumlah tertentu, atur jumlahnya.', 'Cek harga dan ketentuannya di kartu layanan. Atur jumlah jika tersedia.'),
      ('orderSteps', 'Cek harga, durasi, dan garansinya di daftar layanan. Kalau butuh jumlah besar, isi kolom jumlahnya.', 'Cek harga dan ketentuannya di kartu layanan. Atur jumlah jika tersedia.'),
      ('orderSteps', 'Isi form pemesanan', 'Isi formulir pesanan'),
      ('orderSteps', 'Kirim lewat WhatsApp', 'Isi formulir pesanan'),
      ('orderSteps', 'Klik tombol Pesan Sekarang, lalu isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Total harga langsung terhitung.', 'Klik Pesan sekarang dan lengkapi formulir. Untuk jasa edit, kirim brief lewat WhatsApp.'),
      ('orderSteps', 'Klik tombol Pesan. Pesannya sudah terisi otomatis: nama layanan, jumlah, dan perkiraan harga.', 'Klik Pesan sekarang dan lengkapi formulir. Untuk jasa edit, kirim brief lewat WhatsApp.'),
      ('orderSteps', 'Konfirmasi & Proses', 'Tunggu konfirmasi'),
      ('orderSteps', 'Konfirmasi, lalu mulai', 'Tunggu konfirmasi'),
      ('orderSteps', 'Pesanan masuk ke daftar kami lengkap dengan kode pesanan. Kami verifikasi ketersediaan dan detail target, lalu kabari lewat WhatsApp.', 'Simpan kode pesanan untuk cek status. Kami cek detail pesanan dan kabari kamu lewat WhatsApp.'),
      ('orderSteps', 'Kami cek kapasitas hari itu, konfirmasi harga final, dan kabari kalau ada penyesuaian kecil.', 'Simpan kode pesanan untuk cek status. Kami cek detail pesanan dan kabari kamu lewat WhatsApp.'),
      ('warranty', 'Garansi di halaman ini berlaku kalau nama, isi, dan durasinya masih sama seperti yang tertulis di daftar layanan.', 'Cek syarat dan masa berlaku garansi di kartu layanan yang kamu pesan.'),
      ('warranty', 'Layanan growth bergaransi dapat diajukan refill jika mengalami penurunan selama masa garansi aktif.', 'Jika jumlahnya turun, ajukan refill selama masa garansi layanan.'),
      ('warranty', 'Harga final dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai. Tidak ada biaya tersembunyi.', 'Harga final dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai.')
    ) as revisions(key, old_copy, new_copy)
  loop
    update public.site_settings
    set value = case
      when jsonb_typeof(value) = 'string' then to_jsonb(revision.new_copy)
      else replace(value::text, to_jsonb(revision.old_copy)::text, to_jsonb(revision.new_copy)::text)::jsonb
    end
    where key = revision.key
      and (value = to_jsonb(revision.old_copy)
        or (jsonb_typeof(value) in ('object', 'array')
          and strpos(value::text, to_jsonb(revision.old_copy)::text) > 0));
  end loop;
end
$copy$;

commit;

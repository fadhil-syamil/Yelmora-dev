# TODO untuk project `yelmora-admin`

Semua yang tertulis di sini **tidak** dikerjakan di project website ini
(`Yuudeel.id`). Project admin sengaja tidak diubah — daftar ini supaya kamu
tahu apa yang perlu ditambah di sisi admin.

---

## 1. Kolom `public_note` bisa diedit di detail pesanan

Website sekarang punya tombol **"Cek Pesanan"** untuk customer. Di modal itu,
customer melihat **catatan publik** dari admin (kalau ada). Catatan ini diambil
dari kolom baru `orders.public_note`.

Jadi di project admin perlu:

- Kolom `public_note` **bisa diedit** di halaman detail pesanan (atau di modal
  edit status).
- Ada tombol simpan khusus untuk `public_note` — atau ikut tersimpan saat
  status diubah.
- Ada keterangan di UI: "Catatan ini dilihat customer lewat Cek Pesanan.
  Jangan isi data pribadi atau nomor WhatsApp di sini."
- Kolom `admin_note` yang sudah ada **tidak boleh** ikut ditampilkan ke
  customer. Dua-duanya terpisah: `admin_note` = catatan internal,
  `public_note` = catatan untuk customer.

Label kolom yang disarankan di form admin:

| Kolom | Ditampilkan ke | Keterangan |
|---|---|---|
| `admin_note` | Cuma admin | Catatan internal, bebas berisi apa saja |
| `public_note` | Admin + customer | Singkat, ramah, tanpa data pribadi |

Contoh isi `public_note`:

- `Menunggu pembayaran — transfer sudah kami terima, sedang diverifikasi.`
- `Sedang diproses, target sudah masuk.`
- `Link target bermasalah, mohon kirim ulang link yang aktif.`

## 2. Template pesan WhatsApp per status

Sekarang admin cuma bisa kirim satu pesan WhatsApp generik ke customer
(`adminOrderMessage` di website). Yang perlu ditambah:

- **Satu template pesan per status**, jadi tinggal klik "Kirim status" tanpa
  ngetik ulang:

| Status | Isi template (contoh) |
|---|---|
| `pending` — Pesanan diterima | "Halo kak, pesanan #CODE sudah kami terima. Segera ya pembayarannya." |
| `awaiting_payment` — Menunggu pembayaran | "Halo kak, pesanan #CODE menunggu pembayaran. Totalnya Rp X." |
| `paid` — Pembayaran diterima | "Halo kak, pembayaran pesanan #CODE sudah kami terima. Lanjut kami proses ya." |
| `processing` — Sedang diproses | "Halo kak, pesanan #CODE sedang kami kerjakan." |
| `completed` — Selesai | "Halo kak, pesanan #CODE sudah selesai. Kalau ada kendala, kabari ya." |
| `cancelled` — Dibatalkan | "Halo kak, pesanan #CODE dibatalkan. Kalau mau lanjut, balas pesan ini ya." |

- Template boleh memakai placeholder: `{kode}`, `{nama}`, `{layanan}`,
  `{jumlah}`, `{total}`.
- Tombol "Kirim WhatsApp" per status di halaman detail pesanan.
- Kalau template mau diubah, simpan di tabel `site_settings` (supaya bisa
  diubah tanpa deploy ulang) — atau di file konfigurasi admin kalau jarang diubah.

> Catatan: label status di atas harus sama dengan
> `src/lib/order-status.ts` di project website. Kalau satu status diganti
> namanya di salah satu tempat, pastikan yang di website ikut menyesuaikan.

## 3. Ringkasan: yang perlu dicek kalau bentuk kolom database berubah

Kalau `supabase/schema.sql` di project website dijalankan ulang, kolom yang
berikut ini ikut berubah:

| Kolom | Tipe | Keterangan |
|---|---|---|
| `orders.public_note` | `text`, nullable | Catatan untuk customer (lihat bagian 1) |
| `orders.admin_note` | `text`, nullable | Catatan internal admin |
| `orders.bundle_id` | `text`, nullable | Id paket hemat, kalau pesanan lewat paket |
| `orders.bundle_name` | `text` | Cuplikan nama paket saat pesanan dibuat |
| `orders.status` | `text` | Sekarang punya 6 status (dulu 4) |

Kalau project admin punya query atau view yang menyebut `orders`, cek ulang
supaya tetap cocok dengan bentuk kolom yang baru.

## 4. Kalau nanti pakai notifikasi Telegram

Notifikasi Telegram (Edge Function `notify-order`) sudah disiapkan di project
website. Yang perlu diketahui di sisi admin:

- Notifikasi masuk ke **chat Telegram pribadi** pemilik, bukan ke admin panel.
- Kalau admin sudah punya alur sendiri (misalnya email), tidak perlu berubah.
- Kalau status diubah lewat admin, Telegram **tidak** mengirim ulang notifikasi
  — webhook-nya hanya memicu saat ada baris pesanan baru (INSERT).

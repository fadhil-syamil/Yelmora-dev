# Yelmora — Landing Page + Katalog Layanan

Website statis untuk **Yelmora**: layanan digital buat kreator, UMKM, dan olshop.
Halaman depan berisi hero, katalog layanan (bisa difilter per kategori), cara order,
garansi, FAQ, CTA, dan footer. Tidak ada checkout, tidak ada database, tidak ada backend.

Dibangun dengan **Next.js (App Router) + TypeScript + Tailwind CSS v4**, lalu di-build
menjadi **folder statis** (`out/`) supaya bisa di-upload ke hosting biasa (cPanel, FTP, VPS).

---

## 1. Jalankan di komputer sendiri

Butuh Node.js 20 atau lebih baru. Cek dulu:

```bash
node -v
```

### Pasang dependensi (sekali saja)

```bash
npm install
```

Paket animasi yang dipakai: `gsap`, `@gsap/react`, `motion`, `lenis`. Semuanya
otomatis ikut terpasang dari `npm install` (sudah ada di `package.json`).

### Jalankan mode development

```bash
npm run dev
```

Buka **http://localhost:3000**. Halamannya berubah otomatis setiap kamu simpan file.

> `npm run dev` butuh Node.js aktif karena dia menjalankan server Next.js.
> Untuk hasil final tidak perlu server sama sekali — lihat bagian [Build](#8-build).

---

## 2. Ganti isi layanan

Semua data layanan ada di **satu file**: [`src/data/services.ts`](src/data/services.ts).
Tidak ada layanan yang ditulis langsung di dalam komponen. Mau tambah, ubah, atau hapus
layanan? Buka file itu, edit, selesai.

> ** Mau ubah lewat dashboard, bukan lewat kode?**
> Lihat [bagian 4 — Data online dari Supabase](#4-data-online-dari-supabase).
> Cara di bawah ini (edit file) tetap berfungsi sebagai cadangan.

### Struktur satu layanan

```ts
{
  id: 'ig-followers',              // unik, tanpa spasi
  category: 'Social Media Growth', // kategori (lihat "Tambah kategori" di bawah)
  name: 'Followers Instagram 1.000',
  description: 'Tambah 1.000 followers IG dari akun real, ...',
  priceType: 'per1000',            // 'fixed' = harga tetap, 'per1000' = harga per 1.000 unit
  price: 75000,                    // angka RUPIAH, tanpa titik (75000, bukan 75.000)
  min: 1,                          // jumlah minimum yang boleh dipesan
  max: 50,                         // jumlah maksimum yang boleh dipesan
  eta: '1–2 hari',                 // estimasi durasi
  warranty: 'Garansi refill 30 hari',
  badges: ['Contoh', 'Populer'],    // label kecil di kartu
  popular: true,                   // true = muncul di panel harga ringkas di hero
  active: true,                    // false = disembunyikan (tidak dihapus)
  image: '/img/poster-olshop.webp', // OPSIONAL, lihat "Thumbnail" di bawah
}
```

### Thumbnail opsional

Kalau sebuah layanan punya gambar, tulis path-nya di field `image`:

```ts
{
  id: 'desain-poster-olshop',
  name: 'Desain Poster Olshop',
  image: '/img/poster-olshop.webp',   // taruh filenya di public/img/
  // ...
}
```

- Thumbnail muncul sebagai gambar penuh di atas kartu (rasio 16:9).
- **Kalau `image` tidak diisi atau kosong, thumbnail tidak tampil sama sekali** —
  kartu langsung masuk ke isi normal. Tidak ada kotak kosong.
- Taruh filenya di `public/img/`. Ukuran yang enak: sekitar 1200×675 px (WebP atau JPG,
  di bawah ~150 KB). Jangan pakai gambar stok dari luar; bikin sendiri atau pakai
  hasil desain pelanggan.

### Yang perlu kamu ganti duluan

Semua layanan yang ada sekarang **CONTOH**. Ganti nama, harga, durasi, dan garansinya
dengan data asli sebelum situs tayang. Badge `Contoh` di kartu sengaja dipakai supaya
belum kelihatan seperti data asli — hapus badge itu kalau datanya sudah beneran.

### Tambah kategori

Kategori **dibuat otomatis** dari nilai `category` di layanan. Jadi:

- Tambah kategori baru → cukup tambah satu layanan dengan `category` baru.
- Hapus kategori → hapus atau pindahkan semua layanan di kategori itu.
- Ganti nama kategori → ganti teksnya di semua layanan di kategori tersebut.

### Tambah layanan dengan harga per 1.000

Set `priceType: 'per1000'`. Kartu otomatis dapat:

- Kolom **"Jumlah (ribuan)"** dengan tombol `−` / `+`.
- Validasi min/max. Kalau di luar batas, muncul pesan error dan tombol "Pesan" dinonaktifkan.
- Harga total yang dihitung langsung.

Layanan `priceType: 'fixed'` juga bisa punya input jumlah kalau `max` lebih dari 1
(misal edit foto per pcs).

---

## 3. Ganti info situs

Semua teks, kontak, dan kebijakan ada di **satu file**: [`src/data/site.ts`](src/data/site.ts).

Cari baris yang ada tulisannya `GANTI`:

| Yang diubah | Nama field | Keterangan |
|---|---|---|
| Domain | `siteUrl` | Dipakai buat canonical, sitemap, dan share link. |
| Nomor WhatsApp | `whatsapp` | Format internasional **tanpa `+` dan tanpa spasi**. Contoh: `6281234567890`. |
| Username Instagram | `instagram` | Tanpa `@`. |
| Alamat | `addressLine` | Ditampilkan di footer. |

Isi `site.ts` juga berisi: headline & teks hero, 3 poin ringkas, 3 langkah order,
kebijakan garansi, FAQ, dan daftar testimoni.

### Daftar section (dipakai menu header + sidebar scroll-spy)

Ada satu array `sections` di `site.ts`:

```ts
const sectionList: SiteSection[] = [
  { id: 'layanan', label: 'Layanan' },
  { id: 'cara-order', label: 'Cara Order' },
  { id: 'garansi', label: 'Garansi' },
  { id: 'faq', label: 'FAQ' },
  { id: 'kontak', label: 'Kontak', nav: false },
];
```

- **Menu header** dan **titik-titik sidebar di tepi kanan** sama-sama membaca array ini.
  Tidak ada daftar section yang ditulis ulang di komponen.
- `id` harus sama dengan `id` section di halamannya (`src/components/*.tsx`).
- `nav: false` = section ini muncul di sidebar tapi tidak di menu header.
- Section **Testimoni** otomatis masuk ke daftar kalau `testimonials` tidak kosong.

### Testimoni

```ts
testimonials: [
  { name: 'Rina', role: 'Owner @tokorina', quote: 'Edit foto produknya cepet banget...' },
],
```

Kalau array ini **kosong**, section Testimoni **otomatis disembunyikan** — tidak ada
testimoni atau jumlah pelanggan yang dikarang. Isi hanya dengan testimoni asli.

---

---

## 4. Data online dari Supabase

**Supabase** = tempat nyimpen data website (basis data Postgres yang bisa
dikelola lewat browser). Gunanya: lo mau ganti harga, ganti teks, atau nambah
layanan **tanpa menyentuh kode dan tanpa build ulang** — cukup ubah di Supabase,
situsnya berubah sendiri begitu halamannya di-refresh.

Data statis di `src/data/` **tetap ada** sebagai cadangan, jadi situsnya tetap
jalan walau Supabase lagi tidak bisa dihubungi.

### Cara kerjanya

```
Supabase (database)
      │
      │  npm run snapshot
      ▼
src/data/snapshot.json  ──▶  render pertama (cepat, tanpa nunggu Supabase)
      │
      └─▶  setelah halaman hidup: ambil data terbaru, perbarui tampilan
```

- **`src/data/snapshot.json`** = "potretan" data. Render pertama memakainya, jadi
  halaman langsung tampil — nggak nunggu Supabase dan nggak ada layout shift.
- Setelah halaman terbuka, website ambil data terbaru dari Supabase lalu
  perbarui tampilan. Kalau gagal, potretan tetap tampil dan **nggak ada error**.

### Langkah 1 — Jalankan skema database

1. Buka **Supabase Dashboard** → menu **SQL Editor** → **New query**.
2. Buka file [`supabase/schema.sql`](supabase/schema.sql) di repo ini, copy
   seluruh isinya.
3. Paste ke SQL Editor, tekan **Run**.
4. Selesai. File itu membuat 8 tabel, aturan keamanan (RLS), hak akses, bucket
   gambar, dan data awal (9 layanan + pengaturan situs).

Kalau muncul error "already exists", aman diulang.

### Langkah 2 — Daftarkan admin

Supabase cuma mengizinkan **menulis** data untuk user yang terdaftar di tabel
`admins`. Jalankan query ini **sekali** di SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'yelmora.admin@gmail.com';
```

Ganti emailnya kalau akun admin lo pakai email lain.

### Langkah 3 — Isi .env.local

Salin `.env.example` jadi `.env.local`, lalu isi dua baris:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxx
```

Sumbernya: Supabase Dashboard → **Project Settings** → **API**.

> **Publishable key** (setara anon key) BOLEH ditaruh di sini — aturan RLS yang
> membatasi data mana yang boleh dibaca. **JANGAN** pakai `service_role` / secret
> key: key itu melewati semua aturan RLS dan bisa bikin database bocor.
>
> `.env.local` sudah masuk `.gitignore`, jadi tidak ikut ter-upload ke repository.

### Langkah 4 — Ambil potretan (snapshot)

```bash
npm run snapshot
```

Hasilnya masuk ke `src/data/snapshot.json`. Script ini **juga jalan otomatis**
setiap `npm run build`.

Kalau Supabase belum bisa dihubungi, scriptnya **tidak menggagalkan build** —
potretan lama tetap dipakai dan build tetap jalan.

### Menyalin data dari kode ke database

Data di `src/data/services.ts` dan `src/data/site.ts` itu **cadangan**. Sumber
benar website adalah Supabase. Kalau lo mengubah data di file-file itu dan mau
ikut ke website:

1. Jalankan ulang **bagian seed** di `supabase/schema.sql` (SQL Editor).
   Seed-nya sudah *idempotent* — aman dijalankan berkali-kali, baris yang sudah
   ada cuma di-update, bukan error.
2. Jalankan `npm run snapshot` → potretan terbaru masuk ke `src/data/snapshot.json`.
3. `npm run build` (snapshot jalan otomatis di dalamnya).

### Dashboard admin (opsional)

Ada halaman **`/admin`** — login pakai akun admin Supabase, lalu ubah layanan,
kategori, testimoni, dan pengaturan situs langsung dari browser. Halaman ini juga
pakai publishable key + session login, jadi **nggak ada service_role key** di mana pun.

> Tapi hati-hati: **/admin ikut ter-build ke folder `out/`** dan bisa diakses
> siapa saja yang tahu alamatnya. Jadi:
> - Ganti password akun admin, jangan pakai email yang publik.
> - Kalau nggak mau halaman ini tayang di domain publik, hapus folder `out/admin/`
>   sebelum upload, atau taruh di hosting terpisah.

### Alur pemesanan (form di website)

Layanan yang **bukan** tipe konsultasi (`price_type` = `fixed` / `per1000`) punya
tombol **"Pesan Sekarang"**. Tombol itu membuka form pemesanan langsung di
halaman — customer **nggak perlu pindah ke WhatsApp** dulu.

```
Kartu layanan → "Pesan Sekarang" → form modal
      │  nama, no. WhatsApp, email (opsional), qty, catatan
      ▼
POST /rpc/create_order  →  server hitung ulang total harga
      ▼
Sukses: tampil kode pesanan (ORD-YYYYMMDD-XXXX) + ringkasan
```

Layanan tipe `consult` (jasa edit foto/video) **tetap** lewat WhatsApp, begitu
juga tombol CS di Hero, Header, CTA band, dan Footer.

| File | Isi |
|---|---|
| `src/lib/orders.ts` | Tipe `OrderRow`, validasi WA, hitung total, kirim pesanan, cek status |
| `src/lib/order-status.ts` | SATU tempat semua label & warna status pesanan |
| `src/components/order-modal.tsx` | Modal form pemesanan (validasi, loading, error, panel sukses) |
| `src/components/service-card.tsx` | Tombol "Pesan Sekarang" membuka modal; tombol consult tetap WA |
| `src/app/admin/page.tsx` | Tab **Pesanan**: tabel/kartu, badge status, ubah status, tombol hubungi WA |

Detail penting:

- **Harga dihitung ulang di server.** Form cuma mengirim `qty`; fungsi RPC
  `create_order` mengambil harga dari tabel `services`, jadi total nggak bisa
  dimanipulasi dari browser.
- **Nomor WA divalidasi** 8–15 digit format internasional (`0`/`8` di depan
  otomatis jadi `62`).
- **Qty dibatasi** oleh `min_qty` / `max_qty` layanan.
- **Catatan** opsional; labelnya mengikuti `needs_info` tiap layanan.
- **Kode pesanan** dibuat server: `ORD-YYYYMMDD-XXXX`.

#### Query SQL yang perlu dijalankan di Supabase

Semua sudah ada di [`supabase/schema.sql`](supabase/schema.sql). Kalau mau
menjalankan manual, urutan dan bentuk query-nya:

**1. Tabel `orders` (bentuk baru)**

```sql
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  code              text not null,
  service_id        text references public.services (id) on delete set null,
  service_name      text not null,
  bundle_id         text references public.bundles (id) on delete set null,
  bundle_name       text not null default '',
  qty               integer not null default 1 check (qty >= 1),
  unit_price        integer not null default 0 check (unit_price >= 0),
  total_price       integer not null default 0 check (total_price >= 0),
  customer_name     text not null,
  customer_whatsapp text not null,
  customer_email    text not null default '',
  notes             text not null default '',
  public_note       text,
  admin_note        text,
  status            text not null default 'pending'
                    check (status in ('pending','awaiting_payment','paid','processing','completed','cancelled')),
  payment_status    text not null default 'pending',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
```

Kode pesanan dibuat server lewat fungsi `generate_order_code()`: bagian acaknya
8 karakter dari abjad **tanpa** huruf/angka yang gampang tertukar (tidak ada
`0/O` dan `1/I/L`):

```sql
create or replace function public.generate_order_code()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  v_alphabet constant text := '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  v_code text := '';
  i integer;
  v_pos integer;
begin
  for i in 1..8 loop
    v_pos := (get_byte(gen_random_bytes(1), 0) % char_length(v_alphabet)) + 1;
    v_code := v_code || substr(v_alphabet, v_pos, 1);
  end loop;
  return 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || v_code;
end;
$$;

alter table public.orders alter column code set default public.generate_order_code();
```

> Kode lama (bagian acak 4 karakter) **masih valid** — buat customer lama yang
> sudah menyimpan kode versi sebelumnya.

> Kalau tabel `orders` versi lama sudah ada, `schema.sql` punya blok migrasi
> idempotent yang me-*rename* `quantity`→`qty`, `target_info`→`notes`,
> `customer_contact`→`customer_whatsapp`, menambah kolom yang kurang, dan
> mengisi `code` untuk baris lama. Jalankan **seluruh file** `schema.sql`,
> jangan query di atas saja.

**2. Index**

```sql
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx    on public.orders (status);
create unique index if not exists orders_code_idx on public.orders (code);
```

**3. Fungsi `create_order` (RPC)** — dipanggil form pemesanan

Fungsi ini menerima **satu** dari `p_service_id` atau `p_bundle_id` (nggak boleh
dua-duanya). Harga, batas jumlah, dan validasi semuanya dicek di server.

```sql
drop function if exists public.create_order(text, integer, text, text, text, text);

create or replace function public.create_order(
  p_service_id        text default null,
  p_qty               integer default 1,
  p_customer_name     text default '',
  p_customer_whatsapp text default '',
  p_notes             text default '',
  p_customer_email    text default '',
  p_bundle_id         text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_service public.services%rowtype;
  v_bundle public.bundles%rowtype;
  v_unit_price integer := 0;
  v_calculated_price integer := 0;
  v_order_id uuid;
  v_order_code text;
  v_name text;
  v_whatsapp text;
  v_service_id_out text := null;
  v_service_name text := '';
  v_bundle_id_out text := null;
  v_bundle_name text := '';
  v_price_type text := 'fixed';
  v_payment text := 'di awal';
begin
  -- 1. Cuma salah satu yang boleh diisi: layanan ATAU paket
  if (coalesce(trim(p_service_id), '') = '') = (coalesce(trim(p_bundle_id), '') = '') then
    raise exception 'Pesanan harus menunjuk satu layanan atau satu paket';
  end if;

  -- 2. Ambil data pesanan (layanan atau paket) dari database
  if coalesce(trim(p_service_id), '') <> '' then
    select * into v_service from public.services where id = p_service_id and active = true;
    if not found then
      raise exception 'Layanan tidak ditemukan atau sedang tidak aktif';
    end if;

    -- Layanan konsultasi tidak bisa dipesan lewat form
    if v_service.price_type = 'consult' then
      raise exception 'Layanan konsultasi tidak dapat dipesan langsung';
    end if;

    v_service_id_out := v_service.id;
    v_service_name := v_service.name;
    v_unit_price := v_service.price;
    v_price_type := v_service.price_type;
    v_payment := coalesce(v_service.payment, 'di awal');
  else
    select * into v_bundle from public.bundles where id = p_bundle_id and active = true;
    if not found then
      raise exception 'Paket tidak ditemukan atau sedang tidak aktif';
    end if;

    if p_qty < 1 or p_qty > 10 then
      raise exception 'Jumlah paket (%) di luar jangkauan (1-10)', p_qty;
    end if;

    v_bundle_id_out := v_bundle.id;
    v_bundle_name := v_bundle.name;
    v_service_name := v_bundle.name;
    v_unit_price := v_bundle.price;
    v_price_type := 'fixed';
    v_payment := 'di awal';
  end if;

  -- 3. Validasi data customer
  v_name := trim(coalesce(p_customer_name, ''));
  if v_name = '' then
    raise exception 'Nama wajib diisi';
  end if;

  v_whatsapp := regexp_replace(coalesce(p_customer_whatsapp, ''), '[^0-9]', '', 'g');
  if length(v_whatsapp) < 8 or length(v_whatsapp) > 15 then
    raise exception 'Nomor WhatsApp tidak valid';
  end if;

  -- 4. Tegakkan batas kuantitas minimum & maksimum (hanya untuk layanan)
  if v_bundle_id_out is null then
    if p_qty < v_service.min_qty then
      raise exception 'Jumlah pesanan (%) kurang dari batas minimum (%)', p_qty, v_service.min_qty;
    end if;
    if v_service.max_qty > 0 and p_qty > v_service.max_qty then
      raise exception 'Jumlah pesanan (%) melebihi batas maksimum (%)', p_qty, v_service.max_qty;
    end if;
  end if;

  -- 5. Hitung total harga di server
  if v_price_type = 'per1000' then
    v_calculated_price := cast(ceil((p_qty::numeric / 1000.0) * v_unit_price) as integer);
  else
    v_calculated_price := v_unit_price * p_qty;
  end if;

  -- 6. Catat ke tabel orders
  insert into public.orders (
    service_id, service_name, bundle_id, bundle_name, qty, unit_price, total_price,
    customer_name, customer_whatsapp, customer_email, notes
  ) values (
    v_service_id_out, v_service_name, v_bundle_id_out, v_bundle_name, p_qty,
    v_unit_price, v_calculated_price, v_name, v_whatsapp,
    trim(coalesce(p_customer_email, '')), trim(coalesce(p_notes, ''))
  ) returning id, code into v_order_id, v_order_code;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_code', v_order_code,
    'service_id', v_service_id_out,
    'service_name', v_service_name,
    'bundle_id', v_bundle_id_out,
    'bundle_name', v_bundle_name,
    'qty', p_qty,
    'unit_price', v_unit_price,
    'total_price', v_calculated_price,
    'price_type', v_price_type,
    'payment', v_payment,
    'customer_name', v_name,
    'customer_whatsapp', v_whatsapp,
    'notes', trim(coalesce(p_notes, '')),
    'created_at', now()
  );
end;
$$;

revoke all on function public.create_order(text, integer, text, text, text, text, text) from public;
grant execute on function public.create_order(text, integer, text, text, text, text, text) to anon, authenticated;
```

**3b. Fungsi `track_order` (RPC)** — dipakai tombol "Cek Pesanan"

Fungsi ini **hanya** mengembalikan data yang aman: status, nama layanan,
jumlah, tanggal, dan catatan publik. Nama, kontak, target, total harga, dan
`admin_note` **tidak pernah** dikembalikan. Kode yang formatnya salah dan kode
yang nggak ada dibalas sama (`{"found": false}`), jadi fungsinya nggak bisa
dipakai untuk menebak kode pesanan orang lain.

```sql
create or replace function public.track_order(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_row public.orders%rowtype;
begin
  v_code := upper(trim(coalesce(p_code, '')));

  if v_code !~ '^[A-Z0-9-]{6,40}$' then
    return jsonb_build_object('found', false);
  end if;

  select * into v_row from public.orders where code = v_code;
  if not found then
    return jsonb_build_object('found', false);
  end if;

  return jsonb_build_object(
    'found', true,
    'status', v_row.status,
    'service_name', v_row.service_name,
    'quantity', v_row.qty,
    'created_at', v_row.created_at,
    'updated_at', v_row.updated_at,
    'public_note', coalesce(v_row.public_note, '')
  );
end;
$$;

revoke all on function public.track_order(text) from public;
grant execute on function public.track_order(text) to anon, authenticated;
```

**4. RLS + hak akses**

```sql
alter table public.orders enable row level security;

-- Customer boleh MENYIMPAN pesanan tanpa login.
drop policy if exists "anon dan auth dapat buat order" on public.orders;
create policy "anon dan auth dapat buat order" on public.orders
  for insert to anon, authenticated with check (true);

-- Hanya admin (ada di tabel admins) yang boleh baca / ubah / hapus.
drop policy if exists "admin baca semua order" on public.orders;
create policy "admin baca semua order" on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists "admin kelola order" on public.orders;
create policy "admin kelola order" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin hapus order" on public.orders;
create policy "admin hapus order" on public.orders
  for delete to authenticated using (public.is_admin());

-- Data pesanan (nama, no. WA, catatan) TIDAK boleh bisa dibaca pengunjung.
grant insert on public.orders to anon, authenticated;
revoke select on public.orders from anon;

-- Fungsi RPC yang boleh dipanggil pengunjung (anon tanpa login).
-- create_order = bikin pesanan, track_order = cek status pakai kode.
grant execute on function public.create_order(text, integer, text, text, text, text, text) to anon, authenticated;
grant execute on function public.track_order(text) to anon, authenticated;
```

**5. Realtime (opsional, biar pesanan baru langsung muncul di `/admin`)**

```sql
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'orders'
    ) then
      alter publication supabase_realtime add table public.orders;
    end if;
  end if;
exception
  when others then null;
end $$;
```

> Kalau tabel `orders` sudah ada **sebelum** versi ini, jalankan seluruh isi
> `supabase/schema.sql` — blok migrasi di dalamnya aman diulang (idempotent).

### Cara mengubah data

Login ke Supabase Dashboard → **Table Editor**:
| Table | Isi |
|---|---|
| `services` | Nama, harga, durasi, garansi, kategori, urutan, aktif/tidak, gambar |
| `categories` | Nama kategori (dipakai filter di katalog) |
| `testimonials` | Testimoni — hanya tampil kalau `approved` = true |
| `site_settings` | brand, tagline, whatsapp, instagram, siteUrl, faq, garansi, pengumuman, dll |
| `bundles` | Paket gabungan |
| `portfolio_items` | Contoh hasil kerja |
| `orders` | Pesanan dari form pemesanan (dikelola lewat tab **Pesanan** di `/admin`) |

Kuncinya di `site_settings` (tiap baris = satu pengaturan):

| Key | Isi |
|---|---|
| `brand` | Nama brand, mis. `Yelmora` |
| `tagline` | Tagline singkat |
| `description` | Deskripsi untuk meta tag & share |
| `whatsapp` | Nomor WhatsApp (tanpa `+`, tanpa spasi) |
| `instagram` | Username Instagram (tanpa `@`) |
| `siteUrl` | Domain asli |
| `addressLine` | Alamat di footer |
| `announcement` | Pengumuman singkat. Kosong = baris pengumuman nggak tampil |
| `faq` | Array `{ "q": "...", "a": "..." }` |
| `warranty` | `{ "intro": "...", "points": [{ "title": "...", "body": "..." }] }` |
| `hero`, `orderSteps`, `footer`, `sections` | Isi seksi hero, langkah order, footer, dan daftar section |

### Menggambar

Bucket gambar publik bernama **`media`**. Upload lewat Dashboard → **Storage** →
bucket `media`. URL gambarnya:

```
https://<project>.supabase.co/storage/v1/object/public/media/<nama-file>
```

Tempel URL itu ke kolom `image_url` di `services` (atau di `portfolio_items`).
Hanya admin yang boleh upload (aturan storage di `schema.sql`).

### Kalau ada yang ERROR

| Gejala | Artinya | Solusinya |
|---|---|---|
| `Could not find the table 'public.categories'` | Skema belum dijalankan | Jalankan langkah 1 |
| `404` di console browser | Tabel belum ada / URL salah | Cek langkah 1 & 3 |
| Data nggak berubah di website | Potretan lama masih dipakai | `npm run snapshot`, lalu build ulang |
| `new row violates row-level security policy` | User belum terdaftar sebagai admin | Jalankan langkah 2 |
| Halaman kosong / error | Kode bermasalah | `npm run build` untuk lihat pesan error |

> Selama tabelnya belum dibuat, akan muncul **satu pesan 404 di console browser**.
> Itu normal (permintaan ke tabel yang belum ada) dan hilang sendiri setelah
> `schema.sql` dijalankan.

---

## 5. Ganti warna & font

### Warna

Semua warna ada di **satu tempat**: [`src/app/globals.css`](src/app/globals.css), di dalam
blok `@theme`. Warna diambil dari sampling piksel file `Logo.png`, jadi nilainya bukan tebakan:

| Token | Hex | Asal |
|---|---|---|
| `--color-navy-950` | `#021D45` | navy logo digelapkan, dipakai hero & footer |
| `--color-navy-900` | `#022553` | **warna paling sering di logo** (33.524 piksel) |
| `--color-navy-800` | `#032B63` | navy |
| `--color-navy-700` | `#04387E` | navy muda |
| `--color-blue-600` | `#04459A` | biru, angka di ramp logo |
| `--color-blue-500` | `#0767C4` | biru |
| `--color-sky-400` | `#09AEF4` | biru terang, puncak frekuensi di ramp |
| `--color-cyan-300` | `#07DDF7` | cyan |

Netralnya (teks, garis, background) juga diturunkan dari navy, bukan abu-abu murni:
`--color-ink-*`, `--color-line-*`, `--color-paper`.

Ganti satu baris, seluruh situs berubah. Contoh, mau nuansa lebih terang:

```css
--color-navy-950: #0a2f5e;
```

### Ritme section

Latar halaman diselang-seling antara navy dan off-white, jadi halaman nggak monoton:

| Section | Latar |
|---|---|
| Hero | `navy-950` |
| Strip berjalan (nama layanan) | `navy-900` |
| Katalog layanan | off-white (`paper`) |
| Cara Order | `navy-800` |
| Garansi & kebijakan | `navy-950` |
| FAQ | off-white (`paper`) |
| CTA | `navy-900` |
| Footer | `navy-950` |

Setiap section menandai dirinya dengan `data-theme="dark"` atau `data-theme="light"`.
Dari situ token semantik (`--color-fg`, `--color-fg-dim`, `--color-hairline`,
`--color-theme-accent`) otomatis berubah, dan sidebar scroll-spy juga tahu harus
pakai warna terang atau gelap.

### Aksen kategori

Tiap kategori punya warna aksen + pola kecil sendiri (titik di chip kategori dan
pola di sudut kartu):

| Kategori | Aksen | Pola |
|---|---|---|
| Social Media Growth | `#07DDF7` | batang naik |
| Jasa Edit Foto & Video | `#52C4F8` | bingkai + klip |
| Lisensi Aplikasi | `#9FD3F9` | kotak grid |

Aksen kategori baru otomatis dapat warna dari palet yang sama, jadi kategori baru
tidak perlu tambahan kode. Daftar tetap ada di
[`src/lib/category-style.ts`](src/lib/category-style.ts).

**Catatan penting soal cyan.** Cyan `#07DDF7` kontrasnya cuma **1,5:1** di atas kertas
putih, jadi **tidak boleh dipakai untuk tulisan di background terang**. Cyan aman di
latar navy (kontras 10:1) dan aman sebagai aksen garis/ikon. Tombol utama pakai
gradasi navy → biru, bukan navy → cyan, supaya tulisan putihnya tetap lolos WCAG AA
(5,5:1 – 13,7:1).

### Font

Pasangan font yang dipakai:

- **Judul** — Bricolage Grotesque (karakter kuat, tracking rapat)
- **Isi** — Instrument Sans (netral, enak dibaca)

Keduanya **self-hosted** di `src/fonts/`, jadi tidak ada request ke server Google
(lebih cepat, dan aman untuk visitor dari luar negeri). Untuk ganti font:

1. Unduh file `.woff2` (variable) dari [fonts.google.com](https://fonts.google.com).
2. Simpan ke `src/fonts/`.
3. Ubah `src/app/layout.tsx` → bagian `localFont({ src: ... })`.
4. Ubah `--font-display` / `--font-sans` di `src/app/globals.css`.

---

## 6. Sidebar scroll-spy ( navigasi tepi kanan )

Di layar lebar (1024px ke atas), ada navigasi tipis di **tepi kanan** layar:
titik-titik kecil dengan garis vertikal di belakangnya.

- **Titik-titik** = daftar section, dibaca dari `site.sections`.
- **Garis terisi** = progres scroll yang sebenarnya. Garis bergerak dari titik yang
  aktif ke titik berikutnya mengikuti progres di dalam section aktif.
- **Label** muncul saat hover atau saat titik difokuskan (keyboard).
- **Klik titik** → scroll halus ke section itu, dengan offset biar tidak tertutup
  header sticky. Hash URL ikut diperbarui (`#layanan`, `#faq`, ...).
- **Warna menyesuaikan latar**: terang di atas section navy, gelap di atas section
  off-white. Section menandai dirinya sendiri lewat `data-theme="dark" | "light"`.
- **Mobile (< 1024px)** sidebar disembunyikan, diganti **progress bar tipis 2px** di
  paling atas layar dengan gradasi navy → cyan.

Semua tanpa library animasi: `IntersectionObserver` untuk menandai section aktif,
`requestAnimationFrame` untuk menghitung progres, CSS untuk transisinya.

Kalau `prefers-reduced-motion` aktif, progres tetap berubah langsung (tanpa animasi
halus), dan tombol scroll memakai `behavior: 'auto'`.

> **Penting:** konten utama dikasih padding kanan ekstra (`lg:pr-20` di
> `src/components/shell.tsx`) supaya sidebar tidak pernah menimpa teks atau tombol.
> Jarak aman yang terukur: 40px di 1024px, 97px di 1280px, 177px di 1440px.

---

## 7. Animasi

Situs ini pakai **3 library** untuk gerak: **Lenis** (smooth scroll), **GSAP** (animasi
yang terikat posisi scroll), dan **Motion** (animasi komponen).

| Library | Dipakai untuk |
|---|---|
| **Lenis** | Smooth scroll seluruh halaman. Scroll sentuhan di HP tetap native. |
| **GSAP** + ScrollTrigger + SplitText | Judul per kata, headline hero, garis penghubung Cara Order, parallax motif Y, kecepatan marquee, sumber progres sidebar. |
| **Motion** | Kartu layanan, filter kategori, angka estimasi harga, FAQ, menu mobile. |

### Semua durasi & easing ada di SATU file

**[`src/lib/motion-config.ts`](src/lib/motion-config.ts)** — ubah di sini kalau mau
mengubah rasa animasi seluruh situs. Nggak perlu nyentuh komponen satu per satu.

```ts
export const anim = {
  duration: { fast: 0.4, base: 0.55, slow: 0.75 },   // detik
  ease: { motion: [0.22, 0.61, 0.36, 1], gsap: 'power3.out', ... },
  stagger: 0.06,
  spring: { type: 'spring', stiffness: 320, damping: 26, mass: 0.6 },
  scroll: { lenisDuration: 0.55, lenisEase: ..., headerGap: 20 },
};
```

### Mematikan Lenis

Buka **`src/components/smooth-scroll-provider.tsx`**. Baris ini yang mematikan Lenis
kalau pengguna minta reduced motion:

```ts
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
```

Kalau baris itu diganti jadi `return;` (tanpa kondisi), Lenis **tidak pernah** dijalankan —
browser pakai scroll bawaan. Link anchor tetap jalan (otomatis jatuh ke scroll native
karena `scrollToSection` mengecek apakah Lenis ada).

Lenis juga **otomatis mati** kalau pengguna mengaktifkan "kurangi animasi" di sistemnya.

### Mematikan animasi tertentu

Semua animasi punya satu titik matikan yang jelas:

| Animasi | Cara mematikan |
|---|---|
| Smooth scroll (Lenis) | `src/components/smooth-scroll-provider.tsx` → hapus blok `new Lenis({...})`. |
| Judul per kata (SplitText) | `src/components/split-reveal.tsx` → ubah `mm.add('(min-width: 768px) ...')` jadi `mm.add('(min-width: 9999px)')`, atau hapus pemanggilan `SplitReveal`. |
| Headline hero | `src/components/split-reveal.tsx` → komponen `SplitWords`; hapus pemakaiannya di `src/components/hero.tsx`. |
| Parallax motif Y | `src/components/hero-backdrop.tsx` → hapus blok `gsap.to(motif, ...)`. |
| Garis penghubung + angka menyala | `src/components/order-steps.tsx` → hapus blok `timeline`. |
| Kecepatan marquee | `src/components/marquee.tsx` → hapus blok `lenis.on('scroll', onScroll)`. |
| Sidebar scroll-spy | `src/components/scroll-spy.tsx` → hapus komponennya dari `src/app/page.tsx`. |
| Semua animasi Motion | `src/components/motion-provider.tsx` → ganti `reducedMotion="user"` jadi `reducedMotion="always"`. |

### Kalau JavaScript mati

Semua teks tetap ada di HTML dan tetap terbaca:

- Kartu layanan & elemen reveal disembunyikan lewat **CSS** (class `js` di `<html>`), bukan
  style inline — jadi tanpa JS, semuanya tampil normal.
- Ada jaring pengaman: kalau JS tidak sempat jalan dalam 2,5 detik, class `no-reveal`
  dipasang dan semua konten dimunculkan.
- Isi FAQ tetap terbuka tanpa JS (aturan `html:not(.js) [data-faq-panel]`).
- Link WhatsApp tetap berfungsi tanpa JS.

### Reduced motion

Kalau pengguna mengaktifkan "kurangi animasi" di sistemnya:

- Lenis tidak dijalankan sama sekali (scroll native).
- GSAP: semua `gsap.matchMedia` miliknya melompat ke cabang yang disables.
- Motion: `MotionConfig reducedMotion="user"` mematikan animasi transform otomatis.

---

## 8. Build

```bash
npm run build
```

Build ini menjalankan dua hal berurutan:

1. `npm run snapshot` — menarik data terbaru dari Supabase ke `src/data/snapshot.json`.
   Kalau Supabase tidak terjangkau, snapshot lama tetap dipakai dan build **tetap
   jalan** (scriptnya selalu keluar dengan status 0).
2. `next build --webpack` — membuat folder **`out/`**. Isinya file HTML, CSS, JS,
   gambar, dan font — semuanya file statis biasa.

Tidak ada Node.js, tidak ada database, tidak ada API route, tidak ada server yang harus
dijalankan di hosting.

> **Kenapa pakai `--webpack`, bukan Turbopack?** Pada Next.js 16.4.6, `next build`
> (Turbopack) gagal dengan `TurbopackInternalError: Failed to write app endpoint /page`
> karena `src/app/globals.css`. Sudah diuji dua kali dan konsisten gagal, jadi proyek
> ini dikunci ke `--webpack`. Kalau nanti Next.js-nya sudah diperbarui dan error itu
> hilang, `next build` biasa bisa dipakai lagi.

---

## 9. Upload ke hosting

### Cara A — File Manager cPanel (paling gampang)

1. Build dulu (`npm run build`).
2. Buka **cPanel → File Manager** → masuk ke folder `public_html`.
3. Di dalam folder itu, hapus file bawaan cPanel (`index.html`, `cgi-bin`, dsb) kalau ada.
   Hapus **isi** foldernya, bukan foldernya.
4. Klik **Upload**, pilih **semua isi** folder `out/` dari komputer, tekan Upload.
5. Pastikan file `index.html` ada langsung di `public_html` (bukan di dalam
   subfolder).
6. Buka domainnya. Kalau muncul "Index of" atau halaman error, berarti `index.html`
   tidak ada di `public_html`.

### Cara B — FTP (FileZilla)

1. Build dulu (`npm run build`).
2. Buka FileZilla → **File → Site Manager → Add new site**.
   - Protocol: FTP atau FTPS
   - Host: diisi dari detail FTP di cPanel (mis. `ftp.domainkamu.com`)
   - Logon: **Normal**, username & password FTP dari cPanel
3. Klik **Connect** → masuk ke folder `public_html` di sisi server.
4. Di sisi komputer, navigasi ke folder `out/`.
5. Select semua (Ctrl/Cmd + A) → drag ke `public_html` di sisi server.
6. Tunggu sampai transfer selesai.

### Cara C — VPS / SSH

```bash
# build di komputer
npm run build

# kirim ke server
scp -r out/* user@server:/var/www/domainkamu.com/

# kalau folder tujuan belum ada
ssh user@server 'mkdir -p /var/www/domainkamu.com'
```

### Cara D — Netlify / Vercel / Cloudflare Pages

- **Netlify**: drag folder `out/` ke app Netlify → *Sites → Add new site → Deploy manually*.
- **Vercel**: Build command `npm run build`, Output directory `out`.
- **Cloudflare Pages**: Build command `npm run build`, Output directory `out`.

### Tes hasil build di komputer

```bash
npx serve out
```

Lalu buka http://localhost:3000. Ini cuma file statis, bisa juga langsung dibuka
(`file://.../out/index.html`), tapi `serve` lebih mirip kondisi hosting asli.

---

## 10. Struktur folder

```
src/
├── app/
│   ├── layout.tsx        # metadata SEO, font, <html lang="id">
│   ├── page.tsx          # urutan section
│   ├── globals.css       # DESIGN TOKENS (warna, font, skala) — satu tempat
│   ├── syarat-ketentuan/
│   │   └── page.tsx      # halaman statis Syarat, Garansi & Refund
│   ├── icon.png          # favicon
│   ├── apple-icon.png    # icon iOS
│   ├── sitemap.ts        # sitemap.xml
│   └── robots.ts         # robots.txt
├── components/
│   ├── hero.tsx          # hero + komposisi mockup
│   ├── hero-backdrop.tsx # motif Y + grid + noise (parallax)
│   ├── phone-mockup.tsx  # mockup HP (timeline edit) + kartu tren
│   ├── services-section.tsx  # filter kategori + pencarian katalog (Motion)
│   ├── service-card.tsx  # kartu layanan (aksen kategori, harga, garansi)
│   ├── bundles-section.tsx # section "Paket Hemat" (tabel bundles)
│   ├── order-modal.tsx   # modal form pemesanan (portal, validasi, sukses)
│   ├── track-order.tsx   # modal "Cek Pesanan" (status via kode pesanan)
│   ├── data-provider.tsx # konteks data situs + layanan + paket
│   ├── patterns.tsx      # pola mikro per kategori
│   ├── order-steps.tsx   # langkah + garis penghubung (GSAP scrub)
│   ├── warranty.tsx      # bento grid kebijakan
│   ├── marquee.tsx       # strip berjalan nama layanan (GSAP)
│   ├── scroll-spy.tsx    # sidebar kanan + progress bar mobile (ScrollTrigger)
│   ├── split-reveal.tsx  # judul per kata (SplitText) + headline hero
│   ├── smooth-scroll-provider.tsx # Lenis + ticker GSAP
│   ├── motion-provider.tsx # LazyMotion (domMax) + MotionConfig
│   ├── anchor-link.tsx   # link anchor yang lewat Lenis
│   ├── count-up.tsx      # angka menghitung naik
│   ├── shell.tsx         # wadah konten (padding khusus sidebar)
│   └── ... (header, footer, faq, cta, testimonials, reveal, icons, brand)
├── data/
│   ├── services.ts       # ← data layanan (cadangan / fallback)
│   ├── bundles.ts        # ← data paket hemat (cadangan / fallback)
│   ├── site.ts           # ← data situs (cadangan / fallback)
│   ├── legal.ts          # ← isi halaman Syarat/Garansi/Refund + tanggal update
│   └── snapshot.json     # ← potretan data dari Supabase (dipakai render pertama)
├── lib/
│   ├── data.ts           # ← SATU lapisan data (snapshot → fallback statis)
│   ├── supabase.ts       # klien Supabase browser (publishable key, lazy load)
├── fonts/                # file font woff2 (self-hosted)
└── lib/
    ├── motion-config.ts  # ← SEMUA durasi & easing animasi
    ├── gsap.ts           # pemuat GSAP lazy (core + ScrollTrigger + SplitText)
    ├── use-gsap.ts       # hook scoped GSAP (scope + cleanup + revert)
    ├── smooth-scroll.ts  # instance Lenis + scrollToSection
    ├── motion-features.ts# fitur Motion (domMax) yang dimuat async
    ├── use-animated-number.ts # angka estimasi harga beranimasi
    ├── category-style.ts # aksen & pola per kategori
    ├── format.ts         # format rupiah
    ├── orders.ts         # submit pesanan, cek status, simpan kode terakhir
    ├── order-status.ts   # ← SATU konstanta status pesanan (label + warna)
    ├── order-target.ts   # layanan & paket -> bentuk form pemesanan yang sama
    ├── search.ts         # normalisasi + pencocokan pencarian katalog
    ├── whatsapp.ts       # pembuat link wa.me + teks pesan
    └── reveal.ts         # gaya animasi reveal

supabase/
├── schema.sql            # ← skema + RLS + seed + query daftar admin
└── functions/
    └── notify-order/
        └── index.ts      # Edge Function: notifikasi pesanan baru ke Telegram

scripts/
└── snapshot.mjs          # ← npm run snapshot (ambil data dari Supabase)

public/
├── logo-mark.png         # logo untuk header/footer (128×95, transparan)
├── logo-mark-light.png   # logo knock-out untuk latar gelap (128×95)
├── logo-full.png         # logo master (512×379) buat og/dibagikan
├── logo-full-light.png   # logo master knock-out (512×379) buat motif hero
└── og.png                # gambar preview saat link dibagikan
```

---

## 11. Yang perlu diganti sebelum tayang

**Tiga hal ini WAJIB diisi sendiri** — semuanya masih placeholder:

- [ ] **`whatsapp`** → nomor WhatsApp asli, format internasional tanpa `+` dan tanpa spasi
      (contoh `6281234567890`). Dipakai semua tombol WhatsApp: konsultasi, CS di
      hero/header/footer, dan pesan otomatis dari dashboard admin ke customer.
- [ ] **`instagram`** → username Instagram asli tanpa `@` (sekarang `yelmora`).
- [ ] **`siteUrl`** → domain asli (sekarang `https://namadomain.com`). Dipakai buat
      canonical, sitemap, robots, dan link share.

Lalu, sisanya (kalau mau):

- [ ] Semua data layanan di `src/data/services.ts` (harga, durasi, garansi, badge `Contoh`)
- [ ] `addressLine` di footer
- [ ] **`paymentMethods`** di `src/data/site.ts` → daftar metode pembayaran yang
      benar-benar diterima. Kosong = bagiannya tidak tampil. Jangan mengarang
      metode yang belum kamu terima.
- [ ] **Isi halaman Syarat, Garansi & Refund** di `src/data/legal.ts` — terutama
      titik yang ditandai `<!-- KEPUTUSAN PEMILIK: ... -->`, dan tanggal
      `TERMS_LAST_UPDATED`.
- [ ] **Paket hemat** — isi tabel `bundles` (atau `src/data/bundles.ts`): nama
      paket, harga, dan layanan apa saja yang termasuk.
- [ ] **Secret Telegram** (kalau mau pakai notifikasi Telegram) — lihat
      [Bagian 14.6](#146-notifikasi-pesanan-baru-ke-telegram). Nilainya hanya
      disimpan di Supabase, jangan di repo.
- [ ] Testimoni (kalau ada; kalau tidak, sectionnya otomatis disembunyikan)
- [ ] Logo: `public/logo-full.png` (512×379, latar transparan)
- [ ] Thumbnail layanan (kalau mau): taruh file di `public/img/`, isi field `image`
- [ ] Section baru? Tambah satu baris di `site.sections` dan pastikan `id`-nya sama
      dengan `id` section di halamannya
- [ ] Ganti password akun admin Supabase (emailnya jangan dipublikasikan)
- [ ] Kalau nggak mau `/admin` tayang di domain publik, hapus folder `out/admin/`
      sebelum upload

---

## 12. Catatan keputusan & asumsi

Semua keputusan diambil supaya situs langsung bisa dipakai, dan hasilnya dicatat di sini.

**1. Static export, bukan server.**
`next.config.ts` pakai `output: 'export'`, `trailingSlash: true`, dan
`images: { unoptimized: true }`. Hasilnya folder `out/`. Tidak ada API route, server
action, middleware, atau ISR — semua fitur yang butuh Node di server sengaja
dihindari. Path aset semua relatif dari root, jadi aman dipasang di root domain `.com`.

**2. Kategori dibaca dari data, bukan hardcoded.**
Nilai `category` di setiap layanan adalah sumber tunggal. Tambah/hapus kategori cukup
dengan menambah/menghapus layanan. Tidak ada daftar kategori terpisah yang bisa
lupa diperbarui.

**3. `min`/`max` dipakai untuk semua layanan, bukan cuma `per1000`.**
Layanan `fixed` juga boleh punya `max > 1` (contoh: "Edit Foto Produk" per pcs, maks 20).
Kalau begitu kartu otomatis dapat input jumlah. `fixed` dengan `max = 1` tidak dapat
input apa pun dan pesannya selalu 1.

**4. Tombol "Pesan Sekarang" membuka form di website.**
Dulu formatnya `https://wa.me/<nomor>?text=...`. Sekarang layanan berbayar punya
form pemesanan sendiri di halaman: nama, no. WhatsApp, qty, catatan — total harga
dihitung otomatis dan pesanan langsung tersimpan di database dengan kode
pesanan. Konsultasi tetap lewat WhatsApp, dan tombol CS di hero/header/footer
tetap ke `wa.me`. Alasannya: order masuk ke satu tempat (tab **Pesanan** di
`/admin`) instead of tercecer di chat pribadi, dan status tiap pesanan bisa
dilacak. Detail lengkap di [Bagian 4](#alur-pemesanan-form-di-website).

**5. Gradasi tombol utama tidak sampai ke cyan.**
Awalnya rencana gradasi navy → cyan, tapi cyan `#07DDF7` hanya punya kontras 1,5:1 dengan
teks putih — akan gagal WCAG AA. Gradasi dipangkas jadi navy → biru (putih 5,5:1–13,7:1).
Cyan tetap dipakai untuk aksen: garis di atas eyebrow, ikon, angka outline, dan tombol
CTA di atas latar navy (kontras 10:1).

**5b. Kata aksen di judul memakai cyan solid, bukan gradasi navy → cyan.**
Gradasi navy → cyan **tidak pernah bisa** dipakai untuk teks di latar mana pun di
situs ini: ujung navinya hilang di atas navy, ujung cyannya hilang di atas kertas putih.
Jadi kata aksennya ("follower naik" di hero, "mikirin hari ini" di CTA) pakai cyan solid
di atas navy — kontras 10:1, lolos AA. Gradasi navy → cyan tetap dipakai di dua tempat
yang aman: border tipis kartu Populer dan garis aksen dekoratif.

**6. Header terang, hero gelap.**
Tangkai logo di logo berwarna navy tua, jadi di atas latar navy dia nyaris tidak
terlihat. Karena itu header dibuat terang (kertas) dan logo dipakai versi knock-out
(putih) di footer serta favicon. Logo berwarna penuh dipakai di header (latar terang)
dan di dalam tile off-white pada gambar OG.

**7. Animasi reveal punya jaring pengaman.**
Elemen muncul saat di-scroll. Kalau JavaScript dimatikan, atau bundel gagal dimuat,
semua konten tetap ditampilkan — bukan halaman kosong. Ini dicek lewat kelas `no-reveal`
yang dipasang script kecil di `<head>` bila observer tidak sempat jalan.

**8. `prefers-reduced-motion` dihormati.**
Kalau pengguna mengaktifkan "kurangi animasi" di sistemnya, semua transisi dimatikan dan
elemen langsung tampil.

**9. Tidak ada angka atau testimoni palsu.**
Tidak ada jumlah pelanggan, rating, atau statistik. Angka yang muncul di hero
("9 layanan · 3 kategori") dihitung dari data layanan, jadi selalu benar.
Section Testimoni hilang kalau `site.testimonials` kosong.

**10. Katalog tetap satu halaman; halaman tambahan hanya yang perlu.**
Untuk katalog layanan, satu halaman dengan anchor (`#layanan`, `#cara-order`, `#garansi`,
`#faq`) cukup, dan lebih cepat dimuat di HP. Satu halaman tambahan dibuat:
`/syarat-ketentuan` (isi Syarat, Garansi & Refund) — karena halaman ini dibaca
customer yang sudah pesan, bukan untuk mencari layanan. Kalau nanti butuh halaman
terpisah lain (mis. halaman detail layanan), cukup tambah folder di `src/app/` —
konfigurasi static export-nya sudah siap.

**11. Font self-hosted, bukan dari Google CDN.**
Halaman tetap tampil utuh kalau CDN-nya diblokir, dan tidak ada request ke pihak ketiga.
Bricolage Grotesque sengaja diunduh dalam versi **variable weight saja (41 KB)** —
versi lengkap dengan sumbu lebar huruf (`wdth`) dan optical size (`opsz`) berukuran
128 KB, sementara sumbu itu tidak dipakai di desain ini. Kalau nanti mau huruf yang
lebih lebar atau ramping, unduh ulang dari Google Fonts dengan sumbu `wdth`.

**12. Logo dipakai dalam dua ukuran.**
`public/logo-mark.png` (128×95, 4,6 KB) untuk header dan footer — pas dengan tinggi
28–30 px, jadi ringan. `public/logo-full.png` (512×379) disimpan sebagai master,
dipakai untuk membuat ulang gambar OG atau kalau butuh versi besar.

**13. Logo knock-out untuk latar gelap.**
Tangkai logo berwarna navy tua, jadi di atas navy hampir tidak kelihatan. Karena itu
dibuat versi knock-out (`logo-mark-light.png`, putih transparan) khusus untuk footer,
favicon, dan ikon aplikasi.

**14. Semua mockup dibuat dengan kode, bukan gambar stok.**
Bingkai HP berisi timeline edit video, kartu tren, motif huruf Y besar di latar hero,
garis grid, dan tekstur noise — semuanya SVG/CSS, bukan file gambar. Jadi nggak ada
lisensi gambar yang harus diurus, dan ukurannya tetap kecil.

**15. Sidebar scroll-spy di tepi KANAN, bukan kiri.**
Kiri dipakai filter kategori di katalog, jadi kalau sidebarnya di kiri akan bentrok
dan menutupi kontrol. Di kanan selalu kosong. Supaya nggak menimpa konten, halaman
diberi padding kanan ekstra (`lg:pr-20`) — jarak aman terukur 40px di 1024px sampai
177px di 1440px.

**16. Titik-titik sidebar dibagi rata, garis progresnya yang mengikuti scroll.**
Awalnya posisi titik dihitung dari posisi scroll masing-masing section, tapi karena
satu section (katalog) jauh lebih tinggi dari yang lain, titiknya jadi berdesakan di
bawah. Sekarang titiknya dibagi rata di track dan yang bergerak adalah garisnya:
dari titik aktif ke titik berikutnya, mengikuti progres di dalam section aktif. Hasilnya
lebih enak dibaca dan progres di dalam section tetap kelihatan.

**17. Angka yang menghitung naik hanya pakai angka nyata.**
"9 layanan" dan "3 kategori" dihitung dari data layanan, jadi selalu benar. Kalau
kategori/layanan ditambah, angkanya ikut berubah. Tidak ada angka pelanggan atau
statistik yang dikarang.

**18. `useGSAP` dari @gsap/react diganti hook sendiri.**
`@gsap/react` meng-import GSAP secara statis, artinya GSAP core (±36 KB gzip) ikut
masuk bundle awal dan menambah waktu parse JavaScript sebelum LCP ter-render.
Hook [`src/lib/use-gsap.ts`](src/lib/use-gsap.ts) punya fungsi yang sama — scope,
cleanup, dan `revert()` otomatis — tapi GSAP-nya dimuat **lazy** (setelah halaman
tampil). `@gsap/react` tetap terpasang kalau mau dipakai lagi.

**19. Motif huruf Y pakai `mask-image`, bukan `background-image`.**
Chrome menghitung gambar background sebagai kandidat LCP. Kalau motif 760×660 jadi
kandidat, LCP-nya menghitung gambar dekoratif, bukan judul utama. Dengan
`mask-image`, motif tetap tampil tapi **tidak** jadi kandidat LCP — jadi LCP-nya
adalah `<h1>`.

**20. Headline hero dianimasikan tanpa mask dan tanpa opacity.**
Kalau kata-kata hero di-mask atau di-fade, teksnya sempat "tidak terlihat" dan
Chrome menunda LCP. Karena itu hero cuma pakai transform (kata-kata naik dari
bawah), tanpa mask dan tanpa opacity. Judul section yang jauh di bawah fold tetap
pakai mask + opacity, karena di sana tidak ada urusan LCP.

**21. State awal kartu layanan disembunyikan lewat CSS, bukan style inline.**
Kalau `initial={{ opacity: 0 }}` dipakai langsung, HTML hasil build sudah berisi
`style="opacity:0"` — begitu JavaScript mati, kartu tidak terlihat sama sekali.
Karena itu state awal dipasang lewat CSS (class `js` di `<html>`), dan Motion
membaca nilai itu untuk mulai dari posisi yang benar.

**22. Snapshot dulu, Supabase belakangan.**
Render pertama selalu dari `src/data/snapshot.json` (potretan), bukan dari
Supabase. Alasannya: render pertama harus cepat dan tidak boleh ada layout shift.
Kalau render pertama ambil data dari Supabase, LCP bakal tertahan dan website
bakal "kedip" saat datanya masuk. Supabase baru dihubungi **setelah** halaman
tampil, lalu hasilnya dipakai untuk memperbarui tampilan.

**23. `src/lib/data.ts` adalah satu-satunya tempat baca data.**
Semua komponen ambil data dari lapisan ini — tidak ada komponen yang meng-import
`src/data/services.ts` atau `src/data/site.ts` langsung anymore. Bentuk datanya
ke komponen tetap sama persis, jadi tampilan dan animasi tidak berubah sama
sekali. File statis di `src/data/` tetap ada sebagai cadangan kalau snapshot
belum ada.

**24. Beberapa komponen jadi client component.**
Supaya data live bisa memperbarui tampilan, komponen yang menampilkan data (hero, header,
footer, garansi, CTA, testimoni, katalog) harus jalan di browser. Ini menambah
sedikit JavaScript, tapi tampilan dan animasinya tidak berubah — dan
supabase-js + GSAP dimuat **lazy** supaya tidak menambah beban sebelum LCP.

**25. Publishable key dipakai di frontend, publishable key saja.**
Publishable key aman ditaruh di kode publik karena RLS yang membatasi datanya.
`service_role` / secret key tidak pernah dipakai di website — key itu melewati
semua aturan RLS.

**26. Seed di `supabase/schema.sql` dibuat idempoten.**
Perintah `insert`-nya memakai `on conflict ... do update`, jadi file itu bisa
dijalankan berulang kali tanpa error dan tanpa data dobel. Cara paling aman untuk
menyinkronkan data kode ke database: jalankan ulang `supabase/schema.sql` di SQL
Editor Supabase. Perintah `insert into admins` sengaja **tidak** ikut dijalankan
otomatis (komentarnya saja di bagian bawah file) karena itu untuk mendaftarkan
akun admin, bukan data konten.

**27. Database dan kode harus selalu sama.**
Kalau layanan di `src/data/services.ts` beda dengan yang ada di Supabase, yang
dipakai website adalah hasil potretan (`src/data/snapshot.json`). Supaya sinkron:
jalankan ulang `supabase/schema.sql` di SQL Editor, lalu `npm run snapshot` — file
snapshot ditulis ulang dan homepage langsung ikut berubah.

**28. Build dikunci ke `--webpack`.**
`next build` (Turbopack) gagal di Next.js 16.4.6 pada file `src/app/globals.css`.
Detailnya ada di bagian **8. Build**.

**29. Pesanan disimpan lewat RPC `create_order`, bukan insert biasa dari browser.**
Form cuma mengirim `qty`; harga diambil ulang dari tabel `services` di server,
jadi total harga nggak bisa dimanipulasi dari browser. Fungsi ini juga yang
memvalidasi: layanan aktif, bukan tipe konsultasi, nama tidak kosong, nomor
WhatsApp 8–15 digit, dan qty di dalam `min_qty`–`max_qty`. RLS tetap mengizinkan
`anon` melakukan insert (permintaan eksplisit), tapi kode aplikasi memilih
jalur RPC supaya perhitungan harga tidak pernah dipercaya dari sisi client.

**30. `select` pada tabel `orders` dicabut untuk `anon`.**
`grant select on all tables ... to anon` (yang berlaku untuk tabel lain) akan
membuka nama, nomor WhatsApp, dan catatan pesanan ke publik. Jadi untuk tabel
`orders` khusus, `select` dicabut dari `anon`; hanya admin yang ada di tabel
`admins` (lewat RLS) yang bisa membaca, mengubah, dan menghapus.

**31. Konsultasi tetap lewat WhatsApp.**
Layanan dengan `price_type = 'consult'` nggak bisa dibeli lewat form — harga-nya
belum bisa dihitung sebelum brief-nya dibahas. Tombolnya tetap "Konsultasi via
WhatsApp". Setelah form pesanan tersimpan, customer tetap bisa lanjut chat ke
WhatsApp dengan pesan yang sudah keisi otomatis.

**32. Modal pesanan dirender lewat `createPortal` ke `document.body`.**
Kartu layanan pakai `layout` dari Motion, dan `layout` memasang `transform` di
ancestor-nya. Elemen `position: fixed` di dalam ancestor yang punya `transform`
berubah jadi relatif terhadap ancestor itu — jadi modalnya bisa muncul di
tempat yang salah. Portal ke `document.body` menghindari masalah itu.

**33. Realtime pesanan opsional.**
`/admin` berlangganan channel `postgres_changes` di tabel `orders`, jadi pesanan
baru langsung muncul tanpa refresh. Kalau publication `supabase_realtime` belum
mencakup tabel `orders`, dashboard tetap jalan — tombol "Muat ulang" ada
untuk itu.

**34. Semua label status pesanan ada di satu file.**
`src/lib/order-status.ts` menyimpan daftar status, label Bahasa Indonesianya, warna
badge, dan urutan langkahnya. Website **dan** halaman admin sama-sama membacanya,
jadi tidak ada lagi dua daftar status yang bisa berbeda. Kalau status baru
ditambahkan, cukup ubah di file itu.

**35. Kode pesanan dibuat acak, tapi format lamanya tetap jalan.**
Bagian acak kode sekarang 8 karakter dari abjad tanpa `0/O` dan `1/I/L` (supaya
tidak salah ketik saat customer membacanya). Kode lama (4 karakter) tetap valid
supaya customer yang sudah menyimpannya tidak kehilangan akses ke status pesanan.

**36. "Kode tidak ditemukan" dan "kode salah format" sengaja dibalas sama.**
Kalau dibedakan, siapa pun bisa pakai form cek status untuk menebak kode pesanan
orang lain. Karena itu `track_order` selalu balas `{"found": false}` untuk dua
keadaan itu, dan tidak ada pencarian pesanan berdasarkan nomor WhatsApp.

**37. Metode pembayaran yang kosong berarti tidak tampil sama sekali.**
`site.paymentMethods` sengaja dibiarkan kosong sampai kamu mengisi metode yang
benar-benar diterima. Section metode pembayaran baru muncul kalau isinya ada —
di footer maupun di form pemesanan. Tidak ada metode contoh yang dikarang.

**38. Notifikasi Telegram tidak boleh mengganggu pembuatan pesanan.**
Edge Function `notify-order` menambah notifikasi sebagai pelengkap: kalau Telegram
gagal, pesanan tetap berhasil dibuat dan errornya dicatat tanpa data customer.
Respons Edge Function juga tidak pernah memuat isi pesanan.

---

## 13. Checklist kualitas

Hasil Lighthouse di folder `out/` (diuji dengan server statis + gzip, seperti hosting
asli). Angka mobile diulang tiga kali; skor bisa naik-turun ±1–2 karena animasi dan
marquee terus jalan.

| | Tanpa animasi | Dengan animasi | + lapisan Supabase |
|---|---|---|---|
| Performance (mobile) | 95 | 94 | **97 – 99** |
| Performance (desktop) | 100 | 100 | **98** |
| Accessibility | 100 | **100** | **100** |
| Best Practices | 100 | **100** | **100** |
| SEO | 100 | **100** | **100** |

Mobile: FCP 2,1 detik · LCP 2,1 detik · TBT 110 ms · CLS 0.
Desktop: LCP 1,1 detik · TBT 0 ms · CLS 0.

Catatan: kalau `supabase/schema.sql` belum dijalankan, akan muncul satu pesan 404 di
console (permintaan ke tabel yang belum ada) dan skor Best Practices turun ke 96.
Begitu skema dijalankan, angkanya kembali ke 100.

**Ukuran halaman** (build sekarang, diukur di folder `out/`):

| | Ukuran |
|---|---|
| JS yang dimuat halaman, belum dikompres | 1.079 KB |
| JS yang dimuat halaman, setelah gzip | 337 KB |
| CSS, setelah gzip | 10 KB |
| **Total unduhan halaman (gzip)** | **484 KB** |

Perbandingan antar tahap, diukur dengan cara sama (total unduhan gzip):
281 KB (tanpa animasi) → 406 KB (+ GSAP/Motion/Lenis) → 484 KB (+ lapisan Supabase).

Penambahan ±78 KB gzip itu library Supabase (dimuat **lazy**, jadi tidak menghambat
LCP) + beberapa komponen yang jadi client component supaya bisa di-update live.

Penambahan ±125 KB gzip itu trio library animasi (GSAP, Motion, Lenis) — memang
wajib dipakai, dan **GSAP dimuat lazy** (tidak ada di bundle awal) supaya tidak
menghambat render.

> **Penting:** hampir semua hosting (cPanel, Apache, Nginx) otomatis mengompres file
> CSS/JS/HTML pakai gzip atau brotli. Kalau hostingmu tidak, aktifkan **mod_deflate**
> (Apache) atau `gzip on;` (Nginx). Tanpa kompresi, skor performance turun ke ~80.

- **Kontras teks** — semua teks di atas latar solid sudah diuji minimal 4,5:1
  (teks besar 3:1). Dari 258 elemen teks: 248 lolos, 0 gagal, 10 sisanya teks putih di
  atas tombol bergradasi navy → biru (kontras 5,5:1 – 13,7:1, tetap lolos AA).
  Angka outline juga ikut dihitung dari warna garis tepinya (bukan warna isiannya).
- **Semantik** — satu `<h1>`, `<main>`, `<header>`, `<footer>`, `<nav>` berlabel;
  heading card layanan memakai `<h3>`.
- **Sidebar scroll-spy** — `<nav>` dengan `aria-label`, `aria-current="location"` di
  section aktif, bisa dioperasikan keyboard, dan fokusnya kelihatan.
- **SEO dasar** — `<title>`, meta description, canonical, Open Graph, Twitter card,
  `sitemap.xml`, `robots.txt`, dan `lang="id"`.
- **Tidak ada gambar stok** — semua visual berasal dari logo dan digambar dengan kode.
- **Tidak ada overflow horizontal** — `scrollWidth` sama dengan lebar layar di 390px
  maupun 1440px, jadi tidak ada geser ke samping yang tidak disengaja.
- **Berat** — font di-host sendiri (bukan CDN Google), logo versi ringan 4,6 KB,
  gambar OG 41 KB, dan total unduhan halaman 484 KB setelah dikompres.

---

## 14. Fitur baru (versi ini)

Fitur di bawah ini sengaja dibuat **nempel** ke website yang sudah ada — tidak
ada halaman baru kecuali satu halaman statis (`/syarat-ketentuan`).

### 14.1 Cek status pesanan

Tombol **"Cek Pesanan"** ada di header (desktop) dan di menu mobile + footer.
Muncul modal kecil: customer mengetik kode pesanan, hasilnya langsung tampil.

- Status yang ditampilkan: `pending` → *Pesanan diterima*, `awaiting_payment` →
  *Menunggu pembayaran*, `paid` → *Pembayaran diterima*, `processing` → *Sedang
  diproses*, `completed` → *Selesai*, `cancelled` → *Dibatalkan*.
- **Semua label & warna status ada di satu file:** [`src/lib/order-status.ts`](src/lib/order-status.ts).
  Kalau mau nambah status, ubah di sana saja.
- Kalau pesanan punya catatan publik (`public_note`), catatannya ikut ditampilkan.
- Kode pesanan terakhir disimpan di `localStorage` (browser), jadi customer bisa
  klik "Pakai pesanan terakhir saya". Kalau `localStorage` nggak tersedia
  (mode privat), fitur ini dilewati dan fitur lain tetap jalan.
- Kalau Supabase gagal/error, customer dapat pesan ramah + tombol WhatsApp —
  bukan error teknis.

**Yang dikembalikan server** (`track_order`): status, nama layanan, jumlah,
tanggal dibuat/diubah, dan catatan publik. **Tidak ada** nama, kontak, target,
total harga, atau `admin_note`. Kode yang formatnya salah dan kode yang nggak
ada dibalas sama persis, jadi nggak bisa dipakai menebak kode orang lain.

### 14.2 Pencarian katalog

Kolom **"Cari layanan"** di atas daftar layanan:

- Mencocokkan nama, deskripsi, dan kategori; mengabaikan huruf besar-kecil dan
  aksen ("cafe" tetap ketemu "café").
- Bisa dipakai **bareng** tab kategori (filter kategori tetap berlaku).
- Ada debounce ringan (200 ms) dan tombol **x** untuk menghapus kata kunci.
- Jumlah hasil dibaca layar (aria-live): "12 layanan ditemukan".
- Kalau tidak ada yang cocok: "Layanan tidak ditemukan" + tombol tanya WhatsApp.
- Tanpa dependensi baru, bobot bundle nambah paling sedikit.

### 14.3 Paket Hemat

Section **"Paket Hemat"** mengambil data dari tabel `bundles` (lewat snapshot
lalu refresh dari Supabase). Isi tiap kartu: nama paket, layanan yang termasuk
(beserta harga satuan), harga paket, dan badge **"Hemat Rp X"** — selisih antara
total harga satuan layanan yang aktif dan harga paket.

- Kalau tidak ada paket aktif, section-nya **tidak tampil sama sekali**.
- Tombol "Pesan paket" memakai form pemesanan yang sama persis dengan layanan
  biasa (satu komponen, satu validasi).
- Di sisi server, `create_order` menerima `p_bundle_id` (nggak boleh bareng
  `p_service_id`), dan harga paket **dihitung ulang dari tabel `bundles`** — jadi
  harga di browser nggak bisa dimanipulasi. Nama paket ikut disimpan di
  `orders.bundle_name` sebagai cuplikan.

### 14.4 Metode pembayaran

Metode pembayaran **yang benar-benar diterima** diisi di
[`src/data/site.ts`](src/data/site.ts) → `site.paymentMethods` (array teks).
Kalau array ini kosong, bagian metode pembayaran **tidak tampil** — di form
pesanan maupun di footer. Formatnya teks biasa, bukan logo merek.

```ts
paymentMethods: ['QRIS', 'Transfer Bank BCA', 'DANA'],
```

### 14.5 Halaman Syarat, Garansi & Refund

Halaman statis: [`/syarat-ketentuan`](src/app/syarat-ketentuan/page.tsx).
Isinya (Garansi, Refund, Ketentuan Layanan, Privasi) ada di
[`src/data/legal.ts`](src/data/legal.ts), jadi teksnya terpisah dari kode.

- Ada menu anchor di atas halaman, dan tanggal "Terakhir diperbarui" dibaca dari
  satu konstanta: `TERMS_LAST_UPDATED`.
- Tautan ke halaman ini ada di footer, di checkbox persetujuan form pesanan, dan
  di modal Cek Pesanan. Halamannya juga sudah masuk `sitemap.xml`.
- Semua keputusan yang harus kamu ambil ditandai di dalam teks dengan komentar
  `<!-- KEPUTUSAN PEMILIK: ... -->` — daftarnya di [Bagian 16](#16-yang-harus-saya-tentukan).

### 14.6 Notifikasi pesanan baru ke Telegram

Ada Edge Function Supabase: [`supabase/functions/notify-order/index.ts`](supabase/functions/notify-order/index.ts).
Tiap ada pesanan baru (INSERT ke tabel `orders`), pesanan itu dikirim ke chat
Telegram pribadi kamu.

**Cara setup (tanpa coding):**

1. **Bikin bot Telegram.** Buka [@BotFather](https://t.me/BotFather) di Telegram,
   kirim `/newbot`, isi nama tampilan lalu username (harus berakhiran `bot`).
   BotFather membalas **token** — ini rahasia, jangan di-share ke siapa pun.
2. **Ambil chat id.** Buka chat pribadi dengan bot yang baru dibuat, kirim pesan
   apa saja (misal "hai"). Buka
   `https://api.telegram.org/bot<TOKEN>/getUpdates` di browser, cari
   `"chat":{"id": ...}`. Angka itu chat id-mu. (Kalau bot-nya belum pernah
   dikirimi pesan, `getUpdates` kosong — kirim pesan dulu, lalu ulangi.)
3. **Simpan tiga secret di Supabase.** Di terminal (butuh Supabase CLI):

   ```bash
   supabase login
   supabase link --project-ref <project-ref-mu>
   supabase secrets set WEBHOOK_SECRET=<acak-panjang> TELEGRAM_BOT_TOKEN=<token> TELEGRAM_CHAT_ID=<chat-id>
   ```

   `WEBHOOK_SECRET` bebas kamu tentukan sendiri, asal apa adanya dan sama
   dengan yang nanti dipakai di webhook. Kalau nggak mau pakai CLI: Supabase
   Dashboard → **Project Settings → Edge Functions → Secrets**, lalu tambah
   ketiganya di sana.

   > Nilainya **tidak boleh** ditulis ke file mana pun di repo. `.env.example`
   > cuma berisi nama variabel kosong.

4. **Deploy Edge Function.**

   - Dengan CLI: `supabase functions deploy notify-order`
   - Tanpa CLI: Dashboard → **Edge Functions → Deploy a new function** → nama
     `notify-order` → paste isi `supabase/functions/notify-order/index.ts` →
     Deploy.

5. **Buat Database Webhook.** Dashboard → **Database → Webhooks → Create a new
   webhook**:

   | Isian | Nilai |
   |---|---|
   | Name | `notify-order-new` |
   | Table | `orders` |
   | Type | `Supabase Edge Function` |
   | Function | `notify-order` |
   | Event | `Insert` |
   | HTTP headers | `x-webhook-secret` = nilai yang sama dengan langkah 3 |

   URL webhook-nya otomatis jadi
   `https://<project-ref>.supabase.co/functions/v1/notify-order`. Simpan.

6. **Tes dengan satu pesanan.** Buka website, pesan satu layanan kecil, lalu
   cek chat Telegram. Kalau pesanan masuk chat, berarti sudah jalan.

**Catatan penting:**

- Notifikasi ini **pelengkap**. Kalau webhook-nya gagal atau Telegram-nya
  down, pembuatan pesanan **tetap berhasil** — customer nggak terpengaruh.
- Isi pesanan (nama, nomor WhatsApp, target, catatan) **ikut masuk ke chat
  Telegram pribadi kamu**. Jangan share screenshot-nya, dan hati-hati kalau
  device itu dipakai orang lain.
- Edge Function **tidak pernah mengembalikan isi pesanan** di responsnya —
  respons cuma "ok" atau kode error.
- Kalau header `x-webhook-secret` nggak cocok, fungsi menolak dengan 401 dan
  tidak mengirim apa pun.

---

## 15. Urutan SQL yang harus dijalankan di Supabase

Semua perintahnya ada di [`supabase/schema.sql`](supabase/schema.sql) dan
semuanya **aman diulang** (idempotent). Urutan yang disarankan:

1. **Jalankan seluruh `supabase/schema.sql`** di SQL Editor. File ini sudah
  memuat semua hal baru berikut (kode pesanan acak, kolom `public_note`,
   `admin_note`, `bundle_id`, `bundle_name`, status bertahap, fungsi
   `create_order` versi paket, fungsi `track_order`, hak akses anon).
2. **Jalankan `npm run snapshot`** supaya data paket ikut terpotret ke
   `src/data/snapshot.json`, lalu `npm run build`.
3. Kalau website-nya sudah tayang: jalankan juga **seed** paket hemat (bagian
   `bundles` di `schema.sql`) supaya tabel `bundles` terisi.

> Kalau `schema.sql` versi lama sudah pernah dijalankan, cukup jalankan ulang
> seluruh filenya — blok migrasi di dalamnya menambahkan kolom yang kurang dan
> **tidak** menghapus data lama.

---

## 16. Yang harus saya tentukan

Semua di bawah ini sudah aku isi dengan **default yang masuk akal**, tapi ini
keputusan bisnis — silakan ganti kalau perlu. Tiap poin menyebut file tempat
nilai itu diubah.

| # | Yang perlu ditetapkan | Default sekarang | Di mana diubah |
|---|---|---|---|
| 1 | Batas waktu klaim garansi | 7 hari sejak hasil dikirim | `src/data/legal.ts` |
| 2 | Urutan perbaikan klaim | revisi → isi ulang → refund | `src/data/legal.ts` |
| 3 | Jangka waktu pengerjaan refund | 3x24 jam kerja | `src/data/legal.ts` |
| 4 | Biaya admin refund | tidak ada | `src/data/legal.ts` |
| 5 | Persentase refund untuk pesanan yang sebagian sudah dikerjakan | refund penuh hanya kalau pekerjaan tidak bisa dilanjutkan | `src/data/legal.ts` |
| 6 | Masa simpan data pesanan | 6 bulan setelah pesanan selesai | `src/data/legal.ts` |
| 7 | Tanggal "Terakhir diperbarui" | 1 Desember 2026 | `src/data/legal.ts` (`TERMS_LAST_UPDATED`) |
| 8 | **Metode pembayaran yang benar-benar diterima** | kosong → section disembunyikan | `src/data/site.ts` (`paymentMethods`) |
| 9 | Paket hemat yang mau dijual & harganya | "Paket Editor" Rp 28.000 | tabel `bundles` + `src/data/bundles.ts` |
| 10 | Isi "Paket Editor" (layanan mana saja yang masuk) | CapCut Pro 30 hari + Canva Pro 1 bulan + Alight Motion Pro 1 bulan | `src/data/bundles.ts` |
| 11 | Format kode pesanan | `ORD-YYYYMMDD-` + 8 karakter acak (tanpa `0/O`, `1/I/L`) | `supabase/schema.sql` (`generate_order_code`) |
| 12 | Teks pesan notifikasi Telegram | "Pesanan baru" + kode, layanan, jumlah, total, target, nama, kontak, waktu | `supabase/functions/notify-order/index.ts` |
| 13 | Isi catatan publik (`public_note`) per status | belum diisi | project `yelmora-admin` — lihat [`ADMIN-TODO.md`](ADMIN-TODO.md) |
| 14 | Template pesan WhatsApp per status | belum ada | project `yelmora-admin` — lihat [`ADMIN-TODO.md`](ADMIN-TODO.md) |

> Catatan: website ini **tidak pernah** memakai `service_role`/secret key.
> Yang dipakai website cuma publishable key, dan RLS + fungsi `security
> definer` yang membatasi data mana yang boleh dibaca.


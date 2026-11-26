-- =============================================================================
--  YELMORA — SKEMA SUPABASE (Katalog Final)
-- =============================================================================
--  Cara pakai (aman diulang):
--    1. Buka Supabase Dashboard → SQL Editor → New query
--    2. Tempel SELURUH isi file ini → Run
--    3. Daftar admin (baris paling bawah file ini)
--
--  CATATAN KEAMANAN:
--    - Website membaca data pakai publishable key (setara anon key).
--    - RLS membatasi baris mana yang aktif/bisa dibaca.
--    - JANGAN PERNAH memakai service_role / secret key di kode website.
-- =============================================================================

create extension if not exists "pgcrypto";

-- =============================================================================
--  1. TABEL
-- =============================================================================

-- Kategori layanan. Dipakai buat filter di katalog.
create table if not exists public.categories (
  id          text primary key,
  name        text not null,
  description text not null default '',
  sort_order  integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

-- Daftar layanan. Kolomnya mengikuti src/data/services.ts supaya bentuknya sama.
create table if not exists public.services (
  id               text primary key,
  category_id      text references public.categories (id) on delete set null,
  name             text not null,
  description      text not null default '',
  price_type       text not null default 'fixed' check (price_type in ('fixed', 'per1000', 'consult')),
  price            integer not null default 0 check (price >= 0),
  min_qty          integer not null default 1 check (min_qty >= 1),
  max_qty          integer not null default 1 check (max_qty >= min_qty),
  eta              text not null default '',
  warranty         text not null default '',
  badges           text[] not null default '{}',
  popular          boolean not null default false,
  active           boolean not null default true,
  payment          text not null default 'di awal',
  rules            text[] not null default '{}',
  needs_info       text not null default '',
  processing_hours text not null default '',
  image_url        text,
  sort_order       integer not null default 0,
  updated_at       timestamptz not null default now()
);

-- Penyesuaian kolom & constraint bila tabel services sudah dibuat sebelumnya
do $$
begin
  alter table public.services drop constraint if exists services_price_type_check;
  alter table public.services add constraint services_price_type_check check (price_type in ('fixed', 'per1000', 'consult'));
  alter table public.services add column if not exists payment text not null default 'di awal';
  alter table public.services add column if not exists rules text[] not null default '{}';
  alter table public.services add column if not exists needs_info text not null default '';
  alter table public.services add column if not exists processing_hours text not null default '';
exception
  when others then null;
end $$;

-- Paket gabungan (mis. "Paket Editor").
create table if not exists public.bundles (
  id          text primary key,
  name        text not null,
  description text not null default '',
  price       integer not null default 0 check (price >= 0),
  items       jsonb not null default '[]'::jsonb,
  sort_order  integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

-- Contoh hasil kerja (portofolio).
create table if not exists public.portfolio_items (
  id          text primary key,
  title       text not null,
  description text not null default '',
  image_url   text,
  service_id  text references public.services (id) on delete set null,
  sort_order  integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

-- Testimoni. Baris hanya tampil kalau sudah di-approve.
create table if not exists public.testimonials (
  id         text primary key,
  name       text not null,
  role       text not null default '',
  quote      text not null,
  approved   boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Pengaturan situs (key/value). `value` disimpan sebagai jsonb supaya fleksibel.
create table if not exists public.site_settings (
  key        text primary key,
  value      jsonb not null default 'null'::jsonb,
  active     boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Pesanan dari form pemesanan di website.
--   id         : uuid, dipakai sebagai primary key
--   code       : kode yang dilihat manusia (ORD-YYYYMMDD-XXXX)
--   qty        : jumlah pesanan (satuan atau per 1.000 unit)
--   notes      : catatan / informasi kebutuhan dari customer
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  code              text not null,
  service_id        text references public.services (id) on delete set null,
  service_name      text not null,
  qty               integer not null default 1 check (qty >= 1),
  unit_price        integer not null default 0 check (unit_price >= 0),
  total_price       integer not null default 0 check (total_price >= 0),
  customer_name     text not null,
  customer_whatsapp text not null,
  customer_email    text not null default '',
  notes             text not null default '',
  status            text not null default 'pending'
                    check (status in ('pending', 'processing', 'completed', 'cancelled')),
  payment_status    text not null default 'pending',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Migrasi tabel orders yang dibuat dengan versi skema sebelumnya
-- (kolom: quantity, target_info, customer_contact).
-- Setiap bagian punya penanganan error sendiri supaya satu baris yang gagal
-- tidak stopping sisa migrasi.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'quantity'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'qty'
  ) then
    alter table public.orders rename column quantity to qty;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'target_info'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'notes'
  ) then
    alter table public.orders rename column target_info to notes;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'customer_contact'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'customer_whatsapp'
  ) then
    alter table public.orders rename column customer_contact to customer_whatsapp;
  end if;

  alter table public.orders add column if not exists code text;
  alter table public.orders add column if not exists customer_email text not null default '';
  alter table public.orders add column if not exists updated_at timestamptz not null default now();
  alter table public.orders add column if not exists unit_price integer not null default 0;
  alter table public.orders add column if not exists payment_status text not null default 'pending';

  -- Baris lama yang belum punya kode pesanan
  update public.orders
     set code = 'ORD-' || to_char(coalesce(created_at, now()), 'YYYYMMDD') || '-' || upper(substr(replace(id::text, '-', ''), 1, 4))
   where code is null or code = '';

  begin
    alter table public.orders alter column code set not null;
  exception when others then null;
  end;

  begin
    alter table public.orders alter column customer_name set not null;
  exception when others then null;
  end;

  begin
    alter table public.orders alter column customer_whatsapp set not null;
  exception when others then null;
  end;

  -- Constraint nilai status
  update public.orders set status = 'pending'
   where status is null or status not in ('pending', 'processing', 'completed', 'cancelled');

  begin
    alter table public.orders drop constraint if exists orders_status_check;
    alter table public.orders add constraint orders_status_check
      check (status in ('pending', 'processing', 'completed', 'cancelled'));
  exception when others then null;
  end;
exception
  when others then null;
end $$;

-- Kode pesanan untuk baris baru: ORD-YYYYMMDD-XXXX
alter table public.orders alter column code set default
  ('ORD-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4)));


-- Daftar admin. User yang ada di sini boleh menulis data.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =============================================================================
--  2. INDEX
-- =============================================================================
create index if not exists services_category_id_idx on public.services (category_id);
create index if not exists services_active_idx on public.services (active);
create index if not exists services_sort_order_idx on public.services (sort_order);
create index if not exists categories_active_idx on public.categories (active);
create index if not exists categories_sort_order_idx on public.categories (sort_order);
create index if not exists testimonials_approved_idx on public.testimonials (approved);
create index if not exists services_badges_idx on public.services using gin (badges);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);
create unique index if not exists orders_code_idx on public.orders (code);

-- =============================================================================
--  3. FUNGSI BANTU & RPC
-- =============================================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Fungsi server create_order: menghitung harga dan menegakkan minimum/maximum quantity.
-- Dipanggil dari form pemesanan di website dengan publishable key.
-- Keamanannya: harga TIDAK pernah dikirim dari browser — dihitung ulang di sini
-- dari baris services, jadi tidak bisa dimanipulasi.
drop function if exists public.create_order(text, integer, text, text, text);

create or replace function public.create_order(
  p_service_id        text,
  p_qty               integer,
  p_customer_name     text,
  p_customer_whatsapp text,
  p_notes             text default '',
  p_customer_email    text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_service public.services%rowtype;
  v_calculated_price integer;
  v_order_id uuid;
  v_order_code text;
  v_name text;
  v_whatsapp text;
begin
  -- 1. Ambil data layanan dari database
  select * into v_service from public.services where id = p_service_id and active = true;
  if not found then
    raise exception 'Layanan tidak ditemukan atau sedang tidak aktif';
  end if;

  -- 2. Tolak pemesanan langsung jika tipe layanan consult
  if v_service.price_type = 'consult' then
    raise exception 'Layanan konsultasi tidak dapat dipesan langsung';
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

  -- 4. Tegakkan batas kuantitas minimum & maksimum
  if p_qty < v_service.min_qty then
    raise exception 'Jumlah pesanan (%) kurang dari batas minimum (%)', p_qty, v_service.min_qty;
  end if;
  if v_service.max_qty > 0 and p_qty > v_service.max_qty then
    raise exception 'Jumlah pesanan (%) melebihi batas maksimum (%)', p_qty, v_service.max_qty;
  end if;

  -- 5. Hitung total harga di server
  if v_service.price_type = 'per1000' then
    v_calculated_price := cast(ceil((p_qty::numeric / 1000.0) * v_service.price) as integer);
  else
    v_calculated_price := v_service.price * p_qty;
  end if;

  -- 6. Catat ke tabel orders
  insert into public.orders (
    service_id,
    service_name,
    qty,
    unit_price,
    total_price,
    customer_name,
    customer_whatsapp,
    customer_email,
    notes
  ) values (
    v_service.id,
    v_service.name,
    p_qty,
    v_service.price,
    v_calculated_price,
    v_name,
    v_whatsapp,
    trim(coalesce(p_customer_email, '')),
    trim(coalesce(p_notes, ''))
  ) returning id, code into v_order_id, v_order_code;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_code', v_order_code,
    'service_id', v_service.id,
    'service_name', v_service.name,
    'qty', p_qty,
    'unit_price', v_service.price,
    'total_price', v_calculated_price,
    'price_type', v_service.price_type,
    'payment', v_service.payment,
    'customer_name', v_name,
    'customer_whatsapp', v_whatsapp,
    'notes', trim(coalesce(p_notes, '')),
    'created_at', now()
  );
end;
$$;

revoke all on function public.create_order(text, integer, text, text, text, text) from public;
grant execute on function public.create_order(text, integer, text, text, text, text) to anon, authenticated;

-- =============================================================================
--  4. ROW LEVEL SECURITY
-- =============================================================================
do $$
declare
  t text;
begin
  foreach t in array array['categories', 'services', 'bundles', 'portfolio_items', 'site_settings']
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "anon baca yang aktif" on public.%I', t);
    execute format(
      'create policy "anon baca yang aktif" on public.%I for select to anon using (active)', t);

    execute format('drop policy if exists "admin baca semua" on public.%I', t);
    execute format(
      'create policy "admin baca semua" on public.%I for select to authenticated using (public.is_admin())', t);

    execute format('drop policy if exists "admin tambah" on public.%I', t);
    execute format(
      'create policy "admin tambah" on public.%I for insert to authenticated with check (public.is_admin())', t);

    execute format('drop policy if exists "admin ubah" on public.%I', t);
    execute format(
      'create policy "admin ubah" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);

    execute format('drop policy if exists "admin hapus" on public.%I', t);
    execute format(
      'create policy "admin hapus" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Testimoni (pakai approved)
alter table public.testimonials enable row level security;
drop policy if exists "anon baca testimoni yang approved" on public.testimonials;
create policy "anon baca testimoni yang approved" on public.testimonials
  for select to anon using (approved);
drop policy if exists "admin kelola testimoni" on public.testimonials;
create policy "admin kelola testimoni" on public.testimonials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders
--   - INSERT untuk anon: customer di website bisa submit order tanpa login.
--   - SELECT / UPDATE / DELETE: hanya admin yang terdaftar di tabel admins.
alter table public.orders enable row level security;
drop policy if exists "anon dan auth dapat buat order" on public.orders;
create policy "anon dan auth dapat buat order" on public.orders
  for insert to anon, authenticated with check (true);
drop policy if exists "admin baca semua order" on public.orders;
create policy "admin baca semua order" on public.orders
  for select to authenticated using (public.is_admin());
drop policy if exists "admin kelola order" on public.orders;
create policy "admin kelola order" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin hapus order" on public.orders;
create policy "admin hapus order" on public.orders
  for delete to authenticated using (public.is_admin());

-- Tabel admins
alter table public.admins enable row level security;
drop policy if exists "admin baca daftar admin" on public.admins;
create policy "admin baca daftar admin" on public.admins
  for select to authenticated using (public.is_admin());
drop policy if exists "admin kelola admin" on public.admins;
create policy "admin kelola admin" on public.admins
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- =============================================================================
--  5. GRANT
-- =============================================================================
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant insert on public.orders to anon, authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke select on public.admins from anon;
-- Data pesanan tidak boleh bisa dibaca pengunjung. Cuma admin (RLS) yang boleh.
revoke select on public.orders from anon;

-- =============================================================================
--  6. STORAGE
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "admin manages media" on storage.objects;
create policy "admin manages media" on storage.objects
  for all
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

-- Realtime: supaya pesanan baru langsung muncul di dashboard admin.
-- Kalau publication-nya belum ada / tidak boleh diubah, abaikan saja.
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

-- =============================================================================
--  7. SEED — DATA FINAL YELMORA
-- =============================================================================
set search_path = public;

-- 7a. Kategori
insert into public.categories (id, name, description, sort_order, active) values
  ('social-media-growth', 'Social Media Growth', 'Layanan optimasi metrik akun media sosial', 0, true),
  ('lisensi-aplikasi', 'Lisensi Aplikasi', 'Akses langganan akun aplikasi kreatif & produktivitas', 1, true),
  ('jasa-edit-foto-video', 'Jasa Edit Foto & Video', 'Jasa konsultasi & editing konten visual profesional', 2, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order,
  active = excluded.active,
  updated_at = now();

-- Bersihkan data contoh lama yang tidak dipakai
delete from public.services where id in (
  'lisensi-template-motion',
  'lisensi-stock-footage',
  'lisensi-font-premium',
  'desain-poster-olshop'
);

-- 7b. Layanan Final
insert into public.services
  (id, category_id, name, description, price_type, price, min_qty, max_qty, eta, warranty, badges, popular, active, payment, rules, needs_info, processing_hours, image_url, sort_order)
values
  -- SOCIAL MEDIA GROWTH
  ('ig-followers', 'social-media-growth', 'IG Followers',
   'Layanan penambahan followers Instagram. Akun target wajib bersifat publik dan tidak boleh mengganti username selama proses pesanan berjalan. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.',
   'per1000', 17000, 100, 50000, '1–24 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Akun target harus publik', 'Jangan ganti username selama proses', 'Refill hanya dalam masa garansi'], 'Link atau username target', '', null, 0),

  ('ig-likes', 'social-media-growth', 'IG Likes',
   'Layanan likes untuk postingan Instagram. Postingan target wajib publik. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.',
   'per1000', 14000, 100, 100000, '1–12 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Postingan harus publik', 'Refill hanya dalam masa garansi'], 'Link postingan target', '', null, 1),

  ('ig-views', 'social-media-growth', 'IG Views',
   'Layanan penambahan views untuk video atau Reels Instagram. Video target harus publik. Layanan views bersifat langsung tanpa garansi refill.',
   'per1000', 1000, 5000, 1000000, '1–6 jam', 'Tanpa garansi', array['Tanpa Garansi'], false, true,
   'di awal', array['Video/Reels harus publik', 'Tidak ada refill'], 'Link Reels / video target', '', null, 2),

  ('tiktok-followers', 'social-media-growth', 'TikTok Followers',
   'Layanan penambahan followers akun TikTok. Akun target wajib publik dan tidak di-private selama proses. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.',
   'per1000', 62000, 100, 50000, '1–24 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Akun target harus publik', 'Jangan ganti username selama proses', 'Refill hanya dalam masa garansi'], 'Link profil atau username TikTok', '', null, 3),

  ('tiktok-likes', 'social-media-growth', 'TikTok Likes',
   'Layanan likes untuk konten video TikTok. Video target wajib publik. Hasil dapat mengalami penurunan dan refill hanya berlaku dalam masa garansi.',
   'per1000', 28000, 100, 100000, '1–12 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Video target harus publik', 'Refill hanya dalam masa garansi'], 'Link video TikTok target', '', null, 4),

  ('tiktok-views', 'social-media-growth', 'TikTok Views',
   'Layanan penambahan views video TikTok. Video target wajib publik. Layanan views bersifat langsung tanpa garansi refill.',
   'per1000', 2500, 2000, 1000000, '1–6 jam', 'Tanpa garansi', array['Tanpa Garansi'], false, true,
   'di awal', array['Video target harus publik', 'Tidak ada refill'], 'Link video TikTok target', '', null, 5),

  ('youtube-views', 'social-media-growth', 'YouTube Views',
   'Layanan penambahan views video YouTube. Video target wajib publik dan tidak memiliki batasan penayangan. Refill berlaku sesuai ketentuan layanan.',
   'per1000', 23000, 1000, 1000000, '1–48 jam', 'Refill sesuai ketentuan layanan', array['Refill Bersyarat'], false, true,
   'di awal', array['Video harus publik & embedding aktif', 'Refill sesuai ketentuan layanan'], 'Link video YouTube', '', null, 6),

  -- LISENSI APLIKASI
  ('capcut-pro-7d', 'lisensi-aplikasi', 'CapCut Pro Private 7 Hari',
   'Akun CapCut Pro tipe private (1 akun 1 pengguna) durasi 7 hari. Akses fitur editing premium tanpa watermark.',
   'fixed', 6500, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Private', '7 Hari'], false, true,
   'di awal', array['Akun private', 'Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 7),

  ('capcut-pro-30d', 'lisensi-aplikasi', 'CapCut Pro Private 30 Hari',
   'Akun CapCut Pro tipe private (1 akun 1 pengguna) durasi 30 hari. Akses lengkap fitur pro dan cloud editing.',
   'fixed', 24000, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Private', 'Populer', '30 Hari'], true, true,
   'di awal', array['Akun private', 'Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 8),

  ('canva-pro-1m', 'lisensi-aplikasi', 'Canva Pro 1 Bulan',
   'Akses Canva Pro durasi 1 bulan via undangan tim / akun. Akses jutaan aset premium, template, dan brand kit.',
   'fixed', 4500, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 9),

  ('alight-motion-pro-1m', 'lisensi-aplikasi', 'Alight Motion Pro 1 Bulan',
   'Akun Alight Motion Pro durasi aktif 1 bulan untuk mobile editor. Ekspor tanpa watermark dan buka semua preset.',
   'fixed', 3000, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 10),

  ('spotify-premium-1m', 'lisensi-aplikasi', 'Spotify Premium 1 Bulan',
   'Langganan Spotify Premium durasi 1 bulan. Dengarkan musik tanpa jeda iklan, skip tanpa batas, dan unduh lagu offline.',
   'fixed', 30000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], 'Email akun Spotify', '08.00-22.00 WIB', null, 11),

  ('netflix-sharing-1m', 'lisensi-aplikasi', 'Netflix Sharing 1 Bulan',
   'Akses streaming Netflix durasi 1 bulan tipe profil sharing (1 perangkat per pengguna).',
   'fixed', 30000, 1, 2, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Sharing', '1 Bulan'], false, true,
   'di awal', array['1 perangkat', 'Tidak boleh VPN', 'Tidak boleh ganti email/password', 'Pelanggaran = garansi hangus'], '', '08.00-22.00 WIB', null, 12),

  ('getcontact-premium-1m', 'lisensi-aplikasi', 'Getcontact Premium 1 Bulan',
   'Akses Getcontact Premium durasi 1 bulan. Cek identitas nomor penelepon dan lihat penanda tag profil.',
   'fixed', 12000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 13),

  ('zoom-pro-1m', 'lisensi-aplikasi', 'Zoom Pro 1 Bulan',
   'Akun Zoom Pro durasi aktif 1 bulan. Meeting tanpa batas 40 menit hingga 100 peserta dan penyimpanan rekaman cloud.',
   'fixed', 15000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 14),

  -- PAKET BUNDLE
  ('paket-editor', 'lisensi-aplikasi', 'Paket Editor',
   'Paket bundel hemat: CapCut Pro Private 30 hari + Canva Pro 1 bulan + Alight Motion Pro 1 bulan. Hemat otomatis dari total harga satuan Rp 31.500.',
   'fixed', 28000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Paket Hemat', 'Populer'], true, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 15),

  -- JASA EDIT FOTO & VIDEO (CONSULT)
  ('edit-video-reels', 'jasa-edit-foto-video', 'Edit Video & Reels',
   'Jasa editing video pendek Reels, TikTok, atau Shorts. Alur: kirim brief & materi, dapat penawaran harga & estimasi, pembayaran, pengerjaan & revisi, file final selesai.',
   'consult', 0, 1, 1, '1–3 hari kerja', '1x revisi gratis sesuai brief', array['Konsultasi'], false, true,
   'setelah disetujui', array['Kirim brief materi video yang jelas', 'Revisi mengacu pada materi awal'], 'Brief video & materi aset', '', null, 16),

  ('edit-foto-produk', 'jasa-edit-foto-video', 'Edit Foto Produk',
   'Jasa pembersihan background, perapihan warna, dan retouch foto produk katalog olshop. Alur: kirim foto & brief, dapat penawaran harga & estimasi, pembayaran, pengerjaan & revisi, file siap pakai selesai.',
   'consult', 0, 1, 1, '1–2 hari kerja', '1x revisi minor gratis', array['Konsultasi'], false, true,
   'setelah disetujui', array['Kirim foto mentah resolusi memadai', 'Revisi minor gratis'], 'Foto produk & referensi gaya', '', null, 17)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price_type = excluded.price_type,
  price = excluded.price,
  min_qty = excluded.min_qty,
  max_qty = excluded.max_qty,
  eta = excluded.eta,
  warranty = excluded.warranty,
  badges = excluded.badges,
  popular = excluded.popular,
  active = excluded.active,
  payment = excluded.payment,
  rules = excluded.rules,
  needs_info = excluded.needs_info,
  processing_hours = excluded.processing_hours,
  image_url = excluded.image_url,
  sort_order = excluded.sort_order,
  updated_at = now();

-- 7c. Bundles
insert into public.bundles (id, name, description, price, items, sort_order, active) values
  ('paket-editor', 'Paket Editor', 'CapCut Pro 30 hari + Canva Pro 1 bulan + Alight Motion Pro 1 bulan', 28000, '["capcut-pro-30d", "canva-pro-1m", "alight-motion-pro-1m"]'::jsonb, 0, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  items = excluded.items,
  active = excluded.active;

-- 7d. Pengaturan Situs
insert into public.site_settings (key, value, active) values
  ('brand', '"Yelmora"'::jsonb, true),
  ('tagline', '"Layanan digital untuk kreator, UMKM, dan olshop"'::jsonb, true),
  ('description', '"Yelmora menyediakan jasa social media growth, edit foto & video, serta lisensi aplikasi. Harga terbuka, pesan langsung dari halaman ini."'::jsonb, true),
  ('whatsapp', '"6285180835846"'::jsonb, true),
  ('instagram', '"yelmora"'::jsonb, true),
  ('siteUrl', '"https://namadomain.com"'::jsonb, true),
  ('addressLine', '"Bandung, Indonesia"'::jsonb, true),
  ('announcement', '""'::jsonb, true),
  ('faq', '[{"q":"Bagaimana cara pesan?","a":"Pilih layanan yang cocok, atur jumlahnya kalau perlu, lalu klik tombol Pesan Sekarang. Isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Pesanan langsung masuk ke daftar kami dengan kode pesanan, dan total harganya sudah dihitung otomatis."},{"q":"Berapa lama pengerjaannya?","a":"Setiap layanan menuliskan estimasi durasinya sendiri, mulai dari instan sampai 3 hari kerja. Durasi yang tertera sudah memperhitungkan hari paling sibuk."},{"q":"Kalau hasilnya kurang sesuai gimana?","a":"Kirim catatan revisi lewat WhatsApp. Garansi tertulis di tiap layanan, jadi bebas revisi minor sesuai ketentuan di sana."},{"q":"Pembayarannya bagaimana?","a":"Transfer bank atau e-wallet. Pembayaran dilakukan sesuai ketentuan pada tiap layanan (di awal untuk lisensi/growth, atau setelah disetujui untuk jasa konsultasi/edit)."},{"q":"Harga di halaman ini sudah termasuk pajak?","a":"Belum. Harga yang tertera adalah harga layanan. Biaya transfer/admin ditambahkan kalau memang diperlukan, dan sudah dikonfirmasi dulu sebelum bayar."},{"q":"Bisa request di luar daftar layanan?","a":"Bisa. Kirim detail lewat WhatsApp, nanti kami hitung dan kabari berapa biayanya atau bagaimana cara pengerjaannya."}]'::jsonb, true),
  ('warranty', '{"intro":"Garansi di halaman ini berlaku kalau nama, isi, dan durasinya masih sama seperti yang tertulis di daftar layanan.","points":[{"title":"Refill dalam masa garansi","body":"Layanan growth bergaransi dapat diajukan refill jika mengalami penurunan selama masa garansi aktif."},{"title":"Garansi akun lisensi","body":"Ganti atau refund diberikan apabila akun gagal login selama masa aktif dan mematuhi ketentuan pemakaian."},{"title":"Layanan views tanpa garansi","body":"Layanan berbasis views bersifat sekali proses tanpa garansi refill."},{"title":"Ketentuan pemakaian wajib dipatuhi","body":"Pelanggaran aturan seperti pemakaian VPN pada akun sharing dapat menghanguskan garansi."}]}'::jsonb, true),
  ('hero', '{"eyebrow":"Studio digital buat kreator, UMKM, dan olshop","headline":"Konten rapi, follower naik, olshop tetap jalan.","body":"Dari lisensi aplikasi, social media growth, sampai jasa edit foto & video — semuanya bisa dipesan langsung dari halaman ini. Harga tertera di depan, garansi ditulis jelas, tidak ada checkout yang bikin ribet.","ctaPrimary":"Lihat daftar layanan","ctaSecondary":"Chat WhatsApp","highlights":[{"label":"Harga","value":"Tertera di halaman ini"},{"label":"Pembayaran","value":"Jelas per layanan"},{"label":"Garansi","value":"Tulis per layanan"}]}'::jsonb, true),
  ('orderSteps', '[{"title":"Pilih layanan","body":"Cek harga, durasi, dan garansinya di daftar layanan. Kalau butuh jumlah tertentu, atur jumlahnya."},{"title":"Isi form pemesanan","body":"Klik tombol Pesan Sekarang, lalu isi nama, nomor WhatsApp, jumlah, dan catatan kebutuhan. Total harga langsung terhitung."},{"title":"Konfirmasi & Proses","body":"Pesanan masuk ke daftar kami lengkap dengan kode pesanan. Kami verifikasi ketersediaan dan detail target, lalu kabari lewat WhatsApp."}]'::jsonb, true),
  ('footer', '{"note":"Dibuat untuk kreator, UMKM, dan toko online yang mau urus konten tanpa ribet.","year":2026}'::jsonb, true),
  ('sections', '[{"id":"layanan","label":"Layanan"},{"id":"cara-order","label":"Cara Order"},{"id":"garansi","label":"Garansi"},{"id":"faq","label":"FAQ"},{"id":"kontak","label":"Kontak","nav":false}]'::jsonb, true)
on conflict (key) do update set
  value = excluded.value,
  active = excluded.active,
  updated_at = now();

-- =============================================================================
--  8. DAFTARKAN ADMIN
-- =============================================================================
--  insert into public.admins (user_id)
--  select id from auth.users where email = 'yelmora.admin@gmail.com';
-- =============================================================================

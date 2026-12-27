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
  -- Pesanan paket hemat: salah satu service_id / bundle_id yang terisi.
  bundle_id         text references public.bundles (id) on delete set null,
  bundle_name       text not null default '',
  qty               integer not null default 1 check (qty >= 1),
  unit_price        integer not null default 0 check (unit_price >= 0),
  total_price       integer not null default 0 check (total_price >= 0),
  customer_name     text not null,
  customer_whatsapp text not null,
  customer_email    text not null default '',
  notes             text not null default '',
  -- Catatan yang BOLEH dilihat pelanggan lewat "Cek Pesanan".
  public_note       text,
  -- Catatan internal. Tidak boleh pernah dikirim ke pengunjung.
  admin_note        text,
  status            text not null default 'pending'
                    check (status in ('pending', 'awaiting_payment', 'paid', 'processing', 'completed', 'cancelled')),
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
  alter table public.orders add column if not exists bundle_id text references public.bundles (id) on delete set null;
  alter table public.orders add column if not exists bundle_name text not null default '';
  alter table public.orders add column if not exists public_note text;
  alter table public.orders add column if not exists admin_note text;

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
   where status is null or status not in ('pending', 'awaiting_payment', 'paid', 'processing', 'completed', 'cancelled');

  begin
    alter table public.orders drop constraint if exists orders_status_check;
    alter table public.orders add constraint orders_status_check
      check (status in ('pending', 'awaiting_payment', 'paid', 'processing', 'completed', 'cancelled'));
  exception when others then null;
  end;
exception
  when others then null;
end $$;

-- Generator kode pesanan: ORD-YYYYMMDD-XXXXXXXX
-- Bagian acaknya 8 karakter dari alfabet tanpa 0/O dan 1/I/L supaya tidak
-- salah baca (mis. O vs 0, I vs 1). Kode lama (4 karakter) tetap berlaku.
create or replace function public.generate_order_code()
returns text
language plpgsql
volatile
set search_path = public, extensions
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

-- Kode pesanan untuk baris baru
alter table public.orders alter column code set default public.generate_order_code();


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
-- dari baris services / bundles, jadi tidak bisa dimanipulasi.
--
-- Paramater:
--   p_service_id        id layanan (wajib kalau pesan layanan biasa)
--   p_bundle_id         id paket hemat (wajib kalau pesan paket)
--                      keduanya tidak boleh diisi bersamaan
--   p_qty               jumlah pesanan / jumlah paket
drop function if exists public.create_order(text, integer, text, text, text);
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
    service_id,
    service_name,
    bundle_id,
    bundle_name,
    qty,
    unit_price,
    total_price,
    customer_name,
    customer_whatsapp,
    customer_email,
    notes
  ) values (
    v_service_id_out,
    v_service_name,
    v_bundle_id_out,
    v_bundle_name,
    p_qty,
    v_unit_price,
    v_calculated_price,
    v_name,
    v_whatsapp,
    trim(coalesce(p_customer_email, '')),
    trim(coalesce(p_notes, ''))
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

-- Fungsi track_order: dipakai pengunjung untuk cek status pesanan dengan kode.
--
-- Keamanan:
--   - security definer supaya bisa membaca tabel orders tanpa select untuk anon,
--     tapi HANYA kolom yang aman yang dikembalikan.
--   - Tidak pernah mengembalikan nama, kontak, catatan target, total harga,
--     atau admin_note.
--   - Kode tidak ditemukan dan format kode salah memberi respons yang SAMA,
--     supaya funcinya tidak bisa dipakai menebak kode.
--   - Tidak ada pencarian berdasarkan nomor WhatsApp.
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

  -- Format tidak valid -> respons sama dengan "kode tidak ditemukan"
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
   'Tambah followers Instagram dalam 1–24 jam, dengan refill selama masa garansi jika jumlahnya turun. Akun harus publik dan username tetap sama selama proses.',
   'per1000', 17000, 100, 50000, '1–24 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Akun target harus publik', 'Jangan ganti username selama proses', 'Refill hanya dalam masa garansi'], 'Link atau username target', '', null, 0),

  ('ig-likes', 'social-media-growth', 'IG Likes',
   'Tambah likes pada postingan Instagram publik dalam 1–12 jam. Jika jumlahnya turun, refill berlaku selama masa garansi.',
   'per1000', 14000, 100, 100000, '1–12 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Postingan harus publik', 'Refill hanya dalam masa garansi'], 'Link postingan target', '', null, 1),

  ('ig-views', 'social-media-growth', 'IG Views',
   'Tambah views pada video atau Reels Instagram publik dalam 1–6 jam. Layanan ini tanpa garansi refill.',
   'per1000', 1000, 5000, 1000000, '1–6 jam', 'Tanpa garansi', array['Tanpa Garansi'], false, true,
   'di awal', array['Video/Reels harus publik', 'Tidak ada refill'], 'Link Reels / video target', '', null, 2),

  ('tiktok-followers', 'social-media-growth', 'TikTok Followers',
   'Tambah followers TikTok dalam 1–24 jam, dengan refill selama masa garansi jika jumlahnya turun. Akun harus publik dan username tetap sama selama proses.',
   'per1000', 62000, 100, 50000, '1–24 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Akun target harus publik', 'Jangan ganti username selama proses', 'Refill hanya dalam masa garansi'], 'Link profil atau username TikTok', '', null, 3),

  ('tiktok-likes', 'social-media-growth', 'TikTok Likes',
   'Tambah likes pada video TikTok publik dalam 1–12 jam. Jika jumlahnya turun, refill berlaku selama masa garansi.',
   'per1000', 28000, 100, 100000, '1–12 jam', 'Refill 30 hari', array['Refill 30 Hari'], false, true,
   'di awal', array['Video target harus publik', 'Refill hanya dalam masa garansi'], 'Link video TikTok target', '', null, 4),

  ('tiktok-views', 'social-media-growth', 'TikTok Views',
   'Tambah views pada video TikTok publik dalam 1–6 jam. Layanan ini tanpa garansi refill.',
   'per1000', 2500, 2000, 1000000, '1–6 jam', 'Tanpa garansi', array['Tanpa Garansi'], false, true,
   'di awal', array['Video target harus publik', 'Tidak ada refill'], 'Link video TikTok target', '', null, 5),

  ('youtube-views', 'social-media-growth', 'YouTube Views',
   'Tambah views YouTube dalam 1–48 jam untuk video publik tanpa batasan tayang dan dengan embedding aktif. Refill mengikuti ketentuan layanan.',
   'per1000', 23000, 1000, 1000000, '1–48 jam', 'Refill sesuai ketentuan layanan', array['Refill Bersyarat'], false, true,
   'di awal', array['Video harus publik & embedding aktif', 'Refill sesuai ketentuan layanan'], 'Link video YouTube', '', null, 6),

  -- LISENSI APLIKASI
  ('capcut-pro-7d', 'lisensi-aplikasi', 'CapCut Pro Private 7 Hari',
   'Akun CapCut Pro private aktif 7 hari untuk satu pengguna, dengan fitur edit tanpa watermark. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 6500, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Private', '7 Hari'], false, true,
   'di awal', array['Akun private', 'Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 7),

  ('capcut-pro-30d', 'lisensi-aplikasi', 'CapCut Pro Private 30 Hari',
   'Akun CapCut Pro private aktif 30 hari untuk satu pengguna, termasuk fitur Pro dan cloud editing. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 24000, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Private', 'Populer', '30 Hari'], true, true,
   'di awal', array['Akun private', 'Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 8),

  ('canva-pro-1m', 'lisensi-aplikasi', 'Canva Pro 1 Bulan',
   'Akses Canva Pro 1 bulan lewat undangan tim atau akun, termasuk template dan aset Pro. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 4500, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 9),

  ('alight-motion-pro-1m', 'lisensi-aplikasi', 'Alight Motion Pro 1 Bulan',
   'Akses Alight Motion Pro 1 bulan untuk buka preset dan ekspor tanpa watermark. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 3000, 1, 10, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 10),

  ('spotify-premium-1m', 'lisensi-aplikasi', 'Spotify Premium 1 Bulan',
   'Spotify Premium 1 bulan untuk dengar musik tanpa iklan dan unduh lagu. Siapkan email akun Spotify, dengan estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 30000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], 'Email akun Spotify', '08.00-22.00 WIB', null, 11),

  ('netflix-sharing-1m', 'lisensi-aplikasi', 'Netflix Sharing 1 Bulan',
   'Profil Netflix sharing aktif 1 bulan untuk satu perangkat, tanpa VPN. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 30000, 1, 2, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Sharing', '1 Bulan'], false, true,
   'di awal', array['1 perangkat', 'Tidak boleh VPN', 'Tidak boleh ganti email/password', 'Pelanggaran = garansi hangus'], '', '08.00-22.00 WIB', null, 12),

  ('getcontact-premium-1m', 'lisensi-aplikasi', 'Getcontact Premium 1 Bulan',
   'Akses Getcontact Premium 1 bulan untuk melihat tag profil dan info nomor penelepon. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 12000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 13),

  ('zoom-pro-1m', 'lisensi-aplikasi', 'Zoom Pro 1 Bulan',
   'Akun Zoom Pro aktif 1 bulan untuk rapat hingga 100 peserta dan rekaman cloud. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 15000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['1 Bulan'], false, true,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 14),

  -- PAKET BUNDLE
  -- Paket hemat sekarang ditampilkan lewat section "Paket Hemat" (tabel bundles),
  -- jadi versi layanan ini NON-AKTIF supaya tidak tampil dua kali.
  ('paket-editor', 'lisensi-aplikasi', 'Paket Editor',
   'Paket ini berisi CapCut Pro private 30 hari untuk satu pengguna, Canva Pro 1 bulan, dan Alight Motion Pro 1 bulan. Estimasi proses 10–30 menit pada jam layanan.',
   'fixed', 28000, 1, 5, '10–30 menit', 'Ganti atau refund jika gagal login selama masa aktif, sesuai ketentuan', array['Paket Hemat', 'Populer'], false, false,
   'di awal', array['Garansi ganti/refund jika gagal login selama masa aktif'], '', '08.00-22.00 WIB', null, 15),

  -- JASA EDIT FOTO & VIDEO (CONSULT)
  ('edit-video-reels', 'jasa-edit-foto-video', 'Edit Video & Reels',
   'Kami edit video pendek untuk Reels, TikTok, atau Shorts dalam 1–3 hari kerja, termasuk satu revisi sesuai brief. Kirim brief dan bahan video lewat WhatsApp untuk mendapat penawaran.',
   'consult', 0, 1, 1, '1–3 hari kerja', '1x revisi gratis sesuai brief', array['Konsultasi'], false, true,
   'setelah disetujui', array['Kirim brief materi video yang jelas', 'Revisi mengacu pada materi awal'], 'Brief video & materi aset', '', null, 16),

  ('edit-foto-produk', 'jasa-edit-foto-video', 'Edit Foto Produk',
   'Kami bersihkan background, rapikan warna, dan retouch foto produk dalam 1–2 hari kerja, termasuk satu revisi minor. Kirim foto beresolusi memadai dan brief lewat WhatsApp untuk mendapat penawaran.',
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
  ('paket-editor', 'Paket Editor', 'Paket ini berisi CapCut Pro private 30 hari untuk satu pengguna, Canva Pro 1 bulan, dan Alight Motion Pro 1 bulan. Estimasi proses 10–30 menit pada jam layanan.', 28000, '["capcut-pro-30d", "canva-pro-1m", "alight-motion-pro-1m"]'::jsonb, 0, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  items = excluded.items,
  active = excluded.active;

-- 7d. Pengaturan Situs
insert into public.site_settings (key, value, active) values
  ('brand', '"Yelmora"'::jsonb, true),
  ('tagline', '"Lisensi aplikasi, boost sosmed, dan jasa edit"'::jsonb, true),
  ('description', '"Pesan lisensi aplikasi atau layanan followers, likes, dan views di Yelmora. Untuk edit foto atau video, konsultasi lewat WhatsApp."'::jsonb, true),
  ('whatsapp', '"6285180835846"'::jsonb, true),
  ('instagram', '"yelmora"'::jsonb, true),
  ('siteUrl', '"https://namadomain.com"'::jsonb, true),
  ('addressLine', '"Bandung, Indonesia"'::jsonb, true),
  ('announcement', '""'::jsonb, true),
  ('faq', '[{"q":"Bagaimana cara pesan?","a":"Pilih layanan, lalu isi formulir untuk mendapat kode pesanan. Untuk jasa edit, konsultasi lewat WhatsApp."},{"q":"Berapa lama pengerjaannya?","a":"Cek estimasi proses di kartu layanan yang kamu pilih."},{"q":"Bagaimana cara minta revisi?","a":"Kirim catatan revisi lewat WhatsApp. Cek batas revisi di kartu layanan."},{"q":"Pembayarannya bagaimana?","a":"Lisensi aplikasi dan layanan boost sosmed dibayar di awal. Untuk jasa edit, pembayaran setelah penawaran disetujui."},{"q":"Harga di halaman ini sudah termasuk pajak?","a":"Belum. Harga yang tertera adalah harga layanan. Biaya transfer/admin ditambahkan kalau memang diperlukan, dan sudah dikonfirmasi dulu sebelum bayar."},{"q":"Bisa pesan di luar katalog?","a":"Bisa. Kirim kebutuhanmu lewat WhatsApp untuk mendapat perkiraan biaya."}]'::jsonb, true),
  ('warranty', '{"intro":"Cek syarat dan masa berlaku garansi di kartu layanan yang kamu pesan.","points":[{"title":"Refill dalam masa garansi","body":"Jika jumlahnya turun, ajukan refill selama masa garansi layanan."},{"title":"Garansi akun lisensi","body":"Ganti atau refund diberikan apabila akun gagal login selama masa aktif dan mematuhi ketentuan pemakaian."},{"title":"Layanan views tanpa garansi","body":"Layanan berbasis views bersifat sekali proses tanpa garansi refill."},{"title":"Ketentuan pemakaian wajib dipatuhi","body":"Pelanggaran aturan seperti pemakaian VPN pada akun sharing dapat menghanguskan garansi."}]}'::jsonb, true),
  ('hero', '{"eyebrow":"Yelmora","headline":"Lisensi aplikasi, boost sosmed, dan jasa edit","body":"Pesan lisensi aplikasi dan layanan boost sosmed dari katalog. Untuk edit foto atau video, kirim brief lewat WhatsApp.","ctaPrimary":"Lihat layanan","ctaSecondary":"Tanya via WhatsApp","highlights":[{"label":"Harga","value":"Tertera di halaman ini"},{"label":"Pembayaran","value":"Sesuai layanan"},{"label":"Garansi","value":"Tercantum di tiap layanan"}]}'::jsonb, true),
  ('orderSteps', '[{"title":"Pilih layanan","body":"Cek harga dan ketentuannya di kartu layanan. Atur jumlah jika tersedia."},{"title":"Isi formulir pesanan","body":"Klik Pesan sekarang dan lengkapi formulir. Untuk jasa edit, kirim brief lewat WhatsApp."},{"title":"Tunggu konfirmasi","body":"Simpan kode pesanan untuk cek status. Kami cek detail pesanan dan kabari kamu lewat WhatsApp."}]'::jsonb, true),
  ('footer', '{"note":"Lisensi aplikasi, boost sosmed, dan jasa edit foto atau video.","year":2026}'::jsonb, true),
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

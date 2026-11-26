#!/usr/bin/env node
/**
 * Ambil semua data dari Supabase → tulis ke src/data/snapshot.json.
 *
 * Dipakai oleh `npm run snapshot`, dan otomatis jalan sebelum `npm run build`.
 *
 * Kalau Supabase tidak terjangkau (offline, project belum diisi, dsb):
 *   - snapshot lama TIDAK ditimpa
 *   - build tetap jalan (pakai snapshot lama / data statis)
 *   - script ini keluar dengan status 0 supaya build tidak gagal
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT_PATH = `${ROOT}/src/data/snapshot.json`;
const TIMEOUT_MS = 20_000;

/** Baca file .env.local tanpa dependency tambahan. */
function loadEnvFile(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 0) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

const fileEnv = loadEnvFile(`${ROOT}/.env.local`);
const env = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL || fileEnv.NEXT_PUBLIC_SUPABASE_URL,
  key:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    fileEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
};

function warn(message) {
  console.warn(`[snapshot] ${message}`);
}

/**
 * Jika value berupa string yang diawali dan diakhiri tanda kutip atau format JSON,
 * parse dengan JSON.parse (dalam try/catch) sampai menjadi nilai asli.
 */
function unwrapValue(raw) {
  let val = raw;
  while (typeof val === 'string') {
    const trimmed = val.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed === val) break;
        val = parsed;
      } catch {
        if (
          (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
          (trimmed.startsWith("'") && trimmed.endsWith("'"))
        ) {
          val = trimmed.slice(1, -1).trim();
        } else {
          break;
        }
      }
    } else {
      break;
    }
  }
  if (typeof val === 'string') {
    return val.trim();
  }
  return val;
}

function isValidUrl(urlStr) {
  if (typeof urlStr !== 'string' || !urlStr.trim()) return false;
  try {
    const u = new URL(urlStr.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

async function main() {
  if (!env.url || !env.key) {
    warn('NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY belum diisi.');
    warn('Snapshot lama dipakai apa adanya (kalau ada).');
    return;
  }

  const client = createClient(env.url, env.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    db: { schema: 'public' },
  });

  const withTimeout = (promise) =>
    Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS),
      ),
    ]);

  try {
    const [categories, services, bundles, portfolioItems, testimonials, siteSettings] =
      await withTimeout(
        Promise.all([
          client.from('categories').select('*').order('sort_order'),
          client.from('services').select('*, categories(name)').order('sort_order'),
          client.from('bundles').select('*').order('sort_order'),
          client.from('portfolio_items').select('*').order('sort_order'),
          client.from('testimonials').select('*').order('sort_order'),
          client.from('site_settings').select('*'),
        ]),
      );

    const errors = [
      categories.error,
      services.error,
      bundles.error,
      portfolioItems.error,
      testimonials.error,
      siteSettings.error,
    ].filter(Boolean);
    if (errors.length > 0) throw errors[0];

    const settings = {};
    for (const row of siteSettings.data ?? []) {
      const val = unwrapValue(row.value);
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed) {
          if (row.key === 'announcement') settings[row.key] = '';
          continue;
        }
      }
      if (row.key === 'siteUrl') {
        settings[row.key] = isValidUrl(val) ? val : 'https://namadomain.com';
        continue;
      }
      settings[row.key] = val;
    }

    const normalizedServices = (services.data ?? []).map((row) => ({
      id: row.id,
      category_id: row.category_id,
      category: row.categories?.name ?? '',
      name: row.name,
      description: row.description ?? '',
      priceType: row.price_type ?? 'fixed',
      price: row.price ?? 0,
      min: row.min_qty ?? 1,
      max: row.max_qty ?? 1,
      eta: row.eta ?? '',
      warranty: row.warranty ?? '',
      badges: row.badges ?? [],
      popular: row.popular ?? false,
      active: row.active ?? true,
      payment: row.payment ?? 'di awal',
      rules: row.rules ?? [],
      needsInfo: row.needs_info ?? '',
      processingHours: row.processing_hours ?? '',
      image: row.image_url ?? null,
      sort_order: row.sort_order ?? 0,
      updated_at: row.updated_at ?? null,
    }));

    const normalizedTestimonials = (testimonials.data ?? []).map((row) => ({
      name: row.name,
      role: row.role ?? '',
      quote: row.quote ?? '',
    }));
    settings.testimonials = normalizedTestimonials;

    const snapshot = {
      generatedAt: new Date().toISOString(),
      source: 'supabase',
      categories: (categories.data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description ?? '',
        sort_order: row.sort_order ?? 0,
        active: row.active ?? true,
      })),
      services: normalizedServices,
      bundles: (bundles.data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        description: row.description ?? '',
        price: row.price ?? 0,
        items: row.items ?? [],
        sort_order: row.sort_order ?? 0,
        active: row.active ?? true,
      })),
      portfolioItems: (portfolioItems.data ?? []).map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description ?? '',
        image_url: row.image_url ?? null,
        service_id: row.service_id ?? null,
        sort_order: row.sort_order ?? 0,
        active: row.active ?? true,
      })),
      testimonials: normalizedTestimonials,
      siteSettings: settings,
    };

    writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n');
    console.log(
      `[snapshot] ok — ${snapshot.categories.length} kategori, ${snapshot.services.length} layanan → src/data/snapshot.json`,
    );
  } catch (error) {
    warn(`Gagal mengambil data dari Supabase: ${error?.message ?? error}`);
    warn('Snapshot lama dipakai apa adanya; build tetap jalan.');
  }

  // Kalau file snapshot belum pernah ada sama sekali, buat yang kosong supaya
  // import JSON-nya nggak bikin build gagal. Lapisan data lalu pakai data
  // statis di src/data/ sebagai gantinya.
  if (!existsSync(SNAPSHOT_PATH)) {
    writeFileSync(
      SNAPSHOT_PATH,
      JSON.stringify(
        {
          generatedAt: null,
          source: 'static',
          categories: [],
          services: [],
          bundles: [],
          portfolioItems: [],
          testimonials: [],
          siteSettings: {},
        },
        null,
        2,
      ) + '\n',
    );
    warn('Belum ada snapshot — dibuat yang kosong. Data statis yang dipakai.');
  }
}

await main();
// Selalu keluar dengan status 0 supaya `npm run build` tidak pernah gagal
// karena Supabase tidak terjangkau.
process.exit(0);

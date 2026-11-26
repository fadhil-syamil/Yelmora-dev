'use client';

import { unwrapJsonValue } from '@/lib/data';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Snapshot } from '@/lib/data';

/**
 * Klien Supabase untuk browser.
 *
 * PENTING: hanya memakai PUBLISHABLE key (setara anon key). Key ini aman
 * ditaruh di frontend karena RLS yang membatasi data mana yang boleh dibaca.
 * Jangan pernah memakai service_role / secret key di sini.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let clientPromise: Promise<SupabaseClient> | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(url && key);
}

/**
 * Klien Supabase dimuat LAZY (import dinamis) — jadi library-nya tidak masuk
 * bundle awal dan baru diunduh setelah halaman tampil.Efeknya: LCP tetap cepat.
 */
export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (!url || !key) return null;
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        db: { schema: 'public' },
      }),
    );
  }
  return clientPromise;
}

/**
 * Ambil data terbaru dari Supabase. Kalau gagal (offline, RLS, project mati),
 * kembalikan null — pemanggil tetap menampilkan data snapshot.
 */
export async function fetchRemoteData(): Promise<Snapshot | null> {
  const supabase = await getSupabaseClient();
  if (!supabase) return null;

  const [categories, services, bundles, portfolioItems, testimonials, siteSettings] =
    await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('services').select('*, categories(name)').order('sort_order'),
      supabase.from('bundles').select('*').order('sort_order'),
      supabase.from('portfolio_items').select('*').order('sort_order'),
      supabase.from('testimonials').select('*').order('sort_order'),
      supabase.from('site_settings').select('*'),
    ]);

  const error =
    categories.error ||
    services.error ||
    bundles.error ||
    portfolioItems.error ||
    testimonials.error ||
    siteSettings.error;
  if (error) throw error;

  const settings: Record<string, unknown> = {};
  for (const row of siteSettings.data ?? []) {
    settings[row.key] = unwrapJsonValue(row.value);
  }

  const normalizedTestimonials = (testimonials.data ?? []).map((row) => ({
    name: row.name as string,
    role: (row.role ?? '') as string,
    quote: (row.quote ?? '') as string,
  }));
  settings.testimonials = normalizedTestimonials;

  return {
    generatedAt: new Date().toISOString(),
    source: 'supabase',
    categories: (categories.data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      description: (row.description ?? '') as string,
      sort_order: (row.sort_order ?? 0) as number,
      active: (row.active ?? true) as boolean,
    })),
    services: (services.data ?? []).map((row) => ({
      id: row.id as string,
      category_id: (row.category_id ?? null) as string | null,
      category: (row.categories?.name ?? '') as string,
      name: row.name as string,
      description: (row.description ?? '') as string,
      priceType: (row.price_type ?? 'fixed') as 'fixed' | 'per1000' | 'consult',
      price: (row.price ?? 0) as number,
      min: (row.min_qty ?? 1) as number,
      max: (row.max_qty ?? 1) as number,
      eta: (row.eta ?? '') as string,
      warranty: (row.warranty ?? '') as string,
      badges: (row.badges ?? []) as string[],
      popular: (row.popular ?? false) as boolean,
      active: (row.active ?? true) as boolean,
      payment: (row.payment ?? 'di awal') as string,
      rules: (row.rules ?? []) as string[],
      needsInfo: (row.needs_info ?? '') as string,
      processingHours: (row.processing_hours ?? '') as string,
      image: (row.image_url ?? null) as string | null,
      sort_order: (row.sort_order ?? 0) as number,
      updated_at: (row.updated_at ?? null) as string | null,
    })),
    bundles: (bundles.data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      description: (row.description ?? '') as string,
      price: (row.price ?? 0) as number,
      items: (row.items ?? []) as unknown[],
      sort_order: (row.sort_order ?? 0) as number,
      active: (row.active ?? true) as boolean,
    })),
    portfolioItems: (portfolioItems.data ?? []).map((row) => ({
      id: row.id as string,
      title: row.title as string,
      description: (row.description ?? '') as string,
      image_url: (row.image_url ?? null) as string | null,
      service_id: (row.service_id ?? null) as string | null,
      sort_order: (row.sort_order ?? 0) as number,
      active: (row.active ?? true) as boolean,
    })),
    testimonials: normalizedTestimonials,
    siteSettings: settings,
  };
}

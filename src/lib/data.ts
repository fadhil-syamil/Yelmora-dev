import { bundles as staticBundles, type Bundle } from '@/data/bundles';
import { services as staticServices, type Service } from '@/data/services';
import { site as staticSite, type SiteSection } from '@/data/site';
import snapshotJson from '@/data/snapshot.json';

/**
 * LAPISAN DATA — satu-satunya tempat website membaca data.
 *
 * Urutan sumber data:
 *   1. `src/data/snapshot.json` — hasil `npm run snapshot` (dari Supabase).
 *      Inilah yang dipakai untuk render pertama, jadi halaman tampil cepat
 *      tanpa nunggu Supabase dan tanpa layout shift.
 *   2. `src/data/services.ts` + `src/data/site.ts` — data statis, dipakai
 *      sebagai cadangan kalau snapshot belum ada / tidak bisa dibaca.
 *
 * Setelah halaman termuat, `DataProvider` mengambil data terbaru langsung dari
 * Supabase dan memperbarui tampilan. Bentuk datanya ke komponen tetap sama.
 */

export type { Service, SiteSection };
export type { Bundle };

export type SnapshotService = Omit<Service, 'image'> & {
  category_id?: string | null;
  payment?: string;
  rules?: string[];
  needs_info?: string;
  needsInfo?: string;
  processing_hours?: string;
  processingHours?: string;
  sort_order?: number;
  updated_at?: string | null;
  image?: string | null;
};

export type SnapshotBundle = {
  id: string;
  name: string;
  description?: string;
  price?: number;
  items?: unknown[];
  sort_order?: number;
  active?: boolean;
};

export type Snapshot = {
  generatedAt: string | null;
  source: string;
  categories: { id: string; name: string; description?: string; sort_order?: number; active?: boolean }[];
  services: SnapshotService[];
  bundles: SnapshotBundle[];
  portfolioItems: {
    id: string;
    title: string;
    description?: string;
    image_url?: string | null;
    service_id?: string | null;
    sort_order?: number;
    active?: boolean;
  }[];
  testimonials: { name: string; role: string; quote: string }[];
  siteSettings: Record<string, unknown>;
};

/** Bentuk data yang dipakai seluruh komponen (tidak berubah). */
export type AppSite = typeof staticSite;
export type AppData = { site: AppSite; services: Service[]; bundles: Bundle[] };

const snapshot = snapshotJson as unknown as Snapshot;

function toService(row: SnapshotService): Service {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    description: row.description ?? '',
    priceType: row.priceType ?? 'fixed',
    price: row.price ?? 0,
    min: row.min ?? 1,
    max: row.max ?? 1,
    eta: row.eta ?? '',
    warranty: row.warranty ?? '',
    badges: row.badges ?? [],
    popular: row.popular ?? false,
    active: row.active ?? true,
    payment: row.payment ?? 'di awal',
    rules: row.rules ?? [],
    needsInfo: row.needsInfo ?? row.needs_info ?? '',
    processingHours: row.processingHours ?? row.processing_hours ?? '',
    ...(row.image ? { image: row.image } : {}),
  };
}

function toBundle(row: SnapshotBundle): Bundle {
  const items = Array.isArray(row.items) ? row.items.map(String) : [];
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    price: row.price ?? 0,
    items,
    sortOrder: row.sort_order ?? 0,
    active: row.active ?? true,
  };
}

function isUsable(value: unknown): boolean {
  return value !== null && value !== undefined;
}

/**
 * Jika value berupa string yang diawali dan diakhiri tanda kutip atau format JSON,
 * parse dengan JSON.parse (dalam try/catch) sampai menjadi nilai asli.
 * Berlaku untuk string, array FAQ, objek garansi, dsb.
 */
export function unwrapJsonValue(raw: unknown): unknown {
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

/** Cek apakah sebuah string merupakan URL valid. */
export function isValidUrl(urlStr: unknown): boolean {
  if (typeof urlStr !== 'string' || !urlStr.trim()) return false;
  try {
    const u = new URL(urlStr.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Gabungkan pengaturan dari Supabase ke atas data statis.
 * Yang ada di Supabase menang; yang tidak ada tetap pakai nilai statis.
 */
export function mergeSite(base: AppSite, settings: Record<string, unknown>): AppSite {
  const next = { ...base } as AppSite & Record<string, unknown>;

  for (const [key, rawValue] of Object.entries(settings)) {
    if (!isUsable(rawValue)) continue;

    const value = unwrapJsonValue(rawValue);
    if (!isUsable(value)) continue;

    // Nilai string kosong ("" atau hanya spasi) dianggap tidak ada
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) {
        // announcement kosong = banner tidak tampil
        if (key === 'announcement') {
          next.announcement = '';
        }
        // field kosong lainnya jatuh ke nilai default di src/data/site.ts
        continue;
      }
    }

    if (key === 'sections' && Array.isArray(value)) {
      const sections = value as SiteSection[];
      next.sections = sections;
      next.nav = sections
        .filter((section) => section.nav !== false)
        .map((section) => ({ label: section.label, href: `#${section.id}` }));
      continue;
    }

    if (key === 'siteUrl') {
      if (isValidUrl(value)) {
        next.siteUrl = value as string;
      } else {
        next.siteUrl = isValidUrl(base.siteUrl) ? base.siteUrl : 'https://namadomain.com';
      }
      continue;
    }

    if (key in next) next[key] = value;
  }

  // Jaminan akhir: siteUrl selalu valid URL
  if (!isValidUrl(next.siteUrl)) {
    next.siteUrl = isValidUrl(base.siteUrl) ? base.siteUrl : 'https://namadomain.com';
  }

  return next as AppSite;
}

/** Ubah baris dari Supabase menjadi bentuk yang dipakai komponen. */
export function applyRemote(snap: Snapshot): AppData {
  const services = snap.services
    .filter((row) => row.active !== false)
    .map(toService);

  const bundles = (snap.bundles ?? [])
    .filter((row) => row.active !== false)
    .map(toBundle);

  const settings = { ...snap.siteSettings };
  if (!isUsable(settings.testimonials) && snap.testimonials?.length) {
    settings.testimonials = snap.testimonials;
  }

  return {
    site: mergeSite(staticSite, settings),
    services: services.length > 0 ? services : staticServices,
    bundles: bundles.length > 0 ? bundles : staticBundles,
  };
}

/**
 * Data untuk render pertama.
 * Dipakai di server (build) supaya HTML yang dikirim sudah berisi data.
 */
export function getInitialData(): AppData {
  try {
    if (snapshot?.services?.length > 0) {
      return applyRemote(snapshot);
    }
  } catch {
    // snapshot tidak bisa dibaca → pakai data statis
  }
  return { site: staticSite, services: staticServices, bundles: staticBundles };
}

/** Layanan yang tampil (active = true). */
export function selectActive(services: Service[]): Service[] {
  return services.filter((service) => service.active);
}

/** Paket hemat yang tampil (active = true). */
export function selectActiveBundles(bundles: Bundle[]): Bundle[] {
  return bundles
    .filter((bundle) => bundle.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/**
 * Penghematan paket: selisih antara total harga layanan penyusun (yang
 * aktif) dan harga paket. Kalau tidak bisa dihitung, 0.
 */
export function bundleSavings(bundle: Bundle, services: Service[]): number {
  const members = bundle.items
    .map((id) => services.find((service) => service.id === id))
    .filter((service): service is Service => Boolean(service && service.active));

  if (members.length === 0) return 0;

  const total = members.reduce((sum, service) => sum + service.price, 0);
  return Math.max(0, total - bundle.price);
}

/** Nama kategori unik, sesuai urutan layanan. */
export function selectCategories(services: Service[]): string[] {
  return [...new Set(selectActive(services).map((service) => service.category))];
}

/** Layanan yang ditandai populer (dipakai di panel harga hero). */
export function selectPopular(services: Service[]): Service[] {
  return selectActive(services).filter((service) => service.popular);
}

/** Data statis murni (dipakai kalau snapshot kosong). */
export function getStaticData(): AppData {
  return { site: staticSite, services: staticServices, bundles: staticBundles };
}

/** Kapan snapshot terakhir dibuat (untuk info di README / debug). */
export function getSnapshotInfo(): { generatedAt: string | null; source: string } {
  return {
    generatedAt: snapshot?.generatedAt ?? null,
    source: snapshot?.source ?? 'static',
  };
}

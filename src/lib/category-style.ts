import type { Service } from '@/data/services';

export type CategoryPattern = 'rise' | 'frame' | 'grid';

export type CategoryStyle = {
  /** Warna aksen (CSS variable dari design token). */
  accent: string;
  /** Pola kecil di sudut kartu. */
  pattern: CategoryPattern;
};

/**
 * Identitas tiap kategori: warna aksen + pola kecil.
 * Kategori yang belum punya entri di sini tetap dapat aksen (dari palet yang
 * sama), jadi kategori baru tidak perlu tambahan kode.
 */
const FIXED: Record<string, CategoryStyle> = {
  'Social Media Growth': { accent: 'var(--color-accent-growth)', pattern: 'rise' },
  'Jasa Edit Foto & Video': { accent: 'var(--color-accent-media)', pattern: 'frame' },
  'Lisensi Aplikasi': { accent: 'var(--color-accent-licence)', pattern: 'grid' },
};

const PALETTE: CategoryStyle[] = [
  { accent: 'var(--color-accent-growth)', pattern: 'rise' },
  { accent: 'var(--color-accent-media)', pattern: 'frame' },
  { accent: 'var(--color-accent-licence)', pattern: 'grid' },
];

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function categoryStyle(category: string): CategoryStyle {
  return FIXED[category] ?? PALETTE[hash(category) % PALETTE.length];
}

/** True kalau layanan ini punya thumbnail (field image di services.ts). */
export function hasThumbnail(service: Service): boolean {
  return typeof service.image === 'string' && service.image.trim().length > 0;
}

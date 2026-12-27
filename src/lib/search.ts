import type { Service } from '@/data/services';

/**
 * Normalisasi teks untuk pencarian.
 *
 * Menghapus huruf besar-kecil, aksen (é → e), dan spasi berlebih, supaya
 * "Cafe" tetap ketemu walau diketik "café" atau "CAFE ".
 */
export function normalizeSearch(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Apakah layanan cocok dengan kata kunci pencarian.
 * Yang dicocokkan: nama, deskripsi, dan kategori.
 */
export function serviceMatches(service: Service, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;

  const haystack = normalizeSearch(
    `${service.name} ${service.description} ${service.category}`,
  );
  return haystack.includes(normalizedQuery);
}

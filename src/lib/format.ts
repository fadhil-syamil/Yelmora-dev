import type { Service } from '@/data/services';

/** Bentuk minimum yang dipakai helper format ini. */
type QuantityShape = { priceType: Service['priceType']; max: number };
type RangeShape = { priceType: Service['priceType']; min: number; max: number };

export const formatIDR = (value: number) =>
  `Rp ${Math.round(value).toLocaleString('id-ID')}`;

/** Satuan harga yang tampil di kartu layanan. */
export function unitLabel(service: QuantityShape): string {
  if (service.priceType === 'consult') return '';
  if (service.priceType === 'per1000') return 'per 1.000 unit';
  return service.max > 1 ? 'per unit' : 'per pesanan';
}

/** Label kolom jumlah di form/kartu. */
export function qtyLabel(service: QuantityShape): string {
  if (service.priceType === 'consult') return '';
  if (service.priceType === 'per1000') return 'Jumlah pesanan (unit)';
  return service.max > 1 ? 'Jumlah pesanan' : '';
}

/** True kalau layanan ini butuh input jumlah (consult tidak butuh). */
export function needsQuantity(service: QuantityShape): boolean {
  if (service.priceType === 'consult') return false;
  return service.priceType === 'per1000' || service.max > 1;
}

/** Ringkasan jumlah untuk pesan WhatsApp. */
export function qtySummary(service: QuantityShape, qty: number): string {
  if (service.priceType === 'consult') return 'Konsultasi';
  if (service.priceType === 'per1000') {
    return `${qty.toLocaleString('id-ID')} unit`;
  }
  if (service.max > 1) return `${qty} unit`;
  return '1 paket/pesanan';
}

/**
 * Pilihan cepat jumlah pesanan. Dihitung dari rentang min/max layanan
 * supaya tidak pernah memunculkan tombol yang semuanya di luar jangkauan.
 */
export function quickAmounts(service: RangeShape): number[] {
  const { min, max } = service;
  if (max <= min) return [];

  const step =
    service.priceType === 'per1000' ? (min >= 1000 ? 1000 : min >= 100 ? 100 : 1) : 1;
  const multipliers = service.priceType === 'per1000' ? [1, 10, 50] : [1, 5, 10];

  const picks: number[] = [];
  for (const multiplier of multipliers) {
    const value = step * multiplier;
    if (value >= min && value <= max && !picks.includes(value)) picks.push(value);
  }

  if (picks.length === 0) {
    for (const value of [min, Math.round((min + max) / 2), max]) {
      if (value >= min && value <= max && !picks.includes(value)) picks.push(value);
    }
  }

  return picks.slice(0, 3);
}

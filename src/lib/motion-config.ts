/**
 * SATU FILE untuk semua durasi & easing animasi.
 *
 * Kalau mau mengubah rasa animasi seluruh situs, ubah di sini saja —
 * nggak perlu nyentuh komponen satu per satu.
 *
 * Semua durasi dalam detik, semua dalam rentang 0,4–0,8 detik
 * (kecuali transisi GSAP yang memakai satuan detik juga).
 */

export const anim = {
  /** Durasi (detik). */
  duration: {
    /** hover, tombol, feedback cepat */
    fast: 0.4,
    /** Reveal, masuk-keluar, transisi umum */
    base: 0.55,
    /** aksen besar: hero, marquee */
    slow: 0.75,
  },

  /**
   * Easing. Nilai `motion` adalah cubic-bezier (dipakai Motion),
   * nilai `gsap` adalah padanan terdekatnya (dipakai GSAP).
   */
  ease: {
    /** default — gerak masuk & keluar */
    motion: [0.22, 0.61, 0.36, 1] as [number, number, number, number],
    gsap: 'power3.out',
    /** masuk dari bawah — sedikit lebih "pop" */
    motionEnter: [0.16, 1, 0.3, 1] as [number, number, number, number],
    gsapEnter: 'power4.out',
    /** keluar */
    motionExit: [0.4, 0, 1, 1] as [number, number, number, number],
  },

  /** Jeda antar anak elemen (detik). */
  stagger: 0.06,

  /** Pegas untuk hover kartu (dipakai Motion). */
  spring: { type: 'spring' as const, stiffness: 320, damping: 26, mass: 0.6 },

  /** Carauskan (Lenis). */
  scroll: {
    /** Durasi fade in Lenis (detik). */
    lenisDuration: 0.55,
    /** Fungsi easing Lenis. */
    lenisEase: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    /** Jarak tambahan di bawah header sticky (px). */
    headerGap: 20,
  },
};

/** Offset tinggi header sticky + jarak, dipakai semua scroll ke section. */
export function headerOffset(): number {
  if (typeof document === 'undefined') return 92;
  const header = document.querySelector('header');
  const height = header?.offsetHeight ?? 72;
  return height + anim.scroll.headerGap;
}

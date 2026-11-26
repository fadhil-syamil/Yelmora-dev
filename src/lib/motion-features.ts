import { domMax } from 'motion/react';

/**
 * Fitur Motion yang dimuat asynchronous (LazyMotion).
 * `domMax` dipakai karena kita butuh animasi layout (filter kategori).
 * Dipisah di file sendiri supaya bundle awal tetap kecil — file ini
 * cuma diunduh saat MotionProvider menanyakan fiturnya.
 */
export default domMax;

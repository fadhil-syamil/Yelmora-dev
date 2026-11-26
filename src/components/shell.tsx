import type { ReactNode } from 'react';

/**
 * Wadah konten standar. Padding kanan lebih besar di layar lebar supaya
 * ada ruang untuk sidebar scroll-spy di tepi kanan tanpa menimpa konten.
 */
export function Shell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 lg:pr-20 ${className}`}>{children}</div>
  );
}

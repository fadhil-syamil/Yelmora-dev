'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { scrollToSection } from '@/lib/smooth-scroll';

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
};

/**
 * Link anchor yang scroll-nya lewat Lenis (smooth), dengan offset tinggi
 * header sticky. URL hash tetap ikut terupdate.
 */
export function AnchorLink({ href, children, onClick, ...rest }: Props) {
  const id = href.startsWith('#') ? href.slice(1) : '';

  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (!id) return;
        event.preventDefault();
        scrollToSection(id);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

'use client';

import { useRef, useState, type MouseEvent } from 'react';
import { useSite } from '@/components/data-provider';
import { useGsapScope } from '@/lib/use-gsap';
import { scrollToSection } from '@/lib/smooth-scroll';

/**
 * Sidebar scroll-spy:
 *  - Desktop (>= 1024px): navigasi vertikal di tepi KANAN layar. Garis di
 *    belakang titik-titik terisi sesuai progres scroll yang sebenarnya.
 *  - Mobile (< 1024px): progress bar tipis 2px di paling atas layar.
 *
 * Daftar section dibaca dari site.sections (satu sumber data).
 * Sumber progres = ScrollTrigger, jadi sinkron dengan smooth scroll Lenis.
 */
export function ScrollSpy() {
  const site = useSite();
  const sections = site.sections;
  const [activeId, setActiveId] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const fillRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  // Sumber progres = ScrollTrigger, jadi sinkron dengan smooth scroll Lenis.
  const scope = useGsapScope<HTMLElement>(({ ScrollTrigger }) => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const count = elements.length;
    const triggers: ScrollTrigger[] = [];

    const activate = (el: HTMLElement) => {
      setActiveId(el.id);
      setTheme(el.dataset.theme === 'light' ? 'light' : 'dark');
    };

    elements.forEach((el, index) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => activate(el),
          onEnterBack: () => activate(el),
          onUpdate: (self) => {
            if (!fillRef.current) return;
            // Garis bergerak dari titik aktif ke titik berikutnya.
            const fraction = Math.min(1, Math.max(0, (index + self.progress) / (count - 1)));
            fillRef.current.style.transform = `translateX(-50%) scaleY(${fraction})`;
          },
        }),
      );
    });

    // Progres keseluruhan halaman untuk progress bar mobile.
    triggers.push(
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          if (!barRef.current) return;
          barRef.current.style.transform = `scaleX(${self.progress})`;
        },
      }),
    );

    return () => {
      triggers.forEach((trigger) => trigger.kill());
    };
  });

  const goTo = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!document.getElementById(id)) return;
    event.preventDefault();
    // Scroll halus lewat Lenis (atau scroll bawaan kalau Lenis nonaktif).
    scrollToSection(id);
    setActiveId(id);
  };

  const dark = theme === 'dark';

  return (
    <>
      {/* ---------- Mobile: progress bar tipis di paling atas ---------- */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] lg:hidden">
        <span
          ref={barRef}
          className="block h-full w-full origin-left"
          style={{
            backgroundImage: 'linear-gradient(90deg, #021D45 0%, #0767C4 55%, #07DDF7 100%)',
          }}
        />
      </div>

      {/* ---------- Desktop: sidebar di tepi kanan ---------- */}
      <nav
        ref={scope}
        aria-label="Navigasi section halaman"
        className={`fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block ${dark ? 'on-navy' : ''}`}
      >
        <ol className="relative h-48 w-6">
          {/* garis track */}
          <span
            aria-hidden
            className={`absolute inset-y-0 left-1/2 w-px -translate-x-1/2 ${dark ? 'bg-on-navy/25' : 'bg-navy-900/25'}`}
          />
          {/* garis terisi = progres scroll sebenarnya (diatur lewat ref,
              bukan style prop, supaya tidak ditimpa render React) */}
          <span
            ref={fillRef}
            aria-hidden
            className={`absolute inset-y-0 left-1/2 w-px origin-top ${dark ? 'bg-cyan-300' : 'bg-blue-600'}`}
          />

          {sections.map((section, index) => {
            const active = activeId === section.id;
            const last = sections.length - 1;
            return (
              <li
                key={section.id}
                className="absolute left-1/2 -translate-x-1/2"
                style={{ top: `calc(${last > 0 ? (index / last) * 100 : 50}% - 5px)` }}
              >
                <a
                  href={`#${section.id}`}
                  onClick={(event) => goTo(event, section.id)}
                  aria-current={active ? 'location' : undefined}
                  className="group flex h-2.5 w-2.5 items-center justify-center"
                >
                  <span
                    aria-hidden
                    className={`block rounded-full transition-all duration-200 ${
                      active
                        ? dark
                          ? 'h-2.5 w-2.5 bg-cyan-300 ring-4 ring-cyan-300/20'
                          : 'h-2.5 w-2.5 bg-blue-600 ring-4 ring-blue-600/15'
                        : dark
                          ? 'h-2 w-2 bg-on-navy-faint group-hover:bg-on-navy group-hover:ring-4 group-hover:ring-on-navy/15'
                          : 'h-2 w-2 bg-navy-700/55 group-hover:bg-navy-900 group-hover:ring-4 group-hover:ring-navy-900/10'
                    }`}
                  />
                  <span
                    className={`pointer-events-none absolute right-full mr-3 rounded-md px-2.5 py-1 text-[0.75rem] font-medium whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                      dark
                        ? 'bg-navy-900 text-on-navy ring-1 ring-on-navy/15'
                        : 'bg-white text-ink-900 ring-1 ring-line-300'
                    }`}
                  >
                    {section.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

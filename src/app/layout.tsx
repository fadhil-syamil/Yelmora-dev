import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { MotionProvider } from '@/components/motion-provider';
import { SmoothScrollProvider } from '@/components/smooth-scroll-provider';
import { getInitialData } from '@/lib/data';
import './globals.css';

const bricolage = localFont({
  src: '../fonts/BricolageGrotesque-Variable.woff2',
  variable: '--font-bricolage',
  weight: '400 800',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

const instrument = localFont({
  src: '../fonts/InstrumentSans-Variable.woff2',
  variable: '--font-instrument',
  weight: '400 700',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

/** Serif italic — dipakai untuk satu kata aksen di tiap judul section. */
const instrumentSerif = localFont({
  src: '../fonts/InstrumentSerif-Italic.woff2',
  variable: '--font-instrument-serif',
  weight: '400',
  style: 'italic',
  display: 'swap',
  fallback: ['ui-serif', 'Georgia', 'serif'],
});

const { site } = getInitialData();

function toSafeUrl(urlStr: string): URL {
  try {
    return new URL(urlStr);
  } catch {
    return new URL('https://namadomain.com');
  }
}

export const metadata: Metadata = {
  metadataBase: toSafeUrl(site.siteUrl),
  title: {
    default: `${site.brand} — ${site.tagline}`,
    template: `%s | ${site.brand}`,
  },
  description: site.description,
  applicationName: site.brand,
  generator: 'Next.js',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: site.siteUrl,
    siteName: site.brand,
    title: `${site.brand} — ${site.tagline}`,
    description: site.description,
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: `${site.brand} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.brand} — ${site.tagline}`,
    description: site.description,
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#021d45',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${bricolage.variable} ${instrument.variable} ${instrumentSerif.variable} antialiased`}>
        {/* Menandai bahwa JS aktif, dipakai CSS untuk animasi reveal.
            Kalau observer reveal tidak sempat jalan, class `no-reveal` dipasang
            supaya semua konten tetap terlihat. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');" +
              "window.__revealTimer=setTimeout(function(){" +
              "if(!window.__revealReady||!window.__motionReady){document.documentElement.classList.add('no-reveal');}" +
              "},2500);",
          }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-md focus:bg-navy-950 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-on-navy"
        >
          Lompat ke konten
        </a>
        {/* Motif huruf Y di hero jadi elemen LCP (gambar dekoratif besar),
            jadi dimuat lebih awal supaya tidak menghambat render. */}
        <link rel="preload" as="image" href="/logo-full-light.png" fetchPriority="high" />

        {/* MotionProvider membungkus seluruh isi halaman supaya komponen `m`
            di dalam bisa memakai fitur Motion (LazyMotion). */}
        <MotionProvider>{children}</MotionProvider>
        <SmoothScrollProvider />
      </body>
    </html>
  );
}

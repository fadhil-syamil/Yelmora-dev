import { BundlesSection } from '@/components/bundles-section';
import { CtaBand } from '@/components/cta-band';
import { DataProvider } from '@/components/data-provider';
import { Faq } from '@/components/faq';
import { Hero } from '@/components/hero';
import { Marquee } from '@/components/marquee';
import { OrderSteps } from '@/components/order-steps';
import { RevealObserver } from '@/components/reveal';
import { ScrollSpy } from '@/components/scroll-spy';
import { ServicesSection } from '@/components/services-section';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Testimonials } from '@/components/testimonials';
import { TrackOrderProvider } from '@/components/track-order';
import { Warranty } from '@/components/warranty';
import { getInitialData } from '@/lib/data';

export default function Home() {
  // Render pertama memakai data dari snapshot (hasil npm run snapshot).
  // Setelah halaman termuat, DataProvider mengambil data terbaru dari Supabase.
  const { site, services, bundles } = getInitialData();

  return (
    <DataProvider initialSite={site} initialServices={services} initialBundles={bundles}>
      <TrackOrderProvider>
        <SiteHeader />
        <main id="main">
          <Hero />
          <Marquee />
          <ServicesSection />
          <BundlesSection />
          <OrderSteps />
          <Warranty />
          <Faq />
          <Testimonials />
          <CtaBand />
        </main>
        <SiteFooter />
      </TrackOrderProvider>
      <ScrollSpy />
      <RevealObserver />
    </DataProvider>
  );
}

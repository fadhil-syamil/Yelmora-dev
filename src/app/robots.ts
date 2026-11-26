import type { MetadataRoute } from 'next';
import { getInitialData } from '@/lib/data';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const { site } = getInitialData();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${site.siteUrl}/sitemap.xml`,
  };
}

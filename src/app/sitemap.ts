import type { MetadataRoute } from 'next';
import { getInitialData } from '@/lib/data';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const { site } = getInitialData();

  return [
    {
      url: site.siteUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}

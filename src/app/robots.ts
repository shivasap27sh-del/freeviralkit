import type { MetadataRoute } from 'next';
import { buildAbsoluteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/_next/static/'],
        disallow: ['/api/'],
      },
      // Block high-volume SEO harvesters and low-value scrapers observed in Vercel telemetry while keeping search and AI answer engines allowed.
      {
        userAgent: [
          'ShapBot',
          'DataForSeoBot',
          'Barkrowler',
          'SpiderLing',
          'Sogou web spider',
          'BacklinkInventoryBot',
          'tphotobot',
          'KeenableBot',
        ],
        disallow: ['/'],
      },
    ],
    sitemap: buildAbsoluteUrl('/sitemap.xml'),
  };
}

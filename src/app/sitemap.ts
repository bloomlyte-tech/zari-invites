import type { MetadataRoute } from 'next';
import { SHOWCASE_DEMOS } from '@/lib/demos/showcase-demos';
import { getSiteUrl } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/templates`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${siteUrl}/plans`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/concierge`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/demo`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
  ];

  const showcaseRoutes: MetadataRoute.Sitemap = SHOWCASE_DEMOS.map((demo) => ({
    url: `${siteUrl}/demo/${demo.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...showcaseRoutes];
}

import type { MetadataRoute } from 'next';
import { THEME_REGISTRY } from '@/lib/themes/registry';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com').replace(
    /\/+$/,
    ''
  );
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/plans`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/demo`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${siteUrl}/concierge`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
  ];

  const demoRoutes: MetadataRoute.Sitemap = THEME_REGISTRY.map((theme) => ({
    url: `${siteUrl}/demo/${theme.id}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticRoutes, ...demoRoutes];
}

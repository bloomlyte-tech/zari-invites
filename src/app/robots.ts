import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com').replace(
    /\/+$/,
    ''
  );

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/plans', '/demo', '/concierge', '/i/'],
        disallow: ['/admin', '/dashboard', '/api'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

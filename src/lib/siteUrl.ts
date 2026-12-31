/**
 * Resolves the canonical public origin safely across Vercel Production,
 * Vercel Preview deployments, custom domains, and local development.
 */
export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '') ||
    'http://localhost:3000';

  return raw.replace(/\/+$/, '');
}

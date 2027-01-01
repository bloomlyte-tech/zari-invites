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
    (typeof window !== 'undefined' ? window.location.origin : '') ||
    'http://localhost:3000';

  return raw.replace(/\/+$/, '');
}

/**
 * Client-safe display origin helper (BUG-19):
 * Uses NEXT_PUBLIC_SITE_URL when set, falling back to window.location.origin
 * so an unattached custom domain is never leaked in UI previews.
 */
export function getDisplayOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return getSiteUrl();
}

export function getDisplayHost(): string {
  return getDisplayOrigin().replace(/^https?:\/\//i, '');
}

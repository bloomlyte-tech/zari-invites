import Link from 'next/link';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export default function NotFound() {
  return (
    <main
      className="flex min-h-[100dvh] flex-col items-center justify-center px-6 py-16 text-center"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="absolute end-6 top-6">
        <PortalThemeToggle />
      </div>

      <div
        className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border p-10 shadow-xl"
        style={{
          backgroundColor: 'var(--portal-surface)',
          borderColor: 'var(--portal-border)',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/zari-logo-black.svg"
          alt="Zari"
          className="zari-logo-for-dark h-16 w-auto"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/zari-logo-light.svg"
          alt="Zari"
          className="zari-logo-for-light h-16 w-auto"
        />

        <div className="flex flex-col gap-2">
          <p
            className="text-[11px] font-medium uppercase tracking-[0.26em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            404 · Page Not Found
          </p>
          <h1 className="font-serif text-3xl font-medium">This Invitation Has Moved</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
            The link you opened may be unpublished, expired, or mistyped. Explore our themes or
            return home to craft your own.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:flex-row">
          <Link
            href="/"
            className="zari-btn-primary inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border px-5 text-xs font-medium uppercase tracking-[0.16em]"
          >
            Return Home
          </Link>
          <Link
            href="/demo"
            className="zari-btn-secondary inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full border px-5 text-xs font-medium uppercase tracking-[0.16em]"
          >
            Explore Demos
          </Link>
        </div>
      </div>
    </main>
  );
}

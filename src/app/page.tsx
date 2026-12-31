import Image from 'next/image';
import Link from 'next/link';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export default function HomePage() {
  return (
    <main
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-x-clip px-6 py-16 text-center transition-colors"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-sm border"
        style={{ borderColor: 'var(--portal-border)' }}
      />

      <div className="absolute end-6 top-6 z-20">
        <PortalThemeToggle />
      </div>

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center gap-8">
        {/* Zero-flicker Dark/Light brand logo pair */}
        <div className="relative flex items-center justify-center">
          <Image
            src="/brand/zari-logo-black.svg"
            alt="Zari — Bloomlite Technologies"
            width={320}
            height={320}
            priority
            unoptimized
            className="zari-logo-for-dark h-auto w-60 select-none rounded-2xl sm:w-80"
          />
          <Image
            src="/brand/zari-logo-light.svg"
            alt="Zari — Bloomlite Technologies"
            width={320}
            height={320}
            priority
            unoptimized
            className="zari-logo-for-light h-auto w-60 select-none sm:w-80"
          />
        </div>

        <div className="flex flex-col items-center gap-3">
          <p
            className="font-serif text-xl font-medium tracking-wide sm:text-2xl"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            Interactive Digital Invitations Crafted for Every Culture
          </p>
          <p
            className="text-[11px] font-medium uppercase tracking-[0.22em]"
            style={{ color: 'var(--portal-ink-muted)' }}
          >
            Bloomlite Technologies · zari.bloomlite.com
          </p>
        </div>

        <nav
          aria-label="Primary actions"
          className="flex flex-wrap items-center justify-center gap-4 pt-2"
        >
          <Link
            href="/demo"
            className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border px-7 text-xs font-medium uppercase tracking-[0.18em] transition-colors"
          >
            Explore Demos
          </Link>
          <Link
            href="/create"
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border px-7 text-xs font-medium uppercase tracking-[0.18em] transition-colors"
          >
            Create Invitation
          </Link>
        </nav>

        <p
          className="pt-8 text-[10px] font-medium uppercase tracking-[0.2em]"
          style={{ color: 'var(--portal-ink-muted)' }}
        >
          @zari_invites · 6 Languages · RTL Ready · Global Timezones
        </p>
      </div>
    </main>
  );
}

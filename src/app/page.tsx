import Image from 'next/image';
import Link from 'next/link';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export default function HomePage() {
  return (
    <main
      className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-x-clip px-6 py-16 text-center"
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
        <Image
          src="/brand/zari-logo.svg"
          alt="Zari — Bloomlite Technologies"
          width={320}
          height={320}
          priority
          unoptimized
          className="h-auto w-60 select-none sm:w-80"
        />

        <div className="flex flex-col items-center gap-3">
          <p
            className="font-serif text-xl font-normal tracking-wide sm:text-2xl"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            Interactive Digital Invitations Crafted for Every Culture
          </p>
          <p
            className="text-[11px] uppercase tracking-[0.22em]"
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
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C8A24A] bg-[#C8A24A] px-7 text-xs font-medium uppercase tracking-[0.18em] text-[#0B0B0C] transition-opacity hover:opacity-90"
          >
            Explore Demos
          </Link>
          <Link
            href="/create"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border px-7 text-xs font-medium uppercase tracking-[0.18em] transition-colors hover:bg-[#C8A24A]/10"
            style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
          >
            Create Invitation
          </Link>
        </nav>

        <p
          className="pt-8 text-[10px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--portal-ink-muted)' }}
        >
          @zari_invites · 6 Languages · RTL Ready · Global Timezones
        </p>
      </div>
    </main>
  );
}

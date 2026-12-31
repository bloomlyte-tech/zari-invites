import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Globe, Sparkles } from 'lucide-react';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export const metadata = {
  title: 'Explore Themes — Zari Invitations',
  description: 'Preview all 6 multicultural interactive invitation themes and 4 tactile opening rituals.',
};

export default function DemoGalleryPage() {
  return (
    <main
      className="min-h-[100dvh] px-5 py-8 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--portal-border)' }}>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <Image
              src="/brand/zari-logo-black.svg"
              alt="Zari"
              width={32}
              height={32}
              unoptimized
              className="zari-logo-for-dark h-8 w-8 rounded-md"
            />
            <Image
              src="/brand/zari-logo-light.svg"
              alt="Zari"
              width={32}
              height={32}
              unoptimized
              className="zari-logo-for-light h-8 w-8"
            />
            <span>Zari</span>
          </Link>
          <PortalThemeToggle />
        </header>

        <section className="mb-10 text-center">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.24em]" style={{ color: 'var(--portal-accent)' }}>
            Interactive Showcase
          </p>
          <h1 className="font-serif text-4xl font-medium sm:text-5xl">
            Six Multicultural Editions
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
            Tap any card to experience its tactile opening ritual, live timezone countdown, 6-language switcher (including RTL Urdu), and stationery RSVP.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {THEME_REGISTRY.map((theme) => (
            <Link
              key={theme.id}
              href={`/demo/${theme.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border transition-transform duration-300 hover:-translate-y-1"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-surface)',
              }}
            >
              {/* Tactile theme swatch preview */}
              <div
                className="relative flex h-44 flex-col items-center justify-center gap-2 p-6 text-center"
                style={{
                  backgroundColor: theme.palette.surface,
                  color: theme.palette.ink,
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-sm border"
                  style={{ borderColor: theme.palette.accentSoft }}
                />
                <span
                  className="font-sans text-[10px] font-medium uppercase tracking-[0.22em]"
                  style={{ color: theme.palette.accent }}
                >
                  {theme.motifLabel}
                </span>
                <h2 className="font-serif text-2xl font-medium">{theme.name}</h2>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.palette.doorPrimary }} />
                  <span className="h-3 w-3 rounded-full border border-white/20" style={{ backgroundColor: theme.palette.accent }} />
                  <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: theme.palette.sealBg }} />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                  {theme.subtitle}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.14em]">
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--portal-accent)' }}>
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {theme.defaultOpening.replace('-', ' ')}
                  </span>
                  {theme.rtlReady && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5"
                      style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-ink-muted)' }}
                    >
                      <Globe className="h-3 w-3" aria-hidden="true" />
                      RTL Ready
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

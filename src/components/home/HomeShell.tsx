'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Palette, Share2, Sparkles } from 'lucide-react';
import { type TranslationKey } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { CuratedCardDeck } from '@/components/home/CuratedCardDeck';
import { ReshamScrollDivider } from '@/components/home/ReshamScrollDivider';
import { SiteFooter } from '@/components/SiteFooter';
import { SHOWCASE_DEMOS } from '@/lib/demos/showcase-demos';
import { THEME_MAP, THEME_REGISTRY, type TemplateTier } from '@/lib/themes/registry';

interface HomeShellProps {
  uiConfig?: PortalUiConfig;
}

const TAGLINE_KEYS: readonly TranslationKey[] = [
  'tagline1',
  'tagline2',
  'tagline3',
  'tagline4',
  'tagline5',
  'tagline6',
  'tagline7',
  'tagline8',
  'tagline9',
  'tagline10',
];

/** 5 Signature Edition cards spanning Islamic, Christian, Hindu, Sikh & Modern */
const SIGNATURE_THEME_IDS = [
  'gulbahar-velvet-seal',
  'cathedral-stained-glass',
  'rajputana-jharokha',
  'golden-phulkari',
  'velvet-noir-soiree',
] as const;

/** Sparse upward-drifting micro-sparkles strictly behind the hero plaque (CR-33A) */
const HERO_SPARKLES = [
  { left: '16%', top: '34%', size: 2.5, dur: '6.2s', delay: '0s' },
  { left: '26%', top: '62%', size: 2, dur: '7.4s', delay: '1.2s' },
  { left: '34%', top: '28%', size: 3, dur: '6.8s', delay: '2.1s' },
  { left: '42%', top: '70%', size: 2, dur: '5.8s', delay: '0.6s' },
  { left: '54%', top: '22%', size: 2.5, dur: '7.1s', delay: '1.8s' },
  { left: '62%', top: '64%', size: 2, dur: '6.4s', delay: '0.9s' },
  { left: '70%', top: '30%', size: 3, dur: '7.6s', delay: '2.4s' },
  { left: '78%', top: '58%', size: 2, dur: '6.0s', delay: '1.5s' },
  { left: '84%', top: '38%', size: 2.5, dur: '6.9s', delay: '0.3s' },
  { left: '22%', top: '48%', size: 1.8, dur: '8.0s', delay: '2.8s' },
  { left: '74%', top: '46%', size: 1.8, dur: '7.2s', delay: '1.1s' },
];

const TAGLINE_STORAGE_KEY = 'zari_tagline_idx';
let cachedVisitTaglineIdx: number | null = null;

function subscribeNoop() {
  return () => {};
}

function getVisitTaglineIndex(): number {
  if (cachedVisitTaglineIdx !== null) return cachedVisitTaglineIdx;
  try {
    const raw = window.localStorage.getItem(TAGLINE_STORAGE_KEY);
    const prev = raw !== null ? Number.parseInt(raw, 10) : -1;
    const next = Number.isFinite(prev) && prev >= 0 ? (prev + 1) % TAGLINE_KEYS.length : 0;
    window.localStorage.setItem(TAGLINE_STORAGE_KEY, String(next));
    cachedVisitTaglineIdx = next;
    return next;
  } catch {
    cachedVisitTaglineIdx = 0;
    return 0;
  }
}

function getTierDotColor(tier: TemplateTier): string {
  if (tier === 'concierge') return '#F2D88F';
  if (tier === 'royal') return '#C8A24A';
  return '#FAF6F0';
}

export function HomeShell({ uiConfig = DEFAULT_PORTAL_UI_CONFIG }: HomeShellProps) {
  const { dir, t } = useLanguage();
  const { brand } = uiConfig;
  const taglineIdx = useSyncExternalStore(subscribeNoop, getVisitTaglineIndex, () => 0);

  const signatureThemes = SIGNATURE_THEME_IDS.map((id) => THEME_MAP[id]).filter(Boolean);
  const totalCount = THEME_REGISTRY.length;

  return (
    <div
      dir="ltr"
      className="min-h-[100dvh] transition-colors"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <PortalHeader uiConfig={uiConfig} />

      {/* ── Above-the-Fold Luxury Hero ─────────────────────────────────────── */}
      <section className="relative flex flex-col items-center justify-center overflow-hidden px-5 pb-8 pt-10 text-center sm:pt-14">
        {/* Sparse upward-drifting micro-sparkles strictly behind plaque */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto h-72 max-w-2xl overflow-hidden"
        >
          {HERO_SPARKLES.map((s, i) => (
            <span
              key={i}
              className="zari-sparkle-dot absolute rounded-full bg-[#F2D88F]"
              style={
                {
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  '--sparkle-dur': s.dur,
                  '--sparkle-delay': s.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="relative z-10 flex w-full max-w-2xl flex-col items-center gap-4">
          <ZariBrandMark brand={brand} variant="hero" />

          <h1
            dir={dir}
            className="flex min-h-[3.2em] items-center justify-center font-serif text-3xl font-medium leading-[1.15] tracking-wide transition-opacity duration-500 sm:min-h-[2.4em] sm:text-5xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {t(TAGLINE_KEYS[taglineIdx])}
          </h1>

          <p dir={dir} className="max-w-xl text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t('heroSubtitle').replace(/\b\d+\b/, String(totalCount))}
          </p>

          {/* CR-33A CTA Hierarchy: Solid Antique Gold primary + quiet outlined secondary */}
          <nav
            aria-label="Primary actions"
            className="flex flex-wrap items-center justify-center gap-2.5 pt-2"
          >
            <Link
              href="/create"
              className="zari-gold-cta inline-flex min-h-[46px] touch-manipulation items-center justify-center gap-1.5 rounded-full px-6 text-[11px] font-semibold uppercase tracking-[0.16em] active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('createInvitation')}</span>
            </Link>
            <Link
              href="/themes"
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-full border bg-transparent px-5 text-[11px] font-medium uppercase tracking-[0.15em] transition-colors hover:opacity-85"
              style={{
                borderColor: 'var(--accent-gold)',
                color: 'var(--portal-accent-strong)',
              }}
            >
              {t('exploreThemes')}
            </Link>
            <Link
              href="/plans"
              className="inline-flex min-h-[44px] touch-manipulation items-center justify-center rounded-full border bg-transparent px-5 text-[11px] font-medium uppercase tracking-[0.15em] transition-colors hover:opacity-85"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {t('viewPlans')}
            </Link>
          </nav>
        </div>
      </section>

      {/* ── Jewel-Accented Live Demo Chips ────────────────────────────────── */}
      <section aria-label="Try a live demo" className="mx-auto w-full max-w-6xl px-4 pb-2 pt-3 sm:px-8">
        <div className="mb-3 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: 'var(--accent-gold)' }}>
            {t('tryLiveDemo')}
          </span>
        </div>
        <div className="relative">
          <div className="flex gap-2 overflow-x-auto pb-2 pr-12 [scrollbar-width:none] sm:flex-wrap sm:justify-center sm:pr-0 [&::-webkit-scrollbar]:hidden">
            {SHOWCASE_DEMOS.map((demo) => {
              const tmplTier = THEME_MAP[demo.templateId]?.requiredTier ?? 'royal';
              return (
                <Link
                  key={demo.slug}
                  href={`/demo/${demo.slug}`}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[11px] font-medium transition-colors hover:opacity-90"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full shadow-[0_0_8px_rgba(200,162,74,0.65)]"
                    style={{ backgroundColor: getTierDotColor(tmplTier) }}
                  />
                  <span style={{ color: 'var(--portal-accent-strong)' }}>{demo.city}</span>
                  <span className="opacity-35">·</span>
                  <span>{demo.label}</span>
                </Link>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:hidden"
            style={{
              background: 'linear-gradient(to left, var(--bg-canvas) 14%, transparent 100%)',
            }}
          />
        </div>
      </section>

      <ReshamScrollDivider />

      {/* ── 1. Signature Editions Fanned Card Deck (CR-60) ────────────────── */}
      <section className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-4 sm:px-8">
        <div className="mb-5 flex flex-col items-center gap-1.5 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em]" style={{ color: 'var(--accent-gold)' }}>
            {t('curatedCollection')}
          </p>
          <h2 className="zari-stitch-underline font-serif text-2xl font-medium sm:text-4xl" style={{ color: 'var(--text-primary)' }}>
            {t('signatureEditions')}
          </h2>
        </div>

        <CuratedCardDeck themes={signatureThemes} totalCount={totalCount} />
      </section>

      <ReshamScrollDivider />

      {/* ── 2. How Zari Works (Compact 3-Step Strip) ──────────────────────── */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-4 sm:px-8">
        <div className="mb-6 text-center">
          <h2 className="zari-stitch-underline font-serif text-2xl font-medium sm:text-3xl" style={{ color: 'var(--text-primary)' }}>
            {t('howZariWorks')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {[
            {
              icon: Palette,
              step: '01',
              title: t('step1Title'),
              desc: t('step1Desc'),
            },
            {
              icon: Sparkles,
              step: '02',
              title: t('step2Title'),
              desc: t('step2Desc'),
            },
            {
              icon: Share2,
              step: '03',
              title: t('step3Title'),
              desc: t('step3Desc'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="flex flex-col gap-2 rounded-2xl border p-5 text-start"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C8A24A]/45 bg-[#3B0D19] text-[#F2D88F]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-serif text-xl italic" style={{ color: 'var(--accent-gold)' }}>
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── 3. Subtle Brand Promise Bar ───────────────────────────────────── */}
      <div className="mx-auto mt-6 w-full max-w-5xl px-4 pb-10 pt-4 text-center sm:px-8">
        <p className="text-[11px] font-medium tracking-[0.08em]" style={{ color: 'var(--accent-gold)' }}>
          {t('brandPromiseLine')}
        </p>
      </div>

      {/* ── International-Standard 4-Column Legal & Brand Footer ──────────── */}
      <SiteFooter />
    </div>
  );
}

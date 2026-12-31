'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Eye, Sparkles } from 'lucide-react';
import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { useLanguage } from '@/components/providers/LanguageProvider';
import type { TranslationKey } from '@/lib/i18n';

const TOTAL_THEMES = THEME_REGISTRY.length;

const PLAN_DETAILS: Array<{
  tier: PlanTier;
  name: string;
  tagline: string;
  features: string[];
}> = [
  {
    tier: 'free',
    name: 'Free',
    tagline: 'Try Zari with timeless essentials',
    features: [
      'Self-serve builder & starter themes',
      'Dead-centered wax / toran / palm-fan openings',
      'Up to 2 sub-events & 3 compressed photos',
      'Live countdown, Maps, Add to Calendar & 50 RSVPs',
      'Tasteful "Crafted with Zari" watermark',
    ],
  },
  {
    tier: 'classic',
    name: 'Classic',
    tagline: 'Watermark-free with personal touches',
    features: [
      `Watermark removed · all ${TOTAL_THEMES} themes & 13 openings`,
      'Personalized ?to= guest greeting banner',
      'Elder-friendly One-Tap Blessings',
      'Dress code fabric color swatches',
      'Up to 5 sub-events, 10 photos, unlimited RSVPs + CSV',
    ],
  },
  {
    tier: 'royal',
    name: 'Royal',
    tagline: 'Full interactive celebration suite',
    features: [
      'Everything in Classic',
      'Day-to-Night ambiance slider & touch sparkles',
      'Gold-foil Scratch-to-Reveal surprise card',
      'Curated Blessings Wall & RSVP Song Request',
      'Unlimited sub-events, 20 photos, 1-year validity',
    ],
  },
  {
    tier: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-for-you by the Zari design studio',
    features: [
      'Everything in Royal + bespoke styling',
      'Swipeable Our Story timeline cards',
      'Travel & Host Contact Concierge (Call/WhatsApp)',
      'Audio Voice Welcome Note',
      'Priority WhatsApp support & 1-year validity',
    ],
  },
];

const TIER_LABEL_KEY: Record<PlanTier, TranslationKey> = {
  free: 'tierFree',
  classic: 'tierClassic',
  royal: 'tierRoyal',
  concierge: 'tierConcierge',
};

function formatPlanPrice(currency: CurrencyCode, symbol: string, amount: number): string {
  if (currency === 'AED') return `AED ${amount}`;
  return `${symbol}${amount}`;
}

export function PlansShowcase({ settings }: { settings: AppSettings }) {
  const { t } = useLanguage();
  const uiConfig = resolveUiConfig(settings);
  const currencies = uiConfig.plans.currencies as CurrencyCode[];
  const [currency, setCurrency] = useState<CurrencyCode>(currencies[0] ?? 'INR');
  const [activeSlide, setActiveSlide] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const priceMap = settings.pricing[currency];

  const handleCarouselScroll = () => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const el = scrollRef.current;
      if (!el) return;
      const center = el.scrollLeft + el.clientWidth / 2;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      Array.from(el.children).forEach((child, idx) => {
        const card = child as HTMLElement;
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(cardCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      setActiveSlide(bestIdx);
    });
  };

  const scrollToPlan = (idx: number) => {
    const el = scrollRef.current;
    const card = el?.children[idx] as HTMLElement | undefined;
    if (el && card) {
      el.scrollTo({
        left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2,
        behavior: 'smooth',
      });
      setActiveSlide(idx);
    }
  };

  return (
    <main
      dir="ltr"
      className="min-h-[100dvh]"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader uiConfig={uiConfig} />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <section className="mb-8 text-center">
          <p
            className="mb-2 text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Transparent Pricing
          </p>
          <h1 className="font-serif text-4xl font-medium sm:text-5xl">
            Plans &amp; Live Previews
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-sm leading-relaxed"
            style={{ color: 'var(--portal-ink-muted)' }}
          >
            Preview every guest interaction live across all {TOTAL_THEMES} designs before choosing a plan.
          </p>

          {uiConfig.plans.showCurrencySwitcher && (
            <div
              dir="ltr"
              className="mt-6 inline-flex rounded-full border p-1"
              style={{ borderColor: 'var(--portal-border)' }}
            >
              {currencies.map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`min-h-[40px] rounded-full px-4 text-xs font-medium tracking-[0.12em] transition-colors ${
                      active ? 'border border-[#C8A24A]/65 bg-[#0B0B0C] text-[#FAF6F0]' : ''
                    }`}
                    style={!active ? { color: 'var(--portal-ink-muted)' } : undefined}
                  >
                    {cur}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Horizontal snap-scroll carousel on mobile with next-card peek; 4-column grid on desktop */}
        <div
          ref={scrollRef}
          onScroll={handleCarouselScroll}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {PLAN_DETAILS.map((plan, idx) => {
            const amount = priceMap[plan.tier];
            const isHighlighted = uiConfig.plans.highlightedTier === plan.tier;
            const isActiveMobile = activeSlide === idx;
            const glowClass =
              plan.tier === 'royal' || plan.tier === 'concierge'
                ? 'zari-glow-royal'
                : plan.tier === 'classic'
                  ? 'zari-glow-classic'
                  : 'zari-glow-free';

            return (
              <div
                key={plan.tier}
                className={`flex w-[84vw] max-w-[330px] shrink-0 snap-center flex-col justify-between rounded-2xl border p-6 transition-all duration-300 lg:w-auto lg:max-w-none lg:shrink lg:scale-100 lg:opacity-100 lg:hover:-translate-y-0.5 ${glowClass} ${
                  isActiveMobile ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-80'
                }`}
                style={{ backgroundColor: 'var(--portal-surface)' }}
              >
                <div className="relative z-10">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="font-serif text-2xl font-medium">
                      {plan.tier === 'concierge' ? plan.name : t(TIER_LABEL_KEY[plan.tier])}
                    </h2>
                    {isHighlighted && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C8A24A] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" /> Popular
                      </span>
                    )}
                  </div>

                  <p
                    dir="ltr"
                    className="inline-block font-serif text-4xl font-medium tabular-nums"
                    style={{ color: 'var(--portal-accent-strong)' }}
                  >
                    {formatPlanPrice(currency, priceMap.symbol, amount)}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                    {plan.tagline}
                  </p>

                  <ul
                    className="mt-5 flex flex-col gap-2.5 border-t pt-5 text-xs leading-relaxed"
                    style={{ borderColor: 'var(--portal-border)' }}
                  >
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: 'var(--portal-accent)' }}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 mt-6 flex flex-col gap-2">
                  <Link
                    href={`/demo/rajputana-jharokha?plan=${plan.tier}&to=Sharma+Family`}
                    className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Try Live Preview
                  </Link>

                  <ShimmerButton
                    href={plan.tier === 'concierge' ? '/concierge' : '/create'}
                    cta={uiConfig.cta}
                  >
                    {plan.tier === 'concierge' ? 'Book Done-For-You' : 'Start Creating'}
                  </ShimmerButton>
                </div>
              </div>
            );
          })}
        </div>

        {/* Crisp Gold Pagination Dots (mobile carousel only) */}
        <div className="mt-1 flex items-center justify-center gap-2 lg:hidden" role="tablist" aria-label="Select plan">
          {PLAN_DETAILS.map((plan, idx) => {
            const active = activeSlide === idx;
            return (
              <button
                key={plan.tier}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${plan.name} plan`}
                onClick={() => scrollToPlan(idx)}
                className={`h-2 rounded-full transition-all duration-200 ${
                  active ? 'w-6 bg-[#F2D88F]' : 'w-2 bg-[#C8A24A]/35 hover:bg-[#C8A24A]/65'
                }`}
              />
            );
          })}
        </div>
      </div>
    </main>
  );
}

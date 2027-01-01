'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Check, Crown, Eye, MessageCircle, Sparkles } from 'lucide-react';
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
  demoSlug: string;
  features: string[];
}> = [
  {
    tier: 'free',
    name: 'Free',
    tagline: 'Timeless essentials to start creating',
    demoSlug: 'pearl-crescent-envelope',
    features: [
      'Starter themes & self-serve builder',
      'Wax, toran & palm-fan openings',
      'Up to 2 events & 3 photos',
      'Countdown, Maps, Calendar & 50 RSVPs',
      'Subtle "Crafted with Zari" mark',
    ],
  },
  {
    tier: 'classic',
    name: 'Classic',
    tagline: 'Watermark-free with personal touches',
    demoSlug: 'marigold-courtyard',
    features: [
      `Watermark-free · all ${TOTAL_THEMES} themes`,
      'Personalized ?to= guest greeting',
      'Elder-friendly One-Tap Blessings',
      'Dress code fabric color swatches',
      '5 events, 10 photos & unlimited RSVPs',
    ],
  },
  {
    tier: 'royal',
    name: 'Royal',
    tagline: 'Full interactive celebration suite',
    demoSlug: 'rajputana-jharokha',
    features: [
      'Everything in Classic',
      'Day-to-Night slider & touch sparkles',
      'Scratch-to-Reveal gold foil card',
      'Blessings Wall & Song Request',
      'Unlimited events, 20 photos & 1 yr',
    ],
  },
  {
    tier: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-for-you by Zari Studio',
    demoSlug: 'rajputana-jharokha',
    features: [
      'Everything in Royal + bespoke craft',
      'Swipeable Our Story timeline cards',
      'Travel & Host Desk (Call/WhatsApp)',
      'Audio Voice Welcome Note',
      'Priority support & 1-year validity',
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

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    'Hi Zari Studio! I would like to book the Concierge Bundle (White-Glove VIP) for my invitation.'
  )}`;

  return (
    <main
      dir="ltr"
      className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden [@media(max-height:639px)]:h-auto [@media(max-height:639px)]:max-h-none [@media(max-height:639px)]:min-h-[100dvh] [@media(max-height:639px)]:overflow-y-auto lg:h-auto lg:max-h-none lg:min-h-[100dvh] lg:overflow-visible"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader uiConfig={uiConfig} />

      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col justify-between px-4 pb-2 pt-2.5 sm:px-8 lg:justify-start lg:py-8">
        {/* Compact Header & Currency Switcher */}
        <section className="shrink-0 pb-2 text-center lg:pb-0">
          <p
            className="text-[10px] font-medium uppercase tracking-[0.24em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Transparent Pricing
          </p>
          <h1 className="font-serif text-2xl font-medium leading-tight sm:text-4xl lg:text-5xl">
            Plans &amp; Live Previews
          </h1>
          <p
            className="mx-auto mt-1 hidden max-w-xl text-sm leading-relaxed sm:block"
            style={{ color: 'var(--portal-ink-muted)' }}
          >
            Preview every guest interaction live across all {TOTAL_THEMES} designs before choosing a plan.
          </p>

          {uiConfig.plans.showCurrencySwitcher && (
            <div
              dir="ltr"
              className="mt-2 inline-flex rounded-full border p-0.5 lg:mt-5 lg:p-1"
              style={{ borderColor: 'var(--portal-border)' }}
            >
              {currencies.map((cur) => {
                const active = currency === cur;
                return (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`min-h-[34px] rounded-full px-3.5 text-[11px] font-medium tracking-[0.12em] transition-colors lg:min-h-[40px] lg:px-4 ${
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

        {/* Horizontal snap-scroll carousel fitting remaining 100dvh; outer-ring-only conic trail */}
        <div
          ref={scrollRef}
          onScroll={handleCarouselScroll}
          className="-mx-4 my-1 flex min-h-0 flex-1 snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overflow-y-hidden px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:mx-0 lg:my-8 lg:flex-none lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:py-0"
        >
          {PLAN_DETAILS.map((plan, idx) => {
            const amount = priceMap[plan.tier];
            const isHighlighted = uiConfig.plans.highlightedTier === plan.tier;
            const isConcierge = plan.tier === 'concierge';
            const isActiveMobile = activeSlide === idx;
            const outerTrailClass =
              plan.tier === 'concierge'
                ? 'zari-trail-outer-concierge'
                : plan.tier === 'royal'
                  ? 'zari-trail-outer-royal'
                  : plan.tier === 'classic'
                    ? 'zari-trail-outer-classic'
                    : 'zari-trail-outer-free';

            return (
              <div
                key={plan.tier}
                className={`w-[85vw] max-w-[340px] shrink-0 snap-center rounded-2xl p-[1.5px] transition-transform duration-300 lg:w-auto lg:max-w-none lg:shrink lg:scale-100 lg:opacity-100 lg:hover:-translate-y-0.5 ${outerTrailClass} ${
                  isActiveMobile ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-90'
                }`}
              >
                {/* Solid opaque theme-aware inner card — ZERO glow bleed behind text */}
                <div
                  className="relative z-10 flex h-full w-full flex-col justify-between rounded-[calc(1rem-1.5px)] p-5 lg:p-6"
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-primary)' }}
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <h2 className="font-serif text-2xl font-medium" style={{ color: 'var(--text-primary)' }}>
                        {isConcierge ? plan.name : t(TIER_LABEL_KEY[plan.tier])}
                      </h2>
                      {isConcierge ? (
                        <span className="zari-vip-badge inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#0B0B0C]">
                          <Crown className="h-2.5 w-2.5" aria-hidden="true" /> WHITE-GLOVE VIP
                        </span>
                      ) : isHighlighted ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C8A24A] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Popular
                        </span>
                      ) : null}
                    </div>

                    <p
                      dir="ltr"
                      className="inline-block font-serif text-4xl font-semibold tabular-nums"
                      style={{ color: 'var(--portal-accent-strong)' }}
                    >
                      {formatPlanPrice(currency, priceMap.symbol, amount)}
                    </p>
                    <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {plan.tagline}
                    </p>

                    {isConcierge && (
                      <div className="mt-2.5 rounded-lg border border-emerald-500/40 bg-emerald-950/65 px-2.5 py-1.5 text-center text-[11px] font-medium tracking-[0.04em] text-emerald-100">
                        24h Priority Delivery · 2 Free Revisions
                      </div>
                    )}

                    {/* Antique-gold hairline divider */}
                    <div className="my-3.5 h-px w-full bg-[#C8A24A]/35" aria-hidden="true" />

                    <ul className="space-y-2.5 text-[15px] leading-snug lg:space-y-3 lg:text-[14px]" style={{ color: 'var(--text-primary)' }}>
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="mt-1 h-4 w-4 shrink-0"
                            style={{ color: isConcierge ? '#10B981' : 'var(--accent-gold)' }}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex shrink-0 flex-col gap-1.5 pt-2">
                    {isConcierge ? (
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-emerald-400/55 bg-emerald-950/55 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-200 transition-colors hover:border-emerald-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Chat with Zari Studio (WhatsApp)
                      </a>
                    ) : (
                      <Link
                        href={`/demo/${plan.demoSlug}?to=Sharma+Family`}
                        className="zari-btn-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border px-4 text-[10px] font-medium uppercase tracking-[0.14em]"
                      >
                        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Try Live Preview
                      </Link>
                    )}

                    <ShimmerButton
                      href={isConcierge ? '/concierge' : '/create'}
                      cta={uiConfig.cta}
                      className="min-h-[40px] text-[10px]"
                    >
                      {isConcierge ? 'Book Done-For-You' : 'Start Creating'}
                    </ShimmerButton>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Gold Pagination Dots anchored cleanly at bottom (mobile only) */}
        <div
          className="flex shrink-0 items-center justify-center gap-2 pt-1 lg:hidden"
          role="tablist"
          aria-label="Select plan"
          style={{ paddingBottom: 'max(0.25rem, env(safe-area-inset-bottom))' }}
        >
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

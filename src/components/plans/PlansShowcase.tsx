'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown, Crown, LayoutGrid, MessageCircle, Sparkles } from 'lucide-react';
import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { PRICING_PLANS, REGULAR_INR_PRICING, type PricingPlanDefinition } from '@/lib/config/pricingPlans';
import { trackStudioFunnelEvent } from '@/lib/analytics/studioFunnel';
import { resolveUiConfig, type PortalUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { usePortalTheme } from '@/components/providers/ThemeProvider';
import type { TranslationKey } from '@/lib/i18n';

const TIER_LABEL_KEY: Record<PlanTier, TranslationKey> = {
  signature: 'tierSignature',
  royal: 'tierRoyal',
  concierge: 'tierConcierge',
};

const SHORT_TAB_LABEL: Record<PlanTier, string> = {
  signature: 'Signature',
  royal: 'Royal',
  concierge: 'Concierge',
};

const PLAN_TEMPLATES_HREF: Record<PlanTier, string> = {
  signature: '/themes?tier=signature',
  royal: '/themes?tier=royal',
  concierge: '/themes',
};

const SWIPE_THRESHOLD_PX = 40;

function formatPlanPrice(currency: CurrencyCode, symbol: string, amount: number): string {
  if (currency === 'AED') return `AED ${amount}`;
  return `${symbol}${amount}`;
}

interface GlassPlanCardProps {
  plan: PricingPlanDefinition;
  currency: CurrencyCode;
  symbol: string;
  amount: number;
  isLight: boolean;
  isHighlighted: boolean;
  cta: PortalUiConfig['cta'];
  whatsappHref: string;
  tierLabel: string;
  whatsappConsentNote: string;
  mobileFullHeight?: boolean;
}

function GlassPlanCard({
  plan,
  currency,
  symbol,
  amount,
  isLight,
  isHighlighted,
  cta,
  whatsappHref,
  tierLabel,
  whatsappConsentNote,
  mobileFullHeight = false,
}: GlassPlanCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isConcierge = plan.id === 'concierge';
  const regularInr = currency === 'INR' ? REGULAR_INR_PRICING[plan.id] : null;
  const showStrike = regularInr !== null && regularInr > amount;
  const templatesHref = PLAN_TEMPLATES_HREF[plan.id];

  const surfaceStyle = isLight
    ? {
        backgroundColor: isHighlighted ? 'rgba(255, 253, 249, 0.86)' : 'rgba(255, 253, 249, 0.78)',
        borderColor: isHighlighted
          ? 'rgba(154, 118, 34, 0.65)'
          : isConcierge
            ? 'rgba(59, 13, 25, 0.35)'
            : 'rgba(154, 118, 34, 0.28)',
        boxShadow: isHighlighted
          ? 'inset 0 1px 0 rgba(255,255,255,0.9), 0 16px 40px rgba(154,118,34,0.16)'
          : 'inset 0 1px 0 rgba(255,255,255,0.85), 0 10px 30px rgba(30,24,21,0.08)',
      }
    : {
        backgroundColor: isHighlighted ? 'rgba(255, 255, 255, 0.065)' : 'rgba(255, 255, 255, 0.045)',
        borderColor: isHighlighted
          ? 'rgba(200, 162, 74, 0.62)'
          : isConcierge
            ? 'rgba(200, 162, 74, 0.42)'
            : 'rgba(200, 162, 74, 0.24)',
        boxShadow: isHighlighted
          ? 'inset 0 1px 0 rgba(255,255,255,0.16), 0 18px 48px rgba(200,162,74,0.12)'
          : 'inset 0 1px 0 rgba(255,255,255,0.10), 0 14px 36px rgba(0,0,0,0.42)',
      };

  return (
    <article
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border p-5 backdrop-blur-xl transition-colors duration-300 lg:p-6 ${
        mobileFullHeight ? 'min-h-[calc(100dvh-252px)]' : ''
      }`}
      style={surfaceStyle}
    >
      {/* Top subtle specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(242,216,143,0.6) 50%, transparent 100%)',
        }}
      />

      <div className="flex-1">
        {/* Title + Badge */}
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-medium" style={{ color: 'var(--text-primary)' }}>
            {isConcierge ? 'Concierge' : tierLabel}
          </h2>
          {isConcierge ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C8A24A]/65 bg-[#3B0D19] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#F2D88F]">
              <Crown className="h-2.5 w-2.5" aria-hidden="true" /> DFY Studio
            </span>
          ) : isHighlighted ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C8A24A] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#0B0B0C]">
              <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Popular
            </span>
          ) : showStrike && plan.launchBadge ? (
            <span
              className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em]"
              style={{
                borderColor: isLight ? 'rgba(21,128,61,0.4)' : 'rgba(52,211,153,0.45)',
                backgroundColor: isLight ? 'rgba(21,128,61,0.08)' : 'rgba(16,185,129,0.12)',
                color: isLight ? '#166534' : '#6EE7B7',
              }}
            >
              {plan.launchBadge}
            </span>
          ) : null}
        </div>

        {/* Price Row */}
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          {showStrike && (
            <span
              dir="ltr"
              className="font-serif text-lg line-through opacity-55"
              style={{ color: 'var(--text-secondary)' }}
            >
              {formatPlanPrice(currency, symbol, regularInr)}
            </span>
          )}
          <span
            dir="ltr"
            className="font-serif text-[2.45rem] font-semibold leading-none tabular-nums"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            {formatPlanPrice(currency, symbol, amount)}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            · 1 yr
          </span>
          {showStrike && plan.launchBadge && (isHighlighted || isConcierge) && (
            <span
              className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em]"
              style={{
                borderColor: isLight ? 'rgba(21,128,61,0.4)' : 'rgba(52,211,153,0.45)',
                backgroundColor: isLight ? 'rgba(21,128,61,0.08)' : 'rgba(16,185,129,0.12)',
                color: isLight ? '#166534' : '#6EE7B7',
              }}
            >
              {plan.launchBadge}
            </span>
          )}
        </div>

        <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
          {plan.tagline}
        </p>

        {/* Gold Divider */}
        <div
          className="my-4 h-px w-full"
          style={{
            backgroundColor: isLight ? 'rgba(154,118,34,0.22)' : 'rgba(200,162,74,0.26)',
          }}
        />

        {/* 4 Crisp Single-Line Perks */}
        <ul className="space-y-3 text-[14px] leading-snug" style={{ color: 'var(--text-primary)' }}>
          {plan.features.map((feat) => (
            <li key={feat} className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{
                  color: isConcierge ? (isLight ? '#15803D' : '#34D399') : 'var(--accent-gold)',
                }}
                aria-hidden="true"
              />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {/* Expandable Secondary Details */}
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          aria-expanded={expanded}
          className="mt-4 inline-flex min-h-[30px] items-center gap-1 text-[11px] font-medium transition-opacity hover:opacity-100"
          style={{ color: 'var(--portal-accent-strong)', opacity: 0.9 }}
        >
          <span>{expanded ? 'Hide details' : '+ More details'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {expanded && (
          <ul
            className="mt-2 space-y-1.5 rounded-xl border px-3 py-2.5 text-[11px] leading-relaxed"
            style={{
              borderColor: isLight ? 'rgba(154,118,34,0.2)' : 'rgba(200,162,74,0.2)',
              backgroundColor: isLight ? 'rgba(241,236,227,0.6)' : 'rgba(11,11,12,0.45)',
              color: 'var(--text-secondary)',
            }}
          >
            {plan.extraDetails.map((detail) => (
              <li key={detail}>• {detail}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Thumb-Zone Pinned Action Footer (`mt-auto` CR-53) */}
      <div className="mt-auto flex flex-col gap-2 pt-5">
        {isConcierge ? (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={templatesHref}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#C8A24A]/65 bg-[#3B0D19] px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.09em] text-[#F2D88F] transition-colors hover:border-[#F2D88F]"
              >
                <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                View Templates
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackStudioFunnelEvent('studio_dfy_whatsapp_started', {
                    templateId: plan.demoSlug,
                    currentTier: 'browse',
                    targetTier: 'concierge',
                  })
                }
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-emerald-500/55 px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.09em] transition-colors"
                style={{
                  backgroundColor: isLight ? 'rgba(21,128,61,0.1)' : 'rgba(6,78,59,0.55)',
                  color: isLight ? '#14532D' : '#A7F3D0',
                }}
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
            <ShimmerButton
              href="/concierge"
              cta={cta}
              className="min-h-[46px] w-full text-[10.5px]"
            >
              Book Done-For-You
            </ShimmerButton>
            <p className="text-center text-[9.5px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
              {whatsappConsentNote}
            </p>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={templatesHref}
              className="zari-btn-secondary inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border px-2.5 text-[9.5px] font-semibold uppercase tracking-[0.09em]"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              View Templates
            </Link>
            <ShimmerButton
              href="/create"
              cta={cta}
              className="min-h-[46px] w-full px-2.5 text-[9.5px]"
            >
              Start Creating
            </ShimmerButton>
          </div>
        )}
      </div>
    </article>
  );
}

export function PlansShowcase({ settings }: { settings: AppSettings }) {
  const { t } = useLanguage();
  const { theme: portalTheme } = usePortalTheme();
  const prefersReduced = Boolean(useReducedMotion());
  const isLight = portalTheme === 'light';
  const uiConfig = resolveUiConfig(settings);
  const currencies = uiConfig.plans.currencies as CurrencyCode[];
  const [currency, setCurrency] = useState<CurrencyCode>(currencies[0] ?? 'INR');
  const [activeTier, setActiveTier] = useState<PlanTier>('royal');
  const [direction, setDirection] = useState<1 | -1>(1);
  const priceMap = settings.pricing[currency];

  // Pointer swipe tracking with vertical-scroll guard (CR-52)
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const selectTier = (nextTier: PlanTier) => {
    const curIdx = PRICING_PLANS.findIndex((p) => p.id === activeTier);
    const nextIdx = PRICING_PLANS.findIndex((p) => p.id === nextTier);
    if (nextIdx === -1 || nextIdx === curIdx) return;
    setDirection(nextIdx > curIdx ? 1 : -1);
    setActiveTier(nextTier);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    pointerStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    // Strict horizontal threshold + vertical-scroll guard so scrolling never switches tabs
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

    const curIdx = PRICING_PLANS.findIndex((p) => p.id === activeTier);
    if (dx < 0 && curIdx < PRICING_PLANS.length - 1) {
      setDirection(1);
      setActiveTier(PRICING_PLANS[curIdx + 1].id);
    } else if (dx > 0 && curIdx > 0) {
      setDirection(-1);
      setActiveTier(PRICING_PLANS[curIdx - 1].id);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    'Hi Zari Studio! I would like to book the Concierge Bundle (Done-For-You) for my invitation.'
  )}`;

  const activeIdx = Math.max(0, PRICING_PLANS.findIndex((p) => p.id === activeTier));
  const activePlan = PRICING_PLANS[activeIdx] ?? PRICING_PLANS[1];

  return (
    <main
      dir="ltr"
      className="relative flex min-h-[100dvh] flex-col overflow-x-clip"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader uiConfig={uiConfig} />

      {/* Subtle Ambient Radial Glow Blobs (pure CSS, pointer-events-none) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -left-24 top-20 h-72 w-72 rounded-full blur-[110px]"
          style={{
            backgroundColor: isLight ? 'rgba(200,162,74,0.22)' : 'rgba(200,162,74,0.16)',
          }}
        />
        <div
          className="absolute -right-20 top-48 h-80 w-80 rounded-full blur-[120px]"
          style={{
            backgroundColor: isLight ? 'rgba(59,13,25,0.12)' : 'rgba(104,22,44,0.34)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-4 pt-3 sm:px-8 lg:pb-10 lg:py-8">
        {/* Compact Merged Header + Currency Bar */}
        <section className="flex flex-col items-center gap-2 text-center lg:mb-6 lg:gap-2.5">
          <div className="flex w-full items-center justify-between gap-2 lg:flex-col lg:justify-center">
            <h1 className="font-serif text-2xl font-medium leading-tight sm:text-4xl lg:text-5xl">
              Plans &amp; Pricing
            </h1>

            {uiConfig.plans.showCurrencySwitcher && (
              <div
                dir="ltr"
                className="inline-flex shrink-0 rounded-full border p-0.5 backdrop-blur-md"
                style={{
                  borderColor: isLight ? 'rgba(154,118,34,0.3)' : 'rgba(200,162,74,0.3)',
                  backgroundColor: isLight ? 'rgba(255,253,249,0.7)' : 'rgba(255,255,255,0.04)',
                }}
              >
                {currencies.map((cur) => {
                  const active = currency === cur;
                  return (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={`min-h-[30px] rounded-full px-2.5 text-[10px] font-semibold tracking-[0.08em] transition-colors sm:px-3.5 ${
                        active ? 'bg-[#C8A24A] text-[#0B0B0C]' : ''
                      }`}
                      style={!active ? { color: 'var(--portal-ink-muted)' } : undefined}
                    >
                      {cur}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Single-Line Launch Offer Pill */}
          <p
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-medium backdrop-blur-md sm:text-xs"
            style={{
              borderColor: isLight ? 'rgba(154,118,34,0.35)' : 'rgba(200,162,74,0.32)',
              backgroundColor: isLight ? 'rgba(200,162,74,0.12)' : 'rgba(200,162,74,0.1)',
              color: 'var(--portal-accent-strong)',
            }}
          >
            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
            Launch Offer · Build &amp; preview free
          </p>
        </section>

        {/* Mobile (< lg): Segmented Tabs + Full-Height 3D Flip Card (CR-53) */}
        <div className="mt-3 flex flex-1 flex-col gap-3 lg:hidden">
          <div
            role="tablist"
            aria-label="Select invitation plan"
            className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl border p-1 backdrop-blur-xl"
            style={{
              borderColor: isLight ? 'rgba(154,118,34,0.28)' : 'rgba(200,162,74,0.26)',
              backgroundColor: isLight ? 'rgba(255,253,249,0.68)' : 'rgba(255,255,255,0.04)',
            }}
          >
            {PRICING_PLANS.map((plan) => {
              const active = activeTier === plan.id;
              const priceText = formatPlanPrice(currency, priceMap.symbol, priceMap[plan.id]);
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectTier(plan.id)}
                  className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl px-1.5 py-1 text-center transition-all duration-200 ${
                    active ? 'shadow-md' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: isLight ? '#1E1815' : '#C8A24A',
                          color: isLight ? '#FAF7F2' : '#0B0B0C',
                        }
                      : { color: 'var(--text-primary)' }
                  }
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em]">
                    {SHORT_TAB_LABEL[plan.id]}
                  </span>
                  <span className="font-serif text-[13px] font-semibold tabular-nums leading-tight">
                    {priceText}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid-stacked 3D Flip Stage (zero blank flash, zero height jump) */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ touchAction: 'pan-y', perspective: '1200px' }}
            className="grid flex-1"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={activePlan.id}
                initial={
                  prefersReduced
                    ? { opacity: 1, rotateY: 0 }
                    : { opacity: 0, rotateY: direction * 90 }
                }
                animate={{ opacity: 1, rotateY: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 0, rotateY: 0 }
                    : { opacity: 0, rotateY: direction * -90 }
                }
                transition={{
                  duration: prefersReduced ? 0 : 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                }}
                className="col-start-1 row-start-1 h-full"
              >
                <GlassPlanCard
                  plan={activePlan}
                  currency={currency}
                  symbol={priceMap.symbol}
                  amount={priceMap[activePlan.id]}
                  isLight={isLight}
                  isHighlighted={uiConfig.plans.highlightedTier === activePlan.id || activePlan.id === 'royal'}
                  cta={uiConfig.cta}
                  whatsappHref={whatsappHref}
                  tierLabel={t(TIER_LABEL_KEY[activePlan.id])}
                  whatsappConsentNote={t('whatsappConsentNote')}
                  mobileFullHeight
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Subtle 3-Dot Pagination Indicator synced bidirectionally with tabs */}
          <div className="flex shrink-0 items-center justify-center gap-2 pb-1 pt-0.5" aria-label="Plan pagination">
            {PRICING_PLANS.map((plan) => {
              const active = activeTier === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  aria-label={`View ${plan.name}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => selectTier(plan.id)}
                  className="h-1.5 rounded-full transition-all duration-200"
                  style={{
                    width: active ? '22px' : '6px',
                    backgroundColor: active
                      ? isLight
                        ? '#1E1815'
                        : '#F2D88F'
                      : isLight
                        ? 'rgba(30,24,21,0.22)'
                        : 'rgba(200,162,74,0.3)',
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Desktop (lg+): Clean 3-Column Glass Card Grid */}
        <div className="hidden lg:grid lg:grid-cols-3 lg:gap-6">
          {PRICING_PLANS.map((plan) => (
            <GlassPlanCard
              key={plan.id}
              plan={plan}
              currency={currency}
              symbol={priceMap.symbol}
              amount={priceMap[plan.id]}
              isLight={isLight}
              isHighlighted={uiConfig.plans.highlightedTier === plan.id || plan.id === 'royal'}
              cta={uiConfig.cta}
              whatsappHref={whatsappHref}
              tierLabel={t(TIER_LABEL_KEY[plan.id])}
              whatsappConsentNote={t('whatsappConsentNote')}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

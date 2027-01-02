'use client';

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Crown, Eye } from 'lucide-react';
import type { TemplateTier, ThemeConfig } from '@/lib/themes/registry';
import { SHOWCASE_DEMO_BY_THEME_ID } from '@/lib/demos/showcase-demos';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { TemplateCardPreview } from '@/components/themes/TemplateCardPreview';
import { TemplateBookmarkButton } from '@/components/themes/TemplateBookmarkButton';
import { TemplateLikeButton } from '@/components/themes/TemplateLikeButton';

interface CuratedCardDeckProps {
  themes: ThemeConfig[];
  totalCount: number;
}

function subscribeReducedMotion(callback: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  mql.addEventListener('change', callback);
  return () => mql.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Circular shortest signed offset in [-floor(len/2), +floor(len/2)] */
function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function CuratedCardDeck({ themes, totalCount }: CuratedCardDeckProps) {
  const { t } = useLanguage();
  const count = themes.length;
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  // Start on middle flagship (index 2: Rajputana Jharokha) so both wings are balanced on load
  const [activeIdx, setActiveIdx] = useState(() => (count >= 3 ? 2 : 0));
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const pointerRef = useRef<{
    id: number;
    startX: number;
    startY: number;
    locked: 'none' | 'horizontal' | 'vertical';
  } | null>(null);
  const didDragRef = useRef(false);

  const goStep = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setActiveIdx((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  const tierLabel = (tier: TemplateTier): string =>
    tier === 'signature'
      ? t('tierSignature')
      : tier === 'concierge'
        ? t('tierConcierge')
        : t('tierRoyal');

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow heart button & inner links to handle taps cleanly unless dragged
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    didDragRef.current = false;
    pointerRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      locked: 'none',
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ptr = pointerRef.current;
    if (!ptr || ptr.id !== e.pointerId) return;
    const dx = e.clientX - ptr.startX;
    const dy = e.clientY - ptr.startY;

    if (ptr.locked === 'none') {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        ptr.locked = 'horizontal';
        setIsDragging(true);
        didDragRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      } else {
        ptr.locked = 'vertical';
        return;
      }
    }

    if (ptr.locked === 'horizontal') {
      // Soft resistance beyond 140px
      const clamped = Math.max(-160, Math.min(160, dx));
      setDragOffset(clamped);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const ptr = pointerRef.current;
    if (!ptr || ptr.id !== e.pointerId) return;
    if (ptr.locked === 'horizontal') {
      const dx = e.clientX - ptr.startX;
      if (dx <= -42) {
        goStep(1);
      } else if (dx >= 42) {
        goStep(-1);
      }
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
    pointerRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
    // Reset click suppression right after the pointerup/click microtask
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 80);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goStep(1);
    }
  };

  if (count === 0) return null;

  const activeTheme = themes[activeIdx] ?? themes[0];
  const activeDemoSlug = SHOWCASE_DEMO_BY_THEME_ID[activeTheme.id]?.slug ?? activeTheme.id;

  return (
    <div className="flex flex-col items-center">
      {/* Fanned / Rotary Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={t('signatureEditions')}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex h-[346px] w-full max-w-4xl touch-pan-y select-none items-center justify-center overflow-x-clip rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] [--fan-x:82px] sm:h-[378px] sm:[--fan-x:126px] md:h-[404px] md:[--fan-x:164px]"
      >
        {/* Subtle desktop side navigation chevrons */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goStep(-1)}
              aria-label={t('prevLabel')}
              className="hidden h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[#C8A24A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:absolute sm:left-3 sm:z-40 sm:flex"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goStep(1)}
              aria-label={t('nextLabel')}
              className="hidden h-11 w-11 items-center justify-center rounded-full border transition-colors hover:border-[#C8A24A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A] sm:absolute sm:right-3 sm:z-40 sm:flex"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Stacked cards transformed strictly with compositor-safe transform + opacity */}
        {themes.map((theme, idx) => {
          const offset = getCircularOffset(idx, activeIdx, count);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const isVisible = prefersReducedMotion ? isCenter : abs <= 2;
          const demoSlug = SHOWCASE_DEMO_BY_THEME_ID[theme.id]?.slug ?? theme.id;

          let tx = '0px';
          let ty = 0;
          let scale = 1;
          let rotate = 0;
          let opacity = 1;
          let zIndex = 30;

          if (prefersReducedMotion) {
            // Flat centered crossfade — zero fan rotation or parallax drop
            tx = isCenter ? `${dragOffset * 0.25}px` : offset < 0 ? '-18px' : '18px';
            ty = 0;
            scale = 1;
            rotate = 0;
            opacity = isCenter ? 1 : 0;
            zIndex = isCenter ? 30 : 10;
          } else if (isCenter) {
            tx = `${dragOffset}px`;
            ty = 0;
            scale = 1;
            rotate = isDragging ? dragOffset * 0.04 : 0;
            opacity = 1;
            zIndex = 30;
          } else if (abs === 1) {
            const sign = offset < 0 ? -1 : 1;
            tx = `calc(${sign} * var(--fan-x) + ${Math.round(dragOffset * 0.22)}px)`;
            ty = 16;
            scale = 0.9;
            rotate = sign * 7;
            opacity = 0.78;
            zIndex = 20;
          } else {
            const sign = offset < 0 ? -1 : 1;
            tx = `calc(${sign * 1.56} * var(--fan-x) + ${Math.round(dragOffset * 0.1)}px)`;
            ty = 34;
            scale = 0.8;
            rotate = sign * 13;
            opacity = abs === 2 ? 0.42 : 0;
            zIndex = 10;
          }

          const cardStyle: React.CSSProperties = {
            transform: `translate3d(${tx}, ${ty}px, 0) scale(${scale}) rotate(${rotate}deg)`,
            opacity,
            zIndex,
            borderColor: isCenter ? 'rgba(200, 162, 74, 0.55)' : 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            boxShadow: isCenter
              ? '0 22px 48px -14px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(200, 162, 74, 0.24)'
              : '0 14px 28px -12px rgba(0, 0, 0, 0.36)',
            transition: isDragging
              ? 'none'
              : prefersReducedMotion
                ? 'opacity 180ms ease'
                : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease, border-color 280ms ease',
            willChange: 'transform, opacity',
            pointerEvents: isVisible ? 'auto' : 'none',
          };

          const cardInner = (
            <div className="relative h-full w-full overflow-hidden">
              <TemplateCardPreview theme={theme} compact />
              {/* Subtle dimming scrim on peeking wing cards for depth */}
              {!isCenter && !prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black/25 transition-opacity duration-300"
                />
              )}
              {isCenter && (
                <div
                  className="absolute start-2.5 top-2.5 z-20 flex flex-col items-start gap-1.5"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <TemplateBookmarkButton templateId={theme.id} templateName={theme.name} />
                  <TemplateLikeButton templateId={theme.id} templateName={theme.name} />
                </div>
              )}
              <span className="pointer-events-none absolute end-2.5 top-2.5 z-10 inline-flex items-center gap-0.5 rounded-full bg-[#C8A24A] px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]">
                <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                {tierLabel(theme.requiredTier)}
              </span>
            </div>
          );

          return (
            <div
              key={theme.id}
              aria-hidden={!isVisible}
              className="absolute aspect-[3/4] w-[224px] overflow-hidden rounded-2xl border sm:w-[248px] md:w-[266px]"
              style={cardStyle}
            >
              {isCenter ? (
                <Link
                  href={`/demo/${demoSlug}`}
                  draggable={false}
                  onClick={(e) => {
                    if (didDragRef.current) e.preventDefault();
                  }}
                  aria-label={`${theme.name} — ${t('previewLabel')}`}
                  className="block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8A24A]"
                >
                  {cardInner}
                </Link>
              ) : (
                <button
                  type="button"
                  tabIndex={isVisible ? 0 : -1}
                  onClick={() => {
                    if (didDragRef.current) return;
                    setActiveIdx(idx);
                  }}
                  aria-label={theme.name}
                  className="block h-full w-full cursor-pointer text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8A24A]"
                >
                  {cardInner}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Card Label, Tier Badge, Dots & Direct Preview CTA */}
      <div className="mt-2 flex w-full max-w-sm flex-col items-center gap-2.5 text-center" aria-live="polite">
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center justify-center gap-2">
            <span
              className="text-[10px] font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--accent-gold)' }}
            >
              {activeTheme.motifLabel}
            </span>
            <span className="opacity-35">·</span>
            <span
              className="inline-flex items-center gap-1 rounded-full bg-[#C8A24A]/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--portal-accent-strong)' }}
            >
              <Crown className="h-2.5 w-2.5" aria-hidden="true" />
              {tierLabel(activeTheme.requiredTier)}
            </span>
          </div>
          <h3
            className="font-serif text-xl font-medium sm:text-2xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {activeTheme.name}
          </h3>
        </div>

        {/* Dot Indicator Row */}
        <div role="tablist" aria-label={t('signatureEditions')} className="flex items-center justify-center gap-1">
          {themes.map((theme, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={theme.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`${idx + 1}: ${theme.name}`}
                onClick={() => setActiveIdx(idx)}
                className="flex h-8 min-w-[24px] touch-manipulation items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A24A]"
              >
                <span
                  className="block h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: active ? 22 : 6,
                    backgroundColor: active ? '#C8A24A' : 'var(--border-subtle)',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Direct Preview Action */}
        <Link
          href={`/demo/${activeDemoSlug}`}
          className="zari-gold-cta inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-2 rounded-full px-6 text-[11px] font-semibold uppercase tracking-[0.18em] active:scale-[0.98]"
        >
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t('previewLabel')}</span>
        </Link>
      </div>

      {/* Trailing CTA: Browse All 50 Designs */}
      <Link
        href="/themes"
        className="group mt-6 flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-dashed border-[#C8A24A]/55 bg-gradient-to-r from-[#3B0D19] via-[#2C0912] to-[#3B0D19] px-5 py-3.5 transition-colors hover:border-[#F2D88F]"
      >
        <div className="min-w-0 text-start">
          <p className="font-serif text-base font-medium leading-snug text-[#F2D88F] sm:text-lg">
            {t('browseAllThemes').replace(/\b\d+\b/, String(totalCount)).replace(/\s*→\s*$/, '')}
          </p>
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#FAF6F0]/75">
            {t('tierSignature')} · {t('tierRoyal')} · {t('tierConcierge')}
          </span>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C8A24A]/60 bg-[#0B0B0C]/60 text-[#F2D88F] transition-transform group-hover:translate-x-0.5">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}

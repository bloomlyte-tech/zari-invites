'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { getThemeConfig } from '@/lib/themes/registry';
import { trackStudioFunnelEvent } from '@/lib/analytics/studioFunnel';

interface FloatingDemoChromeProps {
  templateId: string;
}

/**
 * CR-37A / BUG-21 #4 / BUG-23 #4: Auto-hiding floating `Use This Design →` chip.
 * Hides while any RSVP/form input is focused OR while the RSVP/bottom CTA section
 * is in the viewport; reappears only when BOTH conditions clear (prevents blur flicker).
 */
export function FloatingDemoChrome({ templateId }: FloatingDemoChromeProps) {
  // Start hidden to prevent a 1-frame flash over the hero countdown before syncVisibility runs (BUG-30 #4)
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    let idleTimer: number | null = null;
    let bottomCtaVisible = false;
    let inputFocused = false;
    let scrolling = false;
    let atHero = true;

    const isShortPage = () =>
      document.documentElement.scrollHeight <= window.innerHeight + 120;

    const isEditableTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const syncVisibility = () => {
      atHero = window.scrollY < 180;
      setHidden(atHero || bottomCtaVisible || inputFocused || scrolling || isShortPage());
    };

    const visibleSet = new Set<Element>();
    const targets = Array.from(
      document.querySelectorAll('[data-inline-demo-cta="true"], #rsvp, form[data-rsvp-form="true"]')
    );

    let observer: IntersectionObserver | null = null;
    if (targets.length > 0 && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              visibleSet.add(entry.target);
            } else {
              visibleSet.delete(entry.target);
            }
          }
          bottomCtaVisible = visibleSet.size > 0;
          syncVisibility();
        },
        { threshold: 0.05 }
      );
      for (const el of targets) observer.observe(el);
    }

    const onFocusIn = (e: FocusEvent) => {
      if (isEditableTarget(e.target)) {
        inputFocused = true;
        syncVisibility();
      }
    };

    const onFocusOut = () => {
      // Wait a tick so moving focus from one RSVP field to the next never flickers the pill
      window.setTimeout(() => {
        inputFocused = isEditableTarget(document.activeElement);
        syncVisibility();
      }, 60);
    };

    const onScroll = () => {
      scrolling = true;
      syncVisibility();
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        scrolling = false;
        syncVisibility();
      }, 950);
    };

    // Initial check
    inputFocused = isEditableTarget(document.activeElement);
    const frameId = window.requestAnimationFrame(syncVisibility);

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.removeEventListener('scroll', onScroll);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
    };
  }, []);

  const theme = getThemeConfig(templateId);

  return (
    <Link
      href={`/create?template=${templateId}&theme=${templateId}`}
      dir="ltr"
      onClick={() => {
        if (theme.requiredTier === 'concierge') {
          trackStudioFunnelEvent('studio_lock_cta_tapped', {
            templateId,
            currentTier: 'demo',
            targetTier: 'concierge',
          });
        }
      }}
      style={{ bottom: 'max(0.95rem, env(safe-area-inset-bottom))' }}
      className={`fixed right-3 z-40 inline-flex min-h-[40px] touch-manipulation items-center gap-1.5 rounded-full border border-[#F2D88F]/65 bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow-xl transition-all duration-300 hover:opacity-100 ${
        hidden ? 'translate-y-3 opacity-0 pointer-events-none' : 'translate-y-0 opacity-95'
      }`}
    >
      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Use This Design →</span>
    </Link>
  );
}

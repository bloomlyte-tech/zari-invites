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
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let bottomCtaVisible = false;
    let inputFocused = false;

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
      setHidden(bottomCtaVisible || inputFocused || isShortPage());
    };

    const visibleSet = new Set<Element>();
    const targets = Array.from(
      document.querySelectorAll('[data-inline-demo-cta="true"]')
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
      window.setTimeout(() => {
        inputFocused = isEditableTarget(document.activeElement);
        syncVisibility();
      }, 60);
    };

    inputFocused = isEditableTarget(document.activeElement);
    const frameId = window.requestAnimationFrame(syncVisibility);

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const theme = getThemeConfig(templateId);

  return (
    <div
      dir="ltr"
      aria-hidden={hidden}
      style={{ paddingBottom: 'max(0.55rem, env(safe-area-inset-bottom))' }}
      className={`fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[430px] border-t border-[#C8A24A]/30 bg-[#0B0B0C]/92 px-4 pt-2.5 backdrop-blur-md transition-transform duration-200 ${
        hidden ? 'translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-serif text-sm font-medium leading-tight text-[#FAF6F0]">
            {theme.name}
          </p>
          <p className="truncate font-sans text-[9px] uppercase tracking-[0.16em] text-[#F2D88F]/80">
            Live Demo Preview
          </p>
        </div>
        <Link
          href={`/create?template=${templateId}&theme=${templateId}`}
          tabIndex={hidden ? -1 : 0}
          onClick={() => {
            if (theme.requiredTier === 'concierge') {
              trackStudioFunnelEvent('studio_lock_cta_tapped', {
                templateId,
                currentTier: 'demo',
                targetTier: 'concierge',
              });
            }
          }}
          className="inline-flex min-h-[38px] shrink-0 touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full border border-[#F2D88F]/65 bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow-md transition-opacity hover:opacity-95"
        >
          <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Use This Design →</span>
        </Link>
      </div>
    </div>
  );
}

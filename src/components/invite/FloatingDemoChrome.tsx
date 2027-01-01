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
 * CR-37A / BUG-21 #4: Auto-dimming floating `Use This Design →` micro-chip.
 * Top-left Back control now lives cleanly inside ScrollStory's single unified header bar.
 */
export function FloatingDemoChrome({ templateId }: FloatingDemoChromeProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let idleTimer: number | null = null;
    let inlineCtaVisible = false;

    const inlineEl = document.querySelector('[data-inline-demo-cta="true"]');
    const isShortPage = () =>
      document.documentElement.scrollHeight <= window.innerHeight + 120;

    let observer: IntersectionObserver | null = null;
    if (inlineEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inlineCtaVisible = entries.some((entry) => entry.isIntersecting);
          if (inlineCtaVisible) {
            setHidden(true);
          } else {
            setHidden(false);
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(inlineEl);
    } else if (isShortPage()) {
      inlineCtaVisible = true;
      const frameId = window.requestAnimationFrame(() => setHidden(true));
      return () => window.cancelAnimationFrame(frameId);
    }

    const onScroll = () => {
      if (inlineCtaVisible || isShortPage()) {
        setHidden(true);
        return;
      }
      setHidden(true);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!inlineCtaVisible) setHidden(false);
      }, 950);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer?.disconnect();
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

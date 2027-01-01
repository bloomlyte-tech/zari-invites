'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

interface FloatingDemoChromeProps {
  templateId: string;
}

/**
 * CR-37A: Unobstructed live demo corner chrome replacing the heavy full-width
 * bottom bar. Shows a sleek compact top-left back chevron and a discreet
 * auto-dimming `Use This Design →` micro-chip that gently tucks away while
 * scrolling and resurfaces when idle or near the bottom.
 */
export function FloatingDemoChrome({ templateId }: FloatingDemoChromeProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let idleTimer: number | null = null;
    const onScroll = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 220;
      if (nearBottom) {
        setHidden(false);
        return;
      }
      setHidden(true);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setHidden(false), 950);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (idleTimer !== null) window.clearTimeout(idleTimer);
    };
  }, []);

  return (
    <>
      {/* Sleek compact top-left back chevron (does not duplicate mute or language controls) */}
      <Link
        href="/themes"
        dir="ltr"
        aria-label="Back to Themes"
        className="fixed left-3 top-3 z-40 inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full border border-amber-300/25 bg-black/50 text-amber-100 shadow-lg backdrop-blur-md transition-colors hover:bg-black/70"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>

      {/* Auto-dimming floating Use This Design → micro-chip */}
      <Link
        href={`/create?template=${templateId}&theme=${templateId}`}
        dir="ltr"
        style={{ bottom: 'max(0.95rem, env(safe-area-inset-bottom))' }}
        className={`fixed right-3 z-40 inline-flex min-h-[40px] touch-manipulation items-center gap-1.5 rounded-full border border-[#F2D88F]/65 bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C] shadow-xl transition-all duration-300 hover:opacity-100 ${
          hidden ? 'translate-y-3 opacity-0 pointer-events-none' : 'translate-y-0 opacity-95'
        }`}
      >
        <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Use This Design →</span>
      </Link>
    </>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const EXIT_WINDOW_MS = 2200;

/**
 * Smart double-back-to-exit guard strictly on `/` (Home Screen) (CR-25).
 * Pushes one sentinel history state; first Back arms exit & shows a sleek
 * Obsidian toast for 2.2s. Never hijacks back navigation on subpages.
 */
export function BackNavigationGuard() {
  const pathname = usePathname();
  const [showToast, setShowToast] = useState(false);
  const armedUntilRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (pathname !== '/') return;

    // Push a single sentinel entry only if not already guarded
    const curState = window.history.state as { zariExitGuard?: boolean } | null;
    if (!curState?.zariExitGuard) {
      window.history.pushState({ zariExitGuard: true }, '', window.location.href);
    }

    const onPopState = () => {
      const now = Date.now();
      if (now <= armedUntilRef.current) {
        armedUntilRef.current = 0;
        if (timerRef.current) window.clearTimeout(timerRef.current);
        setShowToast(false);
        // Allow app/tab to exit naturally
        window.history.back();
        return;
      }

      armedUntilRef.current = now + EXIT_WINDOW_MS;
      setShowToast(true);
      window.history.pushState({ zariExitGuard: true }, '', window.location.href);

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        armedUntilRef.current = 0;
        setShowToast(false);
      }, EXIT_WINDOW_MS);
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [pathname]);

  if (!showToast || pathname !== '/') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      dir="ltr"
      className="pointer-events-none fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 whitespace-nowrap rounded-full border border-[#C8A24A]/65 bg-[#0B0B0C]/95 px-5 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F2D88F] shadow-2xl backdrop-blur-md"
    >
      Press back again to exit Zari
    </div>
  );
}

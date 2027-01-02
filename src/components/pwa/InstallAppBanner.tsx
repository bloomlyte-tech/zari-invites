'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Download, Share, X } from 'lucide-react';
import { ShimmerButton } from '@/components/ui/ShimmerButton';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'zari_install_dismissed_at';
const DISMISS_MS = 14 * 24 * 60 * 60 * 1000; // 14 days
const ALLOWED_PREFIXES = ['/templates', '/plans', '/create', '/dashboard'];
const BLOCKED_PREFIXES = ['/i/', '/invite/', '/demo'];

function isPortalRoute(pathname: string): boolean {
  if (BLOCKED_PREFIXES.some((p) => pathname.startsWith(p))) return false;
  if (pathname === '/') return true;
  return ALLOWED_PREFIXES.some((p) => pathname.startsWith(p));
}

function getStandaloneSnapshot(): boolean {
  try {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
  } catch {
    return false;
  }
}

function getIosSafariSnapshot(): boolean {
  try {
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return isIos && isSafari;
  } catch {
    return false;
  }
}

function getDismissedSnapshot(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_MS;
  } catch {
    return false;
  }
}

export function InstallAppBanner() {
  const pathname = usePathname() ?? '/';
  const isStandalone = useSyncExternalStore(() => () => {}, getStandaloneSnapshot, () => true);
  const isIosSafari = useSyncExternalStore(() => () => {}, getIosSafariSnapshot, () => false);
  const persistedDismissed = useSyncExternalStore(() => () => {}, getDismissedSnapshot, () => true);

  const [dismissed, setDismissed] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => {
      setDeferredPrompt(null);
      setDismissed(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  if (!isPortalRoute(pathname) || isStandalone || persistedDismissed || dismissed) {
    return null;
  }

  const showChromePrompt = Boolean(deferredPrompt);
  const showIosHint = !showChromePrompt && isIosSafari;
  if (!showChromePrompt && !showIosHint) return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage restrictions
    }
    setDismissed(true);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setDeferredPrompt(null);
      dismiss();
    }
  };

  return (
    <aside
      aria-label="Install Zari app"
      className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#C8A24A]/55 bg-[#0B0B0C]/94 p-3 text-[#FAF6F0] shadow-2xl backdrop-blur-md"
    >
      <div className="flex min-w-0 items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/icons/icon-192.png?v=2"
          alt="Zari"
          className="h-10 w-10 shrink-0 rounded-xl border border-[#C8A24A]/45"
        />
        <div className="min-w-0">
          <p className="truncate font-serif text-sm font-medium text-[#F2D88F]">
            Install Zari
          </p>
          {showIosHint ? (
            <p className="flex items-center gap-1 text-[11px] text-[#CFC6B4]">
              <span>Tap</span>
              <Share className="h-3 w-3 shrink-0 text-[#F2D88F]" aria-hidden="true" />
              <span className="truncate">Share → Add to Home Screen</span>
            </p>
          ) : (
            <p className="truncate text-[11px] text-[#CFC6B4]">
              Fast studio access on your home screen
            </p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {showChromePrompt && (
          <ShimmerButton
            type="button"
            onClick={() => void handleInstall()}
            className="min-h-[44px] px-4 text-[10px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Install App
          </ShimmerButton>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C8A24A]/35 text-[#CFC6B4] transition-colors hover:border-[#F2D88F] hover:text-[#F2D88F]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}

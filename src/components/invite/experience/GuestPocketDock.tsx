'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Heart,
  MapPin,
  Menu,
  MessageSquareHeart,
  Calendar,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SUPPORTED_LOCALES, type Dictionary, type LocaleCode } from '@/lib/i18n';
import type { PocketDockStyle } from '@/lib/themes/registry';

interface SkipOpeningPillProps {
  onSkip: () => void;
  label?: string;
}

/**
 * Quiet, dim, frameless Skip Opening link tucked bottom-right so it never
 * competes with the opening artwork (CR-26).
 */
export function SkipOpeningPill({ onSkip, label = 'Skip opening' }: SkipOpeningPillProps) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onSkip();
      }}
      className="fixed bottom-5 right-4 z-50 inline-flex min-h-[36px] touch-manipulation items-center rounded-full border border-[#F2D88F]/35 bg-[#0B0B0C]/72 px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FAF6F0] opacity-90 shadow-lg backdrop-blur-sm transition-opacity hover:opacity-100"
    >
      {label}
    </button>
  );
}

interface GuestPocketDockProps {
  styleVariant: PocketDockStyle;
  soundEnabled: boolean;
  onToggleSound: () => void;
  locale: LocaleCode;
  onLocaleChange: (next: LocaleCode) => void;
  dict: Dictionary;
}

/**
 * Auto-dimming floating thumb-zone dock inside ScrollStory:
 * - Music toggle
 * - 6-Language Switcher drawer
 * - Quick Jump Drawer (Itinerary / Map / Blessings / RSVP)
 * Dims to 45% opacity while scrolling and brightens cleanly on tap/interaction.
 */
export function GuestPocketDock({
  styleVariant,
  soundEnabled,
  onToggleSound,
  locale,
  onLocaleChange,
  dict,
}: GuestPocketDockProps) {
  const [scrolling, setScrolling] = useState(false);
  const [drawer, setDrawer] = useState<'none' | 'lang' | 'jump'>('none');
  const scrollTimer = useRef<number | null>(null);

  useEffect(() => {
    if (styleVariant === 'none') return;
    const onScroll = () => {
      setScrolling(true);
      if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
      scrollTimer.current = window.setTimeout(() => setScrolling(false), 750);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
    };
  }, [styleVariant]);

  if (styleVariant === 'none') return null;

  const isObsidian = styleVariant === 'obsidian-pill';
  const dockClasses = isObsidian
    ? 'border-[#C8A24A]/50 bg-[#0B0B0C]/88 text-[#F2D88F]'
    : 'border-[#C8A24A]/45 bg-[#FFFDF8]/92 text-[#3A2B12]';

  const jumpTo = (target: 'itinerary' | 'map' | 'blessings' | 'rsvp') => {
    setDrawer('none');
    const selectors: Record<typeof target, string[]> = {
      itinerary: ['#section-itinerary', '[data-section="events"]', 'section:nth-of-type(3)'],
      map: ['#section-map', 'iframe[title]', 'a[href*="google.com/maps"]'],
      blessings: ['#section-blessings', 'blockquote'],
      rsvp: ['#section-rsvp', 'form'],
    };
    for (const sel of selectors[target]) {
      const el = document.querySelector(sel);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
  };

  return (
    <div
      dir="ltr"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-300"
      style={{ opacity: drawer === 'none' && scrolling ? 0.45 : 1 }}
      onPointerDown={() => setScrolling(false)}
    >
      <AnimatePresence>
        {drawer === 'lang' && (
          <motion.div
            key="lang-drawer"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`grid w-60 grid-cols-2 gap-1.5 rounded-2xl border p-2.5 shadow-2xl backdrop-blur-md ${dockClasses}`}
          >
            {SUPPORTED_LOCALES.map((loc) => {
              const selected = locale === loc.code;
              const btnTone = isObsidian
                ? selected
                  ? 'border-[#C8A24A] bg-[#C8A24A] font-semibold text-[#0B0B0C]'
                  : 'border-transparent text-[#FAF6F0] hover:border-[#C8A24A]/40'
                : selected
                  ? 'border-[#0B0B0C] bg-[#0B0B0C] font-semibold text-[#F2D88F]'
                  : 'border-transparent text-[#1A1512] hover:border-[#855E14]/40';
              return (
                <button
                  key={loc.code}
                  type="button"
                  dir="ltr"
                  lang={loc.code}
                  onClick={() => {
                    onLocaleChange(loc.code);
                    setDrawer('none');
                  }}
                  className={`min-h-[40px] rounded-xl border px-2 text-xs transition-colors ${btnTone}`}
                >
                  {loc.nativeName}
                </button>
              );
            })}
          </motion.div>
        )}

        {drawer === 'jump' && (
          <motion.nav
            key="jump-drawer"
            aria-label="Quick navigation"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`flex w-56 flex-col gap-1 rounded-2xl border p-2 shadow-2xl backdrop-blur-md ${dockClasses}`}
          >
            <button
              type="button"
              onClick={() => jumpTo('itinerary')}
              className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-start font-sans text-[11px] uppercase tracking-[0.14em] hover:bg-[#C8A24A]/15"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" /> {dict.events}
            </button>
            <button
              type="button"
              onClick={() => jumpTo('map')}
              className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-start font-sans text-[11px] uppercase tracking-[0.14em] hover:bg-[#C8A24A]/15"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" /> {dict.venue}
            </button>
            <button
              type="button"
              onClick={() => jumpTo('blessings')}
              className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-start font-sans text-[11px] uppercase tracking-[0.14em] hover:bg-[#C8A24A]/15"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" /> {dict.blessingsWall}
            </button>
            <button
              type="button"
              onClick={() => jumpTo('rsvp')}
              className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-start font-sans text-[11px] uppercase tracking-[0.14em] hover:bg-[#C8A24A]/15"
            >
              <MessageSquareHeart className="h-3.5 w-3.5 shrink-0" /> {dict.rsvp}
            </button>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Main translucent floating pocket pill */}
      <div
        className={`flex items-center gap-1 rounded-full border px-2 py-1 shadow-xl backdrop-blur-md ${dockClasses}`}
      >
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? dict.soundOn : dict.soundOff}
          className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full hover:bg-[#C8A24A]/18"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        <span className="h-5 w-px bg-[#C8A24A]/30" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'lang' ? 'none' : 'lang'))}
          aria-label={dict.language}
          className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full hover:bg-[#C8A24A]/18"
        >
          {drawer === 'lang' ? <X className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
        </button>

        <span className="h-5 w-px bg-[#C8A24A]/30" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setDrawer((d) => (d === 'jump' ? 'none' : 'jump'))}
          aria-label="Quick navigation"
          className="inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full hover:bg-[#C8A24A]/18"
        >
          {drawer === 'jump' ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

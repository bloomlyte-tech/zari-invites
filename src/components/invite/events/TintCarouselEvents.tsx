'use client';

import { useRef, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

interface TintCarouselEventsProps {
  subEvents: SubEvent[];
  palette: ThemePalette;
  dict: Dictionary;
  formatDate: (dateIso: string) => string;
  onDownloadIcs: (ev: SubEvent) => void;
}

/**
 * CR-34: Horizontal scroll-snap swipeable event deck crossfading a subtle
 * ambient background tint matching each event's dress-code swatch.
 */
export function TintCarouselEvents({
  subEvents,
  palette,
  dict,
  formatDate,
  onDownloadIcs,
}: TintCarouselEventsProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeSwatch = subEvents[activeIdx]?.dressCodeColors?.[0] ?? palette.accent;

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth * 0.8;
    if (cardWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveIdx(Math.max(0, Math.min(subEvents.length - 1, idx)));
  };

  return (
    <section
      dir="ltr"
      className="relative overflow-hidden py-6 transition-colors duration-500"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 45%, ${activeSwatch}26 0%, transparent 72%)`,
      }}
    >
      <div className="mb-3 flex items-center justify-between px-5">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>
        <span className="font-sans text-[9px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
          {dict.swipeHint}
        </span>
      </div>

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        style={{ touchAction: 'pan-y' }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {subEvents.map((ev) => {
          const swatch = ev.dressCodeColors?.[0] ?? palette.accent;
          return (
            <article
              key={ev.id}
              className="flex w-[80%] shrink-0 snap-center flex-col justify-between gap-3 rounded-2xl border p-4 text-start shadow-md"
              style={{
                borderColor: palette.accentSoft,
                backgroundColor: palette.surfaceAlt,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                    {ev.startTime} · {formatDate(ev.dateIso)}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full border border-white/40 shadow-sm"
                    style={{ backgroundColor: swatch }}
                  />
                </div>
                <h3 className="mt-1.5 font-serif text-xl font-medium" style={{ color: palette.ink }}>
                  {ev.title}
                </h3>
                <p className="mt-0.5 truncate font-sans text-xs" style={{ color: palette.inkMuted }}>
                  {ev.venueName}
                </p>
                {ev.dressCode && (
                  <p className="mt-1.5 truncate font-sans text-[10px] uppercase tracking-[0.12em]" style={{ color: palette.accent }}>
                    {ev.dressCode}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDownloadIcs(ev)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border px-3 font-sans text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{ borderColor: palette.accent, color: palette.accent }}
              >
                <CalendarPlus className="h-3 w-3" aria-hidden="true" />
                <span>+ Cal</span>
              </button>
            </article>
          );
        })}
      </div>

      {/* Pagination Dots */}
      {subEvents.length > 1 && (
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
          {subEvents.map((ev, i) => (
            <span
              key={ev.id}
              className={`h-1.5 rounded-full transition-all ${i === activeIdx ? 'w-5' : 'w-1.5 opacity-35'}`}
              style={{ backgroundColor: palette.accent }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

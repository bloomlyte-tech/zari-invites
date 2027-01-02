'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import { AddToCalendarButton } from '@/components/invite/AddToCalendarButton';
import { formatEventClock } from '@/lib/utils/eventDate';

interface TintCarouselEventsProps {
  subEvents: SubEvent[];
  palette: ThemePalette;
  dict: Dictionary;
  formatDate: (dateIso: string) => string;
  getGoogleCalendarUrl: (ev: SubEvent) => string;
  onDownloadIcs: (ev: SubEvent) => void;
}

/**
 * CR-34 / CR-37C: Floating stacked-card swipe deck with depth scale, soft
 * shadow, pagination dots, ambient tint crossfade, dress-code swatches, and
 * direct Google Calendar button.
 */
export function TintCarouselEvents({
  subEvents,
  palette,
  dict,
  formatDate,
  getGoogleCalendarUrl,
  onDownloadIcs,
}: TintCarouselEventsProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeSwatch = subEvents[activeIdx]?.dressCodeColors?.[0] ?? palette.accent;

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth * 0.82;
    if (cardWidth <= 0) return;
    const idx = Math.round(el.scrollLeft / cardWidth);
    setActiveIdx(Math.max(0, Math.min(subEvents.length - 1, idx)));
  };

  return (
    <section
      id="chapter-events"
      dir="ltr"
      className="relative overflow-hidden py-7 transition-colors duration-500"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 45%, ${activeSwatch}28 0%, transparent 72%)`,
      }}
    >
      <div className="mb-3 flex items-center justify-between px-5">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>
        {subEvents.length > 1 && (
          <span className="font-sans text-[9px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
            {activeIdx + 1} / {subEvents.length} · {dict.swipeHint}
          </span>
        )}
      </div>

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        style={{
          touchAction: 'pan-x pan-y',
          WebkitOverflowScrolling: 'touch',
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {subEvents.map((ev, idx) => {
          const isActive = idx === activeIdx;
          const swatch = ev.dressCodeColors?.[0] ?? palette.accent;
          return (
            <article
              key={ev.id}
              className="flex w-[84%] max-w-[340px] shrink-0 snap-center flex-col justify-between gap-4 rounded-2xl border p-5 text-start transition-all duration-300"
              style={{
                borderColor: isActive ? palette.accent : palette.accentSoft,
                backgroundColor: palette.surfaceAlt,
                transform: isActive ? 'scale(1)' : 'scale(0.94)',
                opacity: isActive ? 1 : 0.72,
                boxShadow: isActive
                  ? '0 18px 38px rgba(0,0,0,0.28), 0 0 0 1px rgba(200,162,74,0.12)'
                  : '0 8px 20px rgba(0,0,0,0.14)',
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                    {formatEventClock(ev.startTime)} · {formatDate(ev.dateIso)}
                  </span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {(ev.dressCodeColors?.slice(0, 3) ?? [swatch]).map((c) => (
                      <span
                        key={c}
                        className="h-3 w-3 shrink-0 rounded-full border border-white/40 shadow-sm"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-medium" style={{ color: palette.ink }}>
                  {ev.title}
                </h3>
                <p className="mt-1 font-serif text-sm" style={{ color: palette.ink }}>
                  {ev.venueName}
                </p>
                <p className="mt-0.5 truncate font-sans text-[11px]" style={{ color: palette.inkMuted }}>
                  {ev.address}
                </p>
                {ev.dressCode && (
                  <p className="mt-2 truncate font-sans text-[10px] uppercase tracking-[0.12em]" style={{ color: palette.accent }}>
                    {dict.dressCode}: {ev.dressCode}
                  </p>
                )}
              </div>

              <AddToCalendarButton
                googleCalendarUrl={getGoogleCalendarUrl(ev)}
                onDownloadIcs={() => onDownloadIcs(ev)}
                label="+ Cal"
                borderColor={palette.accent}
                textColor={palette.accent}
                compact
              />
            </article>
          );
        })}
      </div>

      {/* Accessible Chevron Buttons + Pagination Dots */}
      {subEvents.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous event"
            disabled={activeIdx <= 0}
            onClick={() => {
              const el = scrollerRef.current;
              if (!el) return;
              const next = Math.max(0, activeIdx - 1);
              el.scrollTo({ left: next * el.clientWidth * 0.84, behavior: 'smooth' });
            }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border disabled:opacity-30"
            style={{ borderColor: palette.accentSoft, color: palette.accent }}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="flex justify-center gap-1.5" aria-hidden="true">
            {subEvents.map((ev, i) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => {
                  const el = scrollerRef.current;
                  if (!el) return;
                  el.scrollTo({ left: i * el.clientWidth * 0.84, behavior: 'smooth' });
                }}
                className={`h-1.5 rounded-full transition-all ${i === activeIdx ? 'w-5' : 'w-1.5 opacity-35'}`}
                style={{ backgroundColor: palette.accent }}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next event"
            disabled={activeIdx >= subEvents.length - 1}
            onClick={() => {
              const el = scrollerRef.current;
              if (!el) return;
              const next = Math.min(subEvents.length - 1, activeIdx + 1);
              el.scrollTo({ left: next * el.clientWidth * 0.84, behavior: 'smooth' });
            }}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border disabled:opacity-30"
            style={{ borderColor: palette.accentSoft, color: palette.accent }}
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}

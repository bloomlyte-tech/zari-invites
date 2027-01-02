'use client';

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

import { AddToCalendarButton } from '@/components/invite/AddToCalendarButton';
import { formatEventClock } from '@/lib/utils/eventDate';

interface ThreadSpineEventsProps {
  subEvents: SubEvent[];
  palette: ThemePalette;
  dict: Dictionary;
  prefersReduced: boolean;
  formatDate: (dateIso: string) => string;
  getGoogleCalendarUrl: (ev: SubEvent) => string;
  onDownloadIcs: (ev: SubEvent) => void;
}

const TIME_WARMTH = ['#E8B4A0', '#D9A14A', '#6D4C6E', '#3B0D19'];

function getNodeColor(timeStr: string, idx: number): string {
  const hour = Number.parseInt(timeStr.split(':')[0] ?? '', 10);
  if (Number.isFinite(hour)) {
    if (hour < 12) return TIME_WARMTH[0];
    if (hour < 17) return TIME_WARMTH[1];
    if (hour < 20) return TIME_WARMTH[2];
    return TIME_WARMTH[3];
  }
  return TIME_WARMTH[idx % TIME_WARMTH.length];
}

/**
 * CR-34: Vertical golden resham thread spine (scaleY scroll-linked) connecting
 * event nodes with time-of-day warmth (dawn blush -> amber -> twilight -> burgundy)
 * plus optional All / Bride's Side / Groom's Side filter pill.
 */
export function ThreadSpineEvents({
  subEvents,
  palette,
  dict,
  prefersReduced,
  formatDate,
  getGoogleCalendarUrl,
  onDownloadIcs,
}: ThreadSpineEventsProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 85%', 'end 55%'],
  });
  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0.1, 1]);

  const hasSides = subEvents.some((ev) => ev.side === 'bride' || ev.side === 'groom');
  const [sideFilter, setSideFilter] = useState<'all' | 'bride' | 'groom'>('all');

  const visibleEvents = hasSides && sideFilter !== 'all'
    ? subEvents.filter((ev) => !ev.side || ev.side === 'both' || ev.side === sideFilter)
    : subEvents;

  return (
    <section ref={sectionRef} dir="ltr" className="relative px-5 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
          {dict.events}
        </p>

        {hasSides && (
          <div className="flex gap-1" role="group" aria-label="Filter by family side">
            {(
              [
                { id: 'all', label: dict.filterAll },
                { id: 'bride', label: dict.bridesSide },
                { id: 'groom', label: dict.groomsSide },
              ] as const
            ).map((opt) => {
              const active = sideFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSideFilter(opt.id)}
                  className="min-h-[30px] rounded-full border px-2.5 font-sans text-[9px] font-semibold uppercase tracking-[0.12em]"
                  style={{
                    borderColor: palette.accent,
                    backgroundColor: active ? palette.accent : 'transparent',
                    color: active ? '#0B0B0C' : palette.inkMuted,
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="relative flex flex-col gap-5 ps-7">
        {/* Scroll-linked vertical golden resham thread spine */}
        <motion.span
          aria-hidden="true"
          style={{
            scaleY: prefersReduced ? 1 : spineScaleY,
            transformOrigin: 'top center',
            background: `linear-gradient(180deg, ${palette.accent} 0%, #F2D88F 50%, #3B0D19 100%)`,
          }}
          className="absolute bottom-2 start-2.5 top-2 w-[1.5px]"
        />

        {visibleEvents.map((ev, idx) => (
          <div
            key={ev.id}
            className="relative rounded-xl border p-3.5 text-start"
            style={{ borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt }}
          >
            <span
              aria-hidden="true"
              className="absolute -start-[23px] top-4 h-3 w-3 rounded-full border-2 border-[#F2D88F]"
              style={{ backgroundColor: getNodeColor(ev.startTime, idx) }}
            />
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-sans text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.accent }}>
                  {formatDate(ev.dateIso)} · <span className="whitespace-nowrap">{formatEventClock(ev.startTime)}</span>
                </p>
                <h3 className="mt-0.5 font-serif text-lg font-medium" style={{ color: palette.ink }}>
                  {ev.title}
                </h3>
                <p className="truncate font-sans text-xs" style={{ color: palette.inkMuted }}>
                  {ev.venueName}
                </p>
              </div>
              <AddToCalendarButton
                googleCalendarUrl={getGoogleCalendarUrl(ev)}
                onDownloadIcs={() => onDownloadIcs(ev)}
                label="+ Cal"
                borderColor={palette.accent}
                textColor={palette.accent}
                compact
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

'use client';

import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import type { RevealShowcaseConfig } from '@/lib/themes/revealShowcase';
import { TintCarouselEvents } from './TintCarouselEvents';
import { ThreadSpineEvents } from './ThreadSpineEvents';
import { SpotlightFinaleCard } from './SpotlightFinaleCard';
import { MiniRouteCard } from './MiniRouteCard';

interface EventsShowcaseModuleProps {
  config: RevealShowcaseConfig;
  subEvents: SubEvent[];
  palette: ThemePalette;
  dict: Dictionary;
  prefersReduced: boolean;
  formatDate: (dateIso: string) => string;
  getDirectionsUrl: (ev: SubEvent) => string;
  getGoogleCalendarUrl: (ev: SubEvent) => string;
  onDownloadIcs: (ev: SubEvent) => void;
}

export function EventsShowcaseModule({
  config,
  subEvents,
  palette,
  dict,
  prefersReduced,
  formatDate,
  getDirectionsUrl,
  getGoogleCalendarUrl,
  onDownloadIcs,
}: EventsShowcaseModuleProps) {
  if (!subEvents.length) return null;
  const finaleEvent = subEvents[subEvents.length - 1];

  return (
    <div id="chapter-showcase" className="relative z-10 pb-2">
      {config.eventsMode === 'tint-carousel' ? (
        <TintCarouselEvents
          subEvents={subEvents}
          palette={palette}
          dict={dict}
          formatDate={formatDate}
          getGoogleCalendarUrl={getGoogleCalendarUrl}
          onDownloadIcs={onDownloadIcs}
        />
      ) : (
        <ThreadSpineEvents
          subEvents={subEvents}
          palette={palette}
          dict={dict}
          prefersReduced={prefersReduced}
          formatDate={formatDate}
          getGoogleCalendarUrl={getGoogleCalendarUrl}
          onDownloadIcs={onDownloadIcs}
        />
      )}

      {config.showSpotlightFinale && finaleEvent && (
        <SpotlightFinaleCard
          event={finaleEvent}
          palette={palette}
          dict={dict}
          formatDate={formatDate}
          getGoogleCalendarUrl={getGoogleCalendarUrl}
          onDownloadIcs={onDownloadIcs}
        />
      )}

      {config.showMiniRoute && finaleEvent && (
        <MiniRouteCard
          event={finaleEvent}
          palette={palette}
          dict={dict}
          directionsUrl={getDirectionsUrl(finaleEvent)}
        />
      )}
    </div>
  );
}

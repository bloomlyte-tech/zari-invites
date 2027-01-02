'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Invitation } from '@/types/invitation';
import { getThemeConfig } from '@/lib/themes/registry';
import { getPlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { trackStudioFunnelEvent } from '@/lib/analytics/studioFunnel';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { isPostEventMode } from '@/lib/utils/eventDate';
import { OpeningStage } from './OpeningStage';
import {
  CONCIERGE_OPENING_IDS,
  ConciergeOpeningStage,
} from './openings/ConciergeOpeningStage';
import { ScrollStory } from './ScrollStory';
import { PostEventView } from './PostEventView';
import { StoryReelExperience } from './formats/StoryReelExperience';
import { MonographFlipbookExperience } from './formats/MonographFlipbookExperience';
import { PassportPassExperience } from './formats/PassportPassExperience';
import { VinylPostcardExperience } from './formats/VinylPostcardExperience';
import { FloatingDemoChrome } from './FloatingDemoChrome';
import { sanitizeGuestName } from './GuestInteractions';
import { RoyalTouchSparkles } from './experience/RoyalTouchSparkles';

interface InvitationExperienceProps {
  invitation: Invitation;
  initialBlessings?: Array<{ id: string; guestName: string; message: string }>;
  isDemo?: boolean;
}

function subscribeSearch() {
  return () => {};
}

function getGuestToSnapshot(): string {
  try {
    return sanitizeGuestName(new URLSearchParams(window.location.search).get('to'));
  } catch {
    return '';
  }
}

function getLangSnapshot(): LocaleCode | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('lang');
    if (raw) return resolveLocale(raw);
  } catch {
    // ignore
  }
  return null;
}

/**
 * Renders the exact opening ceremony & scroll story locked strictly to the
 * template's original designed tier (BUG-04 — no Preview Plan Tier switcher).
 */
export function InvitationExperience({
  invitation,
  initialBlessings = [],
  isDemo = false,
}: InvitationExperienceProps) {
  const theme = getThemeConfig(invitation.themeId);
  const { setLang: setGlobalLang } = useLanguage();
  const queryLang = useSyncExternalStore(subscribeSearch, getLangSnapshot, () => null);
  const [localeOverride, setLocaleOverride] = useState<LocaleCode | null>(null);
  const locale = localeOverride ?? queryLang ?? resolveLocale(invitation.language);

  const handleLocaleChange = (next: LocaleCode) => {
    setLocaleOverride(next);
    setGlobalLang(next);
  };

  const prefersReduced = Boolean(useReducedMotion());
  const [isOpen, setIsOpen] = useState(false);
  const [crackersTrigger, setCrackersTrigger] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [revealAnnounced, setRevealAnnounced] = useState(false);
  const heroWrapperRef = useRef<HTMLDivElement | null>(null);
  const effectivelyOpen = isOpen || prefersReduced;

  useEffect(() => {
    if (!isOpen) return;
    const raf = window.requestAnimationFrame(() => {
      setRevealAnnounced(true);
      heroWrapperRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isOpen]);

  // CR-44a: Minimal funnel event when a Concierge Studio Edition preview opens
  useEffect(() => {
    if (theme.requiredTier === 'concierge') {
      trackStudioFunnelEvent('studio_preview_opened', {
        templateId: theme.id,
        currentTier: invitation.planTier ?? 'draft',
      });
    }
  }, [theme.id, theme.requiredTier, invitation.planTier]);

  const guestToName = useSyncExternalStore(subscribeSearch, getGuestToSnapshot, () => '');

  // Strictly lock to the template's original designed tier
  const activeTier = isDemo ? theme.requiredTier : invitation.planTier;
  const capabilities = getPlanCapabilities(activeTier);
  const effectiveOpening = isDemo ? theme.defaultOpening : invitation.openingStyle;
  const dict = getDictionary(locale);
  const effectiveRtl =
    locale === 'ur' || (locale === resolveLocale(invitation.language) && invitation.isRtl);

  // CR-43: Automatically transition live invitations into Post-Event Mode 6h after final event
  const inPostEvent =
    !isDemo && isPostEventMode(invitation.subEvents, invitation.timezone);

  if (inPostEvent) {
    return (
      <PostEventView
        invitation={invitation}
        theme={theme}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        initialBlessings={initialBlessings}
      />
    );
  }

  return (
    <>
      {CONCIERGE_OPENING_IDS.has(theme.id) ? (
        <ConciergeOpeningStage
          theme={theme}
          hostNames={invitation.hostNames}
          eventYear={invitation.subEvents[0]?.dateIso?.slice(0, 4)}
          storyChapterCount={
            invitation.subEvents.length + 2 + (initialBlessings.length > 0 ? 1 : 0)
          }
          dict={dict}
          isOpen={effectivelyOpen}
          onOpen={() => setIsOpen(true)}
        />
      ) : (
        <OpeningStage
          openingStyle={effectiveOpening}
          theme={theme}
          hostNames={invitation.hostNames}
          greetingLine={invitation.greetingLine}
          sacredHeader={invitation.sacredHeader}
          isRtl={effectiveRtl}
          dict={dict}
          isOpen={effectivelyOpen}
          customMonogram={invitation.customMonogram}
          customMonogramUrl={invitation.customMonogramUrl}
          onOpen={() => {
            setIsOpen(true);
            if (invitation.interactiveExtras.festiveCrackersEnabled) {
              setCrackersTrigger((n) => n + 1);
            }
          }}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
        />
      )}

      <p className="sr-only" aria-live="polite">
        {revealAnnounced ? `${invitation.hostNames} invitation opened` : ''}
      </p>

      <div
        ref={heroWrapperRef}
        tabIndex={-1}
        className={`focus:outline-none ${effectivelyOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none'}`}
      >
        {theme.id === 'story-reel-premiere' ? (
          <StoryReelExperience
            invitation={invitation}
            theme={theme}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            dict={dict}
            prefersReduced={prefersReduced}
            initialBlessings={initialBlessings}
            isDemo={isDemo}
            onReplayOpening={() => setIsOpen(false)}
          />
        ) : theme.id === 'monograph-spread-folio' ? (
          <MonographFlipbookExperience
            invitation={invitation}
            theme={theme}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            dict={dict}
            prefersReduced={prefersReduced}
            initialBlessings={initialBlessings}
            isDemo={isDemo}
          />
        ) : theme.id === 'destination-passport-pass' ? (
          <PassportPassExperience
            invitation={invitation}
            theme={theme}
            guestToName={guestToName}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            dict={dict}
            isDemo={isDemo}
          />
        ) : theme.id === 'vinyl-voice-postcard' ? (
          <VinylPostcardExperience
            invitation={invitation}
            theme={theme}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            dict={dict}
            prefersReduced={prefersReduced}
            isDemo={isDemo}
          />
        ) : (
          <ScrollStory
            invitation={invitation}
            theme={theme}
            capabilities={capabilities}
            guestToName={guestToName}
            locale={locale}
            onLocaleChange={handleLocaleChange}
            onReplayOpening={() => setIsOpen(false)}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            initialBlessings={initialBlessings}
            isDemo={isDemo}
            isOpen={effectivelyOpen}
            crackersTrigger={crackersTrigger}
          />
        )}
      </div>

      {/* Non-blocking celebration touch sparkles for Royal & Concierge once opened (CR-22) */}
      <RoyalTouchSparkles
        theme={theme}
        enabled={!prefersReduced && effectivelyOpen && (activeTier === 'royal' || activeTier === 'concierge')}
      />

      {/* Unobstructed minimal corner chrome for live demos (CR-37A, zero duplicate mute) */}
      {isDemo && effectivelyOpen && <FloatingDemoChrome templateId={theme.id} />}
    </>
  );
}

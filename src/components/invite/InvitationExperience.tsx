'use client';

import { useState, useSyncExternalStore } from 'react';
import type { Invitation } from '@/types/invitation';
import { getThemeConfig } from '@/lib/themes/registry';
import { getPlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { isPostEventMode } from '@/lib/utils/eventDate';
import { OpeningStage } from './OpeningStage';
import { ScrollStory } from './ScrollStory';
import { PostEventView } from './PostEventView';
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

  const [isOpen, setIsOpen] = useState(false);
  const [crackersTrigger, setCrackersTrigger] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);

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
      <OpeningStage
        openingStyle={effectiveOpening}
        theme={theme}
        hostNames={invitation.hostNames}
        greetingLine={invitation.greetingLine}
        sacredHeader={invitation.sacredHeader}
        isRtl={effectiveRtl}
        dict={dict}
        isOpen={isOpen}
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

      <div className={isOpen ? 'pointer-events-auto' : 'pointer-events-none'}>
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
          isOpen={isOpen}
          crackersTrigger={crackersTrigger}
        />
      </div>

      {/* Non-blocking celebration touch sparkles for Royal & Concierge once opened (CR-22) */}
      <RoyalTouchSparkles
        theme={theme}
        enabled={isOpen && (activeTier === 'royal' || activeTier === 'concierge')}
      />

      {/* Unobstructed minimal corner chrome for live demos (CR-37A, zero duplicate mute) */}
      {isDemo && isOpen && <FloatingDemoChrome templateId={theme.id} />}
    </>
  );
}

'use client';

import { useState } from 'react';
import type { Invitation } from '@/types/invitation';
import { getThemeConfig } from '@/lib/themes/registry';
import { getDictionary, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { OpeningStage } from './OpeningStage';
import { ScrollStory } from './ScrollStory';

interface InvitationExperienceProps {
  invitation: Invitation;
  initialBlessings?: Array<{ id: string; guestName: string; message: string }>;
  isDemo?: boolean;
}

export function InvitationExperience({
  invitation,
  initialBlessings = [],
  isDemo = false,
}: InvitationExperienceProps) {
  const theme = getThemeConfig(invitation.themeId);
  const [locale, setLocale] = useState<LocaleCode>(resolveLocale(invitation.language));
  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const dict = getDictionary(locale);
  const effectiveRtl = locale === 'ur' || (locale === resolveLocale(invitation.language) && invitation.isRtl);

  return (
    <>
      <OpeningStage
        openingStyle={invitation.openingStyle}
        theme={theme}
        hostNames={invitation.hostNames}
        greetingLine={invitation.greetingLine}
        sacredHeader={invitation.sacredHeader}
        isRtl={effectiveRtl}
        dict={dict}
        isOpen={isOpen}
        onOpen={() => setIsOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <ScrollStory
        invitation={invitation}
        theme={theme}
        locale={locale}
        onLocaleChange={setLocale}
        onReplayOpening={() => setIsOpen(false)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        initialBlessings={initialBlessings}
        isDemo={isDemo}
      />
    </>
  );
}

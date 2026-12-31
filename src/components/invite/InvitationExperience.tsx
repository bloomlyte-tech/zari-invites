'use client';

import { useState, useSyncExternalStore } from 'react';
import { RotateCcw, SlidersHorizontal, User, X } from 'lucide-react';
import type { Invitation, PlanTier } from '@/types/invitation';
import { getThemeConfig } from '@/lib/themes/registry';
import { getPlanCapabilities } from '@/lib/config/planFeatures';
import { getDictionary, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { OpeningStage } from './OpeningStage';
import { ScrollStory } from './ScrollStory';
import { sanitizeGuestName } from './GuestInteractions';

interface InvitationExperienceProps {
  invitation: Invitation;
  initialBlessings?: Array<{ id: string; guestName: string; message: string }>;
  isDemo?: boolean;
}

const PLAN_TIERS: PlanTier[] = ['free', 'classic', 'royal', 'concierge'];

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
function getPlanSnapshot(fallback: PlanTier): PlanTier {
  try {
    const p = new URLSearchParams(window.location.search).get('plan');
    if (p === 'free' || p === 'classic' || p === 'royal' || p === 'concierge') return p;
  } catch {
    // ignore
  }
  return fallback;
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

export function InvitationExperience({
  invitation,
  initialBlessings = [],
  isDemo = false,
}: InvitationExperienceProps) {
  const theme = getThemeConfig(invitation.themeId);
  const { setLang: setGlobalLang } = useLanguage();
  const queryLang = useSyncExternalStore(
    subscribeSearch,
    getLangSnapshot,
    () => null
  );
  const [localeOverride, setLocaleOverride] = useState<LocaleCode | null>(null);
  const locale = localeOverride ?? queryLang ?? resolveLocale(invitation.language);
  const handleLocaleChange = (next: LocaleCode) => {
    setLocaleOverride(next);
    setGlobalLang(next);
  };
  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Demo-only live tier preview state
  const [demoPanelOpen, setDemoPanelOpen] = useState(false);
  const [demoGuestToggle, setDemoGuestToggle] = useState(false);

  const queryGuestName = useSyncExternalStore(
    subscribeSearch,
    getGuestToSnapshot,
    () => ''
  );
  const queryPlan = useSyncExternalStore(
    subscribeSearch,
    () => getPlanSnapshot(invitation.planTier),
    () => invitation.planTier
  );

  const [demoTierOverride, setDemoTierOverride] = useState<PlanTier | null>(null);
  const demoTier = demoTierOverride ?? queryPlan;

  const activeTier: PlanTier = isDemo ? demoTier : invitation.planTier;
  const capabilities = getPlanCapabilities(activeTier);
  const effectiveOpening =
    capabilities.allOpenings ||
    invitation.openingStyle === 'palm-fan' ||
    invitation.openingStyle === 'toran-pull'
      ? invitation.openingStyle
      : 'wax-envelope';
  const guestToName = queryGuestName || (isDemo && demoGuestToggle ? 'Sharma Family' : '');

  const dict = getDictionary(locale);
  const effectiveRtl =
    locale === 'ur' || (locale === resolveLocale(invitation.language) && invitation.isRtl);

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
        onOpen={() => setIsOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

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
      />

      {/* Sleek collapsible Tier Preview Pill — rendered ONLY on /demo/[themeId] */}
      {isDemo && (
        <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-2">
          {demoPanelOpen && (
            <div className="w-64 rounded-2xl border border-[#C8A24A]/50 bg-[#0B0B0C]/92 p-4 text-[#FAF6F0] shadow-2xl backdrop-blur-md">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#F2D88F]">
                  Preview Plan Tier
                </span>
                <button
                  type="button"
                  onClick={() => setDemoPanelOpen(false)}
                  aria-label="Close tier preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#FAF6F0]/70 hover:text-[#F2D88F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {PLAN_TIERS.map((tier) => {
                  const active = demoTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setDemoTierOverride(tier)}
                      className={`min-h-[40px] rounded-lg border text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
                        active
                          ? 'border-[#C8A24A] bg-[#C8A24A] text-[#0B0B0C]'
                          : 'border-[#C8A24A]/35 text-[#FAF6F0]/80 hover:border-[#F2D88F]'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-col gap-1.5 border-t border-[#C8A24A]/25 pt-3">
                <button
                  type="button"
                  onClick={() => setDemoGuestToggle((prev) => !prev)}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-3 text-[10px] font-medium uppercase tracking-[0.14em] ${
                    demoGuestToggle
                      ? 'border-[#F2D88F] bg-[#C8A24A]/20 text-[#F2D88F]'
                      : 'border-[#C8A24A]/30 text-[#FAF6F0]/80'
                  }`}
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>?to=Sharma Family</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDemoPanelOpen(false);
                    setIsOpen(false);
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#C8A24A]/40 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#F2D88F] hover:bg-[#C8A24A]/15"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Replay Ceremony</span>
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setDemoPanelOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border border-[#C8A24A]/65 bg-[#0B0B0C]/88 px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F2D88F] shadow-xl backdrop-blur-md"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tier: {demoTier}</span>
          </button>
        </div>
      )}
    </>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Invitation, TranslatedInvitePayload } from '@/types/invitation';
import type { LocaleCode } from '@/lib/i18n';

const sessionCache = new Map<string, TranslatedInvitePayload>();

function applyTranslation(inv: Invitation, tr?: TranslatedInvitePayload | null): Invitation {
  if (!tr) return inv;

  const subEvents = inv.subEvents.map((ev) => {
    const match = tr.subEvents?.find((t) => t.id === ev.id);
    if (!match) return ev;
    return {
      ...ev,
      title: match.title || ev.title,
      venueName: match.venueName || ev.venueName,
      dressCode: match.dressCode ?? ev.dressCode,
    };
  });

  const storyMilestones = inv.storyMilestones?.map((m, idx) => {
    const match = tr.storyMilestones?.[idx];
    if (!match) return m;
    return { ...m, title: match.title || m.title, note: match.note || m.note };
  });

  const travelConcierge =
    inv.travelConcierge && tr.travelConcierge
      ? {
          ...inv.travelConcierge,
          nearestTransit:
            tr.travelConcierge.nearestTransit ?? inv.travelConcierge.nearestTransit,
          stayNote: tr.travelConcierge.stayNote ?? inv.travelConcierge.stayNote,
        }
      : inv.travelConcierge;

  return {
    ...inv,
    headline: tr.headline || inv.headline,
    greetingLine: tr.greetingLine ?? inv.greetingLine,
    subEvents,
    storyMilestones,
    travelConcierge,
    interactiveExtras: tr.scratchCardText
      ? { ...inv.interactiveExtras, scratchCardText: tr.scratchCardText }
      : inv.interactiveExtras,
  };
}

/**
 * Returns the invitation localized into `lang`:
 * 1. If `lang` matches the invitation's base language, returns original immediately.
 * 2. If `invitation.translations?.[lang]` or sessionCache has it, merges immediately (₹0).
 * 3. Otherwise invokes `POST /api/translate` once (cached in Firestore + session memory).
 */
export function useLocalizedInvite(
  invitation: Invitation,
  lang: LocaleCode
): { localized: Invitation; translating: boolean } {
  const baseLang = (invitation.language || 'en').toLowerCase().split('-')[0];
  const cacheKey = `${invitation.slug}::${lang}`;
  const preloaded = invitation.translations?.[lang];
  const [fetched, setFetched] = useState<Record<string, TranslatedInvitePayload>>({});
  const [inFlightKey, setInFlightKey] = useState<string | null>(null);

  const needsFetch =
    lang !== baseLang && !preloaded && !fetched[cacheKey] && !sessionCache.has(cacheKey);

  useEffect(() => {
    if (!needsFetch) return;
    let active = true;

    const payload: TranslatedInvitePayload = {
      headline: invitation.headline,
      greetingLine: invitation.greetingLine || undefined,
      scratchCardText: invitation.interactiveExtras.scratchCardText,
      subEvents: invitation.subEvents.map((ev) => ({
        id: ev.id,
        title: ev.title,
        venueName: ev.venueName,
        dressCode: ev.dressCode,
      })),
      storyMilestones: invitation.storyMilestones?.map((m) => ({
        title: m.title,
        note: m.note,
      })),
      travelConcierge: invitation.travelConcierge
        ? {
            nearestTransit: invitation.travelConcierge.nearestTransit,
            stayNote: invitation.travelConcierge.stayNote,
          }
        : undefined,
    };

    Promise.resolve()
      .then(() => {
        if (active) setInFlightKey(cacheKey);
        return fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: invitation.slug.startsWith('demo-') ? undefined : invitation.slug,
            targetLang: lang,
            payload,
          }),
        });
      })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { fallback?: boolean; payload?: TranslatedInvitePayload } | null) => {
        if (!active || !json?.payload || json.fallback) return;
        sessionCache.set(cacheKey, json.payload);
        setFetched((prev) => ({ ...prev, [cacheKey]: json.payload! }));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setInFlightKey((cur) => (cur === cacheKey ? null : cur));
      });

    return () => {
      active = false;
    };
  }, [needsFetch, cacheKey, invitation, lang]);

  const activeTranslation =
    lang === baseLang
      ? undefined
      : (preloaded ?? fetched[cacheKey] ?? sessionCache.get(cacheKey));

  const localized = useMemo(
    () => applyTranslation(invitation, activeTranslation),
    [invitation, activeTranslation]
  );

  return { localized, translating: inFlightKey === cacheKey };
}

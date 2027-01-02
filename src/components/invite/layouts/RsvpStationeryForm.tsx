'use client';

import { CheckCircle2, Minus, Plus } from 'lucide-react';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';
import type { RsvpController } from './types';

export type RsvpVariant = 'arch' | 'farman' | 'postcard' | 'pocket' | 'ticket' | 'velvet';

interface RsvpStationeryFormProps {
  rsvp: RsvpController;
  palette: ThemePalette;
  dict: Dictionary;
  songRequestEnabled: boolean;
  variant: RsvpVariant;
}

/**
 * Boutique letterpress RSVP form using bottom hairline inputs (zero raw SaaS boxes).
 * Wrapped in each archetype's signature stationery frame.
 */
export function RsvpStationeryForm({
  rsvp,
  palette,
  dict,
  songRequestEnabled,
  variant,
}: RsvpStationeryFormProps) {
  const frameStyle = (() => {
    switch (variant) {
      case 'arch':
        return {
          className: 'rounded-t-[160px] rounded-b-lg border px-7 pb-8 pt-14',
          style: { borderColor: palette.accent, backgroundColor: palette.surfaceAlt },
        };
      case 'farman':
        return {
          className: 'border-2 px-6 py-8 outline outline-1 -outline-offset-[7px]',
          style: { borderColor: palette.accent, outlineColor: palette.accentSoft, backgroundColor: palette.surfaceAlt },
        };
      case 'postcard':
        return {
          className: 'rounded-sm border border-dashed px-6 py-8',
          style: { borderColor: palette.accent, backgroundColor: palette.surfaceAlt },
        };
      case 'pocket':
        return {
          className: 'rounded-t-2xl border-t-2 border-x border-b px-6 py-8',
          style: { borderColor: palette.accentSoft, borderTopColor: palette.accent, backgroundColor: palette.surface },
        };
      case 'ticket':
        return {
          className: 'rounded-sm border-y-2 border-dashed px-6 py-8',
          style: { borderColor: palette.accent, backgroundColor: palette.surfaceAlt },
        };
      case 'velvet':
      default:
        return {
          className: 'rounded-2xl border px-6 py-8',
          style: { borderColor: palette.accentSoft, backgroundColor: palette.surfaceAlt },
        };
    }
  })();

  const inputStyle = {
    borderColor: palette.accentSoft,
    color: palette.ink,
  };

  return (
    <div className={frameStyle.className} style={frameStyle.style}>
      <div className="mb-7 text-center">
        {variant === 'ticket' && (
          <p
            className="mb-2 inline-block rounded-sm border border-dashed px-3 py-0.5 font-sans text-[9px] font-bold uppercase tracking-[0.28em]"
            style={{ borderColor: palette.accent, color: palette.accent }}
          >
            Admit One · VIP Pass
          </p>
        )}
        <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.28em]" style={{ color: palette.accent }}>
          {dict.rsvp}
        </p>
        <p className="mt-1.5 font-serif text-lg italic" style={{ color: palette.inkMuted }}>
          {dict.rsvpSubtitle}
        </p>
      </div>

      {rsvp.feedback?.ok ? (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <CheckCircle2 className="h-9 w-9" style={{ color: palette.accent }} aria-hidden="true" />
          <p className="font-serif text-xl">{rsvp.feedback.msg}</p>
        </div>
      ) : (
        <form onSubmit={rsvp.onSubmit} className="flex flex-col gap-6 font-sans text-xs">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={rsvp.honeypot}
            onChange={(e) => rsvp.setHoneypot(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <label className="flex flex-col gap-1 text-start">
            <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
              {dict.guestName} *
            </span>
            <input
              type="text"
              required
              maxLength={100}
              value={rsvp.guestName}
              onChange={(e) => rsvp.setGuestName(e.target.value)}
              placeholder={dict.guestNamePlaceholder}
              className="min-h-[44px] border-0 border-b bg-transparent px-0 text-sm focus:outline-none"
              style={inputStyle}
            />
          </label>

          <div className="flex flex-col gap-2 text-start">
            <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
              {dict.attending}
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => rsvp.setAttending(true)}
                className="min-h-[44px] touch-manipulation border-b-2 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                style={{
                  borderColor: rsvp.attending ? palette.accent : palette.accentSoft,
                  color: rsvp.attending ? palette.accent : palette.inkMuted,
                }}
              >
                {dict.yesAttending}
              </button>
              <button
                type="button"
                onClick={() => rsvp.setAttending(false)}
                className="min-h-[44px] touch-manipulation border-b-2 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                style={{
                  borderColor: !rsvp.attending ? palette.accent : palette.accentSoft,
                  color: !rsvp.attending ? palette.accent : palette.inkMuted,
                }}
              >
                {dict.notAttending}
              </button>
            </div>
          </div>

          {rsvp.attending && (
            <>
              <div className="flex flex-col gap-2.5 text-start">
                <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                  {dict.guestCount} *
                </span>
                <div
                  role="radiogroup"
                  aria-label={dict.guestCount}
                  className="grid grid-cols-5 gap-2"
                >
                  {[
                    { value: 1, label: dict.rsvpAlone || 'Alone' },
                    { value: 2, label: '+1' },
                    { value: 3, label: '+2' },
                    { value: 4, label: '+3' },
                    { value: 5, label: '5+' },
                  ].map((opt) => {
                    const isFivePlus = opt.value === 5;
                    const active = isFivePlus
                      ? rsvp.guestCount >= 5
                      : rsvp.guestCount === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          rsvp.setGuestCount(
                            isFivePlus ? Math.max(5, rsvp.guestCount) : opt.value
                          )
                        }
                        className="flex min-h-[44px] touch-manipulation items-center justify-center rounded-full border px-1.5 text-[11px] font-semibold tracking-[0.04em] transition-colors focus:outline-none focus-visible:ring-2"
                        style={{
                          backgroundColor: active ? palette.accent : 'transparent',
                          borderColor: active ? palette.accent : palette.accentSoft,
                          color: active
                            ? palette.isDarkCard
                              ? '#0B0B0C'
                              : '#FAF6F0'
                            : palette.ink,
                        }}
                      >
                        <span className="whitespace-nowrap">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
                {rsvp.guestCount >= 5 && (
                  <div
                    className="mt-1 inline-flex items-center self-start rounded-full border"
                    style={{ borderColor: palette.accentSoft }}
                  >
                    <button
                      type="button"
                      aria-label="Decrease guests"
                      onClick={() => rsvp.setGuestCount(Math.max(5, rsvp.guestCount - 1))}
                      disabled={rsvp.guestCount <= 5}
                      className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-s-full transition-opacity disabled:opacity-35"
                      style={{ color: palette.ink }}
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      className="min-w-[2.5rem] text-center text-sm font-semibold tabular-nums"
                      style={{ color: palette.accent }}
                    >
                      {rsvp.guestCount}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase guests"
                      onClick={() => rsvp.setGuestCount(Math.min(10, rsvp.guestCount + 1))}
                      disabled={rsvp.guestCount >= 10}
                      className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-e-full transition-opacity disabled:opacity-35"
                      style={{ color: palette.ink }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <label className="flex flex-col gap-1 text-start">
                <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                  {dict.dietaryNotes}
                </span>
                <input
                  type="text"
                  maxLength={240}
                  value={rsvp.dietaryNotes}
                  onChange={(e) => rsvp.setDietaryNotes(e.target.value)}
                  placeholder={dict.dietaryPlaceholder}
                  className="min-h-[44px] border-0 border-b bg-transparent px-0 text-sm focus:outline-none"
                  style={inputStyle}
                />
              </label>
            </>
          )}

          <label className="flex flex-col gap-1 text-start">
            <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
              {dict.blessingMessage}
            </span>
            <textarea
              rows={2}
              maxLength={500}
              value={rsvp.blessingMessage}
              onChange={(e) => rsvp.setBlessingMessage(e.target.value)}
              placeholder={dict.blessingPlaceholder}
              className="border-0 border-b bg-transparent px-0 py-2 text-sm focus:outline-none"
              style={inputStyle}
            />
          </label>

          {/* CR-66: Compact wish recipient selector (Both Families / Bride's / Groom's) */}
          {rsvp.setWishRecipient && (
            <div className="flex flex-col gap-1.5 text-start">
              <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                {dict.wishToLabel}
              </span>
              <div
                role="radiogroup"
                aria-label={dict.wishToLabel}
                className="flex flex-wrap gap-1.5"
              >
                {(
                  [
                    { id: 'both', label: dict.wishToBoth },
                    { id: 'bride', label: dict.wishToBride },
                    { id: 'groom', label: dict.wishToGroom },
                  ] as const
                ).map((opt) => {
                  const active = (rsvp.wishRecipient ?? 'both') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => rsvp.setWishRecipient?.(opt.id)}
                      className="min-h-[36px] touch-manipulation rounded-full border px-3 font-sans text-[10px] font-semibold tracking-[0.06em] transition-colors"
                      style={
                        active
                          ? {
                              backgroundColor: palette.accent,
                              borderColor: palette.accent,
                              color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
                            }
                          : {
                              borderColor: palette.accentSoft,
                              color: palette.inkMuted,
                            }
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {rsvp.attending && songRequestEnabled && (
            <label className="flex flex-col gap-1 text-start">
              <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: palette.inkMuted }}>
                {dict.songRequest}
              </span>
              <input
                type="text"
                maxLength={120}
                value={rsvp.songRequest}
                onChange={(e) => rsvp.setSongRequest(e.target.value)}
                placeholder={dict.songRequestPlaceholder}
                className="min-h-[44px] border-0 border-b bg-transparent px-0 text-sm focus:outline-none"
                style={inputStyle}
              />
            </label>
          )}

          {rsvp.feedback && !rsvp.feedback.ok && (
            <p className="text-center text-xs text-red-500">{rsvp.feedback.msg}</p>
          )}

          <button
            type="submit"
            disabled={rsvp.submitting}
            className="mt-2 min-h-[48px] w-full touch-manipulation rounded-full font-sans text-[11px] font-semibold uppercase tracking-[0.24em] transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              backgroundColor: palette.accent,
              color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
            }}
          >
            {rsvp.submitting ? dict.sending : dict.sendRsvp}
          </button>
        </form>
      )}
    </div>
  );
}

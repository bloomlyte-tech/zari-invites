'use client';

import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Phone,
  MessageCircle,
  Plane,
  Hotel,
  Play,
  Pause,
  Volume2,
  Sparkles,
} from 'lucide-react';
import type { StoryMilestone, TravelConcierge } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import { getDictionary, type Dictionary, type LocaleCode } from '@/lib/i18n';

const GREETING_TEMPLATES: Record<LocaleCode, (name: string) => string> = {
  en: (name) => `Dear ${name}, you are warmly invited`,
  hi: (name) => `प्रिय ${name}, आपको सस्नेह आमंत्रित किया जाता है`,
  ur: (name) => `محترم ${name}، آپ کو خلوصِ دل سے مدعو کیا جاتا ہے`,
  kn: (name) => `ಆತ್ಮೀಯ ${name}, ನಿಮಗೆ ಆದರದ ಆಹ್ವಾನ`,
  ta: (name) => `அன்புள்ள ${name}, உங்களை அன்புடன் அழைக்கிறோம்`,
  te: (name) => `ప్రియమైన ${name}, మిమ్మల్ని ప్రేమతో ఆహ్వానిస్తున్నాము`,
};

export function sanitizeGuestName(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/[<>"'`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

/** Classic+: Personalized Guest Greeting Banner (?to=...) */
export function PersonalizedGreetingBanner({
  guestName,
  locale,
  palette,
}: {
  guestName: string;
  locale: LocaleCode;
  palette: ThemePalette;
}) {
  const safe = sanitizeGuestName(guestName);
  if (!safe) return null;
  const text = (GREETING_TEMPLATES[locale] ?? GREETING_TEMPLATES.en)(safe);
  const isRtl = locale === 'ur';

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="mx-auto mt-1 max-w-[350px] rounded-2xl border px-5 py-2.5 text-center shadow-sm"
      style={{
        backgroundColor: palette.surfaceAlt,
        borderColor: palette.accent,
        color: palette.ink,
        boxShadow: `inset 0 0 0 1px ${palette.accentSoft}`,
      }}
    >
      <p
        className={`flex items-center justify-center gap-2 font-serif text-[15px] font-medium sm:text-base ${
          isRtl ? 'leading-[2.0]' : 'leading-snug'
        }`}
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
        <span>{text}</span>
      </p>
    </motion.div>
  );
}

type ReactionKey = 'mubarak' | 'blessings' | 'happy' | 'cantWait';

const REACTION_ITEMS: Array<{ key: ReactionKey; emoji: string; dictKey: keyof Dictionary }> = [
  { key: 'mubarak', emoji: '🤲', dictKey: 'reactionMubarak' },
  { key: 'blessings', emoji: '🌸', dictKey: 'reactionBlessings' },
  { key: 'happy', emoji: '💛', dictKey: 'reactionHappy' },
  { key: 'cantWait', emoji: '🎉', dictKey: 'reactionCantWait' },
];

/** Classic+: Elder-Friendly One-Tap Blessings */
export function OneTapBlessings({
  slug,
  isDemo,
  palette,
  dict,
  tradition,
}: {
  slug: string;
  isDemo?: boolean;
  palette: ThemePalette;
  dict?: Dictionary;
  tradition?: string;
}) {
  const labels = dict ?? getDictionary('en');
  const isIslamicCompatible = tradition === 'islamic';
  const items = isIslamicCompatible
    ? REACTION_ITEMS
    : REACTION_ITEMS.map((item) =>
        item.key === 'mubarak'
          ? { ...item, emoji: '✨' }
          : item
      );
  const labelFor = (item: (typeof REACTION_ITEMS)[number]) =>
    item.key === 'mubarak' && !isIslamicCompatible ? 'Best Wishes' : labels[item.dictKey];
  const [counts, setCounts] = useState<Record<ReactionKey, number>>({
    mubarak: 18,
    blessings: 24,
    happy: 15,
    cantWait: 11,
  });
  const [tapped, setTapped] = useState<ReactionKey | null>(null);

  async function handleTap(key: ReactionKey) {
    setCounts((prev) => ({ ...prev, [key]: prev[key] + 1 }));
    setTapped(key);
    window.setTimeout(() => setTapped((cur) => (cur === key ? null : cur)), 650);

    try {
      await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, reaction: key, demo: isDemo }),
      });
    } catch {
      // Optimistic count remains graceful offline / in restricted webviews.
    }
  }

  return (
    <section id="chapter-extras" className="relative z-10 scroll-mt-20 px-4 py-10 sm:px-6">
      <p
        className="mb-4 text-center font-sans text-[11px] font-medium uppercase tracking-[0.22em]"
        style={{ color: palette.accent }}
      >
        {labels.oneTapBlessingTitle}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {items.map((item) => {
          const active = tapped === item.key;
          return (
            <motion.button
              key={item.key}
              type="button"
              onClick={() => handleTap(item.key)}
              whileTap={{ scale: 0.94 }}
              animate={active ? { scale: [1, 1.07, 1] } : { scale: 1 }}
              transition={{ duration: 0.32 }}
              className="flex min-h-[48px] touch-manipulation items-center justify-between gap-1.5 rounded-full border px-2.5 py-1.5 text-start font-sans text-xs transition-colors sm:px-3"
              style={{
                backgroundColor: active ? palette.accent : palette.surfaceAlt,
                borderColor: active ? palette.accent : palette.accentSoft,
                color: active ? (palette.isDarkCard ? '#0B0B0C' : '#FAF6F0') : palette.ink,
              }}
            >
              <span className="flex min-w-0 items-center gap-1 font-medium leading-tight">
                <span className="shrink-0" aria-hidden="true">{item.emoji}</span>
                <span className="text-[10.5px] leading-tight sm:text-[11px]">{labelFor(item)}</span>
              </span>
              <span className="shrink-0 text-[10px] font-semibold tabular-nums opacity-80">
                {counts[item.key]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

/** Classic+: Tactile Dress Code Fabric Color Swatches */
export function DressCodeSwatches({
  colors,
  accentSoft,
}: {
  colors?: string[];
  accentSoft: string;
}) {
  if (!colors || colors.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 ps-5 pt-1" aria-label="Dress code color swatches">
      {colors.map((hex) => (
        <span
          key={hex}
          title={hex}
          className="h-6 w-6 rounded-full border shadow-inner ring-1 ring-black/20"
          style={{
            background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.28) 0%, ${hex} 58%, rgba(0,0,0,0.2) 100%)`,
            borderColor: accentSoft,
          }}
        />
      ))}
    </div>
  );
}

/** Concierge: Swipeable "Our Story" Milestone Cards */
export function StoryTimeline({
  milestones,
  palette,
  dict,
}: {
  milestones?: StoryMilestone[];
  palette: ThemePalette;
  dict?: Dictionary;
}) {
  if (!milestones || milestones.length === 0) return null;
  const labels = dict ?? getDictionary('en');
  return (
    <section className="relative z-10 py-10">
      <h2
        className="mb-5 px-6 text-center font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
        style={{ color: palette.accent }}
      >
        {labels.ourStory}
      </h2>
      <div className="flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-6 pb-2">
        {milestones.map((m, idx) => (
          <div
            key={`${m.title}-${idx}`}
            className="w-[268px] shrink-0 snap-center rounded-2xl border p-6 text-start"
            style={{
              backgroundColor: palette.surfaceAlt,
              borderColor: palette.accentSoft,
            }}
          >
            {m.date && (
              <p
                className="font-sans text-[10px] font-medium uppercase tracking-[0.18em]"
                style={{ color: palette.accent }}
              >
                {m.date}
              </p>
            )}
            <h3 className="mt-1 font-serif text-xl font-medium" style={{ color: palette.ink }}>
              {m.title}
            </h3>
            <p className="mt-2 font-sans text-xs leading-relaxed" style={{ color: palette.inkMuted }}>
              {m.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Concierge: Travel & Host Contact Concierge Card */
export function TravelConciergeCard({
  concierge,
  palette,
  dict,
}: {
  concierge?: TravelConcierge;
  palette: ThemePalette;
  dict?: Dictionary;
}) {
  if (!concierge) return null;
  const labels = dict ?? getDictionary('en');
  const cleanDigits = (v?: string) => (v ? v.replace(/[^\d+]/g, '') : '');
  const tel = cleanDigits(concierge.hostPhone);
  const wa = concierge.hostWhatsapp ? concierge.hostWhatsapp.replace(/\D/g, '') : '';

  return (
    <section className="relative z-10 px-6 py-10">
      <div
        className="rounded-2xl border p-6 text-start"
        style={{ backgroundColor: palette.surfaceAlt, borderColor: palette.accentSoft }}
      >
        <h2
          className="mb-4 text-center font-sans text-[11px] font-medium uppercase tracking-[0.24em]"
          style={{ color: palette.accent }}
        >
          {labels.travelConcierge}
        </h2>

        <div className="flex flex-col gap-3 font-sans text-xs">
          {concierge.nearestTransit && (
            <div className="flex items-start gap-2.5">
              <Plane className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
              <p style={{ color: palette.ink }}>{concierge.nearestTransit}</p>
            </div>
          )}
          {concierge.stayNote && (
            <div className="flex items-start gap-2.5">
              <Hotel className="mt-0.5 h-4 w-4 shrink-0" style={{ color: palette.accent }} aria-hidden="true" />
              <p style={{ color: palette.inkMuted }}>{concierge.stayNote}</p>
            </div>
          )}

          {(tel || wa) && (
            <div className="mt-2 border-t pt-3.5" style={{ borderColor: palette.accentSoft }}>
              {concierge.hostContactName && (
                <p className="mb-2.5 text-[10px] uppercase tracking-[0.16em]" style={{ color: palette.inkMuted }}>
                  {labels.hostDesk} · {concierge.hostContactName}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                {tel && (
                  <a
                    href={`tel:${tel}`}
                    className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
                    style={{ borderColor: palette.accent, color: palette.ink }}
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {labels.callHost}
                  </a>
                )}
                {wa && (
                  <a
                    href={`https://wa.me/${wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
                    style={{
                      backgroundColor: palette.accent,
                      borderColor: palette.accent,
                      color: palette.isDarkCard ? '#0B0B0C' : '#FAF6F0',
                    }}
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {labels.whatsappHost}
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Concierge: Minimalist Audio Welcome Note play/pause pill */
export function VoiceWelcomePill({
  url,
  palette,
  dict,
}: {
  url?: string;
  palette: ThemePalette;
  dict?: Dictionary;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  if (!url) return null;
  const labels = dict ?? getDictionary('en');

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  return (
    <div className="flex justify-center pb-2">
      <audio ref={audioRef} src={url} preload="none" onEnded={() => setPlaying(false)} />
      <button
        type="button"
        onClick={toggle}
        className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border px-4 font-sans text-[11px] font-medium uppercase tracking-[0.16em]"
        style={{
          backgroundColor: palette.surfaceAlt,
          borderColor: palette.accent,
          color: palette.ink,
        }}
      >
        {playing ? <Pause className="h-3.5 w-3.5" style={{ color: palette.accent }} /> : <Play className="h-3.5 w-3.5" style={{ color: palette.accent }} />}
        <span>{playing ? labels.voiceWelcomePlaying : labels.voiceWelcomePlay}</span>
        <Volume2 className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
      </button>
    </div>
  );
}

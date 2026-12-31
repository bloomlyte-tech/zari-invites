'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Crown,
  ExternalLink,
  LayoutDashboard,
  MessageCircle,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';
import {
  CAPTION_TONES,
  buildDeterministicCaption,
  buildPersonalizedInviteUrl,
  buildWhatsAppShareUrl,
  type CaptionTone,
} from '@/lib/captions/templates';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { QrCodeCard } from '@/components/share/QrCodeCard';
import type { PlanTier } from '@/types/invitation';

interface ShareHubClientProps {
  slug: string;
  hostNames: string;
  eventCategory: string;
  dateLabel: string;
  venueLabel: string;
  headline: string;
  planTier: PlanTier;
  watermarkEnabled: boolean;
  initialLanguage: LocaleCode;
  aiEnabled: boolean;
  aiCreditsLimit: number;
  aiCreditsUsed: number;
  isLiveLoaded: boolean;
}

export function ShareHubClient({
  slug,
  hostNames,
  eventCategory,
  dateLabel,
  venueLabel,
  headline,
  planTier,
  watermarkEnabled,
  initialLanguage,
  aiEnabled,
  aiCreditsLimit,
  aiCreditsUsed,
  isLiveLoaded,
}: ShareHubClientProps) {
  const siteBase = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com').replace(/\/+$/, '')
  );

  const [guestName, setGuestName] = useState('');
  const [language, setLanguage] = useState<LocaleCode>(initialLanguage);
  const [tone, setTone] = useState<CaptionTone>('formal');
  const [editedCaption, setEditedCaption] = useState<string | null>(null);
  const [captionSource, setCaptionSource] = useState<'template' | 'ai'>('template');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState('');
  const [creditsUsed, setCreditsUsed] = useState(aiCreditsUsed);
  const [copiedTarget, setCopiedTarget] = useState<'url' | 'caption' | null>(null);

  const isClassicPlus = planTier !== 'free';
  const creditsRemaining = Math.max(0, aiCreditsLimit - creditsUsed);

  const inviteUrl = useMemo(
    () => buildPersonalizedInviteUrl(siteBase, slug, guestName),
    [siteBase, slug, guestName]
  );

  const generatedTemplateCaption = useMemo(
    () =>
      buildDeterministicCaption({
        hostNames,
        eventCategory,
        dateLabel,
        venue: venueLabel,
        guestName,
        inviteUrl,
        tone,
        language,
      }),
    [hostNames, eventCategory, dateLabel, venueLabel, guestName, inviteUrl, tone, language]
  );

  const activeCaption = editedCaption ?? generatedTemplateCaption;
  const whatsappUrl = buildWhatsAppShareUrl(activeCaption);
  const isRtl = language === 'ur';
  const ogPreviewSrc = `/i/${encodeURIComponent(slug)}/opengraph-image`;
  const previewHost = siteBase.replace(/^https?:\/\//, '');

  async function copyText(text: string, target: 'url' | 'caption') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Clipboard API can fail on restricted browsers
    }
  }

  function handleLanguageOrToneChange(nextLang: LocaleCode, nextTone: CaptionTone) {
    setLanguage(nextLang);
    setTone(nextTone);
    setEditedCaption(null);
    setCaptionSource('template');
    setAiNotice('');
  }

  async function handleEnhanceWithAi() {
    if (!aiEnabled || aiCreditsLimit <= 0 || creditsRemaining <= 0) return;
    setAiLoading(true);
    setAiNotice('');
    try {
      const res = await fetch('/api/captions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          tone,
          language,
          guestName: guestName.trim() || undefined,
          hostNames,
          eventCategory,
          dateLabel: dateLabel || undefined,
          venue: venueLabel || undefined,
          inviteUrl: inviteUrl.startsWith('https://') ? inviteUrl : undefined,
        }),
      });
      const json = (await res.json()) as {
        caption?: string;
        source?: 'template' | 'ai';
        reason?: string;
        creditsRemaining?: number;
        error?: string;
      };
      if (!res.ok) {
        setAiNotice(json.error ?? 'Could not enhance right now — keeping template caption.');
        return;
      }
      if (json.caption) {
        setEditedCaption(json.caption);
        setCaptionSource(json.source === 'ai' ? 'ai' : 'template');
      }
      if (typeof json.creditsRemaining === 'number') {
        setCreditsUsed(Math.max(0, aiCreditsLimit - json.creditsRemaining));
      }
      if (json.source === 'template') {
        setAiNotice('AI unavailable — showing refined template caption.');
      }
    } catch {
      setAiNotice('Network issue — keeping template caption.');
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-16 sm:px-6"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-5">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/zari-logo-black.svg"
              alt="Zari"
              className="zari-logo-for-dark h-8 w-auto"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/zari-logo-light.svg"
              alt="Zari"
              className="zari-logo-for-light h-8 w-auto"
            />
          </Link>
          <PortalThemeToggle />
        </header>

        {/* Page Heading */}
        <div className="text-center">
          <p
            className="text-[11px] font-medium uppercase tracking-[0.22em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Share Hub
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium">
            {isLiveLoaded ? hostNames : 'Ready to Share'}
          </h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
            {[dateLabel, venueLabel].filter(Boolean).join(' · ') ||
              'Send personalized WhatsApp invitations & print QR inserts.'}
          </p>
        </div>

        {/* Quick Nav Pills */}
        <nav className="grid grid-cols-2 gap-2.5" aria-label="Invitation actions">
          <Link
            href={`/i/${encodeURIComponent(slug)}`}
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Live Invite
          </Link>
          <Link
            href={`/dashboard/${encodeURIComponent(slug)}`}
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            RSVPs
          </Link>
        </nav>

        {/* 1. Live WhatsApp Link Preview Mockup */}
        <section
          className="flex flex-col gap-3 rounded-2xl border p-4"
          style={{
            backgroundColor: 'var(--portal-surface)',
            borderColor: 'var(--portal-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-[10px] font-medium uppercase tracking-[0.2em]"
              style={{ color: 'var(--portal-accent)' }}
            >
              WhatsApp Preview
            </span>
            <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
              1200×630 OG Card
            </span>
          </div>

          <div
            className="overflow-hidden rounded-xl border"
            style={{ borderColor: 'var(--portal-border)', backgroundColor: '#EFEAE2' }}
          >
            <div className="p-2.5">
              <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                <div className="aspect-[1200/630] w-full bg-[#FAF6F0]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ogPreviewSrc}
                    alt={`${hostNames} WhatsApp preview card`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-0.5 px-3 py-2.5 text-left">
                  <span className="text-[10px] font-medium text-[#667781]">{previewHost}</span>
                  <span className="line-clamp-1 text-xs font-semibold text-[#111B21]">
                    {hostNames} — {eventCategory} | Zari
                  </span>
                  <span className="line-clamp-2 text-[11px] leading-snug text-[#54656F]">
                    {[dateLabel, venueLabel].filter(Boolean).join(' · ') || headline}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Personalized Guest Link Builder */}
        <section
          className="flex flex-col gap-3 rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--portal-surface)',
            borderColor: 'var(--portal-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" style={{ color: 'var(--portal-accent)' }} />
              <h2 className="font-serif text-xl font-medium">Personalized Guest Link</h2>
            </div>
            {!isClassicPlus && (
              <span
                className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  borderColor: 'var(--portal-accent)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                Classic+
              </span>
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span
              className="text-[10px] uppercase tracking-[0.16em]"
              style={{ color: 'var(--portal-ink-muted)' }}
            >
              Guest or Family Name (optional)
            </span>
            <input
              type="text"
              maxLength={60}
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                setEditedCaption(null);
              }}
              placeholder="e.g. Sharma Family"
              className="min-h-[44px] rounded-lg border px-3 text-sm"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-bg)',
                color: 'var(--portal-ink)',
              }}
            />
          </label>

          <div
            className="rounded-lg border px-3 py-2 text-[11px] break-all"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-bg)',
              color: 'var(--portal-accent-strong)',
            }}
          >
            {inviteUrl}
          </div>

          <button
            type="button"
            onClick={() => copyText(inviteUrl, 'url')}
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
          >
            {copiedTarget === 'url' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copiedTarget === 'url' ? 'Link Copied' : 'Copy Personalized Link'}
          </button>

          {!isClassicPlus && (
            <p className="text-[11px] leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Previewing live here — greeting banners for <code className="text-[10px]">?to=</code> guests unlock on{' '}
              <Link href="/plans" className="underline" style={{ color: 'var(--portal-accent-strong)' }}>
                Classic &amp; above
              </Link>
              .
            </p>
          )}
        </section>

        {/* 3. Multicultural Caption Studio */}
        <section
          className="flex flex-col gap-3.5 rounded-2xl border p-5"
          style={{
            backgroundColor: 'var(--portal-surface)',
            borderColor: 'var(--portal-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p
                className="text-[10px] font-medium uppercase tracking-[0.2em]"
                style={{ color: 'var(--portal-accent)' }}
              >
                {captionSource === 'ai' ? 'AI Enhanced' : 'Template Studio'}
              </p>
              <h2 className="mt-0.5 font-serif text-xl font-medium">Multicultural Caption</h2>
            </div>
            {aiEnabled && aiCreditsLimit > 0 && (
              <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                {creditsRemaining} AI left
              </span>
            )}
          </div>

          {/* Language Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SUPPORTED_LOCALES.map((loc) => {
              const active = language === loc.code;
              return (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => handleLanguageOrToneChange(loc.code, tone)}
                  className="min-h-[38px] shrink-0 rounded-full border px-3 text-xs font-medium transition"
                  style={{
                    borderColor: active ? 'var(--portal-accent)' : 'var(--portal-border)',
                    backgroundColor: active ? 'var(--portal-accent)' : 'var(--portal-bg)',
                    color: active ? '#0B0B0C' : 'var(--portal-ink)',
                  }}
                >
                  {loc.nativeName}
                </button>
              );
            })}
          </div>

          {/* Tone Selector */}
          <div className="grid grid-cols-2 gap-2">
            {CAPTION_TONES.map((t) => {
              const active = tone === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleLanguageOrToneChange(language, t.id)}
                  className="flex min-h-[44px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition"
                  style={{
                    borderColor: active ? 'var(--portal-accent)' : 'var(--portal-border)',
                    backgroundColor: active ? 'var(--portal-bg)' : 'transparent',
                  }}
                >
                  <span className="text-[11px] font-semibold">{t.label}</span>
                  <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {t.hint}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Editable Caption Textarea */}
          <textarea
            rows={7}
            dir={isRtl ? 'rtl' : 'ltr'}
            value={activeCaption}
            onChange={(e) => setEditedCaption(e.target.value)}
            aria-label="Share caption"
            className="w-full rounded-xl border p-3 text-xs leading-relaxed"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-bg)',
              color: 'var(--portal-ink)',
            }}
          />

          {/* Optional AI Enhance Button */}
          {aiEnabled && aiCreditsLimit > 0 ? (
            <button
              type="button"
              disabled={aiLoading || creditsRemaining <= 0}
              onClick={handleEnhanceWithAi}
              className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.14em] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {aiLoading
                ? 'Refining with AI...'
                : creditsRemaining > 0
                  ? 'Enhance with AI'
                  : 'AI Credits Used'}
            </button>
          ) : (
            !isClassicPlus && (
              <Link
                href="/plans"
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-dashed px-3 text-[11px]"
                style={{
                  borderColor: 'var(--portal-accent)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Upgrade for AI Caption Studio (Free uses instant templates)
              </Link>
            )
          )}

          {aiNotice && (
            <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
              {aiNotice}
            </p>
          )}

          {/* Share CTAs */}
          <div className="flex flex-col gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-md transition hover:bg-[#19723E]"
            >
              <MessageCircle className="h-4 w-4" />
              Share on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => copyText(activeCaption, 'caption')}
              className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]"
            >
              {copiedTarget === 'caption' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copiedTarget === 'caption' ? 'Caption Copied' : 'Copy for Instagram / Facebook'}
            </button>
          </div>
        </section>

        {/* 4. Pure-SVG QR Code Card */}
        <QrCodeCard url={inviteUrl} slug={slug} hostNames={hostNames} />

        {/* 5. Upgrade / Remove Watermark Nudge */}
        {watermarkEnabled && (
          <Link
            href={`/upgrade/${encodeURIComponent(slug)}`}
            className="flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 transition"
            style={{
              borderColor: 'var(--portal-accent)',
              backgroundColor: 'var(--portal-surface)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <Crown className="h-5 w-5 shrink-0" style={{ color: 'var(--portal-accent)' }} />
              <div className="flex flex-col">
                <span className="text-xs font-semibold">Upgrade &amp; Remove Watermark</span>
                <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Unlock all 4 openings, ?to= greetings &amp; AI captions
                </span>
              </div>
            </div>
            <span
              className="text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'var(--portal-accent-strong)' }}
            >
              View
            </span>
          </Link>
        )}
      </div>
    </main>
  );
}

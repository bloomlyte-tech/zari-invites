'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Lock, MessageCircle, Sparkles } from 'lucide-react';
import type { PlanTier } from '@/types/invitation';
import { getDictionary, resolveLocale } from '@/lib/i18n';
import { getSiteUrl } from '@/lib/siteUrl';

interface VipBatchLinksCardProps {
  slug: string;
  planTier: PlanTier;
  hostNames?: string;
  language?: string;
}

const MAX_BATCH = 50;

function sanitizeGuestLine(raw: string): string {
  return raw.replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
}

function buildGreetingMessage(guestName: string, hostNames: string, url: string, lang?: string): string {
  const locale = resolveLocale(lang);
  const hosts = hostNames.trim() || 'our family';
  if (locale === 'hi') {
    return `नमस्ते ${guestName}, आपको ${hosts} की ओर से सस्नेह आमंत्रित किया जाता है:\n${url}`;
  }
  if (locale === 'ur') {
    return `السلام علیکم ${guestName}، آپ کو ${hosts} کی جانب سے خلوصِ دل سے مدعو کیا جاتا ہے:\n${url}`;
  }
  if (locale === 'kn') {
    return `ನಮಸ್ಕಾರ ${guestName}, ${hosts} ವತಿಯಿಂದ ನಿಮಗೆ ಆದರದ ಆಹ್ವಾನ:\n${url}`;
  }
  if (locale === 'ta') {
    return `வணக்கம் ${guestName}, ${hosts} சார்பாக உங்களை அன்புடன் அழைக்கிறோம்:\n${url}`;
  }
  if (locale === 'te') {
    return `నమస్కారం ${guestName}, ${hosts} తరఫున మిమ్మల్ని ప్రేమతో ఆహ్వానిస్తున్నాము:\n${url}`;
  }
  return `Dear ${guestName}, you are warmly invited to celebrate with ${hosts}:\n${url}`;
}

export function VipBatchLinksCard({
  slug,
  planTier,
  hostNames = '',
  language = 'en',
}: VipBatchLinksCardProps) {
  const dict = getDictionary(language);
  const isUnlocked = planTier === 'classic' || planTier === 'royal' || planTier === 'concierge';

  const [rawInput, setRawInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const origin = typeof window !== 'undefined' ? window.location.origin : getSiteUrl();

  const generated = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ id: string; name: string; url: string; waHref: string; message: string }> = [];
    for (const line of rawInput.split(/\r?\n/)) {
      const name = sanitizeGuestLine(line);
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const url = `${origin}/i/${encodeURIComponent(slug)}?to=${encodeURIComponent(name)}`;
      const message = buildGreetingMessage(name, hostNames, url, language);
      list.push({
        id: `${list.length}-${key}`,
        name,
        url,
        message,
        waHref: `https://wa.me/?text=${encodeURIComponent(message)}`,
      });
      if (list.length >= MAX_BATCH) break;
    }
    return list;
  }, [rawInput, origin, slug, hostNames, language]);

  async function copyText(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // Clipboard API unavailable in restricted webview
    }
  }

  return (
    <section
      className="mt-8 rounded-2xl border p-5 sm:p-6"
      style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p
            className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dict.vipPersonalizedLinks}</span>
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
            Paste one guest or family name per line (max {MAX_BATCH}) to generate personal WhatsApp links.
          </p>
        </div>

        <span
          className="rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]"
          style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
        >
          {isUnlocked ? `${planTier.toUpperCase()} UNLOCKED` : 'Classic+'}
        </span>
      </div>

      {!isUnlocked ? (
        <div
          className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-6 text-center"
          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
        >
          <Lock className="h-6 w-6" style={{ color: 'var(--portal-accent)' }} aria-hidden="true" />
          <p className="max-w-md text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
            Personalized guest greeting links (<code>?to=Sharma+Family</code>) and batch WhatsApp sharing are unlocked on Classic, Royal, and Concierge tiers.
          </p>
          <Link
            href={`/upgrade/${encodeURIComponent(slug)}?tier=classic`}
            className="zari-btn-primary inline-flex min-h-[42px] items-center rounded-full border px-5 text-[11px] font-semibold uppercase tracking-[0.14em]"
          >
            Upgrade to Unlock
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="vip-guest-batch"
              className="text-[10px] font-medium uppercase tracking-[0.14em]"
              style={{ color: 'var(--portal-ink-muted)' }}
            >
              Guest / Family Names ({generated.length} / {MAX_BATCH})
            </label>
            <textarea
              id="vip-guest-batch"
              rows={5}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={'Sharma Family\nImran & Hiba\nDr. Ananya Rao'}
              className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#C8A24A]"
              style={{
                borderColor: 'var(--portal-border)',
                backgroundColor: 'var(--portal-bg)',
                color: 'var(--portal-ink)',
              }}
            />
          </div>

          {generated.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                  {generated.length} personalized {generated.length === 1 ? 'link' : 'links'} ready
                </span>
                <button
                  type="button"
                  onClick={() =>
                    void copyText(
                      generated.map((item) => `${item.name}: ${item.url}`).join('\n'),
                      'all'
                    )
                  }
                  className="zari-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-[10px] font-semibold uppercase tracking-[0.14em]"
                >
                  {copiedId === 'all' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" /> Copied All
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" /> {dict.copyAllLinks}
                    </>
                  )}
                </button>
              </div>

              <div className="flex max-h-[360px] flex-col gap-2 overflow-y-auto pe-1">
                {generated.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">{item.name}</p>
                      <p
                        className="truncate font-mono text-[10px]"
                        style={{ color: 'var(--portal-ink-muted)' }}
                      >
                        {item.url}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copyText(item.url, item.id)}
                        className="zari-btn-secondary inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.12em]"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                      </button>
                      <a
                        href={item.waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1F8A4C] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white"
                      >
                        <MessageCircle className="h-3 w-3" aria-hidden="true" /> WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

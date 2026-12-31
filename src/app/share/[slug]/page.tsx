'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Check, Copy, ExternalLink, LayoutDashboard } from 'lucide-react';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

export default function SharePlaceholderPage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug ?? '');
  const [copied, setCopied] = useState(false);

  const siteBase =
    typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com';
  const liveUrl = `${siteBase}/i/${slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <main
      className="flex min-h-[100dvh] flex-col items-center justify-center px-6 py-14 text-center"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="absolute end-6 top-6">
        <PortalThemeToggle />
      </div>

      <div
        className="flex w-full max-w-md flex-col gap-6 rounded-2xl border p-8 shadow-xl"
        style={{
          backgroundColor: 'var(--portal-surface)',
          borderColor: 'var(--portal-border)',
        }}
      >
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.22em]" style={{ color: 'var(--portal-accent)' }}>
            Invitation Published
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium">Ready to Share</h1>
          <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
            Full WhatsApp OG preview cards and AI caption studio arrive in US-04.
          </p>
        </div>

        <div
          className="rounded-lg border px-3 py-2.5 text-xs break-all"
          style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-accent-strong)' }}
        >
          {liveUrl}
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={copyLink}
            className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.16em]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Link Copied' : 'Copy Invite Link'}
          </button>

          <Link
            href={`/i/${slug}`}
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.16em]"
          >
            <ExternalLink className="h-4 w-4" />
            Open Live Invitation
          </Link>

          <Link
            href={`/dashboard/${slug}`}
            className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-medium uppercase tracking-[0.16em]"
          >
            <LayoutDashboard className="h-4 w-4" />
            Host RSVP Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

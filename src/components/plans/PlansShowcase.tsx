'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Check, Eye, Sparkles } from 'lucide-react';
import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'GBP'];

const PLAN_DETAILS: Array<{
  tier: PlanTier;
  name: string;
  tagline: string;
  featured?: boolean;
  features: string[];
}> = [
  {
    tier: 'free',
    name: 'Free',
    tagline: 'Try Zari with timeless essentials',
    features: [
      'Self-serve builder & starter themes',
      'Dead-centered wax envelope opening',
      'Up to 2 sub-events & 3 compressed photos',
      'Live countdown, Maps, .ics & 50 RSVPs',
      'Tasteful "Crafted with Zari" watermark',
    ],
  },
  {
    tier: 'classic',
    name: 'Classic',
    tagline: 'Watermark-free with personal touches',
    features: [
      'Watermark removed · all 6+ themes & 4 openings',
      'Personalized ?to= guest greeting banner',
      'Elder-friendly One-Tap Blessings',
      'Dress code fabric color swatches',
      'Up to 5 sub-events, 10 photos, unlimited RSVPs + CSV',
    ],
  },
  {
    tier: 'royal',
    name: 'Royal',
    tagline: 'Full interactive celebration suite',
    featured: true,
    features: [
      'Everything in Classic',
      'Day-to-Night ambiance slider',
      'Gold-foil Scratch-to-Reveal surprise card',
      'Curated Blessings Wall & RSVP Song Request',
      'Unlimited sub-events, 20 photos, 1-year validity',
    ],
  },
  {
    tier: 'concierge',
    name: 'Concierge Bundle',
    tagline: 'Done-for-you by the Zari design studio',
    features: [
      'Everything in Royal + bespoke styling',
      'Swipeable Our Story timeline cards',
      'Travel & Host Contact Concierge (Call/WhatsApp)',
      'Audio Voice Welcome Note',
      'Priority WhatsApp support & 1-year validity',
    ],
  },
];

export function PlansShowcase({ settings }: { settings: AppSettings }) {
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const priceMap = settings.pricing[currency];

  return (
    <main
      className="min-h-[100dvh] px-5 py-8 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto max-w-6xl">
        <header
          className="mb-10 flex items-center justify-between border-b pb-5"
          style={{ borderColor: 'var(--portal-border)' }}
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <Image
              src="/brand/zari-logo-black.svg"
              alt="Zari"
              width={30}
              height={30}
              unoptimized
              className="zari-logo-for-dark h-7 w-7 rounded-md"
            />
            <Image
              src="/brand/zari-logo-light.svg"
              alt="Zari"
              width={30}
              height={30}
              unoptimized
              className="zari-logo-for-light h-7 w-7"
            />
            <span>Zari</span>
          </Link>
          <PortalThemeToggle />
        </header>

        <section className="mb-8 text-center">
          <p
            className="mb-2 text-[11px] font-medium uppercase tracking-[0.24em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Transparent Pricing
          </p>
          <h1 className="font-serif text-4xl font-medium sm:text-5xl">
            Plans &amp; Live Previews
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl text-sm leading-relaxed"
            style={{ color: 'var(--portal-ink-muted)' }}
          >
            Preview every guest interaction live before choosing a plan. Multi-currency pricing updates directly from Zari settings.
          </p>

          {/* Currency Switcher */}
          <div className="mt-6 inline-flex rounded-full border p-1" style={{ borderColor: 'var(--portal-border)' }}>
            {CURRENCIES.map((cur) => {
              const active = currency === cur;
              return (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={`min-h-[40px] rounded-full px-4 text-xs font-medium tracking-[0.12em] transition-colors ${
                    active ? 'zari-btn-primary' : ''
                  }`}
                  style={!active ? { color: 'var(--portal-ink-muted)' } : undefined}
                >
                  {cur}
                </button>
              );
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLAN_DETAILS.map((plan) => {
            const amount = priceMap[plan.tier];
            return (
              <div
                key={plan.tier}
                className="flex flex-col justify-between rounded-2xl border p-6 shadow-sm"
                style={{
                  backgroundColor: 'var(--portal-surface)',
                  borderColor: plan.featured ? 'var(--portal-accent)' : 'var(--portal-border)',
                }}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-serif text-2xl font-medium">{plan.name}</h2>
                    {plan.featured && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                        style={{ backgroundColor: 'var(--portal-cta-bg)', color: 'var(--portal-cta-text)' }}
                      >
                        <Sparkles className="h-3 w-3" /> Popular
                      </span>
                    )}
                  </div>

                  <p className="font-serif text-4xl font-medium" style={{ color: 'var(--portal-accent-strong)' }}>
                    {priceMap.symbol}
                    {amount}
                  </p>
                  <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                    {plan.tagline}
                  </p>

                  <ul className="mt-5 flex flex-col gap-2.5 border-t pt-5 text-xs leading-relaxed" style={{ borderColor: 'var(--portal-border)' }}>
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--portal-accent)' }} aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  <Link
                    href={`/demo/rajputana-jharokha?plan=${plan.tier}&to=Sharma+Family`}
                    className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Try Live Preview
                  </Link>

                  {plan.tier === 'concierge' ? (
                    <Link
                      href="/concierge"
                      className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      Book Done-For-You
                    </Link>
                  ) : (
                    <Link
                      href="/create"
                      className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      Start Creating
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

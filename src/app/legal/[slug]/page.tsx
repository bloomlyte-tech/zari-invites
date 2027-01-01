import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { SiteFooter } from '@/components/SiteFooter';
import {
  LEGAL_POLICIES,
  LEGAL_POLICY_SLUGS,
  type LegalPolicySlug,
} from '@/lib/legal/policies';

export function generateStaticParams() {
  return LEGAL_POLICY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = LEGAL_POLICIES[slug as LegalPolicySlug];
  if (!doc) return { title: 'Policy Not Found — Zari' };
  return {
    title: `${doc.title} — Zari`,
    description: doc.subtitle,
  };
}

export default async function LegalPolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = LEGAL_POLICIES[slug as LegalPolicySlug];
  if (!doc) notFound();

  return (
    <div
      dir="ltr"
      className="min-h-[100dvh] transition-colors"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <PortalHeader />

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/"
          className="mb-8 inline-flex min-h-[40px] items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em]"
          style={{ color: 'var(--accent-gold)' }}
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <header className="border-b pb-6" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--accent-gold)' }}>
            Legal &amp; Compliance · Updated {doc.lastUpdated}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium sm:text-5xl" style={{ color: 'var(--text-primary)' }}>
            {doc.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {doc.subtitle}
          </p>
        </header>

        {/* Subtle legal-review draft notice */}
        <div
          className="mt-6 rounded-xl border px-4 py-3 text-[11px] leading-relaxed"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--portal-accent-strong)',
          }}
        >
          Draft policy text provided for transparency during launch — pending final formal legal review by counsel for Bloomlite Technologies.
        </div>

        <article className="mt-8 flex flex-col gap-8">
          {doc.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-2.5">
              <h2 className="font-serif text-xl font-medium sm:text-2xl" style={{ color: 'var(--portal-accent-strong)' }}>
                {section.heading}
              </h2>
              {section.body.map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>

        {/* Quick cross-links to all 7 policies */}
        <nav
          aria-label="All legal policies"
          className="mt-12 flex flex-wrap gap-2 border-t pt-8"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {LEGAL_POLICY_SLUGS.map((s) => {
            const active = s === doc.slug;
            return (
              <Link
                key={s}
                href={`/legal/${s}`}
                className="rounded-full border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors"
                style={{
                  borderColor: active ? 'var(--accent-gold)' : 'var(--border-subtle)',
                  backgroundColor: active ? 'var(--accent-gold)' : 'transparent',
                  color: active ? '#FAF7F2' : 'var(--text-secondary)',
                }}
              >
                {LEGAL_POLICIES[s].title}
              </Link>
            );
          })}
        </nav>
      </main>

      <SiteFooter />
    </div>
  );
}

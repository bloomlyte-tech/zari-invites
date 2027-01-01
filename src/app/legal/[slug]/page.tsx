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
    <div dir="ltr" className="min-h-[100dvh] bg-[#0B0B0C] text-[#FAF6F0]">
      <PortalHeader />

      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <Link
          href="/"
          className="mb-8 inline-flex min-h-[40px] items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#C8A24A] hover:text-[#F2D88F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>

        <header className="border-b border-[#C8A24A]/25 pb-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A24A]">
            Legal &amp; Compliance · Updated {doc.lastUpdated}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#FAF6F0] sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#FAF6F0]/75">
            {doc.subtitle}
          </p>
        </header>

        {/* Subtle legal-review draft notice */}
        <div className="mt-6 rounded-xl border border-[#C8A24A]/30 bg-[#141311] px-4 py-3 text-[11px] leading-relaxed text-[#E8C97A]/85">
          Draft policy text provided for transparency during launch — pending final formal legal review by counsel for Bloomlite Technologies.
        </div>

        <article className="mt-8 flex flex-col gap-8">
          {doc.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-2.5">
              <h2 className="font-serif text-xl font-medium text-[#F2D88F] sm:text-2xl">
                {section.heading}
              </h2>
              {section.body.map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-[#FAF6F0]/78">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </article>

        {/* Quick cross-links to all 7 policies */}
        <nav
          aria-label="All legal policies"
          className="mt-12 flex flex-wrap gap-2 border-t border-[#C8A24A]/20 pt-8"
        >
          {LEGAL_POLICY_SLUGS.map((s) => {
            const active = s === doc.slug;
            return (
              <Link
                key={s}
                href={`/legal/${s}`}
                className={`rounded-full border px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? 'border-[#C8A24A] bg-[#C8A24A] text-[#0B0B0C]'
                    : 'border-[#C8A24A]/30 text-[#FAF6F0]/75 hover:border-[#F2D88F] hover:text-[#F2D88F]'
                }`}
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

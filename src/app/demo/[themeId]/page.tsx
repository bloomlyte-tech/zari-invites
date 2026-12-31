import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { THEME_REGISTRY, getThemeConfig } from '@/lib/themes/registry';
import { DEMO_INVITATIONS } from '@/lib/themes/demoData';
import { InvitationExperience } from '@/components/invite/InvitationExperience';

export function generateStaticParams() {
  return THEME_REGISTRY.map((t) => ({ themeId: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const bundle = DEMO_INVITATIONS[themeId];
  if (!bundle) return { title: 'Demo Not Found — Zari' };
  return {
    title: `${bundle.invitation.hostNames} · ${themeId} Demo — Zari`,
    description: bundle.invitation.headline,
  };
}

export default async function DemoThemePage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const bundle = DEMO_INVITATIONS[themeId];
  if (!bundle) notFound();
  const theme = getThemeConfig(themeId);
  const demoInvite = {
    ...bundle.invitation,
    planTier: theme.requiredTier,
    openingStyle: theme.defaultOpening,
  };

  return (
    <div className="relative">
      <Link
        href="/demo"
        aria-label="Back to all themes"
        className="fixed bottom-4 start-4 z-40 inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border border-[#C8A24A]/50 bg-[#0B0B0C]/80 px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F2D88F] backdrop-blur-md transition-opacity hover:opacity-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>All Themes</span>
      </Link>

      <InvitationExperience
        invitation={demoInvite}
        initialBlessings={bundle.blessings}
        isDemo
      />
    </div>
  );
}

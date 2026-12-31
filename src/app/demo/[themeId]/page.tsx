import { notFound } from 'next/navigation';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { SHOWCASE_DEMOS, resolveDemoEntry } from '@/lib/demos/showcase-demos';
import { InvitationExperience } from '@/components/invite/InvitationExperience';
import { DemoConversionPill } from '@/components/invite/DemoConversionPill';

export function generateStaticParams() {
  const themeParams = THEME_REGISTRY.map((t) => ({ themeId: t.id }));
  const showcaseParams = SHOWCASE_DEMOS.map((d) => ({ themeId: d.slug }));
  return [...themeParams, ...showcaseParams];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const resolved = resolveDemoEntry(themeId);
  if (!resolved) return { title: 'Demo Not Found — Zari' };

  const { invitation } = resolved.bundle;
  const title = `${invitation.hostNames}${resolved.city ? ` · ${resolved.city}` : ''} — Zari Live Demo`;
  const description = invitation.headline;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: `/demo/${themeId}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`/demo/${themeId}/opengraph-image`],
    },
  };
}

export default async function DemoThemePage({
  params,
}: {
  params: Promise<{ themeId: string }>;
}) {
  const { themeId } = await params;
  const resolved = resolveDemoEntry(themeId);
  if (!resolved) notFound();

  return (
    <div className="relative">
      <InvitationExperience
        invitation={resolved.bundle.invitation}
        initialBlessings={resolved.bundle.blessings}
        isDemo
      />
      <DemoConversionPill templateId={resolved.templateId} />
    </div>
  );
}

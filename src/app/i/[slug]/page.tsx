import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { InvitationExperience } from '@/components/invite/InvitationExperience';
import { formatPrimaryEventSummary, loadPublishedInvitation } from '@/lib/invite/loadPublished';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadPublishedInvitation(slug, { includeBlessings: false });
  if (!loaded) {
    return {
      title: 'Invitation Not Found — Zari',
    };
  }

  const { invitation } = loaded;
  const { description } = formatPrimaryEventSummary(invitation);
  const title = `${invitation.hostNames} — ${invitation.eventCategory} | Zari`;
  const siteBase = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://zari.bloomlite.com').replace(
    /\/+$/,
    ''
  );
  const ogImageUrl = `${siteBase}/i/${encodeURIComponent(slug)}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      url: `${siteBase}/i/${encodeURIComponent(slug)}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${invitation.hostNames} — ${invitation.eventCategory}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function LiveInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadPublishedInvitation(slug, { includeBlessings: true });
  if (!loaded) notFound();

  return (
    <InvitationExperience
      invitation={loaded.invitation}
      initialBlessings={loaded.blessings}
    />
  );
}

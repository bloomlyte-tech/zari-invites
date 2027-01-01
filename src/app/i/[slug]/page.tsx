import type { Metadata } from 'next';
import { InvitationExperience } from '@/components/invite/InvitationExperience';
import { OwnerPreviewGate } from '@/components/invite/OwnerPreviewGate';
import { formatPrimaryEventSummary, loadPublishedInvitation } from '@/lib/invite/loadPublished';
import { getSiteUrl } from '@/lib/siteUrl';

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
      title: 'Invitation Preview — Zari',
    };
  }

  const { invitation } = loaded;
  const { description } = formatPrimaryEventSummary(invitation);
  const title = `${invitation.hostNames} — ${invitation.eventCategory} | Zari`;
  const siteBase = getSiteUrl();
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
  if (!loaded) {
    // Client-hydrated owner check allows hosts to preview unpublished drafts/pending invites (BUG-19)
    return <OwnerPreviewGate slug={slug} />;
  }

  if (loaded.invitation.isPaused) {
    return (
      <main
        dir="ltr"
        className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      >
        <div
          className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border p-8 shadow-lg"
          style={{ borderColor: 'var(--accent-gold)', backgroundColor: 'var(--bg-surface)' }}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: 'var(--portal-accent)' }}>
            Zari Invitations
          </p>
          <h1 className="font-serif text-3xl font-medium">{loaded.invitation.hostNames}</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This invitation is temporarily paused by the host. Please check back shortly or contact the family directly.
          </p>
        </div>
      </main>
    );
  }

  return (
    <InvitationExperience
      invitation={loaded.invitation}
      initialBlessings={loaded.blessings}
    />
  );
}

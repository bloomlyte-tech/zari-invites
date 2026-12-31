import { getAppSettings } from '@/lib/config/defaultSettings';
import { formatPrimaryEventSummary, loadPublishedInvitation } from '@/lib/invite/loadPublished';
import { ShareHubClient } from '@/components/share/ShareHubClient';
import { SUPPORTED_LOCALES, type LocaleCode } from '@/lib/i18n';

export const dynamic = 'force-dynamic';

function toLocaleCode(lang?: string): LocaleCode {
  const match = SUPPORTED_LOCALES.find((l) => l.code === lang);
  return match ? match.code : 'en';
}

export default async function ShareHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [loaded, settings] = await Promise.all([
    loadPublishedInvitation(slug, { includeBlessings: false }),
    getAppSettings(),
  ]);

  const inv = loaded?.invitation;
  const summary = inv ? formatPrimaryEventSummary(inv) : null;
  const planTier = inv?.planTier ?? 'free';
  const tierCredits = settings.limits[planTier]?.aiCredits ?? 0;

  return (
    <ShareHubClient
      slug={slug}
      hostNames={inv?.hostNames ?? slug.replace(/-/g, ' ')}
      eventCategory={inv?.eventCategory ?? 'Celebration'}
      dateLabel={summary?.dateLabel ?? ''}
      venueLabel={summary?.venueLabel ?? ''}
      headline={
        inv?.headline ??
        'With the blessings of our families, we warmly invite you to celebrate with us.'
      }
      planTier={planTier}
      watermarkEnabled={inv?.watermarkEnabled ?? true}
      initialLanguage={toLocaleCode(inv?.language)}
      aiEnabled={settings.aiEnabled && Boolean(process.env.GEMINI_API_KEY)}
      aiCreditsLimit={tierCredits}
      aiCreditsUsed={inv?.aiCreditsUsed ?? 0}
      isLiveLoaded={Boolean(inv)}
    />
  );
}

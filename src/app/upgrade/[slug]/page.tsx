import { getAppSettings } from '@/lib/config/defaultSettings';
import { loadPublishedInvitation } from '@/lib/invite/loadPublished';
import { UpgradeCheckoutClient } from '@/components/upgrade/UpgradeCheckoutClient';
import type { PlanTier } from '@/types/invitation';

export const dynamic = 'force-dynamic';

export default async function UpgradePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tier?: string }>;
}) {
  const { slug } = await params;
  const { tier } = await searchParams;
  const [loaded, settings] = await Promise.all([
    loadPublishedInvitation(slug, { includeBlessings: false }),
    getAppSettings(),
  ]);

  const inv = loaded?.invitation;
  const initialTier: Exclude<PlanTier, 'free'> =
    tier === 'royal' || tier === 'concierge' || tier === 'classic' ? tier : 'classic';

  return (
    <UpgradeCheckoutClient
      slug={slug}
      hostNames={inv?.hostNames ?? slug.replace(/-/g, ' ')}
      currentTier={inv?.planTier ?? 'free'}
      initialTier={initialTier}
      initialCurrency={inv?.currency ?? 'INR'}
      settings={settings}
    />
  );
}

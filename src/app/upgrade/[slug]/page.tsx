import { getAppSettings } from '@/lib/config/defaultSettings';
import { loadPublishedInvitation } from '@/lib/invite/loadPublished';
import { UpgradeCheckoutClient } from '@/components/upgrade/UpgradeCheckoutClient';

export const dynamic = 'force-dynamic';

export default async function UpgradePage({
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

  return (
    <UpgradeCheckoutClient
      slug={slug}
      hostNames={inv?.hostNames ?? slug.replace(/-/g, ' ')}
      currentTier={inv?.planTier ?? 'free'}
      initialCurrency={inv?.currency ?? 'INR'}
      settings={settings}
    />
  );
}

import { getAppSettings } from '@/lib/config/defaultSettings';
import { getAdminDb } from '@/lib/firebase/admin';
import { loadPublishedInvitation } from '@/lib/invite/loadPublished';
import { UpgradeCheckoutClient } from '@/components/upgrade/UpgradeCheckoutClient';
import type { CurrencyCode, PlanTier } from '@/types/invitation';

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

  let hostNames = loaded?.invitation.hostNames;
  let currentTier: PlanTier = loaded?.invitation.planTier ?? 'free';
  let initialCurrency: CurrencyCode = loaded?.invitation.currency ?? 'INR';

  // For unpaid drafts not yet published, read minimal non-PII display metadata only
  if (!loaded) {
    const adminDb = getAdminDb();
    if (adminDb) {
      try {
        const snap = await adminDb.doc(`invitations/${slug}`).get();
        if (snap.exists) {
          const d = snap.data();
          if (typeof d?.hostNames === 'string' && d.hostNames.trim()) {
            hostNames = d.hostNames.trim();
          }
          if (
            d?.planTier === 'free' ||
            d?.planTier === 'classic' ||
            d?.planTier === 'royal' ||
            d?.planTier === 'concierge'
          ) {
            currentTier = d.planTier;
          }
          if (
            d?.currency === 'INR' ||
            d?.currency === 'USD' ||
            d?.currency === 'AED' ||
            d?.currency === 'GBP'
          ) {
            initialCurrency = d.currency;
          }
        }
      } catch {
        // Non-blocking fallback to slug display
      }
    }
  }

  const tierOrder: Array<Exclude<PlanTier, 'free'>> = ['classic', 'royal', 'concierge'];
  const currentRank =
    currentTier === 'concierge' ? 3 : currentTier === 'royal' ? 2 : currentTier === 'classic' ? 1 : 0;
  const firstHigher =
    tierOrder.find((cand) => {
      const r = cand === 'concierge' ? 3 : cand === 'royal' ? 2 : 1;
      return r > currentRank;
    }) ?? 'concierge';

  const requestedTier: Exclude<PlanTier, 'free'> | null =
    tier === 'royal' || tier === 'concierge' || tier === 'classic' ? tier : null;
  const requestedRank =
    requestedTier === 'concierge' ? 3 : requestedTier === 'royal' ? 2 : requestedTier === 'classic' ? 1 : -1;

  const initialTier: Exclude<PlanTier, 'free'> =
    requestedTier && requestedRank > currentRank ? requestedTier : firstHigher;

  return (
    <UpgradeCheckoutClient
      slug={slug}
      hostNames={hostNames ?? slug.replace(/-/g, ' ')}
      currentTier={currentTier}
      initialTier={initialTier}
      initialCurrency={initialCurrency}
      settings={settings}
    />
  );
}

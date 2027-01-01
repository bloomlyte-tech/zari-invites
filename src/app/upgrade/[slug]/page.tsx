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
  let currentTier: PlanTier | null = loaded?.invitation.planTier ?? null;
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
          if (d?.planTier === 'royal' || d?.planTier === 'concierge') {
            currentTier = d.planTier;
          } else {
            currentTier = null;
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

  const tierOrder: PlanTier[] = ['royal', 'concierge'];
  const currentRank =
    currentTier === 'concierge' ? 1 : currentTier === 'royal' ? 0 : -1;
  const firstHigher =
    tierOrder.find((cand) => {
      const r = cand === 'concierge' ? 1 : 0;
      return r > currentRank;
    }) ?? 'concierge';

  const requestedTier: PlanTier | null =
    tier === 'royal' || tier === 'concierge' ? tier : null;
  const requestedRank =
    requestedTier === 'concierge' ? 1 : requestedTier === 'royal' ? 0 : -1;

  const initialTier: PlanTier =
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

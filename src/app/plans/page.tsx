import { getAppSettings } from '@/lib/config/defaultSettings';
import { PlansShowcase } from '@/components/plans/PlansShowcase';
import { SiteFooter } from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Plans & Pricing — Zari Invitations',
  description: 'Build & preview free. Compare Signature (₹0 launch), Royal (₹499 launch), and Concierge (₹749 launch) invitation plans.',
};

export default async function PlansPage() {
  const settings = await getAppSettings();
  return (
    <>
      <PlansShowcase settings={settings} />
      <SiteFooter />
    </>
  );
}

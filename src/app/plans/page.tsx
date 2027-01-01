import { getAppSettings } from '@/lib/config/defaultSettings';
import { PlansShowcase } from '@/components/plans/PlansShowcase';
import { SiteFooter } from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Plans & Pricing — Zari Invitations',
  description: 'Compare Free, Classic, Royal, and Concierge invitation tiers with live interactive previews.',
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

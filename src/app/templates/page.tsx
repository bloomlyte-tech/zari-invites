import { getAppSettings } from '@/lib/config/defaultSettings';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { LandingGallery } from '@/components/home/LandingGallery';

export const metadata = {
  title: '35 Multicultural Templates — Zari',
  description:
    'Explore Zari’s 35 bespoke digital invitation templates across Hindu, Islamic, Christian, Sikh, Jain, Buddhist, and Modern traditions.',
};

export default async function TemplatesCatalogPage() {
  const settings = await getAppSettings();
  const uiConfig = resolveUiConfig(settings);

  return (
    <div
      className="min-h-[100dvh]"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader uiConfig={uiConfig} />
      <main className="pt-8">
        <LandingGallery galleryConfig={uiConfig.gallery} ctaConfig={uiConfig.cta} />
      </main>
    </div>
  );
}

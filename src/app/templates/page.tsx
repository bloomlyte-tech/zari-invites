import { Suspense } from 'react';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ThemesCatalog } from '@/components/themes/ThemesCatalog';
import { SiteFooter } from '@/components/SiteFooter';
import { ZariLoader } from '@/components/brand/ZariLoader';

export const metadata = {
  title: '44 Multicultural Templates — Zari',
  description:
    'Explore Zari’s 44 bespoke digital invitation templates across Hindu, Islamic, Christian, Sikh, Jain, Buddhist, and Modern traditions.',
};

export default async function TemplatesCatalogPage() {
  const settings = await getAppSettings();
  const uiConfig = resolveUiConfig(settings);

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0C] text-[#FAF6F0]">
      <PortalHeader uiConfig={uiConfig} />
      <main>
        <Suspense fallback={<ZariLoader fullscreen label="Loading Themes" />}>
          <ThemesCatalog galleryConfig={uiConfig.gallery} ctaConfig={uiConfig.cta} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}

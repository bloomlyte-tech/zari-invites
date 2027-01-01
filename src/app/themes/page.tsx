import { Suspense } from 'react';
import { getAppSettings } from '@/lib/config/defaultSettings';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ThemesCatalog } from '@/components/themes/ThemesCatalog';
import { SiteFooter } from '@/components/SiteFooter';
import { ZariLoader } from '@/components/brand/ZariLoader';

export const metadata = {
  title: 'All 44 Themes & Editions — Zari',
  description:
    'Browse, search, and filter Zari’s 44 bespoke interactive digital invitation themes across heritage, botanical, silk, coastal, and modern aesthetics.',
};

export default async function ThemesPage() {
  const settings = await getAppSettings();
  const uiConfig = resolveUiConfig(settings);

  return (
    <div
      className="min-h-[100dvh] transition-colors"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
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

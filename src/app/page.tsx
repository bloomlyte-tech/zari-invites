import { getAppSettings } from '@/lib/config/defaultSettings';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { HomeShell } from '@/components/home/HomeShell';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await getAppSettings();
  const uiConfig = resolveUiConfig(settings);
  return <HomeShell uiConfig={uiConfig} />;
}

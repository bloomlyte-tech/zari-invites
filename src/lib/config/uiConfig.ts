import { z } from 'zod';
import { CurrencyCodeSchema, PlanTierSchema, type AppSettings } from '@/types/invitation';

export const PortalUiBrandSchema = z.object({
  name: z.string().min(1).max(40),
  parentCompany: z.string().min(1).max(80),
  instagramHandle: z.string().min(1).max(40),
  logoSrc: z.string().min(1).max(200),
  crestSrc: z.string().min(1).max(200),
  alwaysObsidianPlaque: z.boolean(),
  plaqueBgHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  plaqueBorderHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const PortalUiCtaSchema = z.object({
  primaryBgHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  primaryTextHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  goldRimHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  shimmerEnabled: z.boolean(),
  shimmerIdlePulse: z.boolean(),
});

export const PortalUiHeaderSchema = z.object({
  sticky: z.boolean(),
  showLanguageSwitcher: z.boolean(),
  showThemeToggle: z.boolean(),
  navItems: z.array(
    z.object({
      id: z.string().min(1).max(40),
      label: z.string().min(1).max(40),
      href: z.string().min(1).max(120),
    })
  ),
});

export const PortalUiHeroSchema = z.object({
  eyebrow: z.string().min(1).max(60),
  headlineKey: z.string().min(1).max(60),
  subtitle: z.string().max(180),
  actions: z.array(
    z.object({
      id: z.string().min(1).max(40),
      labelKey: z.string().min(1).max(60),
      href: z.string().min(1).max(120),
      variant: z.enum(['obsidian-shimmer', 'outline']),
    })
  ),
});

export const PortalUiCultureTabSchema = z.object({
  id: z.enum(['all', 'hindu', 'islamic', 'christian', 'sikh', 'jain-buddhist', 'milestones']),
  label: z.string().min(1).max(40),
  enabled: z.boolean(),
});

export const PortalUiGallerySchema = z.object({
  cardAspect: z.enum(['9/16', '9/12', '3/4']),
  showTierBadges: z.boolean(),
  featuredThemeIds: z.array(z.string()),
  cultureTabs: z.array(PortalUiCultureTabSchema),
});

export const PortalUiPlansSchema = z.object({
  highlightedTier: PlanTierSchema,
  showCurrencySwitcher: z.boolean(),
  currencies: z.array(CurrencyCodeSchema),
});

export const PortalUiConfigSchema = z.object({
  brand: PortalUiBrandSchema,
  cta: PortalUiCtaSchema,
  header: PortalUiHeaderSchema,
  hero: PortalUiHeroSchema,
  gallery: PortalUiGallerySchema,
  plans: PortalUiPlansSchema,
});

export type PortalUiConfig = z.infer<typeof PortalUiConfigSchema>;
export type PortalUiPartial = {
  brand?: Partial<PortalUiConfig['brand']>;
  cta?: Partial<PortalUiConfig['cta']>;
  header?: Partial<PortalUiConfig['header']>;
  hero?: Partial<PortalUiConfig['hero']>;
  gallery?: Partial<PortalUiConfig['gallery']>;
  plans?: Partial<PortalUiConfig['plans']>;
};

export const DEFAULT_PORTAL_UI_CONFIG: PortalUiConfig = {
  brand: {
    name: 'Zari',
    parentCompany: 'Bloomlite Technologies',
    instagramHandle: '@zari_invites',
    logoSrc: '/brand/zari-logo-black.svg',
    crestSrc: '/brand/zari-crest.svg',
    alwaysObsidianPlaque: true,
    plaqueBgHex: '#0B0B0C',
    plaqueBorderHex: '#C8A24A',
  },
  cta: {
    primaryBgHex: '#0B0B0C',
    primaryTextHex: '#FAF6F0',
    goldRimHex: '#C8A24A',
    shimmerEnabled: true,
    shimmerIdlePulse: true,
  },
  header: {
    sticky: true,
    showLanguageSwitcher: true,
    showThemeToggle: true,
    navItems: [
      { id: 'themes', label: 'Themes', href: '/demo' },
      { id: 'plans', label: 'Plans', href: '/plans' },
      { id: 'create', label: 'Create', href: '/create' },
    ],
  },
  hero: {
    eyebrow: 'Bloomlite Technologies · Digital Heirloom',
    headlineKey: 'heroTagline',
    subtitle: '18 illustrated multicultural editions with tactile opening rituals, RTL multi-script & instant WhatsApp sharing.',
    actions: [
      { id: 'explore', labelKey: 'exploreThemes', href: '#themes', variant: 'outline' },
      { id: 'plans', labelKey: 'viewPlans', href: '/plans', variant: 'outline' },
      { id: 'create', labelKey: 'createInvitation', href: '/create', variant: 'obsidian-shimmer' },
    ],
  },
  gallery: {
    cardAspect: '9/16',
    showTierBadges: true,
    featuredThemeIds: ['rajputana-jharokha', 'mughal-jaali', 'darbar-marble-arch'],
    cultureTabs: [
      { id: 'all', label: 'All', enabled: true },
      { id: 'hindu', label: 'Hindu', enabled: true },
      { id: 'islamic', label: 'Islamic', enabled: true },
      { id: 'christian', label: 'Christian', enabled: true },
      { id: 'sikh', label: 'Sikh', enabled: true },
      { id: 'jain-buddhist', label: 'Jain & Buddhist', enabled: true },
      { id: 'milestones', label: 'Milestones', enabled: true },
    ],
  },
  plans: {
    highlightedTier: 'royal',
    showCurrencySwitcher: true,
    currencies: ['INR', 'USD', 'AED', 'GBP'],
  },
};

/**
 * Safely merges Firestore `config/app_settings.ui` overrides over `DEFAULT_PORTAL_UI_CONFIG`.
 */
export function resolveUiConfig(appSettings?: Partial<AppSettings> | null): PortalUiConfig {
  const rawUi = (appSettings as { ui?: PortalUiPartial } | null | undefined)?.ui;
  if (!rawUi || typeof rawUi !== 'object') return DEFAULT_PORTAL_UI_CONFIG;

  const candidate: PortalUiConfig = {
    brand: { ...DEFAULT_PORTAL_UI_CONFIG.brand, ...(rawUi.brand ?? {}) },
    cta: { ...DEFAULT_PORTAL_UI_CONFIG.cta, ...(rawUi.cta ?? {}) },
    header: { ...DEFAULT_PORTAL_UI_CONFIG.header, ...(rawUi.header ?? {}) },
    hero: { ...DEFAULT_PORTAL_UI_CONFIG.hero, ...(rawUi.hero ?? {}) },
    gallery: { ...DEFAULT_PORTAL_UI_CONFIG.gallery, ...(rawUi.gallery ?? {}) },
    plans: { ...DEFAULT_PORTAL_UI_CONFIG.plans, ...(rawUi.plans ?? {}) },
  };

  const parsed = PortalUiConfigSchema.safeParse(candidate);
  return parsed.success ? parsed.data : DEFAULT_PORTAL_UI_CONFIG;
}

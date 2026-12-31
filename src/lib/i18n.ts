import en from '@/locales/en.json';
import hi from '@/locales/hi.json';
import ur from '@/locales/ur.json';
import kn from '@/locales/kn.json';
import ta from '@/locales/ta.json';
import te from '@/locales/te.json';

export type LocaleCode = 'en' | 'hi' | 'ur' | 'kn' | 'ta' | 'te';
export type Dictionary = typeof en;
export type TranslationKey = keyof Dictionary;

export interface LocaleMeta {
  code: LocaleCode;
  nativeName: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  fontVar: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr', fontVar: 'var(--font-cormorant)' },
  { code: 'hi', nativeName: 'हिन्दी', shortLabel: 'हिं', dir: 'ltr', fontVar: 'var(--font-noto-devanagari)' },
  { code: 'ur', nativeName: 'اردو', shortLabel: 'اردو', dir: 'rtl', fontVar: 'var(--font-noto-urdu)' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', shortLabel: 'ಕ', dir: 'ltr', fontVar: 'var(--font-noto-kannada)' },
  { code: 'ta', nativeName: 'தமிழ்', shortLabel: 'த', dir: 'ltr', fontVar: 'var(--font-noto-tamil)' },
  { code: 'te', nativeName: 'తెలుగు', shortLabel: 'తె', dir: 'ltr', fontVar: 'var(--font-noto-telugu)' },
];

const DICTIONARIES: Record<LocaleCode, Partial<Dictionary>> = {
  en,
  hi,
  ur,
  kn,
  ta,
  te,
};

export function resolveLocale(code?: string): LocaleCode {
  if (!code) return 'en';
  const base = code.toLowerCase().split('-')[0] as LocaleCode;
  return base in DICTIONARIES ? base : 'en';
}

export function getDirection(code?: string): 'ltr' | 'rtl' {
  return resolveLocale(code) === 'ur' ? 'rtl' : 'ltr';
}

/**
 * Returns a complete dictionary guaranteed to fall back to English for any
 * empty or missing key so raw dotted key names can never render visibly.
 */
export function getDictionary(code?: string): Dictionary {
  const dict = DICTIONARIES[resolveLocale(code)];
  const merged = { ...en } as Record<TranslationKey, string>;
  (Object.keys(en) as TranslationKey[]).forEach((key) => {
    const val = dict[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      merged[key] = val;
    }
  });
  return merged as Dictionary;
}

/** Strict typed translation helper with safe English fallback. */
export function t(code: string | undefined, key: TranslationKey): string {
  const dict = DICTIONARIES[resolveLocale(code)];
  const value = dict[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : en[key];
}

export function getLocaleMeta(code?: string): LocaleMeta {
  const resolved = resolveLocale(code);
  return SUPPORTED_LOCALES.find((l) => l.code === resolved) ?? SUPPORTED_LOCALES[0];
}

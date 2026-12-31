'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  getDictionary,
  getDirection,
  resolveLocale,
  type Dictionary,
  type LocaleCode,
  type TranslationKey,
} from '@/lib/i18n';

export type ScriptMode = 'latin' | 'indic' | 'rtl';

interface LanguageContextValue {
  lang: LocaleCode;
  setLang: (next: LocaleCode) => void;
  dir: 'ltr' | 'rtl';
  isIndic: boolean;
  script: ScriptMode;
  dict: Dictionary;
  t: (key: TranslationKey) => string;
}

const STORAGE_KEY = 'zari-lang';
const LANG_EVENT = 'zari-lang-change';

export function getScriptMode(lang: LocaleCode): ScriptMode {
  if (lang === 'ur') return 'rtl';
  if (lang === 'hi' || lang === 'kn' || lang === 'ta' || lang === 'te') return 'indic';
  return 'latin';
}

function subscribe(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener('storage', onStorage);
  window.addEventListener(LANG_EVENT, onCustom);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(LANG_EVENT, onCustom);
  };
}

function getClientSnapshot(): LocaleCode {
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param) return resolveLocale(param);
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return resolveLocale(saved);
  } catch {
    // Ignore storage/URL access errors in restricted webviews.
  }
  return 'en';
}

function getServerSnapshot(): LocaleCode {
  return 'en';
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  dir: 'ltr',
  isIndic: false,
  script: 'latin',
  dict: getDictionary('en'),
  t: (key) => getDictionary('en')[key],
});

function applyDocumentAttrs(lang: LocaleCode) {
  const script = getScriptMode(lang);
  document.documentElement.lang = lang;
  // Lock global chrome direction to LTR so headers, nav bars, steppers & floating
  // action buttons never swap/jump when Urdu (ur) is selected (BUG-06).
  // RTL direction is applied strictly to translated content blocks.
  document.documentElement.dir = 'ltr';
  document.documentElement.dataset.script = script;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    applyDocumentAttrs(lang);
  }, [lang]);

  const setLang = useCallback((next: LocaleCode) => {
    const resolved = resolveLocale(next);
    applyDocumentAttrs(resolved);
    try {
      window.localStorage.setItem(STORAGE_KEY, resolved);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    const dir = getDirection(lang);
    const script = getScriptMode(lang);
    const dict = getDictionary(lang);
    return {
      lang,
      setLang,
      dir,
      isIndic: script === 'indic',
      script,
      dict,
      t: (key: TranslationKey) => dict[key] ?? key,
    };
  }, [lang, setLang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

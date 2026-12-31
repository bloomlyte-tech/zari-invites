'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { Moon, Sun } from 'lucide-react';

export type PortalTheme = 'dark' | 'light';

interface ThemeContextValue {
  theme: PortalTheme;
  toggleTheme: () => void;
  setTheme: (next: PortalTheme) => void;
}

const STORAGE_KEY = 'zari-portal-theme';
const THEME_EVENT = 'zari-portal-theme-change';

function subscribe(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  mq.addEventListener('change', onCustom);
  window.addEventListener('storage', onStorage);
  window.addEventListener(THEME_EVENT, onCustom);
  return () => {
    mq.removeEventListener('change', onCustom);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(THEME_EVENT, onCustom);
  };
}

function getClientSnapshot(): PortalTheme {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getServerSnapshot(): PortalTheme {
  return 'dark';
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.dataset.portalTheme = theme;
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((next: PortalTheme) => {
    document.documentElement.dataset.portalTheme = next;
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted webviews.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function usePortalTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function PortalThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = usePortalTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Archival Porcelain light mode' : 'Switch to Matte Obsidian dark mode'}
      className={`inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-2 rounded-full border px-3.5 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors ${
        isDark
          ? 'border-[#C8A24A]/50 bg-[#151412]/85 text-[#F2D88F] hover:border-[#F2D88F]'
          : 'border-[#855E14] bg-[#FFFFFF] text-[#1A1512] hover:bg-[#F5EFE2]'
      } ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
      <span className="hidden sm:inline">{isDark ? 'Ivory' : 'Obsidian'}</span>
    </button>
  );
}

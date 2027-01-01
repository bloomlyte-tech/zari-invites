'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '@/components/providers/LanguageProvider';

export type PortalTheme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'zari_theme_mode';

function resolveInitialTheme(): PortalTheme {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access errors
  }
  const hour = new Date().getHours();
  return hour >= 8 && hour < 18 ? 'light' : 'dark';
}

function applyThemeToDom(mode: PortalTheme) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.dataset.portalTheme = mode;
  root.classList.toggle('dark', mode === 'dark');
}

interface ThemeContextValue {
  theme: PortalTheme;
  toggleTheme: (e?: MouseEvent<HTMLElement>) => void;
  setTheme: (next: PortalTheme, persist?: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
});

/**
 * Time-Aware Light/Dark Portal ThemeProvider (CR-42A).
 * - First visit: local system clock (08:00–17:59 light, 18:00–07:59 dark)
 * - Manual toggle persists to localStorage('zari_theme_mode')
 * - Smooth radial clip-path ripple via View Transitions API with CSS crossfade fallback
 * - Respects prefers-reduced-motion
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<PortalTheme>(() => {
    if (typeof document !== 'undefined') {
      const attr = document.documentElement.dataset.theme;
      if (attr === 'light' || attr === 'dark') return attr;
    }
    return 'dark';
  });

  useEffect(() => {
    const resolved = resolveInitialTheme();
    applyThemeToDom(resolved);
    const id = window.requestAnimationFrame(() => setThemeState(resolved));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const setTheme = useCallback((next: PortalTheme, persist = true) => {
    applyThemeToDom(next);
    setThemeState(next);
    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const toggleTheme = useCallback(
    (e?: MouseEvent<HTMLElement>) => {
      const next: PortalTheme = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const docWithVT = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
        };
      };

      if (prefersReduced || typeof docWithVT.startViewTransition !== 'function') {
        setTheme(next, true);
        return;
      }

      const rect = e?.currentTarget?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : 28;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      try {
        const transition = docWithVT.startViewTransition(() => {
          applyThemeToDom(next);
          setThemeState(next);
          try {
            window.localStorage.setItem(THEME_STORAGE_KEY, next);
          } catch {
            // ignore storage errors
          }
        });

        void transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 450,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        });
      } catch {
        setTheme(next, true);
      }
    },
    [theme, setTheme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function usePortalTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/** Compact single-click Sun/Moon pill beside the Language switcher (CR-42A). */
export function PortalThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = usePortalTheme();
  const { t } = useLanguage();
  const isLight = theme === 'light';

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme(e)}
      aria-label={isLight ? t('darkMode') : t('lightMode')}
      title={isLight ? t('darkMode') : t('lightMode')}
      className={`inline-flex h-[44px] w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-full border transition-colors ${className}`}
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-elevated)',
        color: 'var(--accent-gold)',
      }}
    >
      {isLight ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

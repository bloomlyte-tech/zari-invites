'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';

export type PortalTheme = 'dark' | 'light';

interface ThemeContextValue {
  theme: PortalTheme;
  toggleTheme: () => void;
  setTheme: (next: PortalTheme) => void;
}

const noop = () => {};

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: noop,
  setTheme: noop,
});

/**
 * Dark-Only Portal Theme Lock (BUG-04).
 * Portal chrome stays locked to Matte Obsidian (#0B0B0C) + Antique Gold (#C8A24A).
 * Individual invitation cards still render their own unique designed palettes.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.dataset.portalTheme = 'dark';
    document.documentElement.dataset.theme = 'dark';
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'dark', toggleTheme: noop, setTheme: noop }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function usePortalTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/** Intentionally returns null — light mode toggle removed under dark-only brand lock. */
export function PortalThemeToggle({ className: _className = '' }: { className?: string }) {
  void _className;
  return null;
}

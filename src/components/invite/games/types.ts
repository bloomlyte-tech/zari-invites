import type { SubEvent } from '@/types/invitation';
import type { ThemePalette } from '@/lib/themes/registry';
import type { Dictionary } from '@/lib/i18n';

export interface MiniGameTriviaConfig {
  question?: string;
  options?: string[];
  correctIndex?: number;
}

export interface MiniGameBaseProps {
  slug: string;
  hostNames: string;
  primaryEvent?: SubEvent;
  subEvents: SubEvent[];
  palette: ThemePalette;
  dict: Dictionary;
  prefersReduced: boolean;
  formatDate: (dateIso: string) => string;
  getDirectionsUrl: (ev: SubEvent) => string;
  storyHighlight?: string;
  secretHint?: string;
  trivia?: MiniGameTriviaConfig;
  customMonogram?: string;
  onUnlock?: () => void;
}

export function getGameStorageKey(slug: string): string {
  return `zari_game_unlocked_${slug}`;
}

export function readGameUnlocked(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(getGameStorageKey(slug)) === '1';
  } catch {
    return false;
  }
}

export function writeGameUnlocked(slug: string, unlocked: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (unlocked) {
      window.localStorage.setItem(getGameStorageKey(slug), '1');
    } else {
      window.localStorage.removeItem(getGameStorageKey(slug));
    }
  } catch {
    // Ignore storage errors in private WebViews
  }
}

export function extractMonogram(hostNames: string, customMonogram?: string): string {
  if (customMonogram && customMonogram.trim().length > 0) {
    return customMonogram.trim().slice(0, 4).toUpperCase();
  }
  const parts = hostNames
    .split(/[&+·,]|(?:\band\b)/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const first = Array.from(parts[0])[0] ?? 'Z';
    const second = Array.from(parts[1])[0] ?? 'R';
    return `${first.toUpperCase()} & ${second.toUpperCase()}`;
  }
  return Array.from(hostNames.trim())[0]?.toUpperCase() || 'Z';
}

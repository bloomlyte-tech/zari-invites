import type { FormEvent, ReactNode } from 'react';
import type { Invitation, SubEvent, WishRecipient } from '@/types/invitation';
import type { ThemeConfig } from '@/lib/themes/registry';
import type { PlanCapabilities } from '@/lib/config/planFeatures';
import type { Dictionary, LocaleCode } from '@/lib/i18n';

export interface BlessingItem {
  id: string;
  guestName: string;
  message: string;
}

export interface CountdownState {
  days: number;
  hours: number;
  mins: number;
  secs: number;
  started: boolean;
  phase?: 'future' | 'today' | 'past';
}

export interface ResolvedVerse {
  text: string;
  translation?: string;
  source?: string;
  isRtl?: boolean;
}

export interface RsvpController {
  guestName: string;
  setGuestName: (v: string) => void;
  attending: boolean;
  setAttending: (v: boolean) => void;
  guestCount: number;
  setGuestCount: (v: number) => void;
  dietaryNotes: string;
  setDietaryNotes: (v: string) => void;
  blessingMessage: string;
  setBlessingMessage: (v: string) => void;
  wishRecipient?: WishRecipient;
  setWishRecipient?: (v: WishRecipient) => void;
  songRequest: string;
  setSongRequest: (v: string) => void;
  honeypot: string;
  setHoneypot: (v: string) => void;
  submitting: boolean;
  feedback: { ok: boolean; msg: string } | null;
  onSubmit: (e: FormEvent) => void;
}

export type ChapterId = 'cover' | 'events' | 'extras' | 'rsvp' | 'all';

export interface InnerLayoutProps {
  invitation: Invitation;
  theme: ThemeConfig;
  capabilities: PlanCapabilities;
  guestToName?: string;
  verse: ResolvedVerse | null;
  locale: LocaleCode;
  isRtl: boolean;
  dict: Dictionary;
  prefersReduced: boolean;
  countdown: CountdownState;
  activeTab: number;
  onSelectTab: (idx: number) => void;
  getDirectionsUrl: (ev: SubEvent) => string;
  getEmbedSrc: (ev: SubEvent) => string | null;
  getGoogleCalendarUrl: (ev: SubEvent) => string;
  onDownloadIcs: (ev: SubEvent) => void;
  skipInlineEvents?: boolean;
  hasParallaxHero?: boolean;
  afterCountdownSlot?: ReactNode;
  formatDate: (dateIso: string) => string;
  blessings: BlessingItem[];
  isDemo: boolean;
  isOpen?: boolean;
  rsvp: RsvpController;
  activeChapter?: ChapterId;
}

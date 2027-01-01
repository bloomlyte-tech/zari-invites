'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Lock, Pencil, X } from 'lucide-react';
import { InvitationSchema, type Invitation } from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { ZariLoader } from '@/components/brand/ZariLoader';
import { InvitationExperience } from './InvitationExperience';

function toIsoString(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return undefined;
}

/**
 * Client-hydrated owner preview gate for non-published invitations (BUG-19).
 * Firestore rules restrict reads of unpublished docs strictly to `ownerUid == auth.uid` or admin.
 * Unauthenticated or non-owner visitors see a clean not-found/private screen.
 */
export function OwnerPreviewGate({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    if (!auth || !db) {
      const id = window.requestAnimationFrame(() => setStatus('denied'));
      return () => window.cancelAnimationFrame(id);
    }

    let active = true;
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      if (!u) {
        setStatus('denied');
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'invitations', slug));
        if (!active) return;
        if (!snap.exists()) {
          setStatus('denied');
          return;
        }

        const raw = snap.data();
        const normalized = {
          ...raw,
          slug,
          createdAt: toIsoString(raw.createdAt) ?? new Date().toISOString(),
          expiresAt:
            toIsoString(raw.expiresAt) ??
            new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
        };
        const parsed = InvitationSchema.safeParse(normalized);
        if (!parsed.success) {
          setStatus('denied');
          return;
        }

        setInvitation(parsed.data);
        setStatus('allowed');
      } catch {
        if (active) setStatus('denied');
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [slug]);

  if (status === 'loading') {
    return <ZariLoader fullscreen label={t('previewLabel')} />;
  }

  if (status === 'denied' || !invitation) {
    return (
      <main
        dir="ltr"
        className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      >
        <div
          className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border p-8"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
        >
          <span
            className="flex h-12 w-12 items-center justify-center rounded-full border"
            style={{ borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)' }}
          >
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-3xl font-medium">Invitation Not Available</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This invitation is either still private or does not exist. If you are the host, sign in with the account that created it to preview.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Link
              href="/account?tab=designs"
              className="zari-btn-primary inline-flex min-h-[42px] items-center rounded-full border px-5 text-[10px] font-semibold uppercase tracking-[0.14em]"
            >
              {t('myDesigns')}
            </Link>
            <Link
              href="/"
              className="zari-btn-secondary inline-flex min-h-[42px] items-center rounded-full border px-5 text-[10px] font-medium uppercase tracking-[0.14em]"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isPublic = invitation.status === 'published';

  return (
    <div className="relative min-h-[100dvh]">
      {!isPublic && !bannerDismissed && (
        <div
          dir="ltr"
          role="status"
          className="fixed inset-x-0 top-0 z-[120] flex flex-wrap items-center justify-between gap-2 border-b border-[#C8A24A]/45 bg-[#3B0D19] px-3 py-2 text-[11px] text-[#FAF6F0] shadow-lg"
        >
          <span className="min-w-0 font-medium tracking-[0.02em]">
            {t('previewNotPublicBanner')}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/account?tab=designs"
              className="inline-flex min-h-[30px] items-center gap-1 rounded-full border border-[#F2D88F]/50 px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F2D88F] hover:bg-black/25"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              Account
            </Link>
            <Link
              href={`/create?theme=${invitation.themeId}&draft=${encodeURIComponent(invitation.slug)}`}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-full bg-[#C8A24A] px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0B0B0C]"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss preview notice"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#FAF6F0]/80 hover:bg-black/25"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <InvitationExperience invitation={invitation} />
    </div>
  );
}

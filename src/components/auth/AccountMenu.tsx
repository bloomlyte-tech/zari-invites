'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import {
  FolderOpen,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { completeGoogleRedirect, signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { useLanguage } from '@/components/providers/LanguageProvider';

function getInitials(user: User): string {
  const source = user.displayName || user.email || 'Z';
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function getFirstName(user: User): string {
  const name = user.displayName?.trim();
  if (!name) return '';
  return name.split(/\s+/)[0] ?? '';
}

export function AccountMenu() {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const { t } = useLanguage();

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string, durationMs = 5500) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), durationMs);
  }, []);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    void completeGoogleRedirect(auth).then((res) => {
      if (res.error) showToast(res.error);
    });
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u || u.isAnonymous) {
        setUser(null);
        setIsAdmin(false);
        return;
      }
      setUser(u);
      try {
        const tokenRes = await u.getIdTokenResult();
        setIsAdmin(tokenRes.claims.admin === true);
      } catch {
        setIsAdmin(false);
      }
    });
    return () => unsub();
  }, [showToast]);

  useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) {
      console.error('[ZariAuth] Firebase Auth is not configured (missing NEXT_PUBLIC_FIREBASE_* env).');
      showToast('Sign-in is unavailable right now (auth config missing).', 6000);
      return;
    }
    const outcome = await signInWithGoogleSmart(auth);
    if (outcome.status === 'error') {
      console.error('[ZariAuth] Header sign-in error:', outcome.code, outcome.message);
      showToast(outcome.message, 6500);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    setOpen(false);
    await signOut(auth);
    showToast(t('signedOutToast'));
    if (
      pathname.startsWith('/account') ||
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/admin')
    ) {
      router.push('/');
    }
  }

  if (!user) {
    return (
      <>
        <button
          type="button"
          onClick={() => void handleSignIn()}
          className="inline-flex min-h-[44px] touch-manipulation items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors hover:opacity-90"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--portal-accent-strong)',
          }}
        >
          <LogIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">{t('signIn')}</span>
        </button>
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C8A24A] bg-[#0B0B0C] px-5 py-2.5 text-xs font-medium text-[#F2D88F] shadow-2xl"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  const firstName = getFirstName(user);

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('accountProfile')}
        className="inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border p-1 pe-1 sm:pe-3 text-xs font-medium transition-colors hover:opacity-90"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--portal-accent-strong)',
        }}
      >
        {user.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.photoURL}
            alt=""
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full border border-[#C8A24A]/50 object-cover"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C8A24A]/60 bg-[#18181B] text-[11px] font-semibold text-[#F2D88F]">
            {getInitials(user)}
          </span>
        )}
        {firstName && (
          <span className="hidden max-w-[96px] truncate sm:inline">{firstName}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute end-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-2xl border shadow-2xl"
          style={{
            borderColor: 'rgba(200, 162, 74, 0.45)',
            backgroundColor: 'var(--portal-surface)',
            color: 'var(--portal-ink)',
          }}
        >
          <div
            className="border-b px-4 py-3"
            style={{ borderColor: 'var(--portal-border)' }}
          >
            <p className="truncate font-serif text-base font-medium">
              {user.displayName || 'Zari Host'}
            </p>
            <p
              className="truncate text-[11px]"
              style={{ color: 'var(--portal-ink-muted)' }}
            >
              {user.email}
            </p>
          </div>

          <div className="flex flex-col p-1.5">
            <Link
              href="/account"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium hover:bg-[#C8A24A]/12"
            >
              <UserIcon className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
              <span>{t('accountProfile')}</span>
            </Link>

            <Link
              href="/account?tab=designs"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium hover:bg-[#C8A24A]/12"
            >
              <FolderOpen className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
              <span>{t('myDesigns')}</span>
            </Link>

            <Link
              href="/account?tab=settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium hover:bg-[#C8A24A]/12"
            >
              <Settings className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
              <span>{t('settings')}</span>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium hover:bg-[#C8A24A]/12"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
                <span>{t('adminConsole')}</span>
              </Link>
            )}

            <div className="my-1 border-t" style={{ borderColor: 'var(--portal-border)' }} />

            <button
              type="button"
              role="menuitem"
              onClick={() => void handleSignOut()}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 text-start text-xs font-medium text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('signOut')}</span>
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C8A24A] bg-[#0B0B0C] px-5 py-2.5 text-xs font-medium text-[#F2D88F] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

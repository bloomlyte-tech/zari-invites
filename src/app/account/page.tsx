'use client';

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  CreditCard,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Pencil,
  Save,
  Settings,
  Sparkles,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { completeGoogleRedirect, signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { getThemeConfig } from '@/lib/themes/registry';
import { toFriendlyError } from '@/lib/utils/error-message';
import { SUPPORTED_LOCALES, resolveLocale, type LocaleCode } from '@/lib/i18n';
import { useLanguage } from '@/components/providers/LanguageProvider';
import { usePortalTheme } from '@/components/providers/ThemeProvider';
import { PortalHeader } from '@/components/ui/PortalHeader';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ZariLoader } from '@/components/brand/ZariLoader';
import { ZariSelect } from '@/components/ui/ZariSelect';

type AccountTab = 'account' | 'designs' | 'settings';
type DesignFilter = 'all' | 'draft' | 'pending_payment' | 'published';

interface OwnedInviteRow {
  slug: string;
  hostNames: string;
  themeId: string;
  religion: string;
  status: string;
  planTier?: string;
  paymentStatus?: string;
  updatedAt?: string;
  createdAt?: string;
}

function normalizeTab(raw: string | null): AccountTab {
  if (raw === 'designs' || raw === 'settings') return raw;
  return 'account';
}

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function getInitials(user: User): string {
  const source = user.displayName || user.email || 'Z';
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function AccountHubInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = normalizeTab(searchParams.get('tab'));

  const { lang, setLang, t } = useLanguage();
  const { theme: portalTheme } = usePortalTheme();

  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );

  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [designs, setDesigns] = useState<OwnedInviteRow[]>([]);
  const [designsLoading, setDesignsLoading] = useState(false);
  const [designFilter, setDesignFilter] = useState<DesignFilter>('all');
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);

  // Settings form state
  const [defaultHostName, setDefaultHostName] = useState('');
  const [defaultWhatsapp, setDefaultWhatsapp] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    void completeGoogleRedirect(auth).then((res) => {
      if (res.error) setErrorMsg(res.error);
    });
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u && !u.isAnonymous ? u : null);
      setAuthResolved(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    const db = getFirebaseDb();
    if (!db) return;

    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) {
          setDesignsLoading(true);
          setErrorMsg('');
        }
        return Promise.all([
          getDocs(query(collection(db, 'invitations'), where('ownerUid', '==', user.uid))),
          getDoc(doc(db, 'users', user.uid)),
        ]);
      })
      .then(([invitesSnap, profileSnap]) => {
        if (!active) return;
        const rows: OwnedInviteRow[] = [];
        invitesSnap.forEach((docSnap) => {
          const d = docSnap.data();
          rows.push({
            slug: docSnap.id,
            hostNames: String(d.hostNames ?? docSnap.id),
            themeId: String(d.themeId ?? 'minimal-editorial'),
            religion: String(d.religion ?? 'secular'),
            status: String(d.status ?? 'draft'),
            planTier: d.planTier ? String(d.planTier) : undefined,
            paymentStatus: d.paymentStatus ? String(d.paymentStatus) : undefined,
            updatedAt: d.updatedAt ? String(d.updatedAt) : undefined,
            createdAt: d.createdAt ? String(d.createdAt) : undefined,
          });
        });
        rows.sort((a, b) => {
          const ta = Date.parse(a.updatedAt ?? a.createdAt ?? '') || 0;
          const tb = Date.parse(b.updatedAt ?? b.createdAt ?? '') || 0;
          return tb - ta;
        });
        setDesigns(rows);

        if (profileSnap.exists()) {
          const p = profileSnap.data();
          if (typeof p.defaultHostName === 'string') setDefaultHostName(p.defaultHostName);
          if (typeof p.defaultWhatsapp === 'string') setDefaultWhatsapp(p.defaultWhatsapp);
          if (typeof p.preferredLanguage === 'string') {
            setLang(resolveLocale(p.preferredLanguage));
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(toFriendlyError(err, 'Could not load your account data right now.').message);
      })
      .finally(() => {
        if (active) setDesignsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, setLang]);

  const counts = useMemo(() => {
    const drafts = designs.filter((d) => d.status === 'draft').length;
    const published = designs.filter((d) => d.status === 'published').length;
    return { total: designs.length, drafts, published };
  }, [designs]);

  const filteredDesigns = useMemo(() => {
    if (designFilter === 'all') return designs;
    if (designFilter === 'pending_payment') {
      return designs.filter(
        (d) =>
          d.status === 'pending_payment' ||
          d.paymentStatus === 'pending_verification' ||
          d.paymentStatus === 'unpaid'
      );
    }
    return designs.filter((d) => d.status === designFilter);
  }, [designs, designFilter]);

  const switchTab = (next: AccountTab) => {
    router.replace(next === 'account' ? '/account' : `/account?tab=${next}`, { scroll: false });
  };

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const outcome = await signInWithGoogleSmart(auth);
    if (outcome.status === 'error') {
      setErrorMsg(outcome.message);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
    showToast(t('signedOutToast'));
    router.push('/');
  }

  async function handleDeleteDraft(slug: string) {
    const db = getFirebaseDb();
    if (!db || !user) return;
    setDeletingSlug(slug);
    setErrorMsg('');
    try {
      await deleteDoc(doc(db, 'invitations', slug));
      setDesigns((prev) => prev.filter((d) => d.slug !== slug));
      setConfirmDeleteSlug(null);
      showToast('Draft deleted.');
    } catch {
      setErrorMsg('Only unpublished drafts you own can be deleted.');
    } finally {
      setDeletingSlug(null);
    }
  }

  async function handleSaveSettings() {
    const db = getFirebaseDb();
    if (!db || !user) return;
    setSavingSettings(true);
    setErrorMsg('');
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          preferredLanguage: lang,
          themePreference: portalTheme,
          defaultHostName: defaultHostName.trim().slice(0, 120),
          defaultWhatsapp: defaultWhatsapp.trim().slice(0, 24),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      showToast(t('settingsSavedToast'));
    } catch {
      setErrorMsg('Could not save settings. Please try again.');
    } finally {
      setSavingSettings(false);
    }
  }

  if (authAvailable && !authResolved) {
    return <ZariLoader fullscreen label="Loading Zari..." />;
  }

  return (
    <div
      dir="ltr"
      className="min-h-[100dvh]"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <PortalHeader />

      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 pb-20 sm:px-8">
        {!user ? (
          <section
            className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border p-8 text-center shadow-lg"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: '#C8A24A' }}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C8A24A]/55 bg-[#0B0B0C] text-[#F2D88F]">
              <UserIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-medium">{t('accountProfile')}</h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Sign in with Google to view your profile, resume draft invitations, and save your language and host preferences.
            </p>
            <ShimmerButton type="button" onClick={() => void handleSignIn()} className="min-h-[44px] w-full">
              {t('signIn')}
            </ShimmerButton>
          </section>
        ) : (
          <>
            {/* Tabs */}
            <nav
              aria-label="Account sections"
              className="flex gap-2 overflow-x-auto pb-1"
            >
              {(
                [
                  { id: 'account', label: t('accountTab'), Icon: UserIcon },
                  { id: 'designs', label: t('myDesigns'), Icon: FolderOpen },
                  { id: 'settings', label: t('settings'), Icon: Settings },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => switchTab(id)}
                    className="inline-flex min-h-[44px] shrink-0 touch-manipulation items-center gap-2 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.12em] transition-colors"
                    style={{
                      borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                      backgroundColor: active ? '#0B0B0C' : 'transparent',
                      color: active ? '#F2D88F' : 'var(--portal-ink)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {errorMsg && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
                {errorMsg}
              </div>
            )}

            {/* Tab 1: Account Details */}
            {activeTab === 'account' && (
              <section
                className="flex flex-col gap-6 rounded-2xl border p-6"
                style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
              >
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    {user.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.photoURL}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-16 w-16 rounded-full border-2 border-[#C8A24A] object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#C8A24A] bg-[#0B0B0C] font-serif text-2xl text-[#F2D88F]">
                        {getInitials(user)}
                      </div>
                    )}
                    <div>
                      <h1 className="font-serif text-2xl font-medium sm:text-3xl">
                        {user.displayName || 'Zari Host'}
                      </h1>
                      <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                        {user.email}
                      </p>
                      <span
                        className="mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                        style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
                      >
                        Google
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-500/45 px-5 text-xs font-medium uppercase tracking-[0.14em] text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {t('signOut')}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t pt-5" style={{ borderColor: 'var(--portal-border)' }}>
                  {[
                    { label: t('totalDesigns'), val: counts.total },
                    { label: t('draftsLabel'), val: counts.drafts },
                    { label: t('publishedLabel'), val: counts.published },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="flex flex-col items-center rounded-xl border p-4 text-center"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
                    >
                      <span className="font-serif text-3xl font-medium tabular-nums" style={{ color: 'var(--portal-accent-strong)' }}>
                        {stat.val}
                      </span>
                      <span className="mt-1 text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        {stat.label}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Tab 2: My Drafts & Designs */}
            {activeTab === 'designs' && (
              <section className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(['all', 'draft', 'pending_payment', 'published'] as const).map((f) => {
                      const active = designFilter === f;
                      return (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setDesignFilter(f)}
                          className="min-h-[44px] rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#C8A24A' : 'transparent',
                            color: active ? '#0B0B0C' : 'var(--portal-ink-muted)',
                          }}
                        >
                          {f === 'all'
                            ? 'All'
                            : f === 'draft'
                              ? t('draftsLabel')
                              : f === 'pending_payment'
                                ? 'Pending'
                                : t('publishedLabel')}
                        </button>
                      );
                    })}
                  </div>
                  <ShimmerButton href="/create" className="min-h-[44px] px-4 text-[10px]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('createInvitation')}
                  </ShimmerButton>
                </div>

                {designsLoading ? (
                  <div className="rounded-2xl border p-12" style={{ borderColor: 'var(--portal-border)' }}>
                    <ZariLoader size="md" label={t('myDesigns')} />
                  </div>
                ) : filteredDesigns.length === 0 ? (
                  <div
                    className="flex flex-col items-center gap-4 rounded-2xl border p-10 text-center"
                    style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                  >
                    <FolderOpen className="h-10 w-10 text-[#C8A24A]" aria-hidden="true" />
                    <p className="font-serif text-2xl font-medium">{t('emptyDesigns')}</p>
                    <ShimmerButton href="/create" className="min-h-[44px]">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      {t('createFirstInvite')}
                    </ShimmerButton>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {filteredDesigns.map((d) => {
                      const theme = getThemeConfig(d.themeId);
                      const isDraft = d.status === 'draft';
                      const isVerifying = d.paymentStatus === 'pending_verification';
                      const needsPayment =
                        d.status !== 'published' &&
                        !isVerifying &&
                        (d.status === 'pending_payment' ||
                          d.paymentStatus === 'unpaid' ||
                          theme.requiredTier !== 'free');
                      const upgradeTier =
                        theme.requiredTier !== 'free' ? theme.requiredTier : 'classic';
                      return (
                        <article
                          key={d.slug}
                          className="flex flex-col justify-between gap-4 rounded-2xl border p-5"
                          style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]"
                                  style={{
                                    borderColor: isDraft ? 'var(--portal-border)' : '#C8A24A',
                                    color: isDraft ? 'var(--portal-ink-muted)' : 'var(--portal-accent-strong)',
                                  }}
                                >
                                  {d.status.replace('_', ' ')}
                                </span>
                                {isVerifying && (
                                  <span className="rounded-full border border-amber-400/50 bg-amber-500/10 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-200">
                                    {t('underVerification')}
                                  </span>
                                )}
                                {needsPayment && (
                                  <span className="rounded-full border border-[#C8A24A]/65 bg-[#C8A24A]/15 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F]">
                                    {t('resumePayment')}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                                {formatDate(d.updatedAt ?? d.createdAt)}
                              </span>
                            </div>
                            <h2 className="font-serif text-2xl font-medium">{d.hostNames}</h2>
                            <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                              {theme.name} · <span className="capitalize">{d.religion}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                            {(needsPayment || isVerifying) && (
                              <Link
                                href={`/upgrade/${encodeURIComponent(d.slug)}?tier=${upgradeTier}`}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
                              >
                                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                {isVerifying ? t('submitUtr') : t('resumePayment')}
                              </Link>
                            )}
                            <Link
                              href={`/create?theme=${d.themeId}&draft=${encodeURIComponent(d.slug)}`}
                              className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>
                            <Link
                              href={`/dashboard/${d.slug}`}
                              className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                            >
                              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                              RSVPs
                            </Link>
                            {d.status === 'published' && (
                              <a
                                href={`/i/${d.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                Live
                              </a>
                            )}
                            {isDraft && (
                              confirmDeleteSlug === d.slug ? (
                                <button
                                  type="button"
                                  disabled={deletingSlug === d.slug}
                                  onClick={() => void handleDeleteDraft(d.slug)}
                                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-red-600 px-3.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white disabled:opacity-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Confirm Delete
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSlug(d.slug)}
                                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-red-500/45 px-3.5 text-[10px] font-medium uppercase tracking-[0.12em] text-red-400 hover:bg-red-500/10"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Delete
                                </button>
                              )
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Tab 3: Settings */}
            {activeTab === 'settings' && (
              <section
                className="flex flex-col gap-5 rounded-2xl border p-6"
                style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
              >
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex flex-col gap-1.5 text-xs">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('preferredLanguage')}
                    </span>
                    <ZariSelect
                      value={lang}
                      onChange={(v) => setLang(v as LocaleCode)}
                      ariaLabel={t('preferredLanguage')}
                      options={SUPPORTED_LOCALES.map((loc) => ({
                        value: loc.code,
                        label: `${loc.nativeName} (${loc.dir.toUpperCase()})`,
                      }))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2" style={{ borderColor: 'var(--portal-border)' }}>
                  <label className="flex flex-col gap-1.5 text-xs">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('defaultHostName')}
                    </span>
                    <input
                      type="text"
                      maxLength={120}
                      value={defaultHostName}
                      onChange={(e) => setDefaultHostName(e.target.value)}
                      placeholder="e.g. Sharma Family"
                      className="min-h-[44px] rounded-xl border px-3 text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-xs">
                    <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('defaultWhatsapp')}
                    </span>
                    <input
                      type="tel"
                      maxLength={24}
                      value={defaultWhatsapp}
                      onChange={(e) => setDefaultWhatsapp(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="min-h-[44px] rounded-xl border px-3 text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </label>
                </div>

                <ShimmerButton
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void handleSaveSettings()}
                  className="min-h-[44px] sm:self-start"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {savingSettings ? t('sending') : t('saveSettings')}
                </ShimmerButton>
              </section>
            )}
          </>
        )}
      </main>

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

export default function AccountPage() {
  return (
    <Suspense fallback={<ZariLoader fullscreen label="Loading Zari..." />}>
      <AccountHubInner />
    </Suspense>
  );
}

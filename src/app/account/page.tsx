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
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Pause,
  Pencil,
  Play,
  Receipt,
  Save,
  Settings,
  Share2,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { completeGoogleRedirect, signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { getThemeConfig } from '@/lib/themes/registry';
import { getDisplayOrigin } from '@/lib/siteUrl';
import { getDaysUntilExpiry, isPostEventMode } from '@/lib/utils/eventDate';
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
type DerivedStatus = 'DRAFT' | 'PENDING_PAYMENT' | 'UNDER_VERIFICATION' | 'PUBLISHED';

interface PendingOrderInfo {
  id: string;
  slug: string;
  utrNumber?: string;
  planTier?: string;
  amount?: number;
  currency?: string;
  status: string;
  createdAt?: string;
}

interface OwnedInviteRow {
  slug: string;
  hostNames: string;
  themeId: string;
  religion: string;
  status: string;
  planTier?: string;
  paymentStatus?: string;
  isPaused?: boolean;
  timezone?: string;
  subEvents?: Array<{ dateIso: string; startTime: string; endTime?: string }>;
  expiresAt?: string;
  updatedAt?: string;
  createdAt?: string;
  latestOrder?: PendingOrderInfo;
}

function deriveDisplayStatus(d: OwnedInviteRow): DerivedStatus {
  if (d.status === 'published') return 'PUBLISHED';
  if (
    d.paymentStatus === 'pending_verification' ||
    d.latestOrder?.status === 'pending_verification'
  ) {
    return 'UNDER_VERIFICATION';
  }
  const theme = getThemeConfig(d.themeId);
  if (
    d.status === 'pending_payment' ||
    d.paymentStatus === 'unpaid' ||
    theme.requiredTier !== 'free'
  ) {
    return 'PENDING_PAYMENT';
  }
  return 'DRAFT';
}

function getStatusBadgeStyle(status: DerivedStatus, isLight: boolean): React.CSSProperties {
  if (status === 'PUBLISHED') {
    return isLight
      ? { backgroundColor: '#DCFCE7', color: '#14532D', borderColor: '#86EFAC' }
      : { backgroundColor: 'rgba(16, 185, 129, 0.18)', color: '#A7F3D0', borderColor: 'rgba(52, 211, 153, 0.45)' };
  }
  if (status === 'UNDER_VERIFICATION') {
    return isLight
      ? { backgroundColor: '#F7E6EA', color: '#3B0D19', borderColor: '#D9A7B2' }
      : { backgroundColor: 'rgba(139, 38, 53, 0.36)', color: '#F9D6DF', borderColor: 'rgba(232, 160, 178, 0.5)' };
  }
  if (status === 'PENDING_PAYMENT') {
    return isLight
      ? { backgroundColor: '#FEF3C7', color: '#92400E', borderColor: '#FCD34D' }
      : { backgroundColor: 'rgba(245, 158, 11, 0.18)', color: '#FDE68A', borderColor: 'rgba(251, 191, 36, 0.45)' };
  }
  return isLight
    ? { backgroundColor: '#ECE8E1', color: '#334155', borderColor: '#CBD5E1' }
    : { backgroundColor: 'rgba(148, 163, 184, 0.16)', color: '#E2E8F0', borderColor: 'rgba(148, 163, 184, 0.38)' };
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
  const [confirmDeletePublished, setConfirmDeletePublished] = useState(false);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [pausingSlug, setPausingSlug] = useState<string | null>(null);
  const [shareModal, setShareModal] = useState<OwnedInviteRow | null>(null);
  const [receiptModal, setReceiptModal] = useState<{ design: OwnedInviteRow; order?: PendingOrderInfo } | null>(null);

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
          getDocs(query(collection(db, 'orders'), where('ownerUid', '==', user.uid))).catch(() => null),
        ]);
      })
      .then(([invitesSnap, profileSnap, ordersSnap]) => {
        if (!active) return;
        const ordersBySlug: Record<string, PendingOrderInfo> = {};
        if (ordersSnap) {
          ordersSnap.forEach((oSnap) => {
            const o = oSnap.data();
            const oSlug = typeof o.slug === 'string' ? o.slug : '';
            if (!oSlug) return;
            const info: PendingOrderInfo = {
              id: oSnap.id,
              slug: oSlug,
              utrNumber: o.utrNumber ? String(o.utrNumber) : undefined,
              planTier: o.planTier ? String(o.planTier) : undefined,
              amount: typeof o.amount === 'number' ? o.amount : undefined,
              currency: o.currency ? String(o.currency) : undefined,
              status: String(o.status ?? 'pending_verification'),
              createdAt: o.createdAt ? String(o.createdAt) : undefined,
            };
            const prev = ordersBySlug[oSlug];
            const prevTs = Date.parse(prev?.createdAt ?? '') || 0;
            const curTs = Date.parse(info.createdAt ?? '') || 0;
            if (!prev || curTs >= prevTs) {
              ordersBySlug[oSlug] = info;
            }
          });
        }

        const rows: OwnedInviteRow[] = [];
        invitesSnap.forEach((docSnap) => {
          const d = docSnap.data();
          if (d.status === 'archived') return;
          const latestOrder = ordersBySlug[docSnap.id];
          rows.push({
            slug: docSnap.id,
            hostNames: String(d.hostNames ?? docSnap.id),
            themeId: String(d.themeId ?? 'minimal-editorial'),
            religion: String(d.religion ?? 'secular'),
            status: String(d.status ?? 'draft'),
            planTier: d.planTier ? String(d.planTier) : undefined,
            paymentStatus: d.paymentStatus ? String(d.paymentStatus) : undefined,
            isPaused: Boolean(d.isPaused),
            timezone: typeof d.timezone === 'string' ? d.timezone : 'Asia/Kolkata',
            subEvents: Array.isArray(d.subEvents)
              ? (d.subEvents as Array<{ dateIso: string; startTime: string; endTime?: string }>)
              : undefined,
            expiresAt: typeof d.expiresAt === 'string' ? d.expiresAt : undefined,
            updatedAt: d.updatedAt ? String(d.updatedAt) : undefined,
            createdAt: d.createdAt ? String(d.createdAt) : undefined,
            latestOrder,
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
    let drafts = 0;
    let pending = 0;
    let published = 0;
    for (const d of designs) {
      const s = deriveDisplayStatus(d);
      if (s === 'PUBLISHED') published += 1;
      else if (s === 'PENDING_PAYMENT' || s === 'UNDER_VERIFICATION') pending += 1;
      else drafts += 1;
    }
    return { total: designs.length, drafts, pending, published };
  }, [designs]);

  const filteredDesigns = useMemo(() => {
    if (designFilter === 'all') return designs;
    if (designFilter === 'pending_payment') {
      return designs.filter((d) => {
        const s = deriveDisplayStatus(d);
        return s === 'PENDING_PAYMENT' || s === 'UNDER_VERIFICATION';
      });
    }
    if (designFilter === 'draft') {
      return designs.filter((d) => deriveDisplayStatus(d) === 'DRAFT');
    }
    return designs.filter((d) => deriveDisplayStatus(d) === 'PUBLISHED');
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

  async function handleTogglePause(design: OwnedInviteRow) {
    const db = getFirebaseDb();
    if (!db || !user) return;
    setPausingSlug(design.slug);
    setErrorMsg('');
    const nextPaused = !design.isPaused;
    try {
      await updateDoc(doc(db, 'invitations', design.slug), {
        isPaused: nextPaused,
        updatedAt: new Date().toISOString(),
      });
      setDesigns((prev) =>
        prev.map((d) => (d.slug === design.slug ? { ...d, isPaused: nextPaused } : d))
      );
      showToast(nextPaused ? t('invitePausedToast') : t('inviteResumedToast'));
    } catch (err) {
      setErrorMsg(toFriendlyError(err, 'Could not update invitation pause status.').message);
    } finally {
      setPausingSlug(null);
    }
  }

  async function handleShareCard(design: OwnedInviteRow) {
    const liveUrl = `${getDisplayOrigin()}/i/${encodeURIComponent(design.slug)}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: design.hostNames,
          text: `You are warmly invited — ${design.hostNames}`,
          url: liveUrl,
        });
        return;
      } catch {
        // Fallback to in-app share modal when cancelled or unsupported
      }
    }
    setShareModal(design);
  }

  async function handleDeleteOrArchive(slug: string, isPublished: boolean) {
    const db = getFirebaseDb();
    if (!db || !user) return;
    setDeletingSlug(slug);
    setErrorMsg('');
    try {
      if (isPublished) {
        const nowIso = new Date().toISOString();
        await updateDoc(doc(db, 'invitations', slug), {
          status: 'archived',
          archivedAt: nowIso,
          updatedAt: nowIso,
        });
        setDesigns((prev) => prev.filter((d) => d.slug !== slug));
        setConfirmDeleteSlug(null);
        setConfirmDeletePublished(false);
        showToast(t('inviteArchivedToast'));
      } else {
        await deleteDoc(doc(db, 'invitations', slug));
        setDesigns((prev) => prev.filter((d) => d.slug !== slug));
        setConfirmDeleteSlug(null);
        setConfirmDeletePublished(false);
        showToast('Draft deleted.');
      }
    } catch {
      setErrorMsg(
        isPublished
          ? 'Could not archive this published invitation right now.'
          : 'Only unpublished drafts you own can be deleted.'
      );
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

                <div className="grid grid-cols-2 gap-3 border-t pt-5 sm:grid-cols-4" style={{ borderColor: 'var(--portal-border)' }}>
                  {[
                    { label: t('totalDesigns'), val: counts.total },
                    { label: t('draftsLabel'), val: counts.drafts },
                    { label: t('pendingLabel'), val: counts.pending },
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
                      const derived = deriveDisplayStatus(d);
                      const isLight = portalTheme === 'light';
                      const isVerifying = derived === 'UNDER_VERIFICATION';
                      const needsPayment = derived === 'PENDING_PAYMENT';
                      const isPublishedCard = derived === 'PUBLISHED';
                      const inPostEvent =
                        isPublishedCard &&
                        Array.isArray(d.subEvents) &&
                        d.subEvents.length > 0 &&
                        isPostEventMode(d.subEvents, d.timezone ?? 'Asia/Kolkata');
                      const daysLeft = isPublishedCard ? getDaysUntilExpiry(d.expiresAt) : null;
                      const showRenewalNotice = daysLeft !== null && daysLeft <= 30;
                      const canDelete =
                        derived === 'DRAFT' || derived === 'PENDING_PAYMENT' || isPublishedCard;
                      const upgradeTier =
                        theme.requiredTier !== 'free' ? theme.requiredTier : 'classic';
                      const statusLabel =
                        derived === 'UNDER_VERIFICATION'
                          ? t('underVerification')
                          : derived === 'PENDING_PAYMENT'
                            ? t('statusPendingPayment')
                            : derived === 'PUBLISHED'
                              ? t('publishedLabel')
                              : t('draftsLabel');
                      return (
                        <article
                          key={d.slug}
                          className="flex flex-col justify-between gap-4 rounded-2xl border p-5"
                          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                                  style={getStatusBadgeStyle(derived, isLight)}
                                >
                                  {statusLabel}
                                </span>
                                {isPublishedCard && d.isPaused && (
                                  <span
                                    className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                                    style={
                                      isLight
                                        ? { backgroundColor: '#FEF3C7', color: '#92400E', borderColor: '#FCD34D' }
                                        : { backgroundColor: 'rgba(245,158,11,0.18)', color: '#FDE68A', borderColor: 'rgba(251,191,36,0.45)' }
                                    }
                                  >
                                    {t('pausedBadge')}
                                  </span>
                                )}
                                {inPostEvent && (
                                  <span
                                    className="rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                                    style={{
                                      borderColor: 'var(--accent-gold)',
                                      color: 'var(--portal-accent-strong)',
                                    }}
                                  >
                                    {t('postEventBadge')}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                                {formatDate(d.updatedAt ?? d.createdAt)}
                              </span>
                            </div>
                            <h2 className="font-serif text-2xl font-medium" style={{ color: 'var(--text-primary)' }}>
                              {d.hostNames}
                            </h2>
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                              {theme.name} · <span className="capitalize">{d.religion}</span>
                            </p>
                            {showRenewalNotice && (
                              <p
                                className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium"
                                style={{
                                  borderColor: 'var(--accent-gold)',
                                  color: 'var(--portal-accent-strong)',
                                }}
                              >
                                {daysLeft > 0
                                  ? `${t('renewalNoticeDays').replace('{days}', String(daysLeft))}`
                                  : t('renewalNoticeExpired')}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
                            {/* Preview button on EVERY card regardless of status (BUG-19 #2) */}
                            <Link
                              href={`/i/${encodeURIComponent(d.slug)}`}
                              className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              {t('previewLabel')}
                            </Link>

                            {needsPayment && (
                              <Link
                                href={`/upgrade/${encodeURIComponent(d.slug)}?tier=${upgradeTier}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C8A24A] px-3.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0B0B0C]"
                              >
                                <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                                {t('resumePayment')}
                              </Link>
                            )}

                            {isVerifying && (
                              <button
                                type="button"
                                onClick={() => setReceiptModal({ design: d, order: d.latestOrder })}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.1em]"
                                style={getStatusBadgeStyle('UNDER_VERIFICATION', isLight)}
                              >
                                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                                {t('viewReceipt')}
                              </button>
                            )}

                            <Link
                              href={`/create?edit=${encodeURIComponent(d.slug)}&theme=${encodeURIComponent(d.themeId)}`}
                              className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Link>

                            {isPublishedCard && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleShareCard(d)}
                                  className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                                >
                                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  {t('shareLabel')}
                                </button>

                                <button
                                  type="button"
                                  disabled={pausingSlug === d.slug}
                                  onClick={() => void handleTogglePause(d)}
                                  className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em] disabled:opacity-50"
                                >
                                  {d.isPaused ? (
                                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                  ) : (
                                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                  )}
                                  {d.isPaused ? t('resumeLabel') : t('pauseLabel')}
                                </button>

                                <Link
                                  href={`/dashboard/${d.slug}`}
                                  className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                                >
                                  <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                                  RSVPs
                                </Link>

                                <a
                                  href={`/i/${d.slug}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                  Live
                                </a>
                              </>
                            )}

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeletePublished(isPublishedCard);
                                  setConfirmDeleteSlug(d.slug);
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-500/45 px-3 text-[10px] font-medium uppercase tracking-[0.1em] text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                {t('deleteLabel')}
                              </button>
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

      {/* In-app Delete Draft Confirmation Modal (BUG-19 #11 — never window.confirm) */}
      {confirmDeleteSlug && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete draft"
          dir="ltr"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div
            className="w-full max-w-sm rounded-2xl border p-6 text-center shadow-2xl"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <h2 className="font-serif text-2xl font-medium">
              {confirmDeletePublished ? 'Archive Published Invitation?' : 'Delete Draft?'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {confirmDeletePublished ? (
                <>
                  This will remove <code className="font-semibold">/i/{confirmDeleteSlug}</code> from live view and archive it from your dashboard while safely preserving payment and RSVP history.
                </>
              ) : (
                <>
                  This will permanently remove <code className="font-semibold">/i/{confirmDeleteSlug}</code>. This action cannot be undone.
                </>
              )}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={deletingSlug === confirmDeleteSlug}
                onClick={() => void handleDeleteOrArchive(confirmDeleteSlug, confirmDeletePublished)}
                className="min-h-[44px] w-full rounded-full bg-rose-700 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white disabled:opacity-55"
              >
                {deletingSlug === confirmDeleteSlug
                  ? confirmDeletePublished
                    ? 'Archiving...'
                    : 'Deleting...'
                  : confirmDeletePublished
                    ? 'Archive & Remove'
                    : 'Delete Permanently'}
              </button>
              <button
                type="button"
                disabled={deletingSlug === confirmDeleteSlug}
                onClick={() => {
                  setConfirmDeleteSlug(null);
                  setConfirmDeletePublished(false);
                }}
                className="zari-btn-secondary min-h-[42px] w-full rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Sheet Fallback Modal for Published Cards (BUG-21 #5) */}
      {shareModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Share invitation"
          dir="ltr"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border p-6 shadow-2xl"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <button
              type="button"
              onClick={() => setShareModal(null)}
              aria-label="Close"
              className="absolute end-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h2 className="font-serif text-2xl font-medium">{shareModal.hostNames}</h2>
            <p className="mt-1 break-all text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {getDisplayOrigin()}/i/{shareModal.slug}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `You are warmly invited — ${shareModal.hostNames}\n${getDisplayOrigin()}/i/${shareModal.slug}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Share on WhatsApp
              </a>
              <button
                type="button"
                onClick={async () => {
                  const url = `${getDisplayOrigin()}/i/${shareModal.slug}`;
                  try {
                    await navigator.clipboard.writeText(url);
                    showToast(t('copiedLabel'));
                    setShareModal(null);
                  } catch {
                    // ignore clipboard error
                  }
                }}
                className="zari-btn-secondary inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Link
              </button>
              <Link
                href={`/share/${encodeURIComponent(shareModal.slug)}`}
                className="zari-btn-secondary inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium uppercase tracking-[0.14em]"
              >
                Open Share Hub
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* View Receipt Modal for Under-Verification Invitations (BUG-19 #6) */}
      {receiptModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Payment receipt details"
          dir="ltr"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border p-6 shadow-2xl"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <button
              type="button"
              onClick={() => setReceiptModal(null)}
              aria-label="Close"
              className="absolute end-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              className="inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={getStatusBadgeStyle('UNDER_VERIFICATION', portalTheme === 'light')}
            >
              {t('underVerification')}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-medium">{receiptModal.design.hostNames}</h2>
            <dl className="mt-4 flex flex-col gap-2 text-xs">
              <div className="flex justify-between gap-2 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <dt style={{ color: 'var(--text-secondary)' }}>Order ID</dt>
                <dd className="font-mono text-[11px] font-semibold">{receiptModal.order?.id ?? 'Recorded'}</dd>
              </div>
              {receiptModal.order?.utrNumber && (
                <div className="flex justify-between gap-2 border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <dt style={{ color: 'var(--text-secondary)' }}>Submitted UTR</dt>
                  <dd className="font-mono text-[11px]">{receiptModal.order.utrNumber}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt style={{ color: 'var(--text-secondary)' }}>Edition</dt>
                <dd className="uppercase">{receiptModal.order?.planTier ?? getThemeConfig(receiptModal.design.themeId).requiredTier}</dd>
              </div>
            </dl>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hi Zari Support, checking verification status for /i/${receiptModal.design.slug}. Order ID: ${receiptModal.order?.id ?? 'N/A'} · UTR: ${receiptModal.order?.utrNumber ?? 'N/A'}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp Support
            </a>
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

export default function AccountPage() {
  return (
    <Suspense fallback={<ZariLoader fullscreen label="Loading Zari..." />}>
      <AccountHubInner />
    </Suspense>
  );
}

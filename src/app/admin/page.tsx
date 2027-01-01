'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  onAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Check,
  Crown,
  ExternalLink,
  ImagePlus,
  LogOut,
  Receipt,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import type { AppSettings, ConciergeStatus, CurrencyCode, PaymentMode, PlanTier } from '@/types/invitation';
import { resolveUiConfig } from '@/lib/config/uiConfig';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { completeGoogleRedirect, signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { safeFetchJson, toUserErrorMessage } from '@/lib/utils/error-message';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { ZariSelect } from '@/components/ui/ZariSelect';
import {
  ConciergeFulfillmentCard,
  type AdminConciergeRow,
} from '@/components/admin/ConciergeFulfillmentCard';
import {
  CouponsManager,
  type AdminCouponRow,
} from '@/components/admin/CouponsManager';

type AdminTab = 'orders' | 'coupons' | 'settings' | 'concierge' | 'moderation';

interface AdminOrderRow {
  id: string;
  slug: string;
  planTier: string;
  amount: number;
  originalAmount?: number;
  discountAmount?: number;
  amountPaid?: number;
  couponCode?: string;
  currency: string;
  paymentMethod: string;
  utrNumber?: string;
  receiptUrl?: string;
  status: string;
  createdAt?: string;
}

interface AdminInviteRow {
  slug: string;
  hostNames: string;
  planTier: string;
  status: string;
  watermarkEnabled: boolean;
  aiCreditsUsed: number;
  createdAt?: string;
}

interface ModerationStats {
  totalInvitations: number;
  pendingOrders: number;
  totalAiCreditsUsed: number;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'GBP'];

export default function AdminConsolePage() {
  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );

  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<AdminTab>('orders');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Data slices
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponRow[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [concierge, setConcierge] = useState<AdminConciergeRow[]>([]);
  const [invites, setInvites] = useState<AdminInviteRow[]>([]);
  const [stats, setStats] = useState<ModerationStats>({
    totalInvitations: 0,
    pendingOrders: 0,
    totalAiCreditsUsed: 0,
  });

  const adminFetch = useCallback(
    async (path: string, init?: RequestInit) => {
      if (!user) throw new Error('Please sign in to continue.');
      const token = await user.getIdToken();
      return safeFetchJson<Record<string, unknown>>(path, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(init?.headers ?? {}),
        },
      });
    },
    [user]
  );

  const loadAll = useCallback(async () => {
    setErrorMsg('');
    try {
      const [o, cp, s, c, m] = await Promise.all([
        adminFetch('/api/admin/orders'),
        adminFetch('/api/admin/coupons'),
        adminFetch('/api/admin/settings'),
        adminFetch('/api/admin/concierge'),
        adminFetch('/api/admin/moderation'),
      ]);
      setOrders((o.orders as AdminOrderRow[]) ?? []);
      setCoupons((cp.coupons as AdminCouponRow[]) ?? []);
      setSettings((s.settings as AppSettings) ?? null);
      setConcierge((c.orders as AdminConciergeRow[]) ?? []);
      setInvites((m.invitations as AdminInviteRow[]) ?? []);
      if (m.stats) setStats(m.stats as ModerationStats);
    } catch (err) {
      setErrorMsg(toUserErrorMessage(err, 'Failed to load admin data.'));
    }
  }, [adminFetch]);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    void completeGoogleRedirect(auth).then((res) => {
      if (res.error) setErrorMsg(res.error);
    });
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setIsAdmin(null);
        setAuthResolved(true);
        return;
      }
      try {
        const tokenRes = await u.getIdTokenResult(true);
        const claimAdmin = tokenRes.claims.admin === true;
        setIsAdmin(claimAdmin);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthResolved(true);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user || isAdmin !== true) return;
    let active = true;
    Promise.all([
      adminFetch('/api/admin/orders'),
      adminFetch('/api/admin/coupons'),
      adminFetch('/api/admin/settings'),
      adminFetch('/api/admin/concierge'),
      adminFetch('/api/admin/moderation'),
    ])
      .then(([o, cp, s, c, m]) => {
        if (!active) return;
        setErrorMsg('');
        setOrders((o.orders as AdminOrderRow[]) ?? []);
        setCoupons((cp.coupons as AdminCouponRow[]) ?? []);
        setSettings((s.settings as AppSettings) ?? null);
        setConcierge((c.orders as AdminConciergeRow[]) ?? []);
        setInvites((m.invitations as AdminInviteRow[]) ?? []);
        if (m.stats) setStats(m.stats as ModerationStats);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(toUserErrorMessage(err, 'Failed to load admin data.'));
      });
    return () => {
      active = false;
    };
  }, [user, isAdmin, adminFetch]);

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg('Firebase Auth is not configured.');
      return;
    }
    const outcome = await signInWithGoogleSmart(auth);
    if (outcome.status === 'error') {
      setErrorMsg(outcome.message);
    }
  }

  async function handleSignOut() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  }

  async function handleOrderAction(orderId: string, action: 'approve' | 'reject') {
    setBusyId(orderId);
    setNotice('');
    setErrorMsg('');
    try {
      await adminFetch('/api/admin/orders', {
        method: 'PATCH',
        body: JSON.stringify({ orderId, action }),
      });
      setNotice(action === 'approve' ? 'Order approved & invite unlocked.' : 'Order rejected.');
      await loadAll();
    } catch (err) {
      setErrorMsg(toUserErrorMessage(err, 'Action failed.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSettings() {
    if (!settings) return;
    setBusyId('settings');
    setNotice('');
    setErrorMsg('');
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setNotice('App settings & pricing saved to Firestore.');
    } catch (err) {
      setErrorMsg(toUserErrorMessage(err, 'Failed to save settings.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleConciergePatch(
    orderId: string,
    patch: {
      status?: ConciergeStatus;
      revisionsUsed?: number;
      slug?: string;
      voiceNoteUrl?: string;
      customMonogram?: string;
      customMonogramUrl?: string;
    }
  ) {
    setBusyId(orderId);
    setNotice('');
    setErrorMsg('');
    try {
      const res = await adminFetch('/api/admin/concierge', {
        method: 'PATCH',
        body: JSON.stringify({ orderId, ...patch }),
      });
      setConcierge((prev) =>
        prev.map((r) => (r.id === orderId ? { ...r, ...patch } : r))
      );
      setNotice(
        res.invitationUpdated
          ? `Concierge order & /i/${String(res.slug)} updated.`
          : 'Concierge fulfillment updated.'
      );
    } catch (err) {
      const msg = toUserErrorMessage(err, 'Failed to update concierge order.');
      setErrorMsg(msg);
      throw err;
    } finally {
      setBusyId(null);
    }
  }

  async function handleModerationToggle(slug: string, currentStatus: string) {
    const nextStatus = currentStatus === 'blocked' ? 'published' : 'blocked';
    setBusyId(slug);
    setNotice('');
    try {
      await adminFetch('/api/admin/moderation', {
        method: 'PATCH',
        body: JSON.stringify({ slug, status: nextStatus }),
      });
      setInvites((prev) =>
        prev.map((i) => (i.slug === slug ? { ...i, status: nextStatus } : i))
      );
      setNotice(`Slug /i/${slug} set to ${nextStatus}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Moderation update failed.');
    } finally {
      setBusyId(null);
    }
  }

  const loading = authAvailable && !authResolved;

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-16 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <ZariBrandMark variant="compact" />
            <span className="font-serif text-lg font-medium tracking-[0.2em]" style={{ color: 'var(--portal-accent-strong)' }}>
              ZARI
            </span>
            <span
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
            >
              Admin
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {user && isAdmin && (
              <button
                type="button"
                onClick={() => void loadAll()}
                aria-label="Refresh admin data"
                className="zari-btn-secondary inline-flex min-h-[40px] w-10 items-center justify-center rounded-full border"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}
            <PortalThemeToggle />
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium"
              >
                <LogOut className="h-3.5 w-3.5" /> Out
              </button>
            )}
          </div>
        </header>

        {/* Auth Gates */}
        {loading && (
          <div className="rounded-2xl border p-10 text-center text-xs" style={{ borderColor: 'var(--portal-border)' }}>
            Checking credentials...
          </div>
        )}

        {!loading && !user && (
          <section
            className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border p-8 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <ShieldCheck className="h-10 w-10" style={{ color: 'var(--portal-accent)' }} />
            <h1 className="font-serif text-3xl font-medium">Zari Admin Console</h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Sign in with an authorized Google account carrying the Firebase{' '}
              <code>admin: true</code> custom claim.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="zari-btn-primary min-h-[44px] w-full rounded-full border text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Sign in with Google
            </button>
            {!authAvailable && (
              <p className="text-[11px] text-red-500">
                Firebase client env vars are not configured in this environment.
              </p>
            )}
          </section>
        )}

        {!loading && user && isAdmin === false && (
          <section
            className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border p-8 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <ShieldAlert className="h-10 w-10 text-red-500" />
            <h1 className="font-serif text-2xl font-medium">Unauthorized — Admin access required</h1>
            <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
              Signed in as {user.email ?? user.uid}. Run{' '}
              <code>node scripts/set-admin.mjs {user.email ?? 'your-email@gmail.com'}</code> to grant
              access, then sign out and back in.
            </p>
          </section>
        )}

        {/* Authorized Console */}
        {!loading && user && isAdmin === true && (
          <>
            {/* Status Banners */}
            {notice && (
              <div
                className="rounded-xl border px-4 py-2.5 text-xs"
                style={{ borderColor: 'var(--portal-accent)', backgroundColor: 'var(--portal-surface)' }}
              >
                {notice}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-400">
                {errorMsg}
              </div>
            )}

            {/* CR-37D: Executive 4-Tile KPI Summary */}
            <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Dashboard summary">
              {[
                { label: 'Orders', value: orders.filter((o) => o.status === 'pending_verification').length, hint: 'Pending review' },
                { label: 'Concierge', value: concierge.length, hint: 'Studio queue' },
                { label: 'Published', value: invites.filter((i) => i.status === 'published').length, hint: `of ${stats.totalInvitations}` },
                { label: 'Templates', value: THEME_REGISTRY.length, hint: 'Live catalog' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl border p-3.5"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {kpi.label}
                  </p>
                  <p className="mt-1 font-serif text-2xl font-medium tabular-nums" style={{ color: 'var(--portal-accent-strong)' }}>
                    {kpi.value}
                  </p>
                  <p className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                    {kpi.hint}
                  </p>
                </div>
              ))}
            </section>

            {/* CR-37D: Clean 2-Row Icon + Label Grid (zero truncated tab labels on mobile) */}
            <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7" aria-label="Admin sections">
              {(
                [
                  { id: 'orders', label: 'Orders', icon: Receipt },
                  { id: 'coupons', label: 'Coupons', icon: Tag },
                  { id: 'concierge', label: 'Concierge', icon: Crown },
                  { id: 'settings', label: 'Pricing', icon: Sliders },
                  { id: 'moderation', label: 'Moderation', icon: Shield },
                ] as Array<{ id: AdminTab; label: string; icon: typeof Receipt }>
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition"
                    style={{
                      borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                      backgroundColor: active ? '#C8A24A' : 'var(--portal-surface)',
                      color: active ? '#0B0B0C' : 'var(--portal-ink)',
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
              <Link
                href="/admin/assets"
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition hover:border-[#C8A24A]"
                style={{
                  borderColor: 'var(--portal-accent)',
                  backgroundColor: 'var(--portal-surface)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Asset Studio</span>
              </Link>
              <Link
                href="/admin/rituals"
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-medium transition hover:border-[#C8A24A]"
                style={{
                  borderColor: 'var(--portal-accent)',
                  backgroundColor: 'var(--portal-surface)',
                  color: 'var(--portal-accent-strong)',
                }}
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Ritual Builder</span>
              </Link>
            </nav>

            {/* Tab 1: Orders Queue */}
            {tab === 'orders' && (
              <section className="flex flex-col gap-3">
                {orders.length === 0 ? (
                  <div className="rounded-2xl border p-8 text-center text-xs" style={{ borderColor: 'var(--portal-border)' }}>
                    No upgrade orders yet.
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
                      style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-lg font-medium">/i/{order.slug}</span>
                          <span className="rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]" style={{ borderColor: 'var(--portal-accent)' }}>
                            {order.planTier}
                          </span>
                          <span className="text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--portal-ink-muted)' }}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                          {order.couponCode && typeof order.originalAmount === 'number' ? (
                            <>
                              {order.currency}{' '}
                              <span className="line-through opacity-65">{order.originalAmount}</span>{' '}
                              <strong style={{ color: 'var(--portal-accent-strong)' }}>{order.amount}</strong>
                              <span className="ml-1.5 rounded-full border border-[#C8A24A]/50 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#F2D88F]">
                                {order.couponCode}
                              </span>
                            </>
                          ) : (
                            <>
                              {order.currency} {order.amount}
                            </>
                          )}{' '}
                          · UTR: <strong className="select-all">{order.utrNumber || '—'}</strong>
                        </p>
                        {order.receiptUrl && (
                          <a
                            href={order.receiptUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] underline"
                            style={{ color: 'var(--portal-accent-strong)' }}
                          >
                            View Receipt Thumbnail <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      {order.status === 'pending_verification' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleOrderAction(order.id, 'approve')}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#1F8A4C] px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-white disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve &amp; Unlock
                          </button>
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleOrderAction(order.id, 'reject')}
                            className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-red-500/50 px-3 text-[11px] font-medium text-red-400 disabled:opacity-50"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </section>
            )}

            {/* Tab 1B: Promo Coupons Manager (US-17) */}
            {tab === 'coupons' && (
              <CouponsManager
                coupons={coupons}
                onRefresh={loadAll}
                adminFetch={adminFetch}
                onNotice={setNotice}
                onError={setErrorMsg}
              />
            )}

            {/* Tab 2: App Settings & Multi-Currency Pricing */}
            {tab === 'settings' && settings && (
              <section
                className="flex flex-col gap-5 rounded-2xl border p-5"
                style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ['aiEnabled', 'AI Caption Writer (Global Kill Switch)'],
                      ['aiStylizerEnabled', 'AI Venue Watercolor Stylizer'],
                      ['aiCardScannerEnabled', 'AI Card Scanner (Image/PDF Auto-Fill)'],
                      ['placesAutocompleteEnabled', 'Google Places Autocomplete'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-xs"
                      style={{ borderColor: 'var(--portal-border)' }}
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={key === 'aiCardScannerEnabled' ? settings.aiCardScannerEnabled !== false : Boolean(settings[key])}
                        onChange={(e) => setSettings({ ...settings, [key]: e.target.checked })}
                        className="h-4 w-4 accent-[#C8A24A]"
                      />
                    </label>
                  ))}

                  <div
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-xs"
                    style={{ borderColor: 'var(--portal-border)' }}
                  >
                    <span>Payment Mode</span>
                    <ZariSelect
                      compact
                      value={settings.paymentMode}
                      onChange={(v) =>
                        setSettings({ ...settings, paymentMode: v as PaymentMode })
                      }
                      ariaLabel="Payment Mode"
                      options={[
                        { value: 'upi_direct', label: 'UPI Direct' },
                        { value: 'razorpay', label: 'Razorpay' },
                        { value: 'stripe', label: 'Stripe' },
                      ]}
                    />
                  </div>
                </div>

                {/* Feature Flags */}
                <div className="border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <h2 className="mb-3 font-serif text-xl font-medium">Feature Flags</h2>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {Object.entries(settings.featureFlags).map(([flag, enabled]) => (
                      <label
                        key={flag}
                        className="flex min-h-[42px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs"
                        style={{ borderColor: 'var(--portal-border)' }}
                      >
                        <span>{flag}</span>
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              featureFlags: { ...settings.featureFlags, [flag]: e.target.checked },
                            })
                          }
                          className="h-4 w-4 accent-[#C8A24A]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Business UPI Details */}
                <div className="border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <h2 className="mb-3 font-serif text-xl font-medium">Business UPI Configuration</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        VPA (pa)
                      </span>
                      <input
                        type="text"
                        value={settings.upiConfig.pa}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            upiConfig: { ...settings.upiConfig, pa: e.target.value },
                          })
                        }
                        placeholder="zari@icici"
                        className="min-h-[42px] rounded-lg border px-3 text-xs"
                        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Payee Name (pn)
                      </span>
                      <input
                        type="text"
                        value={settings.upiConfig.pn}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            upiConfig: { ...settings.upiConfig, pn: e.target.value },
                          })
                        }
                        className="min-h-[42px] rounded-lg border px-3 text-xs"
                        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs">
                      <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        MCC (optional)
                      </span>
                      <input
                        type="text"
                        value={settings.upiConfig.mc}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            upiConfig: { ...settings.upiConfig, mc: e.target.value },
                          })
                        }
                        placeholder="5947"
                        className="min-h-[42px] rounded-lg border px-3 text-xs"
                        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                      />
                    </label>
                  </div>
                </div>

                {/* Multi-Currency Pricing Matrix */}
                <div className="border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <h2 className="mb-3 font-serif text-xl font-medium">Multi-Currency Pricing</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {CURRENCIES.map((cur) => (
                      <div key={cur} className="rounded-xl border p-3" style={{ borderColor: 'var(--portal-border)' }}>
                        <p className="mb-2 text-xs font-semibold">
                          {cur} ({settings.pricing[cur].symbol})
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(['signature', 'royal', 'concierge'] as const).map((tier) => (
                            <label key={tier} className="flex flex-col gap-1 text-[10px] uppercase">
                              <span style={{ color: 'var(--portal-ink-muted)' }}>{tier}</span>
                              <input
                                type="number"
                                min={0}
                                value={settings.pricing[cur][tier]}
                                onChange={(e) =>
                                  setSettings({
                                    ...settings,
                                    pricing: {
                                      ...settings.pricing,
                                      [cur]: {
                                        ...settings.pricing[cur],
                                        [tier]: Number(e.target.value) || 0,
                                      },
                                    },
                                  })
                                }
                                className="min-h-[38px] rounded border px-2 text-xs"
                                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Theme Visibility */}
                <div className="border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <h2 className="mb-3 font-serif text-xl font-medium">Theme Visibility</h2>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(settings.themeVisibility).map(([themeId, visible]) => (
                      <label
                        key={themeId}
                        className="flex min-h-[40px] cursor-pointer items-center justify-between rounded-lg border px-3 text-xs"
                        style={{ borderColor: 'var(--portal-border)' }}
                      >
                        <span>{themeId}</span>
                        <input
                          type="checkbox"
                          checked={visible}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              themeVisibility: { ...settings.themeVisibility, [themeId]: e.target.checked },
                            })
                          }
                          className="h-4 w-4 accent-[#C8A24A]"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Portal UI Controls (config/app_settings.ui) */}
                <div className="border-t pt-4" style={{ borderColor: 'var(--portal-border)' }}>
                  <h2 className="mb-3 font-serif text-xl font-medium">Portal UI Controls</h2>
                  {(() => {
                    const ui = resolveUiConfig(settings);
                    const patchUi = (nextUi: typeof ui) =>
                      setSettings({
                        ...settings,
                        ui: nextUi as unknown as Record<string, unknown>,
                      });
                    return (
                      <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label
                            className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs"
                            style={{ borderColor: 'var(--portal-border)' }}
                          >
                            <span>Obsidian CTA Gold Shimmer</span>
                            <input
                              type="checkbox"
                              checked={ui.cta.shimmerEnabled}
                              onChange={(e) =>
                                patchUi({
                                  ...ui,
                                  cta: { ...ui.cta, shimmerEnabled: e.target.checked },
                                })
                              }
                              className="h-4 w-4 accent-[#C8A24A]"
                            />
                          </label>

                          <div
                            className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border px-3 text-xs"
                            style={{ borderColor: 'var(--portal-border)' }}
                          >
                            <span>Highlighted Plan</span>
                            <ZariSelect
                              compact
                              value={ui.plans.highlightedTier}
                              onChange={(v) =>
                                patchUi({
                                  ...ui,
                                  plans: { ...ui.plans, highlightedTier: v as PlanTier },
                                })
                              }
                              ariaLabel="Highlighted Plan"
                              options={[
                                { value: 'signature', label: 'Signature' },
                                { value: 'royal', label: 'Royal' },
                                { value: 'concierge', label: 'Concierge' },
                              ]}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {ui.gallery.cultureTabs.map((ct, idx) => (
                            <label
                              key={ct.id}
                              className="flex min-h-[40px] cursor-pointer items-center justify-between rounded-lg border px-2.5 text-[11px]"
                              style={{ borderColor: 'var(--portal-border)' }}
                            >
                              <span className="truncate">{ct.label}</span>
                              <input
                                type="checkbox"
                                checked={ct.enabled}
                                onChange={(e) => {
                                  const nextTabs = ui.gallery.cultureTabs.map((item, i) =>
                                    i === idx ? { ...item, enabled: e.target.checked } : item
                                  );
                                  patchUi({
                                    ...ui,
                                    gallery: { ...ui.gallery, cultureTabs: nextTabs },
                                  });
                                }}
                                className="h-3.5 w-3.5 accent-[#C8A24A]"
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <ShimmerButton
                  type="button"
                  disabled={busyId === 'settings'}
                  onClick={handleSaveSettings}
                  className="min-h-[48px] w-full"
                >
                  {busyId === 'settings' ? 'Saving...' : 'Save App Settings'}
                </ShimmerButton>
              </section>
            )}

            {/* Tab 3: Concierge Desk */}
            {tab === 'concierge' && (
              <section className="flex flex-col gap-3">
                {concierge.length === 0 ? (
                  <div className="rounded-2xl border p-8 text-center text-xs" style={{ borderColor: 'var(--portal-border)' }}>
                    No concierge requests yet.
                  </div>
                ) : (
                  concierge.map((row) => (
                    <ConciergeFulfillmentCard
                      key={row.id}
                      row={row}
                      busy={busyId === row.id}
                      onPatch={handleConciergePatch}
                    />
                  ))
                )}
              </section>
            )}

            {/* Tab 4: Usage & Moderation */}
            {tab === 'moderation' && (
              <section className="flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Invites', val: stats.totalInvitations },
                    { label: 'Pending Orders', val: stats.pendingOrders },
                    { label: 'AI Credits Used', val: stats.totalAiCreditsUsed },
                  ].map((k) => (
                    <div
                      key={k.label}
                      className="rounded-2xl border p-4 text-center"
                      style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                    >
                      <p className="font-serif text-3xl font-medium" style={{ color: 'var(--portal-accent-strong)' }}>
                        {k.val}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        {k.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5">
                  {invites.map((inv) => (
                    <div
                      key={inv.slug}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                      style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          /i/{inv.slug}{' '}
                          <span className="text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--portal-accent)' }}>
                            {inv.planTier}
                          </span>
                        </span>
                        <span className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                          {inv.hostNames} · Status: {inv.status} · AI: {inv.aiCreditsUsed}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === inv.slug}
                        onClick={() => handleModerationToggle(inv.slug, inv.status)}
                        className="min-h-[38px] rounded-full border px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                        style={{
                          borderColor: inv.status === 'blocked' ? '#1F8A4C' : '#DC2626',
                          color: inv.status === 'blocked' ? '#1F8A4C' : '#F87171',
                        }}
                      >
                        {inv.status === 'blocked' ? 'Unblock' : 'Block Slug'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

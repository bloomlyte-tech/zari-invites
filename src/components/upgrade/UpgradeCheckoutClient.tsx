'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import qrcode from 'qrcode-generator';
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  Loader2,
  MessageCircle,
  Smartphone,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { getFirebaseAuth, getFirebaseStorage } from '@/lib/firebase/client';
import { signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { toFriendlyError } from '@/lib/utils/error-message';
import { compressImageToWebP } from '@/lib/media/compressImage';
import {
  TIER_RANK,
  getUpgradeDifferentialAmount,
} from '@/lib/config/pricingPlans';
import { trackStudioFunnelEvent } from '@/lib/analytics/studioFunnel';
import type { CouponErrorReason } from '@/lib/coupons/couponMath';
import {
  UPGRADE_TIERS,
  buildUpiIntentUrl,
  formatCurrencyPrice,
  isValidUpiVpa,
  isValidUtrNumber,
} from '@/lib/payments/upi';
import { getDisplayHost } from '@/lib/siteUrl';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface AppliedCouponState {
  code: string;
  discountType: 'PERCENT' | 'FLAT';
  discountValue: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  campaignNote?: string;
}

interface UpgradeCheckoutClientProps {
  slug: string;
  hostNames: string;
  currentTier: PlanTier | null;
  initialTier?: Exclude<PlanTier, 'signature'>;
  initialCurrency: CurrencyCode;
  settings: AppSettings;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'GBP'];

export function UpgradeCheckoutClient({
  slug,
  hostNames,
  currentTier,
  initialTier = 'royal',
  initialCurrency,
  settings,
}: UpgradeCheckoutClientProps) {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [selectedTier, setSelectedTier] = useState<Exclude<PlanTier, 'signature'>>(initialTier);
  const [utrNumber, setUtrNumber] = useState('');
  const [submittedUtr, setSubmittedUtr] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [autoPublishedFree, setAutoPublishedFree] = useState(false);
  const [paidAmountSummary, setPaidAmountSummary] = useState<string | null>(null);
  const [appliedCouponCodeSummary, setAppliedCouponCodeSummary] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorHint, setErrorHint] = useState('');

  // Promo coupon state (US-17)
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);
  const [couponError, setCouponError] = useState('');

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (current) => {
      if (current) {
        setUser(current);
      } else {
        signInAnonymously(auth).catch(() => {});
      }
    });
    return () => unsub();
  }, []);

  const pricing = settings.pricing[currency];
  const currentRank = currentTier !== null ? (TIER_RANK[currentTier] ?? -1) : -1;
  const isTopTier = currentTier === 'concierge';
  const eligibleTiers = useMemo(
    () => UPGRADE_TIERS.filter((t) => TIER_RANK[t.id] >= currentRank),
    [currentRank]
  );
  const fullTargetPrice = pricing[selectedTier];
  const currentTierPrice = currentTier !== null ? (pricing[currentTier] ?? 0) : 0;
  const basePayableAmount = getUpgradeDifferentialAmount(currentTier, selectedTier, pricing);
  const isCouponActiveForSelection = Boolean(appliedCoupon && currency === 'INR');
  const amount = isCouponActiveForSelection && appliedCoupon
    ? appliedCoupon.finalAmount
    : basePayableAmount;
  const isFreeWithCoupon = isCouponActiveForSelection && amount === 0 && basePayableAmount > 0;
  const isUpgradeFromPaid = currentTier !== null && currentTier !== 'signature' && TIER_RANK[selectedTier] > currentRank;
  const canPaySelected = TIER_RANK[selectedTier] > currentRank && basePayableAmount > 0;
  const formattedPrice = formatCurrencyPrice(amount, currency, pricing.symbol);
  const formattedBasePrice = formatCurrencyPrice(basePayableAmount, currency, pricing.symbol);
  const formattedFullPrice = formatCurrencyPrice(fullTargetPrice, currency, pricing.symbol);
  const formattedCurrentPrice = formatCurrencyPrice(currentTierPrice, currency, pricing.symbol);
  const { pa, pn, mc } = settings.upiConfig;
  const hasConfiguredUpi = Boolean(pa && isValidUpiVpa(pa));
  const isUpiInr = currency === 'INR' && settings.paymentMode === 'upi_direct';
  const displayHost = getDisplayHost();

  const upiUri = useMemo(() => {
    if (!isUpiInr || !hasConfiguredUpi || !canPaySelected || isFreeWithCoupon || amount <= 0) return null;
    return buildUpiIntentUrl({ pa, pn, amount, slug, mc });
  }, [isUpiInr, hasConfiguredUpi, canPaySelected, isFreeWithCoupon, pa, pn, amount, slug, mc]);

  const qrMatrix = useMemo(() => {
    if (!upiUri) return null;
    const qr = qrcode(0, 'M');
    qr.addData(upiUri, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const cells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) cells.push({ r, c });
      }
    }
    return { count, cells };
  }, [upiUri]);

  async function signInGoogle() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const outcome = await signInWithGoogleSmart(auth);
    if (outcome.status === 'error') {
      setErrorMsg(outcome.message);
    }
  }

  async function copyVpa() {
    if (!pa) return;
    try {
      await navigator.clipboard.writeText(pa);
      setCopiedVpa(true);
      window.setTimeout(() => setCopiedVpa(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleReceiptUpload(file?: File) {
    if (!file) return;
    setErrorMsg('');
    setUploadingReceipt(true);
    try {
      const storage = getFirebaseStorage();
      if (!storage || !user) {
        setErrorMsg('Sign in and Firebase Storage are required for receipt upload.');
        return;
      }
      const compressed = await compressImageToWebP(file);
      const storageRef = ref(storage, `receipts/${user.uid}/${crypto.randomUUID()}.webp`);
      await uploadBytes(storageRef, compressed, { contentType: 'image/webp' });
      const url = await getDownloadURL(storageRef);
      setReceiptUrl(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Receipt upload failed.');
    } finally {
      setUploadingReceipt(false);
    }
  }

  function mapCouponError(reason?: CouponErrorReason, fallback?: string): string {
    switch (reason) {
      case 'NOT_FOUND':
        return t('couponErrorNotFound');
      case 'INACTIVE':
        return t('couponErrorInactive');
      case 'EXPIRED':
        return t('couponErrorExpired');
      case 'MAX_USES_REACHED':
        return t('couponErrorMaxUses');
      case 'USER_LIMIT_REACHED':
        return t('couponErrorUserLimit');
      case 'WRONG_TIER':
        return t('couponErrorWrongTier');
      case 'CURRENCY_NOT_SUPPORTED':
        return t('couponErrorInrOnly');
      case 'INVALID_FORMAT':
        return t('couponErrorInvalidFormat');
      default:
        return fallback || t('couponErrorGeneric');
    }
  }

  async function validateCouponForSelection(
    codeRaw: string,
    targetTier: Exclude<PlanTier, 'signature'>,
    targetCurrency: CurrencyCode,
    opts?: { silentClearOnFail?: boolean }
  ) {
    const clean = codeRaw.trim().toUpperCase();
    if (!clean) {
      setCouponError(t('couponErrorInvalidFormat'));
      return;
    }
    if (targetCurrency !== 'INR') {
      setAppliedCoupon(null);
      setCouponError(t('couponErrorInrOnly'));
      return;
    }

    const auth = getFirebaseAuth();
    const activeUser = auth?.currentUser ?? user;
    if (!activeUser) {
      setCouponError(t('couponSignInRequired'));
      return;
    }

    setCouponLoading(true);
    setCouponError('');
    try {
      const token = await activeUser.getIdToken();
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: clean,
          slug,
          targetTier,
          currency: targetCurrency,
        }),
      });
      const json = (await res.json()) as {
        valid?: boolean;
        code?: string;
        discountType?: 'PERCENT' | 'FLAT';
        discountValue?: number;
        originalAmount?: number;
        discountAmount?: number;
        finalAmount?: number;
        campaignNote?: string;
        reason?: CouponErrorReason;
        error?: string;
      };

      if (!res.ok || !json.valid) {
        if (opts?.silentClearOnFail) {
          setAppliedCoupon(null);
          setCouponOpen(true);
        }
        setCouponError(mapCouponError(json.reason, json.error));
        return;
      }

      setAppliedCoupon({
        code: json.code ?? clean,
        discountType: json.discountType === 'FLAT' ? 'FLAT' : 'PERCENT',
        discountValue: Number(json.discountValue ?? 0),
        originalAmount: Number(json.originalAmount ?? 0),
        discountAmount: Number(json.discountAmount ?? 0),
        finalAmount: Number(json.finalAmount ?? 0),
        campaignNote: json.campaignNote ?? '',
      });
      setCouponInput(json.code ?? clean);
      setCouponError('');
    } catch {
      if (opts?.silentClearOnFail) {
        setAppliedCoupon(null);
      }
      setCouponError(t('couponErrorGeneric'));
    } finally {
      setCouponLoading(false);
    }
  }

  function handleCurrencySwitch(nextCurrency: CurrencyCode) {
    setCurrency(nextCurrency);
    setErrorMsg('');
    setErrorHint('');
    if (nextCurrency !== 'INR' && appliedCoupon) {
      setAppliedCoupon(null);
      setCouponError(t('couponErrorInrOnly'));
    }
  }

  function handleTierSelect(nextTier: Exclude<PlanTier, 'signature'>) {
    setSelectedTier(nextTier);
    setErrorMsg('');
    setErrorHint('');
    if (appliedCoupon) {
      // Automatically re-validate coupon against the newly selected plan (US-17 Clarification Patch)
      void validateCouponForSelection(appliedCoupon.code, nextTier, currency, {
        silentClearOnFail: true,
      });
    } else if (couponError) {
      setCouponError('');
    }
  }

  async function submitOrderToServer(params: { freeCouponOnly: boolean }) {
    setErrorMsg('');
    setErrorHint('');

    const cleanUtr = utrNumber.replace(/\D/g, '').trim();
    if (!params.freeCouponOnly && !isValidUtrNumber(cleanUtr)) {
      setErrorMsg('Enter the 12-digit UPI UTR / Reference number from your payment app.');
      setErrorHint('Open your GPay, PhonePe, or Paytm receipt and copy the exact 12-digit numeric UTR.');
      return;
    }

    const auth = getFirebaseAuth();
    const activeUser = auth?.currentUser ?? user;
    if (!activeUser?.uid) {
      setErrorMsg('Please sign in to complete your order.');
      setErrorHint('Use Google Sign-In above so your order stays linked to your invitation.');
      return;
    }

    setSubmitting(true);
    try {
      const sendRequest = async (forceRefresh: boolean) => {
        const token = await activeUser.getIdToken(forceRefresh);
        return fetch('/api/orders/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            slug,
            targetTier: selectedTier,
            currency,
            ...(appliedCoupon && currency === 'INR' ? { couponCode: appliedCoupon.code } : {}),
            ...(!params.freeCouponOnly ? { utrNumber: cleanUtr } : {}),
            ...(receiptUrl ? { receiptUrl } : {}),
          }),
        });
      };

      let res = await sendRequest(false);
      if (res.status === 401) {
        res = await sendRequest(true);
      }

      const json = (await res.json()) as {
        ok?: boolean;
        orderId?: string;
        autoPublished?: boolean;
        finalAmount?: number;
        couponCode?: string | null;
        utrNumber?: string;
        reason?: CouponErrorReason | 'INVALID_UTR';
        error?: string;
      };

      if (!res.ok || !json.ok || !json.orderId) {
        if (json.reason && json.reason !== 'INVALID_UTR') {
          setAppliedCoupon(null);
          setCouponOpen(true);
          setCouponError(mapCouponError(json.reason, json.error));
        }
        setErrorMsg(json.error ?? 'We could not complete your order just now.');
        return;
      }

      const finalNum = typeof json.finalAmount === 'number' ? json.finalAmount : amount;
      setPaidAmountSummary(formatCurrencyPrice(finalNum, currency, pricing.symbol));
      setAppliedCouponCodeSummary(json.couponCode ?? null);
      setAutoPublishedFree(Boolean(json.autoPublished));
      setSubmittedUtr(json.utrNumber ?? cleanUtr);
      setSubmittedOrderId(json.orderId);
    } catch (err) {
      const friendly = toFriendlyError(
        err,
        'We could not record your order just now.'
      );
      setErrorMsg(friendly.message);
      setErrorHint(friendly.hint);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    await submitOrderToServer({ freeCouponOnly: false });
  }

  const supportWhatsAppUrl = submittedOrderId
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hi Zari Support, I submitted payment for /i/${slug} (${hostNames}). Order ID: ${submittedOrderId} · UTR: ${submittedUtr} · Tier: ${selectedTier.toUpperCase()} (${formattedPrice} ${currency}). Please verify and unlock.`
      )}`
    : `https://wa.me/?text=${encodeURIComponent(
        `Hi Zari team, I would like to upgrade invitation /i/${slug} (${hostNames}) to the ${selectedTier.toUpperCase()} tier (${formattedPrice} ${currency}).`
      )}`;

  const globalWhatsAppUrl = supportWhatsAppUrl;

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-16 sm:px-6"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-5">
        <header dir="ltr" className="flex items-center justify-between gap-2">
          <Link
            href={`/share/${encodeURIComponent(slug)}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" /> Share Hub
          </Link>
          <span
            className="rounded-full border px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em]"
            style={{
              borderColor: 'var(--accent-gold)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--portal-accent-strong)',
            }}
          >
            {isTopTier || !canPaySelected
              ? `${(currentTier ?? 'royal').toUpperCase()} · ${t('currentPlanBadge')}`
              : `${formattedPrice} · ${selectedTier.toUpperCase()}`}
          </span>
        </header>

        <div className="text-center">
          <p
            className="text-[11px] font-medium uppercase tracking-[0.22em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Upgrade Invitation
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium">{hostNames}</h1>
          <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
            Current status:{' '}
            <strong className="uppercase" style={{ color: 'var(--portal-accent-strong)' }}>
              {currentTier ?? 'DRAFT'}
            </strong>{' '}
            · {displayHost}/i/{slug}
          </p>
        </div>

        {/* Currency Switcher */}
        <div className="flex justify-center gap-1.5">
          {CURRENCIES.map((cur) => {
            const active = currency === cur;
            return (
              <button
                key={cur}
                type="button"
                onClick={() => handleCurrencySwitch(cur)}
                className="min-h-[38px] rounded-full border px-3.5 text-[11px] font-medium uppercase tracking-[0.12em] transition"
                style={{
                  borderColor: active ? 'var(--portal-accent)' : 'var(--portal-border)',
                  backgroundColor: active ? 'var(--portal-accent)' : 'transparent',
                  color: active ? '#0B0B0C' : 'var(--portal-ink)',
                }}
              >
                {cur}
              </button>
            );
          })}
        </div>

        {/* Post-Order Confirmation Card (100% Free Coupon Auto-Publish OR Pending UTR Verification) */}
        {submittedOrderId ? (
          autoPublishedFree ? (
            <section
              dir="ltr"
              className="flex flex-col items-center gap-4 rounded-2xl border p-6 text-center"
              style={{
                backgroundColor: 'var(--portal-surface)',
                borderColor: 'var(--portal-accent)',
              }}
            >
              <Sparkles className="h-11 w-11" style={{ color: 'var(--portal-accent)' }} />
              <span className="rounded-full border border-emerald-400/50 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
                {t('couponPublishedBadge')}
              </span>
              <h2 className="font-serif text-3xl font-medium">{t('couponPublishedTitle')}</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                {t('couponPublishedBody')}{' '}
                <strong className="uppercase" style={{ color: 'var(--portal-accent-strong)' }}>
                  {selectedTier}
                </strong>
                .
              </p>

              <dl className="grid w-full grid-cols-1 gap-2 rounded-xl border border-[#C8A24A]/25 bg-[#0B0B0C] p-4 text-left text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-[#C8A24A]/15 pb-2">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Order ID</dt>
                  <dd className="font-mono text-[11px] font-semibold text-[#F2D88F]">{submittedOrderId}</dd>
                </div>
                {appliedCouponCodeSummary && (
                  <div className="flex items-center justify-between gap-2 border-b border-[#C8A24A]/15 pb-2">
                    <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Promo Code</dt>
                    <dd className="font-mono text-[11px] text-emerald-300">{appliedCouponCodeSummary}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Total Paid</dt>
                  <dd className="text-[11px] font-semibold text-[#FAF6F0]">
                    <span className="mr-1.5 line-through opacity-55">{formattedBasePrice}</span>
                    {paidAmountSummary ?? '₹0'}
                  </dd>
                </div>
              </dl>

              <div className="flex w-full flex-col gap-2.5 pt-1">
                <Link
                  href={`/i/${encodeURIComponent(slug)}`}
                  className="zari-btn-primary inline-flex min-h-[46px] items-center justify-center rounded-full border text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Open Live Invite
                </Link>
                <Link
                  href={`/share/${encodeURIComponent(slug)}`}
                  className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
                >
                  Go to Share Hub
                </Link>
                <Link
                  href="/account?tab=designs"
                  className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
                >
                  View My Designs
                </Link>
              </div>
            </section>
          ) : (
          <section
            dir="ltr"
            className="flex flex-col items-center gap-4 rounded-2xl border p-6 text-center"
            style={{
              backgroundColor: 'var(--portal-surface)',
              borderColor: 'var(--portal-accent)',
            }}
          >
            <CheckCircle2 className="h-11 w-11" style={{ color: 'var(--portal-accent)' }} />
            <span className="rounded-full border border-amber-400/50 bg-amber-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200">
              {t('underVerification')}
            </span>
            <h2 className="font-serif text-3xl font-medium">{t('orderSubmitted')}</h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Our team will verify your payment shortly. Once approved, the watermark is removed and your{' '}
              <strong className="uppercase text-[#F2D88F]">{selectedTier}</strong> features unlock automatically.
            </p>

            <dl className="grid w-full grid-cols-1 gap-2 rounded-xl border border-[#C8A24A]/25 bg-[#0B0B0C] p-4 text-left text-xs">
              <div className="flex items-center justify-between gap-2 border-b border-[#C8A24A]/15 pb-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Order ID</dt>
                <dd className="font-mono text-[11px] font-semibold text-[#F2D88F]">{submittedOrderId}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-b border-[#C8A24A]/15 pb-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Submitted UTR</dt>
                <dd className="font-mono text-[11px] text-[#FAF6F0]">{submittedUtr}</dd>
              </div>
              {appliedCouponCodeSummary && (
                <div className="flex items-center justify-between gap-2 border-b border-[#C8A24A]/15 pb-2">
                  <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Promo Code</dt>
                  <dd className="font-mono text-[11px] text-emerald-300">{appliedCouponCodeSummary}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Edition</dt>
                <dd className="text-[11px] font-medium uppercase text-[#FAF6F0]">
                  {selectedTier} · {paidAmountSummary ?? formattedPrice}
                </dd>
              </div>
            </dl>

            <div className="flex w-full flex-col gap-2.5 pt-1">
              <a
                href={supportWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Ping WhatsApp Support
              </a>
              <Link
                href={`/i/${encodeURIComponent(slug)}`}
                className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
              >
                Owner Preview Link
              </Link>
              <Link
                href={`/account?tab=designs`}
                className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
              >
                View My Designs
              </Link>
            </div>
          </section>
          )
        ) : (
          <>
            {/* Selectable Upgrade Tier Cards — hides lower tiers, disables CURRENT PLAN (BUG-21 #2) */}
            <div className="flex flex-col gap-3">
              {eligibleTiers.map((tier) => {
                const isCurrent = tier.id === currentTier;
                const active = selectedTier === tier.id && !isCurrent;
                const diffPrice = getUpgradeDifferentialAmount(currentTier, tier.id, pricing);
                const fullPrice = pricing[tier.id];
                const priceLabel = isCurrent
                  ? t('currentPlanBadge')
                  : formatCurrencyPrice(diffPrice, currency, pricing.symbol);
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      if (!isCurrent) {
                        handleTierSelect(tier.id);
                        if (tier.id === 'concierge' || currentTier !== null) {
                          trackStudioFunnelEvent('studio_upgrade_differential_tapped', {
                            templateId: slug,
                            currentTier: currentTier ?? 'draft',
                            targetTier: tier.id,
                          });
                        }
                      }
                    }}
                    className={`flex w-full flex-col gap-2 rounded-2xl border p-4 text-left transition ${
                      isCurrent ? 'cursor-default opacity-80' : ''
                    }`}
                    style={{
                      backgroundColor: 'var(--portal-surface)',
                      borderColor: active
                        ? 'var(--portal-accent)'
                        : isCurrent
                          ? 'var(--accent-gold)'
                          : 'var(--portal-border)',
                      boxShadow: active ? '0 0 0 1px var(--portal-accent)' : undefined,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Crown className="h-3.5 w-3.5" style={{ color: 'var(--portal-accent)' }} />
                          <span className="font-serif text-xl font-medium">{tier.name}</span>
                          {isCurrent && (
                            <span
                              className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
                              style={{
                                borderColor: 'var(--accent-gold)',
                                color: 'var(--portal-accent-strong)',
                              }}
                            >
                              {t('currentPlanBadge')}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                          {tier.tagline}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={`font-serif font-semibold ${isCurrent ? 'text-xs uppercase tracking-[0.12em]' : 'text-2xl'}`}
                          style={{ color: 'var(--portal-accent-strong)' }}
                        >
                          {priceLabel}
                        </span>
                        {!isCurrent && currentTier !== null && fullPrice > diffPrice && (
                          <p className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                            <span className="line-through">
                              {formatCurrencyPrice(fullPrice, currency, pricing.symbol)}
                            </span>{' '}
                            diff
                          </p>
                        )}
                      </div>
                    </div>
                    <ul className="flex flex-col gap-1 pt-1 text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {tier.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-1.5">
                          <Check className="h-3 w-3 shrink-0" style={{ color: 'var(--portal-accent)' }} />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {isTopTier || !canPaySelected ? (
              <section
                className="flex flex-col items-center gap-3 rounded-2xl border p-5 text-center"
                style={{
                  backgroundColor: 'var(--portal-surface)',
                  borderColor: 'var(--portal-accent)',
                }}
              >
                <Crown className="h-8 w-8" style={{ color: 'var(--portal-accent)' }} />
                <h2 className="font-serif text-2xl font-medium">You Own Our Highest Plan</h2>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                  Your invitation is already unlocked on <strong className="uppercase">{currentTier}</strong> with all features active.
                </p>
                <Link
                  href="/account?tab=designs"
                  className="zari-btn-secondary inline-flex min-h-[42px] items-center justify-center rounded-full border px-5 text-xs font-medium uppercase tracking-[0.14em]"
                >
                  Back to My Designs
                </Link>
              </section>
            ) : isUpiInr ? (
              <section
                className="flex flex-col gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--portal-surface)',
                  borderColor: 'var(--portal-border)',
                }}
              >
                {/* Collapsible Promo Code Box (US-17) */}
                <div
                  dir="ltr"
                  className="rounded-xl border px-3.5 py-2.5"
                  style={{
                    borderColor: isCouponActiveForSelection
                      ? 'var(--portal-accent)'
                      : 'var(--portal-border)',
                    backgroundColor: 'var(--bg-elevated)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setCouponOpen((prev) => !prev)}
                    aria-expanded={couponOpen || isCouponActiveForSelection}
                    className="flex min-h-[34px] w-full items-center justify-between gap-2 text-left text-xs font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5" style={{ color: 'var(--portal-accent)' }} />
                      {t('havePromoCode')}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        couponOpen || isCouponActiveForSelection ? 'rotate-180' : ''
                      }`}
                      style={{ color: 'var(--portal-ink-muted)' }}
                    />
                  </button>

                  {(couponOpen || isCouponActiveForSelection) && (
                    <div className="mt-2.5 flex flex-col gap-2">
                      <p className="text-[10px]" style={{ color: 'var(--portal-ink-muted)' }}>
                        {t('couponPayableNote')}
                      </p>

                      {isCouponActiveForSelection && appliedCoupon ? (
                        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs">
                          <div className="min-w-0">
                            <p className="font-mono font-semibold tracking-wider text-emerald-300">
                              {appliedCoupon.code} · {t('couponAppliedLabel')}
                            </p>
                            <p className="text-[10px] text-emerald-200/80">
                              {appliedCoupon.discountType === 'PERCENT'
                                ? `${appliedCoupon.discountValue}% off payable amount`
                                : `₹${appliedCoupon.discountValue} off payable amount`}{' '}
                              (−{formatCurrencyPrice(appliedCoupon.discountAmount, currency, pricing.symbol)})
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedCoupon(null);
                              setCouponInput('');
                              setCouponError('');
                            }}
                            aria-label={t('couponRemove')}
                            className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-full border border-emerald-400/40 px-2.5 text-[10px] font-medium uppercase tracking-[0.1em] text-emerald-200"
                          >
                            <X className="h-3 w-3" /> {t('couponRemove')}
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={24}
                            value={couponInput}
                            onChange={(e) => {
                              setCouponInput(
                                e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '')
                              );
                              if (couponError) setCouponError('');
                            }}
                            placeholder="ZARIROYAL100"
                            aria-label={t('havePromoCode')}
                            className="min-h-[42px] min-w-0 flex-1 rounded-lg border px-3 font-mono text-xs tracking-wider"
                            style={{
                              borderColor: 'var(--portal-border)',
                              backgroundColor: 'var(--portal-bg)',
                              color: 'var(--portal-ink)',
                            }}
                          />
                          <button
                            type="button"
                            disabled={couponLoading || !couponInput.trim()}
                            onClick={() =>
                              void validateCouponForSelection(couponInput, selectedTier, currency)
                            }
                            className="zari-btn-secondary inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-4 text-[11px] font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                          >
                            {couponLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            {t('couponApply')}
                          </button>
                        </div>
                      )}

                      {couponError && (
                        <p role="alert" className="text-[11px] text-amber-300">
                          {couponError}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <p
                    className="text-[10px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: 'var(--portal-accent)' }}
                  >
                    {isFreeWithCoupon ? t('couponFreeStepLabel') : 'Step 1 · Business UPI Payment'}
                  </p>
                  <h2 className="mt-0.5 flex flex-wrap items-baseline gap-2 font-serif text-xl font-medium">
                    {isCouponActiveForSelection && appliedCoupon ? (
                      <>
                        <span className="text-base line-through opacity-55">
                          {formattedBasePrice}
                        </span>
                        <span style={{ color: 'var(--portal-accent-strong)' }}>
                          → {formattedPrice}
                        </span>
                      </>
                    ) : (
                      <>Pay {formattedPrice}</>
                    )}
                  </h2>
                  {isUpgradeFromPaid && currentTier && (
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('upgradeDiffNote')}: {selectedTier.toUpperCase()} ({formattedFullPrice}) −{' '}
                      {currentTier.toUpperCase()} ({formattedCurrentPrice}) ={' '}
                      <strong style={{ color: 'var(--portal-accent-strong)' }}>{formattedBasePrice}</strong>
                    </p>
                  )}
                </div>

                {isFreeWithCoupon ? (
                  <div className="flex flex-col gap-3">
                    {!user && (
                      <button
                        type="button"
                        onClick={signInGoogle}
                        className="zari-btn-secondary min-h-[44px] rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
                      >
                        Sign in with Google
                      </button>
                    )}
                    {errorMsg && (
                      <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-left text-[11px] leading-relaxed text-amber-200">
                        <p className="font-medium">{errorMsg}</p>
                        {errorHint && <p className="mt-0.5 text-amber-100/75">{errorHint}</p>}
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void submitOrderToServer({ freeCouponOnly: true })}
                      className="zari-btn-primary inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                    >
                      <Sparkles className="h-4 w-4" />
                      {submitting ? 'Publishing...' : t('publishFreeWithCoupon')}
                    </button>
                  </div>
                ) : upiUri && qrMatrix ? (
                  <>
                    <a
                      href={upiUri}
                      className="zari-btn-primary inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border text-xs font-semibold uppercase tracking-[0.14em]"
                    >
                      <Smartphone className="h-4 w-4" />
                      Pay {formattedPrice} via UPI App
                    </a>

                    <div className="flex flex-col items-center gap-2 rounded-xl border bg-[#FFFDF8] p-4">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox={`0 0 ${qrMatrix.count + 8} ${qrMatrix.count + 8}`}
                        className="h-44 w-44"
                        role="img"
                        aria-label={`UPI QR code for ${formattedPrice}`}
                      >
                        <rect width={qrMatrix.count + 8} height={qrMatrix.count + 8} fill="#FFFDF8" />
                        {qrMatrix.cells.map(({ r, c }) => (
                          <rect
                            key={`${r}-${c}`}
                            x={c + 4}
                            y={r + 4}
                            width={1}
                            height={1}
                            fill="#1A1512"
                          />
                        ))}
                      </svg>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#5E400C]">
                        {pn} · Scan with GPay / PhonePe / Paytm
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={copyVpa}
                      className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-xs font-medium"
                    >
                      {copiedVpa ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedVpa ? 'UPI ID Copied' : `Copy UPI ID: ${pa}`}
                    </button>
                  </>
                ) : (
                  <div
                    className="rounded-xl border border-dashed p-5 text-center text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--accent-gold)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <p className="font-serif text-lg font-medium" style={{ color: 'var(--text-primary)' }}>
                      Direct UPI Checkout Is Almost Ready
                    </p>
                    <p className="mt-1.5">
                      Our Business UPI ID is being finalized in studio settings. Message our Concierge desk on WhatsApp for a verified payment link and immediate unlock.
                    </p>
                    <a
                      href={globalWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackStudioFunnelEvent('studio_dfy_whatsapp_started', {
                          templateId: slug,
                          currentTier: currentTier ?? 'draft',
                          targetTier: selectedTier,
                        })
                      }
                      className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp Concierge Assistance
                    </a>
                    <p className="mt-2 text-[10px] leading-relaxed opacity-80">
                      {t('whatsappConsentNote')}
                    </p>
                  </div>
                )}

                {/* Step 2: UTR Confirmation Form (shown only when UPI is configured and payable > 0) */}
                {!isFreeWithCoupon && upiUri && qrMatrix && (
                <form
                  onSubmit={handleSubmitOrder}
                  className="flex flex-col gap-3 border-t pt-4"
                  style={{ borderColor: 'var(--portal-border)' }}
                >
                  <p
                    className="text-[10px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: 'var(--portal-accent)' }}
                  >
                    Step 2 · Confirm UTR Reference
                  </p>

                  {!user && (
                    <button
                      type="button"
                      onClick={signInGoogle}
                      className="zari-btn-secondary min-h-[44px] rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
                    >
                      Sign in with Google
                    </button>
                  )}

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      12-Digit UTR / Transaction Reference *
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{12}"
                      required
                      minLength={12}
                      maxLength={12}
                      value={utrNumber}
                      onChange={(e) => {
                        setUtrNumber(e.target.value.replace(/\D/g, '').slice(0, 12));
                        if (errorMsg) {
                          setErrorMsg('');
                          setErrorHint('');
                        }
                      }}
                      placeholder="12-digit numeric UTR (e.g. 436512349876)"
                      className="min-h-[44px] rounded-lg border px-3 font-mono text-sm tracking-wider"
                      style={{
                        borderColor: 'var(--portal-border)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </label>

                  <label className="zari-btn-secondary inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.12em]">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingReceipt
                      ? 'Compressing & Uploading...'
                      : receiptUrl
                        ? 'Receipt Attached ✓'
                        : 'Upload Receipt Screenshot (Optional)'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingReceipt}
                      onChange={(e) => handleReceiptUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>

                  {errorMsg && (
                    <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-left text-[11px] leading-relaxed text-amber-200">
                      <p className="font-medium">{errorMsg}</p>
                      {errorHint && <p className="mt-0.5 text-amber-100/75">{errorHint}</p>}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={submitting || uploadingReceipt}
                    onClick={() => void submitOrderToServer({ freeCouponOnly: false })}
                    className="zari-btn-primary min-h-[48px] rounded-full border text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : t('submitUtr')}
                  </button>
                </form>
                )}
              </section>
            ) : (
              /* Non-INR Global Fallback */
              <section
                className="flex flex-col gap-3 rounded-2xl border p-5 text-center"
                style={{
                  backgroundColor: 'var(--portal-surface)',
                  borderColor: 'var(--portal-border)',
                }}
              >
                <p
                  className="text-[10px] font-medium uppercase tracking-[0.2em]"
                  style={{ color: 'var(--portal-accent)' }}
                >
                  Global Checkout ({currency})
                </p>
                <p className="font-serif text-3xl font-medium">{formattedPrice}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                  Instant card payments ({settings.paymentMode === 'stripe' ? 'Stripe' : 'Razorpay'}) are
                  being activated for {currency}. Message our concierge desk on WhatsApp for a direct
                  payment link and instant unlock.
                </p>
                <a
                  href={globalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackStudioFunnelEvent('studio_dfy_whatsapp_started', {
                      templateId: slug,
                      currentTier: currentTier ?? 'draft',
                      targetTier: selectedTier,
                    })
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Request {currency} Payment Link
                </a>
                <p className="text-[10px] leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                  {t('whatsappConsentNote')}
                </p>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

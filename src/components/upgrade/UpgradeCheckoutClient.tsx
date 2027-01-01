'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import qrcode from 'qrcode-generator';
import {
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from 'firebase/auth';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { useEffect } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  MessageCircle,
  Smartphone,
  Upload,
} from 'lucide-react';
import type { AppSettings, CurrencyCode, PlanTier } from '@/types/invitation';
import { getFirebaseAuth, getFirebaseDb, getFirebaseStorage } from '@/lib/firebase/client';
import { signInWithGoogleSmart } from '@/lib/firebase/googleAuth';
import { stripUndefined } from '@/lib/firebase/sanitize';
import { toFriendlyError } from '@/lib/utils/error-message';
import { compressImageToWebP } from '@/lib/media/compressImage';
import {
  TIER_RANK,
  getUpgradeDifferentialAmount,
} from '@/lib/config/pricingPlans';
import { trackStudioFunnelEvent } from '@/lib/analytics/studioFunnel';
import {
  UPGRADE_TIERS,
  buildUpiIntentUrl,
  formatCurrencyPrice,
  isValidUpiVpa,
  isValidUtrNumber,
} from '@/lib/payments/upi';
import { getDisplayHost } from '@/lib/siteUrl';
import { useLanguage } from '@/components/providers/LanguageProvider';

interface UpgradeCheckoutClientProps {
  slug: string;
  hostNames: string;
  currentTier: PlanTier;
  initialTier?: Exclude<PlanTier, 'free'>;
  initialCurrency: CurrencyCode;
  settings: AppSettings;
}

const CURRENCIES: CurrencyCode[] = ['INR', 'USD', 'AED', 'GBP'];

export function UpgradeCheckoutClient({
  slug,
  hostNames,
  currentTier,
  initialTier = 'classic',
  initialCurrency,
  settings,
}: UpgradeCheckoutClientProps) {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [selectedTier, setSelectedTier] = useState<Exclude<PlanTier, 'free'>>(initialTier);
  const [utrNumber, setUtrNumber] = useState('');
  const [submittedUtr, setSubmittedUtr] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorHint, setErrorHint] = useState('');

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
  const currentRank = TIER_RANK[currentTier] ?? 0;
  const isTopTier = currentTier === 'concierge';
  const eligibleTiers = useMemo(
    () => UPGRADE_TIERS.filter((t) => TIER_RANK[t.id] >= currentRank),
    [currentRank]
  );
  const fullTargetPrice = pricing[selectedTier];
  const currentTierPrice = pricing[currentTier] ?? 0;
  const amount = getUpgradeDifferentialAmount(currentTier, selectedTier, pricing);
  const isUpgradeFromPaid = currentRank > 0 && TIER_RANK[selectedTier] > currentRank;
  const canPaySelected = TIER_RANK[selectedTier] > currentRank && amount > 0;
  const formattedPrice = formatCurrencyPrice(amount, currency, pricing.symbol);
  const formattedFullPrice = formatCurrencyPrice(fullTargetPrice, currency, pricing.symbol);
  const formattedCurrentPrice = formatCurrencyPrice(currentTierPrice, currency, pricing.symbol);
  const { pa, pn, mc } = settings.upiConfig;
  const hasConfiguredUpi = Boolean(pa && isValidUpiVpa(pa));
  const isUpiInr = currency === 'INR' && settings.paymentMode === 'upi_direct';
  const displayHost = getDisplayHost();

  const upiUri = useMemo(() => {
    if (!isUpiInr || !hasConfiguredUpi || !canPaySelected) return null;
    return buildUpiIntentUrl({ pa, pn, amount, slug, mc });
  }, [isUpiInr, hasConfiguredUpi, canPaySelected, pa, pn, amount, slug, mc]);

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

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setErrorHint('');

    const cleanUtr = utrNumber.replace(/\D/g, '').trim();
    if (!isValidUtrNumber(cleanUtr)) {
      setErrorMsg('Enter the 12-digit UPI UTR / Reference number from your payment app.');
      setErrorHint('Open your GPay, PhonePe, or Paytm receipt and copy the exact 12-digit numeric UTR.');
      return;
    }

    const auth = getFirebaseAuth();
    const db = getFirebaseDb();
    const activeUser = auth?.currentUser ?? user;
    if (!db || !activeUser?.uid) {
      setErrorMsg('Please sign in to record your payment reference.');
      setErrorHint('Use Google Sign-In above so your order stays linked to your invitation.');
      return;
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      // Canonical differential price always read from server-loaded AppSettings (BUG-21 #2)
      const canonicalAmount = getUpgradeDifferentialAmount(
        currentTier,
        selectedTier,
        settings.pricing[currency]
      );
      if (canonicalAmount <= 0) {
        setErrorMsg('You already own this tier or higher.');
        setSubmitting(false);
        return;
      }
      const orderPayload = stripUndefined({
        slug,
        ownerUid: activeUser.uid,
        planTier: selectedTier,
        amount: canonicalAmount,
        currency,
        paymentMethod: settings.paymentMode,
        utrNumber: cleanUtr,
        receiptUrl: receiptUrl || undefined,
        status: 'pending_verification',
        createdAt: nowIso,
      });

      let orderRef;
      try {
        orderRef = await addDoc(collection(db, 'orders'), orderPayload);
      } catch (firstErr) {
        const code = (firstErr as { code?: string })?.code ?? '';
        if (code === 'permission-denied' || code === 'unauthenticated') {
          await activeUser.getIdToken(true);
          orderRef = await addDoc(collection(db, 'orders'), orderPayload);
        } else {
          throw firstErr;
        }
      }

      // Sync parent invitation status to pending_verification immediately (retry once on token refresh)
      const invRef = doc(db, 'invitations', slug);
      const statusPatch = {
        status: 'pending_payment',
        paymentStatus: 'pending_verification',
        updatedAt: nowIso,
      };
      try {
        await updateDoc(invRef, statusPatch);
      } catch {
        try {
          await activeUser.getIdToken(true);
          await updateDoc(invRef, statusPatch);
        } catch {
          // Order doc itself is already saved; /account also derives UNDER_VERIFICATION from orders
        }
      }

      setSubmittedUtr(cleanUtr);
      setSubmittedOrderId(orderRef.id);
    } catch (err) {
      const friendly = toFriendlyError(
        err,
        'We could not record your payment reference just now.'
      );
      setErrorMsg(friendly.message);
      setErrorHint(friendly.hint);
    } finally {
      setSubmitting(false);
    }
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
              ? `${currentTier.toUpperCase()} · ${t('currentPlanBadge')}`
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
            Current plan:{' '}
            <strong className="uppercase" style={{ color: 'var(--portal-accent-strong)' }}>
              {currentTier}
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
                onClick={() => setCurrency(cur)}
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

        {/* Post-UTR Pending Verification Confirmation Card (BUG-18D) */}
        {submittedOrderId ? (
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
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/55">Edition</dt>
                <dd className="text-[11px] font-medium uppercase text-[#FAF6F0]">
                  {selectedTier} · {formattedPrice}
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
                        setSelectedTier(tier.id);
                        if (tier.id === 'concierge' || currentRank > 0) {
                          trackStudioFunnelEvent('studio_upgrade_differential_tapped', {
                            templateId: slug,
                            currentTier,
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
                          {tier.id !== 'classic' && (
                            <Crown className="h-3.5 w-3.5" style={{ color: 'var(--portal-accent)' }} />
                          )}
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
                        {!isCurrent && currentRank > 0 && fullPrice > diffPrice && (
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
                <div>
                  <p
                    className="text-[10px] font-medium uppercase tracking-[0.2em]"
                    style={{ color: 'var(--portal-accent)' }}
                  >
                    Step 1 · Business UPI Payment
                  </p>
                  <h2 className="mt-0.5 font-serif text-xl font-medium">Pay {formattedPrice}</h2>
                  {isUpgradeFromPaid && (
                    <p className="mt-1 text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                      {t('upgradeDiffNote')}: {selectedTier.toUpperCase()} ({formattedFullPrice}) −{' '}
                      {currentTier.toUpperCase()} ({formattedCurrentPrice}) ={' '}
                      <strong style={{ color: 'var(--portal-accent-strong)' }}>{formattedPrice}</strong>
                    </p>
                  )}
                </div>

                {upiUri && qrMatrix ? (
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
                          currentTier,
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

                {/* Step 2: UTR Confirmation Form (shown only when UPI is configured) */}
                {upiUri && qrMatrix && (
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
                    type="submit"
                    disabled={submitting || uploadingReceipt}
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
                      currentTier,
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

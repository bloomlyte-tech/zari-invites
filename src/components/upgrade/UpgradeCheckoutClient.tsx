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
import { toUserErrorMessage } from '@/lib/utils/error-message';
import { compressImageToWebP } from '@/lib/media/compressImage';
import {
  UPGRADE_TIERS,
  buildUpiIntentUrl,
  formatCurrencyPrice,
  isValidUtrNumber,
} from '@/lib/payments/upi';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';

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
  const [user, setUser] = useState<User | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>(initialCurrency);
  const [selectedTier, setSelectedTier] = useState<Exclude<PlanTier, 'free'>>(initialTier);
  const [utrNumber, setUtrNumber] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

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
  const amount = pricing[selectedTier];
  const formattedPrice = formatCurrencyPrice(amount, currency, pricing.symbol);
  const { pa, pn, mc } = settings.upiConfig;
  const isUpiInr = currency === 'INR' && settings.paymentMode === 'upi_direct';

  const upiUri = useMemo(() => {
    if (!isUpiInr || !pa) return null;
    return buildUpiIntentUrl({ pa, pn, amount, slug, mc });
  }, [isUpiInr, pa, pn, amount, slug, mc]);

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

    if (!isValidUtrNumber(utrNumber)) {
      setErrorMsg('Enter a valid 6–32 character UTR / Transaction Reference number.');
      return;
    }

    const db = getFirebaseDb();
    if (!db || !user) {
      setErrorMsg('Please sign in and try again to record your payment reference.');
      return;
    }

    setSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const orderPayload = stripUndefined({
        slug,
        ownerUid: user.uid,
        planTier: selectedTier,
        amount,
        currency,
        paymentMethod: settings.paymentMode,
        utrNumber: utrNumber.trim(),
        receiptUrl: receiptUrl || undefined,
        status: 'pending_verification',
        createdAt: nowIso,
      });
      const orderRef = await addDoc(collection(db, 'orders'), orderPayload);
      // Reflect pending verification on the invitation (non-blocking if rules/doc differ)
      await updateDoc(doc(db, 'invitations', slug), {
        paymentStatus: 'pending_verification',
        updatedAt: nowIso,
      }).catch(() => {});
      setSubmittedOrderId(orderRef.id);
    } catch (err) {
      setErrorMsg(
        toUserErrorMessage(
          err,
          'Could not submit order. Ensure you are the invitation owner and try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  }

  const globalWhatsAppUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hi Zari team, I would like to upgrade invitation /i/${slug} (${hostNames}) to the ${selectedTier.toUpperCase()} tier (${formattedPrice} ${currency}).`
  )}`;

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-16 sm:px-6"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-[430px] flex-col gap-5">
        <header className="flex items-center justify-between gap-2">
          <Link
            href={`/share/${encodeURIComponent(slug)}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em]"
            style={{ color: 'var(--portal-accent-strong)' }}
          >
            <ArrowLeft className="h-4 w-4" /> Share Hub
          </Link>
          <PortalThemeToggle />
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
            · /i/{slug}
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

        {/* Confirmation Screen */}
        {submittedOrderId ? (
          <section
            className="flex flex-col items-center gap-4 rounded-2xl border p-7 text-center"
            style={{
              backgroundColor: 'var(--portal-surface)',
              borderColor: 'var(--portal-accent)',
            }}
          >
            <CheckCircle2 className="h-12 w-12" style={{ color: 'var(--portal-accent)' }} />
            <h2 className="font-serif text-2xl font-medium">Payment Reference Received</h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Order <code className="font-semibold">{submittedOrderId}</code> is queued for quick
              verification. Once approved by our team, the watermark disappears and your{' '}
              <strong className="uppercase">{selectedTier}</strong> features unlock automatically.
            </p>
            <div className="flex w-full flex-col gap-2 pt-2">
              <Link
                href={`/dashboard/${encodeURIComponent(slug)}`}
                className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
              >
                Go to Dashboard
              </Link>
              <Link
                href={`/i/${encodeURIComponent(slug)}`}
                className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-full border text-xs font-medium uppercase tracking-[0.14em]"
              >
                View Live Invite
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Selectable Upgrade Tier Cards */}
            <div className="flex flex-col gap-3">
              {UPGRADE_TIERS.map((tier) => {
                const active = selectedTier === tier.id;
                const priceLabel = formatCurrencyPrice(pricing[tier.id], currency, pricing.symbol);
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTier(tier.id)}
                    className="flex w-full flex-col gap-2 rounded-2xl border p-4 text-left transition"
                    style={{
                      backgroundColor: 'var(--portal-surface)',
                      borderColor: active ? 'var(--portal-accent)' : 'var(--portal-border)',
                      boxShadow: active ? '0 0 0 1px var(--portal-accent)' : undefined,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          {tier.id !== 'classic' && (
                            <Crown className="h-3.5 w-3.5" style={{ color: 'var(--portal-accent)' }} />
                          )}
                          <span className="font-serif text-xl font-medium">{tier.name}</span>
                        </div>
                        <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                          {tier.tagline}
                        </p>
                      </div>
                      <span
                        className="font-serif text-2xl font-semibold"
                        style={{ color: 'var(--portal-accent-strong)' }}
                      >
                        {priceLabel}
                      </span>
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

            {/* INR Direct UPI Checkout */}
            {isUpiInr ? (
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
                    className="rounded-xl border border-dashed p-4 text-center text-xs leading-relaxed"
                    style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-ink-muted)' }}
                  >
                    Business UPI ID is being configured by the admin team. You can also complete your
                    upgrade via WhatsApp below.
                    <a
                      href={globalWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Pay via WhatsApp
                    </a>
                  </div>
                )}

                {/* Step 2: UTR Confirmation Form */}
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
                      required
                      minLength={6}
                      maxLength={32}
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="e.g. 436512349876"
                      className="min-h-[44px] rounded-lg border px-3 text-sm"
                      style={{
                        borderColor: 'var(--portal-border)',
                        backgroundColor: 'var(--portal-bg)',
                        color: 'var(--portal-ink)',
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

                  {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={submitting || uploadingReceipt}
                    className="zari-btn-primary min-h-[48px] rounded-full border text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Submit Payment for Approval'}
                  </button>
                </form>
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
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Request {currency} Payment Link
                </a>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}

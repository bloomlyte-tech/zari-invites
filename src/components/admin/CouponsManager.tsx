'use client';

import { useState } from 'react';
import { Check, Copy, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import type { CouponDiscountType, CouponTier } from '@/lib/coupons/couponMath';

export interface AdminCouponRow {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  applicableTiers: CouponTier[];
  maxUses: number;
  usedCount: number;
  perUserLimit: number;
  expiresAt: string | null;
  isActive: boolean;
  campaignNote: string;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface CouponsManagerProps {
  coupons: AdminCouponRow[];
  onRefresh: () => Promise<void>;
  adminFetch: (path: string, init?: RequestInit) => Promise<Record<string, unknown>>;
  onNotice: (msg: string) => void;
  onError: (msg: string) => void;
}

interface FormState {
  code: string;
  discountType: CouponDiscountType;
  discountValue: string;
  applicableTiers: CouponTier[];
  maxUses: string;
  perUserLimit: string;
  expiresAt: string;
  isActive: boolean;
  campaignNote: string;
}

const EMPTY_FORM: FormState = {
  code: '',
  discountType: 'PERCENT',
  discountValue: '100',
  applicableTiers: ['ROYAL'],
  maxUses: '10',
  perUserLimit: '1',
  expiresAt: '',
  isActive: true,
  campaignNote: '',
};

function toDateTimeLocal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatExpiry(iso: string | null): { text: string; expired: boolean } {
  if (!iso) return { text: 'No expiry', expired: false };
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return { text: '—', expired: false };
  const expired = ms <= Date.now();
  const formatted = new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(ms));
  return { text: expired ? `${formatted} (Expired)` : formatted, expired };
}

export function CouponsManager({
  coupons,
  onRefresh,
  adminFetch,
  onNotice,
  onError,
}: CouponsManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  function openCreate() {
    setEditingCode(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(c: AdminCouponRow) {
    setEditingCode(c.code);
    setForm({
      code: c.code,
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      applicableTiers: c.applicableTiers.length > 0 ? c.applicableTiers : ['ROYAL'],
      maxUses: String(c.maxUses),
      perUserLimit: String(c.perUserLimit),
      expiresAt: toDateTimeLocal(c.expiresAt),
      isActive: c.isActive,
      campaignNote: c.campaignNote,
    });
    setFormError('');
    setModalOpen(true);
  }

  function toggleTier(tier: CouponTier) {
    setForm((prev) => {
      const has = prev.applicableTiers.includes(tier);
      const next = has
        ? prev.applicableTiers.filter((t) => t !== tier)
        : [...prev.applicableTiers, tier];
      return { ...prev, applicableTiers: next };
    });
  }

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    const normalizedCode = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,24}$/.test(normalizedCode)) {
      setFormError('Code must be 3–24 characters using A–Z, 0–9, _ or -.');
      return;
    }

    const discountValue = Number(form.discountValue);
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      setFormError('Enter a positive discount value.');
      return;
    }
    if (form.discountType === 'PERCENT' && discountValue > 100) {
      setFormError('Percentage discount cannot exceed 100.');
      return;
    }
    if (form.applicableTiers.length === 0) {
      setFormError('Select at least one applicable plan (Royal or Concierge).');
      return;
    }

    const maxUses = Number.parseInt(form.maxUses, 10);
    const perUserLimit = Number.parseInt(form.perUserLimit, 10);
    if (!Number.isFinite(maxUses) || maxUses < 1) {
      setFormError('Max uses must be at least 1.');
      return;
    }
    if (!Number.isFinite(perUserLimit) || perUserLimit < 1) {
      setFormError('Per-user limit must be at least 1.');
      return;
    }

    const expiresIso = form.expiresAt.trim()
      ? new Date(form.expiresAt).toISOString()
      : null;

    setSaving(true);
    try {
      const payload = {
        code: normalizedCode,
        discountType: form.discountType,
        discountValue,
        applicableTiers: form.applicableTiers,
        maxUses,
        perUserLimit,
        expiresAt: expiresIso,
        isActive: form.isActive,
        campaignNote: form.campaignNote.trim(),
      };

      await adminFetch('/api/admin/coupons', {
        method: editingCode ? 'PATCH' : 'POST',
        body: JSON.stringify(payload),
      });

      onNotice(editingCode ? `Coupon ${normalizedCode} updated.` : `Coupon ${normalizedCode} created.`);
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save coupon.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(c: AdminCouponRow) {
    setBusyCode(c.code);
    onError('');
    try {
      await adminFetch('/api/admin/coupons', {
        method: 'PATCH',
        body: JSON.stringify({ code: c.code, isActive: !c.isActive }),
      });
      onNotice(`${c.code} ${!c.isActive ? 'activated' : 'paused'}.`);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update coupon status.');
    } finally {
      setBusyCode(null);
    }
  }

  async function handleDelete(c: AdminCouponRow) {
    if (c.usedCount > 0) {
      onError('Used coupons cannot be deleted. Pause it with the Active toggle instead.');
      return;
    }
    if (!window.confirm(`Delete unused coupon "${c.code}" permanently?`)) return;

    setBusyCode(c.code);
    onError('');
    try {
      await adminFetch(`/api/admin/coupons?code=${encodeURIComponent(c.code)}`, {
        method: 'DELETE',
      });
      onNotice(`Coupon ${c.code} deleted.`);
      await onRefresh();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete coupon.');
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <section className="flex flex-col gap-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-medium">Promo Coupons</h2>
          <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
            Manage Instagram launch &amp; campaign codes (INR only). Pause used codes instead of deleting.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="zari-btn-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-[11px] font-semibold uppercase tracking-[0.14em]"
        >
          <Plus className="h-3.5 w-3.5" /> New Coupon
        </button>
      </div>

      {/* Coupons List */}
      {coupons.length === 0 ? (
        <div
          className="flex flex-col items-center gap-2 rounded-2xl border p-8 text-center text-xs"
          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)' }}
        >
          <Tag className="h-6 w-6 opacity-60" style={{ color: 'var(--portal-accent)' }} />
          <p style={{ color: 'var(--portal-ink-muted)' }}>
            No promo coupons yet. Create one like <code>ZARIROYAL100</code> or <code>ZARIHALF</code>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {coupons.map((c) => {
            const expiry = formatExpiry(c.expiresAt);
            const discountLabel =
              c.discountType === 'PERCENT'
                ? `${c.discountValue}% OFF`
                : `₹${c.discountValue} OFF`;
            const isCapped = c.usedCount >= c.maxUses;
            const busy = busyCode === c.code;

            return (
              <article
                key={c.code}
                className="flex flex-col gap-3 rounded-2xl border p-4"
                style={{
                  backgroundColor: 'var(--portal-surface)',
                  borderColor: c.isActive && !expiry.expired && !isCapped
                    ? 'var(--portal-accent)'
                    : 'var(--portal-border)',
                  opacity: c.isActive ? 1 : 0.75,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy(c.code)}
                        className="inline-flex items-center gap-1 font-mono text-sm font-semibold tracking-wider"
                        style={{ color: 'var(--portal-accent-strong)' }}
                        title="Copy coupon code"
                      >
                        {c.code}
                        {copiedCode === c.code ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-70" />
                        )}
                      </button>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
                        style={{ backgroundColor: '#C8A24A', color: '#0B0B0C' }}
                      >
                        {discountLabel}
                      </span>
                    </div>
                    {c.campaignNote && (
                      <p className="mt-1 text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                        {c.campaignNote}
                      </p>
                    )}
                  </div>

                  {/* Active Kill Switch */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={c.isActive}
                    disabled={busy}
                    onClick={() => void handleToggleActive(c)}
                    className="inline-flex min-h-[30px] shrink-0 items-center rounded-full border px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition disabled:opacity-50"
                    style={{
                      borderColor: c.isActive ? '#1F8A4C' : 'var(--portal-border)',
                      backgroundColor: c.isActive ? 'rgba(31,138,76,0.16)' : 'transparent',
                      color: c.isActive ? '#4ADE80' : 'var(--portal-ink-muted)',
                    }}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                </div>

                {/* Details */}
                <div className="flex flex-wrap items-center gap-2 text-[10px]">
                  {c.applicableTiers.map((tier) => (
                    <span
                      key={tier}
                      className="rounded-full border px-2 py-0.5 font-semibold uppercase tracking-[0.1em]"
                      style={{
                        borderColor: tier === 'CONCIERGE' ? '#C8A24A' : 'var(--portal-border)',
                        backgroundColor: tier === 'CONCIERGE' ? '#3B0D19' : 'transparent',
                        color: tier === 'CONCIERGE' ? '#F2D88F' : 'var(--portal-ink)',
                      }}
                    >
                      {tier}
                    </span>
                  ))}
                  <span
                    className={`font-mono ${isCapped ? 'text-amber-400' : ''}`}
                    style={!isCapped ? { color: 'var(--portal-ink-muted)' } : undefined}
                  >
                    {c.usedCount} / {c.maxUses} used
                  </span>
                  <span style={{ color: 'var(--portal-ink-muted)' }}>
                    · {c.perUserLimit}/user
                  </span>
                  <span
                    className={expiry.expired ? 'text-red-400' : ''}
                    style={!expiry.expired ? { color: 'var(--portal-ink-muted)' } : undefined}
                  >
                    · {expiry.text}
                  </span>
                </div>

                {/* Actions */}
                <div
                  className="flex items-center justify-end gap-2 border-t pt-2.5"
                  style={{ borderColor: 'var(--portal-border)' }}
                >
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => openEdit(c)}
                    className="zari-btn-secondary inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy || c.usedCount > 0}
                    onClick={() => void handleDelete(c)}
                    title={
                      c.usedCount > 0
                        ? 'Used coupons cannot be deleted — pause it instead'
                        : 'Delete unused coupon'
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-red-500/40 px-3 text-[10px] font-medium uppercase tracking-[0.1em] text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={editingCode ? `Edit coupon ${editingCode}` : 'Create coupon'}
        >
          <form
            onSubmit={handleSave}
            className="flex max-h-[90dvh] w-full max-w-md flex-col gap-3.5 overflow-y-auto rounded-2xl border p-5"
            style={{
              backgroundColor: 'var(--portal-surface)',
              borderColor: 'var(--portal-accent)',
              color: 'var(--portal-ink)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-medium">
                {editingCode ? `Edit ${editingCode}` : 'Create Coupon'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--portal-border)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Coupon Code *
              </span>
              <input
                type="text"
                required
                disabled={Boolean(editingCode)}
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24) })
                }
                placeholder="ZARIROYAL100"
                className="min-h-[42px] rounded-lg border px-3 font-mono text-sm tracking-wider disabled:opacity-60"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Discount Type
                </span>
                <select
                  value={form.discountType}
                  onChange={(e) =>
                    setForm({ ...form, discountType: e.target.value as CouponDiscountType })
                  }
                  className="min-h-[42px] rounded-lg border px-2.5 text-xs"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                >
                  <option value="PERCENT">Percent (%)</option>
                  <option value="FLAT">Flat (₹)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Value {form.discountType === 'PERCENT' ? '(1–100)' : '(₹ INR)'} *
                </span>
                <input
                  type="number"
                  required
                  min={1}
                  max={form.discountType === 'PERCENT' ? 100 : 100000}
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                  className="min-h-[42px] rounded-lg border px-3 text-xs"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Applicable Plans *
              </span>
              <div className="flex gap-2">
                {(['ROYAL', 'CONCIERGE'] as CouponTier[]).map((tier) => {
                  const active = form.applicableTiers.includes(tier);
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => toggleTier(tier)}
                      className="min-h-[38px] flex-1 rounded-full border text-[11px] font-semibold uppercase tracking-[0.12em] transition"
                      style={{
                        borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                        backgroundColor: active ? '#C8A24A' : 'transparent',
                        color: active ? '#0B0B0C' : 'var(--portal-ink)',
                      }}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Total Cap (Max Uses) *
                </span>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                  className="min-h-[42px] rounded-lg border px-3 text-xs"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                  Per-User Limit *
                </span>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.perUserLimit}
                  onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })}
                  className="min-h-[42px] rounded-lg border px-3 text-xs"
                  style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                />
              </label>
            </div>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Expiry (optional)
              </span>
              <input
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className="min-h-[42px] rounded-lg border px-3 text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Campaign Note
              </span>
              <input
                type="text"
                maxLength={200}
                value={form.campaignNote}
                onChange={(e) => setForm({ ...form, campaignNote: e.target.value })}
                placeholder="IG Like & DM Launch"
                className="min-h-[42px] rounded-lg border px-3 text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
              />
            </label>

            <label
              className="flex min-h-[40px] cursor-pointer items-center justify-between rounded-xl border px-3 text-xs"
              style={{ borderColor: 'var(--portal-border)' }}
            >
              <span>Active (kill switch)</span>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="h-4 w-4 accent-[#C8A24A]"
              />
            </label>

            {formError && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] text-red-400">
                {formError}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="zari-btn-secondary min-h-[44px] flex-1 rounded-full border text-xs font-medium uppercase tracking-[0.12em]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="zari-btn-primary min-h-[44px] flex-1 rounded-full border text-xs font-semibold uppercase tracking-[0.12em] disabled:opacity-50"
              >
                {saving ? 'Saving...' : editingCode ? 'Save Changes' : 'Create Coupon'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

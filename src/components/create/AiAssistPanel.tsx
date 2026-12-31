'use client';

import { useState } from 'react';
import { Camera, ChevronDown, ChevronUp, Sparkles, Undo2, Wand2 } from 'lucide-react';
import { compressImageToWebP } from '@/lib/media/compressImage';
import type { ReligionCategory } from '@/types/invitation';
import type { LocaleCode } from '@/lib/i18n';

export interface ExtractedInviteData {
  hostNames?: string;
  headline?: string;
  greetingLine?: string;
  religion?: ReligionCategory;
  eventCategory?: string;
  language?: LocaleCode;
  subEvents?: Array<{
    title?: string;
    dateIso?: string;
    startTime?: string;
    venueName?: string;
    address?: string;
    dressCode?: string;
  }>;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const comma = result.indexOf(',');
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not encode image.'));
    reader.readAsDataURL(blob);
  });
}

interface PasteToFillDrawerProps {
  onApply: (data: ExtractedInviteData) => void;
}

/**
 * Step 2 optional AI Paste-to-Fill / Printed Card-to-Web drawer.
 * Only mounted when `appSettings.aiEnabled === true`.
 */
export function PasteToFillDrawer({ onApply }: PasteToFillDrawerProps) {
  const [open, setOpen] = useState(false);
  const [rawText, setRawText] = useState('');
  const [cardFile, setCardFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [appliedBanner, setAppliedBanner] = useState(false);

  async function handleExtract() {
    setErrorMsg('');
    if (!rawText.trim() && !cardFile) {
      setErrorMsg('Paste invitation text or choose a photo of a printed card.');
      return;
    }

    setLoading(true);
    try {
      let cardImageBase64: string | undefined;
      let cardImageMimeType: 'image/webp' | undefined;

      if (cardFile) {
        const webp = await compressImageToWebP(cardFile);
        cardImageBase64 = await blobToBase64(webp);
        cardImageMimeType = 'image/webp';
      }

      const res = await fetch('/api/ai/extract-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: rawText.trim() || undefined,
          cardImageBase64,
          cardImageMimeType,
        }),
      });
      const json = (await res.json()) as { data?: ExtractedInviteData; error?: string };
      if (!res.ok || !json.data) {
        setErrorMsg(
          json.error === 'AI_DISABLED'
            ? 'AI auto-fill is currently turned off by admin.'
            : (json.error ?? 'Could not extract details. Please fill the form manually.')
        );
        return;
      }

      onApply(json.data);
      setAppliedBanner(true);
      setOpen(false);
    } catch {
      setErrorMsg('Network issue — please fill details manually.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="rounded-xl border p-3.5"
      style={{ borderColor: 'var(--portal-accent)', backgroundColor: 'var(--portal-bg)' }}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[40px] w-full items-center justify-between gap-2 text-left text-xs font-medium"
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: 'var(--portal-accent)' }} />
          Paste WhatsApp Text or Scan Printed Card
        </span>
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>

      {appliedBanner && !open && (
        <p className="mt-2 rounded-lg border border-dashed px-3 py-2 text-[11px]" style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}>
          AI pre-filled — please review all names, greetings, dates, and venues.
        </p>
      )}

      {open && (
        <div className="mt-3 flex flex-col gap-3">
          <textarea
            rows={4}
            maxLength={3000}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste an existing WhatsApp invitation message here..."
            className="rounded-lg border px-3 py-2 text-xs"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--portal-surface)',
              color: 'var(--portal-ink)',
            }}
          />

          <label className="zari-btn-secondary inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.12em]">
            <Camera className="h-4 w-4" />
            {cardFile ? `Card Selected: ${cardFile.name.slice(0, 24)}` : 'Or Upload Printed Card Photo'}
            <input
              type="file"
              accept="image/jpeg,image/webp,image/png"
              onChange={(e) => setCardFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>

          {errorMsg && <p className="text-[11px] text-red-500">{errorMsg}</p>}

          <button
            type="button"
            disabled={loading}
            onClick={handleExtract}
            className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Extracting Details...' : 'Auto-Fill Details'}
          </button>
        </div>
      )}
    </div>
  );
}

interface VenueStylizerButtonProps {
  getIdToken: () => Promise<string | null>;
  onStylized: (dataUrl: string) => Promise<void>;
  hasUndo: boolean;
  onUndo: () => void;
}

/**
 * Step 3 optional AI Venue Watercolor Art Stylizer (badged Royal / Concierge).
 * Only mounted when `appSettings.aiStylizerEnabled === true`.
 */
export function VenueStylizerButton({
  getIdToken,
  onStylized,
  hasUndo,
  onUndo,
}: VenueStylizerButtonProps) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  async function handleFile(file?: File) {
    if (!file) return;
    setNote('');
    setBusy(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setNote('Please sign in first to use the watercolor stylizer.');
        return;
      }
      const compressed = await compressImageToWebP(file);
      const base64 = await blobToBase64(compressed);

      const res = await fetch('/api/ai/stylize-venue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          venueImageBase64: base64,
          venueImageMimeType: 'image/webp',
        }),
      });
      const json = (await res.json()) as {
        imageDataUrl?: string;
        unavailable?: boolean;
        error?: string;
      };
      if (json.unavailable) {
        setNote('Watercolor image generation is unavailable for this API key right now.');
        return;
      }
      if (!res.ok || !json.imageDataUrl) {
        setNote(json.error ?? 'Could not stylize photo right now.');
        return;
      }
      await onStylized(json.imageDataUrl);
      setNote('Watercolor header applied! Tap Undo anytime to revert.');
    } catch {
      setNote('Stylizer failed — your original photo is safe.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-dashed p-3.5"
      style={{ borderColor: 'var(--portal-accent)', backgroundColor: 'var(--portal-bg)' }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <Wand2 className="h-4 w-4" style={{ color: 'var(--portal-accent)' }} />
          Stylize Venue Photo (Watercolor)
        </span>
        <span
          className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]"
          style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
        >
          Royal / Concierge
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <label className="zari-btn-secondary inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]">
          <Wand2 className="h-3.5 w-3.5" />
          {busy ? 'Painting Watercolor...' : 'Choose Venue Photo'}
          <input
            type="file"
            accept="image/jpeg,image/webp,image/png"
            disabled={busy}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
        </label>

        {hasUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="zari-btn-secondary inline-flex min-h-[42px] items-center gap-1 rounded-full border px-3 text-[11px] font-medium"
          >
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
        )}
      </div>

      {note && (
        <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
          {note}
        </p>
      )}
    </div>
  );
}

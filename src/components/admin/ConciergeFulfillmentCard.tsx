'use client';

import { useState } from 'react';
import { Check, MessageCircle, Mic, Minus, Plus, Save, Upload } from 'lucide-react';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import type { ConciergeStatus } from '@/types/invitation';
import { getFirebaseStorage } from '@/lib/firebase/client';
import { toUserErrorMessage } from '@/lib/utils/error-message';

export interface AdminConciergeRow {
  id: string;
  clientName: string;
  whatsapp: string;
  eventDetails: string;
  assignedTheme?: string;
  status: ConciergeStatus;
  revisionsUsed?: number;
  slug?: string;
  voiceNoteUrl?: string;
  customMonogram?: string;
  customMonogramUrl?: string;
  createdAt?: string;
}

const STUDIO_PIPELINE: Array<{ id: ConciergeStatus; label: string }> = [
  { id: 'brief_received', label: 'Brief Received' },
  { id: 'in_styling', label: 'In Styling' },
  { id: 'review_sent', label: 'Review Sent' },
  { id: 'approved_live', label: 'Approved Live' },
];

const ALLOWED_AUDIO_EXTS = new Set(['mp3', 'm4a', 'webm', 'wav']);
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;

interface ConciergeFulfillmentCardProps {
  row: AdminConciergeRow;
  busy: boolean;
  onPatch: (
    orderId: string,
    patch: {
      status?: ConciergeStatus;
      revisionsUsed?: number;
      slug?: string;
      voiceNoteUrl?: string;
      customMonogram?: string;
      customMonogramUrl?: string;
    }
  ) => Promise<void>;
}

export function ConciergeFulfillmentCard({
  row,
  busy,
  onPatch,
}: ConciergeFulfillmentCardProps) {
  const waDigits = row.whatsapp.replace(/[^0-9]/g, '');
  const [slugInput, setSlugInput] = useState(row.slug ?? '');
  const [voiceUrl, setVoiceUrl] = useState(row.voiceNoteUrl ?? '');
  const [monogram, setMonogram] = useState(row.customMonogram ?? '');
  const [monogramUrl, setMonogramUrl] = useState(row.customMonogramUrl ?? '');
  const [revisions, setRevisions] = useState(row.revisionsUsed ?? 0);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [localMsg, setLocalMsg] = useState('');
  const [localErr, setLocalErr] = useState('');
  const [expanded, setExpanded] = useState(false);

  const normalizedStatus: ConciergeStatus =
    row.status === 'new'
      ? 'brief_received'
      : row.status === 'in_progress'
        ? 'in_styling'
        : row.status === 'delivered'
          ? 'approved_live'
          : row.status;

  async function handleAudioUpload(file: File | undefined) {
    if (!file) return;
    setLocalErr('');
    setLocalMsg('');
    const cleanSlug = slugInput.trim().toLowerCase();
    if (!/^[a-z0-9-]{3,48}$/.test(cleanSlug)) {
      setLocalErr('Enter a valid target invitation slug (3–48 lowercase letters, numbers, hyphens) first.');
      return;
    }
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_AUDIO_EXTS.has(ext) && !file.type.startsWith('audio/')) {
      setLocalErr('Only MP3, M4A, WebM, or WAV audio files are supported.');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setLocalErr('Audio file exceeds the 3MB limit. Please compress and try again.');
      return;
    }
    const storage = getFirebaseStorage();
    if (!storage) {
      setLocalErr('Firebase Storage is not configured.');
      return;
    }
    const safeExt = ALLOWED_AUDIO_EXTS.has(ext) ? ext : 'mp3';
    setUploadingAudio(true);
    try {
      const storageRef = ref(storage, `invitations/${cleanSlug}/voice-note.${safeExt}`);
      await uploadBytes(storageRef, file, { contentType: file.type || `audio/${safeExt}` });
      const url = await getDownloadURL(storageRef);
      setVoiceUrl(url);
      setLocalMsg(`Uploaded voice note (${Math.round(file.size / 1024)} KB). Click Save to attach.`);
    } catch (err) {
      setLocalErr(toUserErrorMessage(err, 'Audio upload failed.'));
    } finally {
      setUploadingAudio(false);
    }
  }

  async function handleSaveAssets() {
    setLocalErr('');
    setLocalMsg('');
    const cleanSlug = slugInput.trim().toLowerCase();
    try {
      await onPatch(row.id, {
        slug: cleanSlug || undefined,
        revisionsUsed: revisions,
        voiceNoteUrl: voiceUrl.trim(),
        customMonogram: monogram.trim(),
        customMonogramUrl: monogramUrl.trim(),
      });
      setLocalMsg('Fulfillment assets saved.');
      window.setTimeout(() => setLocalMsg(''), 3000);
    } catch (err) {
      setLocalErr(toUserErrorMessage(err, 'Failed to save fulfillment assets.'));
    }
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border p-4"
      style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
    >
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif text-lg font-medium">{row.clientName}</span>
            <span
              className="rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em]"
              style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
            >
              Revisions {revisions} / 2
            </span>
            {slugInput && (
              <span className="rounded-full bg-[#C8A24A]/15 px-2 py-0.5 font-mono text-[10px] text-[#F2D88F]">
                /i/{slugInput}
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
            {row.eventDetails}
          </p>
          <p className="text-[11px]" style={{ color: 'var(--portal-accent-strong)' }}>
            Theme: {row.assignedTheme || 'Unassigned'} · WhatsApp: {row.whatsapp}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={`https://wa.me/${waDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1F8A4C] px-3.5 text-[11px] font-semibold text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setExpanded((p) => !p)}
            className="zari-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.12em]"
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{expanded ? 'Hide Studio' : 'Attach Assets'}</span>
          </button>
        </div>
      </div>

      {/* Studio Fulfillment Status Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1" role="group" aria-label="Studio status">
        {STUDIO_PIPELINE.map((stage) => {
          const active = normalizedStatus === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              disabled={busy}
              onClick={() => void onPatch(row.id, { status: stage.id })}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors disabled:opacity-50"
              style={{
                borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                backgroundColor: active ? '#C8A24A' : 'transparent',
                color: active ? '#0B0B0C' : 'var(--portal-ink-muted)',
              }}
            >
              {active && <Check className="h-3 w-3" aria-hidden="true" />}
              <span>{stage.label}</span>
            </button>
          );
        })}

        <div
          className="ms-auto flex items-center gap-1 rounded-full border px-2 py-1"
          style={{ borderColor: 'var(--portal-border)' }}
        >
          <span className="pe-1 text-[9px] uppercase tracking-[0.12em]" style={{ color: 'var(--portal-ink-muted)' }}>
            Rev
          </span>
          <button
            type="button"
            disabled={busy || revisions <= 0}
            aria-label="Decrease revisions used"
            onClick={() => {
              const next = Math.max(0, revisions - 1);
              setRevisions(next);
              void onPatch(row.id, { revisionsUsed: next });
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 disabled:opacity-40"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-8 text-center text-[11px] font-semibold tabular-nums">
            {revisions}/2
          </span>
          <button
            type="button"
            disabled={busy || revisions >= 10}
            aria-label="Increase revisions used"
            onClick={() => {
              const next = Math.min(10, revisions + 1);
              setRevisions(next);
              void onPatch(row.id, { revisionsUsed: next });
            }}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 disabled:opacity-40"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Expandable Studio Asset Attachment Drawer */}
      {expanded && (
        <div
          className="mt-1 flex flex-col gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Linked Invitation Slug
              </span>
              <input
                type="text"
                value={slugInput}
                onChange={(e) => setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="e.g. rhea-kabir-2027"
                className="min-h-[40px] rounded-lg border px-3 font-mono text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
              />
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                Custom Monogram (2–4 chars)
              </span>
              <input
                type="text"
                maxLength={8}
                value={monogram}
                onChange={(e) => setMonogram(e.target.value)}
                placeholder="e.g. R&K"
                className="min-h-[40px] rounded-lg border px-3 text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
              Custom Crest SVG/PNG URL (https://)
            </span>
            <input
              type="url"
              value={monogramUrl}
              onChange={(e) => setMonogramUrl(e.target.value)}
              placeholder="https://firebasestorage.googleapis.com/..."
              className="min-h-[40px] rounded-lg border px-3 text-xs"
              style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs">
            <span className="text-[10px] uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
              Voice Welcome Note URL (MP3 / M4A / WebM / WAV, max 3MB)
            </span>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={voiceUrl}
                onChange={(e) => setVoiceUrl(e.target.value)}
                placeholder="https://... or upload audio"
                className="min-h-[40px] flex-1 rounded-lg border px-3 text-xs"
                style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-surface)', color: 'var(--portal-ink)' }}
              />
              <label className="zari-btn-secondary inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploadingAudio ? 'Uploading...' : 'Upload Audio'}</span>
                <input
                  type="file"
                  accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/webm,audio/wav,.mp3,.m4a,.webm,.wav"
                  disabled={uploadingAudio}
                  onChange={(e) => void handleAudioUpload(e.target.files?.[0])}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {localMsg && <p className="text-[11px] text-emerald-400">{localMsg}</p>}
          {localErr && <p className="text-[11px] text-red-400">{localErr}</p>}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={busy || uploadingAudio}
              onClick={() => void handleSaveAssets()}
              className="zari-btn-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save &amp; Sync to Invite</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

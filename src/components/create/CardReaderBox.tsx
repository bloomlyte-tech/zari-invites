'use client';

import { useRef, useState } from 'react';
import { z } from 'zod';
import { Check, ClipboardPaste, Copy, ExternalLink, FileJson, FileUp, Sparkles, Trash2, Upload, X } from 'lucide-react';
import { ZariLoader } from '@/components/brand/ZariLoader';
import { sanitizeAiJsonInput } from '@/lib/utils/sanitizeAiJson';

export interface ParsedCardData {
  brideName?: string;
  groomName?: string;
  eventType?: string;
  headline?: string;
  city?: string;
  timezone?: string;
  venue?: string;
  date?: string;
  time?: string;
  scratchNote?: string;
  rsvpNote?: string;
  events?: Array<{
    title?: string;
    date?: string;
    time?: string;
    venueName?: string;
    venue?: string;
    address?: string;
    dressCode?: string;
  }>;
  needsReview?: string[];
}

const optStr = (max: number) =>
  z.preprocess(
    (v) => (v === null || v === undefined ? '' : String(v).trim()),
    z.string().max(max)
  );

const ImportJsonSchema = z.object({
  brideName: optStr(100).optional().default(''),
  groomName: optStr(100).optional().default(''),
  eventType: optStr(80).optional().default(''),
  headline: optStr(240).optional().default(''),
  city: optStr(120).optional().default(''),
  timezone: optStr(64).optional().default(''),
  venue: optStr(180).optional().default(''),
  date: optStr(40).optional().default(''),
  time: optStr(24).optional().default(''),
  scratchNote: optStr(180).optional().default(''),
  rsvpNote: optStr(240).optional().default(''),
  events: z
    .array(
      z.object({
        title: optStr(120).catch('').optional().default(''),
        date: optStr(40).catch('').optional().default(''),
        time: optStr(24).catch('').optional().default(''),
        venueName: optStr(180).catch('').optional().default(''),
        venue: optStr(180).catch('').optional().default(''),
        address: optStr(300).catch('').optional().default(''),
        dressCode: optStr(120).catch('').optional().default(''),
      })
    )
    .max(12)
    .catch([])
    .optional()
    .default([]),
  needsReview: z.array(optStr(64)).max(20).catch([]).optional().default([]),
});

const EXTERNAL_AI_PROMPT = `Inspect the uploaded wedding / celebration invitation card photo(s) and output ONLY valid JSON (no markdown, no explanation) matching this exact schema:
{
  "brideName": "",
  "groomName": "",
  "headline": "",
  "city": "",
  "timezone": "Asia/Kolkata",
  "events": [
    {
      "title": "",
      "date": "YYYY-MM-DD",
      "time": "HH:MM",
      "venueName": "",
      "address": "",
      "dressCode": ""
    }
  ],
  "scratchNote": "",
  "rsvpNote": "",
  "needsReview": []
}
Pay extra attention to ornate/cursive names (distinguish t/f, r/n, i/l, a/o carefully). If any printed field is faint or ambiguous, add its key name (e.g. 'brideName', 'groomName', 'events[0].venueName') to 'needsReview'. Use "" for any field not clearly printed. Do not invent verses or missing facts.`;

const EXTERNAL_APPS = [
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app' },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
] as const;

const MAX_FILES = 3;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

interface CardReaderBoxProps {
  aiScannerEnabled?: boolean;
  controlledMode?: 'scan' | 'json';
  hideModeTabs?: boolean;
  inviteSlug?: string;
  getIdToken: () => Promise<string | null>;
  onSignInPrompt: () => Promise<void>;
  onApply: (data: ParsedCardData) => void;
}

interface QueuedFile {
  id: string;
  file: File;
  previewUrl: string | null;
}

async function compressImageForVercel(file: File): Promise<File> {
  if (file.type === 'application/pdf') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    // Fill white background before JPEG encoding so transparent PNGs never turn black
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.78)
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
      type: 'image/jpeg',
    });
  } catch {
    return file;
  }
}

function stripMarkdownFences(raw: string): string {
  return sanitizeAiJsonInput(raw);
}

/**
 * CR-38A + CR-38B:
 * - Tab 1: Multi-image AI Card Scanner (up to 3 × 5MB, client-compressed under Vercel body limit, admin kill switch aware)
 * - Tab 2: Zero-API "Import JSON (Use Any AI App)" with 1-click prompt copy, Gemini/ChatGPT/Claude launchers, paste/upload JSON, Zod validation & preview.
 */
export function CardReaderBox({
  aiScannerEnabled = true,
  controlledMode,
  hideModeTabs = false,
  inviteSlug,
  getIdToken,
  onSignInPrompt,
  onApply,
}: CardReaderBoxProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [internalMode, setInternalMode] = useState<'scan' | 'json'>(aiScannerEnabled ? 'scan' : 'json');
  const mode = controlledMode ?? internalMode;
  const setMode = setInternalMode;
  const [queued, setQueued] = useState<QueuedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [extracted, setExtracted] = useState<ParsedCardData | null>(null);
  const [jsonText, setJsonText] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleSelectFiles = (list: FileList | null) => {
    if (!list) return;
    setErrorMsg('');
    const next: QueuedFile[] = [...queued];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_FILES) {
        setErrorMsg(`You can attach up to ${MAX_FILES} card files per scan.`);
        break;
      }
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setErrorMsg('Only JPG, PNG, WebP, or PDF files are supported.');
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setErrorMsg(`"${file.name}" exceeds the 5MB limit.`);
        continue;
      }
      next.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
        previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      });
    }
    setQueued(next);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (id: string) => {
    setQueued((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  async function scanQueuedFiles() {
    if (queued.length === 0) return;
    setErrorMsg('');
    setNeedsSignIn(false);
    setExtracted(null);

    const token = await getIdToken();
    if (!token) {
      setNeedsSignIn(true);
      setErrorMsg('Please sign in to scan printed invitation cards.');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      if (inviteSlug && /^[a-z0-9-]{3,48}$/.test(inviteSlug)) {
        fd.append('slug', inviteSlug);
      }
      for (const item of queued) {
        const ready = await compressImageForVercel(item.file);
        fd.append('files', ready);
      }

      const res = await fetch('/api/parse-card', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const rawText = await res.text();
      let json: { data?: ParsedCardData; error?: string; message?: string } = {};
      try {
        json = JSON.parse(rawText) as {
          data?: ParsedCardData;
          error?: string;
          message?: string;
        };
      } catch {
        // Non-JSON response (e.g. Vercel 413 payload error or 504 timeout HTML/text)
      }
      if (res.status === 401) {
        setNeedsSignIn(true);
        setErrorMsg(json.error ?? 'Session expired (HTTP 401). Please sign in to scan cards.');
        return;
      }
      if (res.status === 413) {
        setErrorMsg(
          json.error ?? 'Upload too large (HTTP 413). Attach fewer pages or use "Import JSON".'
        );
        return;
      }
      if (res.status === 504) {
        setErrorMsg('Card scan timed out (HTTP 504). Try 1–2 pages or use "Import JSON".');
        return;
      }
      if (!res.ok || !json.data) {
        setErrorMsg(
          json.message ??
            json.error ??
            `Card scan failed (HTTP ${res.status}). Try "Import JSON" right beside this tab.`
        );
        return;
      }
      setExtracted(json.data);
    } catch (err) {
      console.error('[CardReaderBox] /api/parse-card request error:', err);
      const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
      setErrorMsg(
        `Could not reach /api/parse-card${detail}. Check connection or use "Import JSON" right beside this tab.`
      );
    } finally {
      setLoading(false);
    }
  }

  const copyAiPrompt = async () => {
    try {
      await navigator.clipboard.writeText(EXTERNAL_AI_PROMPT);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2400);
    } catch {
      setErrorMsg('Clipboard blocked — please copy the prompt manually.');
    }
  };

  const parseExternalJson = (rawInput: string) => {
    setErrorMsg('');
    setExtracted(null);
    const cleaned = stripMarkdownFences(rawInput);
    if (!cleaned) return;
    let obj: unknown;
    try {
      obj = JSON.parse(cleaned);
    } catch {
      setErrorMsg('Invalid JSON syntax. Paste the JSON block returned by Gemini / ChatGPT / Claude.');
      return;
    }
    const parsed = ImportJsonSchema.safeParse(obj);
    if (!parsed.success) {
      setErrorMsg(`JSON schema mismatch: ${parsed.error.issues[0]?.message ?? 'check fields'}`);
      return;
    }
    setExtracted(parsed.data);
  };

  const summaryChips: string[] = [];
  if (extracted) {
    if (extracted.brideName) summaryChips.push(`Bride: ${extracted.brideName}`);
    if (extracted.groomName) summaryChips.push(`Groom: ${extracted.groomName}`);
    if (extracted.city) summaryChips.push(extracted.city);
    if (extracted.timezone) summaryChips.push(extracted.timezone);
    if (extracted.events && extracted.events.length > 0) {
      summaryChips.push(`${extracted.events.length} event(s)`);
    }
  }

  return (
    <div
      className="flex flex-col gap-3 rounded-xl border p-3"
      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-surface)' }}
    >
      {/* Mode Switcher Tabs (hidden when parent supplies slim Auto-Fill selector) */}
      {!hideModeTabs && (
      <div
        className="grid grid-cols-2 gap-1.5 rounded-xl border p-1"
        style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-canvas)' }}
      >
        <button
          type="button"
          onClick={() => {
            setMode('scan');
            setErrorMsg('');
          }}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
            mode === 'scan'
              ? 'bg-[#C8A24A] text-[#0B0B0C]'
              : 'text-[var(--text-secondary)] hover:text-[var(--portal-accent-strong)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>AI Card Scan</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('json');
            setErrorMsg('');
          }}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg px-2 text-[9.5px] font-semibold uppercase leading-tight tracking-[0.05em] transition-colors sm:text-[10px] ${
            mode === 'json'
              ? 'bg-[#C8A24A] text-[#0B0B0C]'
              : 'text-[var(--text-secondary)] hover:text-[var(--portal-accent-strong)]'
          }`}
        >
          <FileJson className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="text-center">External AI / Paste JSON</span>
        </button>
      </div>
      )}

      {/* CR-40: Inline-Editable Extracted Preview w/ cursive accuracy warning & needsReview rings */}
      {extracted ? (
        <div
          className="flex flex-col gap-3 rounded-xl border p-3.5"
          style={{ borderColor: 'var(--accent-gold)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent-strong)' }}>
              Extracted Preview
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-300/90">
              Please double-check cursive names, spellings &amp; dates.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
              <span>Bride Name</span>
              <input
                type="text"
                value={extracted.brideName ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setExtracted((prev) =>
                    prev
                      ? {
                          ...prev,
                          brideName: val,
                          needsReview: (prev.needsReview ?? []).filter((k) => k !== 'brideName'),
                        }
                      : prev
                  );
                }}
                className={`min-h-[38px] rounded-lg border px-2.5 text-xs normal-case tracking-normal ${
                  (extracted.needsReview ?? []).includes('brideName')
                    ? 'border-amber-500 ring-1 ring-amber-400/60'
                    : 'border-[var(--portal-border)]'
                }`}
                style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] uppercase tracking-[0.12em]" style={{ color: 'var(--text-secondary)' }}>
              <span>Groom Name</span>
              <input
                type="text"
                value={extracted.groomName ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setExtracted((prev) =>
                    prev
                      ? {
                          ...prev,
                          groomName: val,
                          needsReview: (prev.needsReview ?? []).filter((k) => k !== 'groomName'),
                        }
                      : prev
                  );
                }}
                className={`min-h-[38px] rounded-lg border px-2.5 text-xs normal-case tracking-normal ${
                  (extracted.needsReview ?? []).includes('groomName')
                    ? 'border-amber-500 ring-1 ring-amber-400/60'
                    : 'border-[var(--portal-border)]'
                }`}
                style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
              />
            </label>
          </div>

          {extracted.events && extracted.events.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {extracted.events.map((ev, idx) => {
                const flagged = (extracted.needsReview ?? []).some((k) => k.startsWith(`events[${idx}]`));
                return (
                  <div
                    key={idx}
                    className={`grid grid-cols-12 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                      flagged ? 'border-amber-500 ring-1 ring-amber-400/50' : 'border-[var(--portal-border)]'
                    }`}
                    style={{ backgroundColor: 'var(--bg-canvas)' }}
                  >
                    <span className="col-span-6 truncate" style={{ color: 'var(--text-primary)' }}>
                      {ev.title || `Event ${idx + 1}`}
                    </span>
                    <input
                      type="text"
                      value={ev.date ?? ''}
                      placeholder="YYYY-MM-DD"
                      onChange={(e) => {
                        const val = e.target.value;
                        setExtracted((prev) => {
                          if (!prev || !prev.events) return prev;
                          const copy = [...prev.events];
                          copy[idx] = { ...copy[idx], date: val };
                          return {
                            ...prev,
                            events: copy,
                            needsReview: (prev.needsReview ?? []).filter((k) => !k.startsWith(`events[${idx}]`)),
                          };
                        });
                      }}
                      className="col-span-6 min-h-[30px] rounded border px-2 font-mono text-[10px]"
                      style={{
                        borderColor: 'var(--portal-border)',
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--portal-accent-strong)',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {summaryChips.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {summaryChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border px-2.5 py-0.5 text-[10px]"
                  style={{
                    borderColor: 'var(--portal-border)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onApply(extracted);
                setExtracted(null);
                setQueued([]);
                setJsonText('');
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Apply All Details
            </button>
            <button
              type="button"
              onClick={() => setExtracted(null)}
              className="inline-flex min-h-[42px] items-center gap-1 rounded-full border px-4 text-[10px] uppercase tracking-[0.14em]"
              style={{ borderColor: 'var(--portal-border)', color: 'var(--text-secondary)' }}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Dismiss
            </button>
          </div>
        </div>
      ) : mode === 'scan' ? (
        !aiScannerEnabled ? (
          <div
            className="rounded-xl border p-4 text-center text-xs"
            style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
          >
            <p className="font-medium" style={{ color: 'var(--portal-accent-strong)' }}>AI Card Scanner is currently paused</p>
            <p className="mt-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              Use the free <strong>External AI / Paste JSON</strong> tab to extract your card with Gemini, ChatGPT, or Claude with 100% accuracy.
            </p>
            <button
              type="button"
              onClick={() => setMode('json')}
              className="mt-3 inline-flex min-h-[38px] items-center rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
            >
              Switch to External AI →
            </button>
          </div>
        ) : loading ? (
          <div
            className="flex items-center justify-center rounded-xl border py-5"
            style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-canvas)' }}
          >
            <ZariLoader size="sm" label={`Scanning ${queued.length} card page(s)...`} />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {queued.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {queued.map((item) => (
                  <div
                    key={item.id}
                    className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border"
                    style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--bg-canvas)' }}
                  >
                    {item.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="px-2 text-center text-[10px]" style={{ color: 'var(--portal-accent-strong)' }}>PDF</span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/80 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {queued.length < MAX_FILES && (
              <label
                className="flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-3 text-center transition-colors hover:border-[#C8A24A]"
                style={{
                  borderColor: 'var(--accent-gold)',
                  backgroundColor: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-medium">
                  <FileUp className="h-4 w-4 text-[#C8A24A]" aria-hidden="true" />
                  <span>Add Card Page ({queued.length}/{MAX_FILES})</span>
                </div>
                <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  JPG, PNG, WebP, or PDF · max 5MB each
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => handleSelectFiles(e.target.files)}
                  className="hidden"
                />
              </label>
            )}

            {queued.length > 0 && (
              <button
                type="button"
                onClick={() => void scanQueuedFiles()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#C8A24A] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Scan {queued.length} Card Page{queued.length > 1 ? 's' : ''}
              </button>
            )}
          </div>
        )
      ) : (
        /* CR-38B: Zero-API External AI → JSON Import Flow */
        <div className="flex flex-col gap-3">
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Upload your card photo(s) in any AI app, paste our prompt, then paste or upload the JSON reply below.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void copyAiPrompt()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B0B0C]"
            >
              {copiedPrompt ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedPrompt ? 'Copied Prompt!' : 'Copy AI Prompt'}
            </button>
            {EXTERNAL_APPS.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 text-[10px] font-medium uppercase tracking-[0.1em] hover:border-[#C8A24A]"
                style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-accent-strong)' }}
              >
                {app.name}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent-strong)' }}>
              JSON Reply
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={async () => {
                  setErrorMsg('');
                  try {
                    const clip = await navigator.clipboard.readText();
                    if (!clip.trim()) {
                      setErrorMsg('Clipboard is empty — copy the JSON reply first.');
                      return;
                    }
                    setJsonText(clip);
                    parseExternalJson(clip);
                  } catch {
                    setErrorMsg('Clipboard read blocked — tap inside the box and paste manually.');
                  }
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] hover:bg-[#C8A24A]/15"
                style={{ borderColor: 'var(--accent-gold)', color: 'var(--portal-accent-strong)' }}
              >
                <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
                Paste
              </button>
              <button
                type="button"
                onClick={() => {
                  setJsonText('');
                  setExtracted(null);
                  setErrorMsg('');
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 text-[10px] uppercase tracking-[0.1em]"
                style={{ borderColor: 'var(--portal-border)', color: 'var(--text-secondary)' }}
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder='Paste JSON reply here (e.g. { "brideName": "...", "events": [...] })'
            className="w-full rounded-xl border p-3 font-mono text-[11px] placeholder:opacity-55 focus:border-[#C8A24A] focus:outline-none"
            style={{
              borderColor: 'var(--portal-border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => parseExternalJson(jsonText)}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
            >
              <Check className="h-3.5 w-3.5" />
              Preview Extracted JSON
            </button>
            <label
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[10px] font-medium uppercase tracking-[0.12em]"
              style={{ borderColor: 'var(--portal-border)', color: 'var(--portal-accent-strong)' }}
            >
              <Upload className="h-3.5 w-3.5" />
              .json
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const text = await f.text();
                  setJsonText(text);
                  parseExternalJson(text);
                  if (jsonInputRef.current) jsonInputRef.current.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-[11px] text-red-700 dark:text-red-300">
          <span>{errorMsg}</span>
          {needsSignIn && (
            <button
              type="button"
              onClick={() => void onSignInPrompt()}
              className="rounded-full border border-[#C8A24A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={{ color: 'var(--portal-accent-strong)' }}
            >
              Sign In
            </button>
          )}
        </div>
      )}
    </div>
  );
}

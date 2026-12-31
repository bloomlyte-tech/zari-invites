'use client';

import { useRef, useState } from 'react';
import { Check, FileUp, Sparkles, X } from 'lucide-react';
import { ZariLoader } from '@/components/brand/ZariLoader';

export interface ParsedCardData {
  brideName?: string;
  groomName?: string;
  eventType?: string;
  headline?: string;
  city?: string;
  venue?: string;
  date?: string;
  time?: string;
  events?: Array<{
    title?: string;
    date?: string;
    time?: string;
    venue?: string;
  }>;
}

interface CardReaderBoxProps {
  getIdToken: () => Promise<string | null>;
  onSignInPrompt: () => Promise<void>;
  onApply: (data: ParsedCardData) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

/**
 * 5MB Printed Marriage Card AI Reader Dropzone (CR-20).
 * Validates JPG/PNG/WebP/PDF <= 5MB client-side + server-side via `/api/parse-card`.
 * Never silently overwrites existing user edits — shows Review chips + Apply / Dismiss.
 */
export function CardReaderBox({ getIdToken, onSignInPrompt, onApply }: CardReaderBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [extracted, setExtracted] = useState<ParsedCardData | null>(null);
  const [fileName, setFileName] = useState('');

  async function processFile(file: File | undefined) {
    if (!file) return;
    setErrorMsg('');
    setNeedsSignIn(false);
    setExtracted(null);

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setErrorMsg('Please select a JPG, PNG, WebP, or PDF file.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('File exceeds 5MB limit. Please choose a smaller card image or PDF.');
      return;
    }

    setFileName(file.name);
    const token = await getIdToken();
    if (!token) {
      setNeedsSignIn(true);
      setErrorMsg('Please sign in to scan a printed invitation card.');
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);

      const res = await fetch('/api/parse-card', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      const json = (await res.json()) as { data?: ParsedCardData; error?: string };
      if (res.status === 401) {
        setNeedsSignIn(true);
        setErrorMsg(json.error ?? 'Please sign in to use the card reader.');
        return;
      }
      if (!res.ok || !json.data) {
        setErrorMsg(json.error ?? 'Could not read card details. Please enter them manually.');
        return;
      }

      setExtracted(json.data);
    } catch {
      setErrorMsg('Network issue while reading card. Please fill details manually.');
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  const summaryChips: string[] = [];
  if (extracted) {
    if (extracted.brideName) summaryChips.push(`Bride: ${extracted.brideName}`);
    if (extracted.groomName) summaryChips.push(`Groom: ${extracted.groomName}`);
    if (extracted.eventType) summaryChips.push(extracted.eventType);
    if (extracted.date) summaryChips.push(extracted.date);
    if (extracted.city) summaryChips.push(extracted.city);
    if (extracted.venue) summaryChips.push(extracted.venue);
    if (extracted.events && extracted.events.length > 0) {
      summaryChips.push(`${extracted.events.length} event(s)`);
    }
  }

  return (
    <div className="rounded-2xl border border-[#C8A24A]/45 bg-[#121110] p-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />
            <span className="text-xs font-medium text-[#F2D88F]">
              Read Details from Your Printed Card (Optional)
            </span>
          </div>
          <span className="text-[10px] uppercase tracking-[0.12em] text-[#FAF6F0]/55">
            Max 5MB
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-[#C8A24A]/25 bg-[#0B0B0C] py-5">
            <ZariLoader size="sm" label="Reading card details..." />
          </div>
        ) : extracted ? (
          <div className="flex flex-col gap-3 rounded-xl border border-[#C8A24A]/40 bg-[#0B0B0C] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2D88F]">
                Review Extracted Details
              </span>
              <span className="truncate text-[10px] text-[#FAF6F0]/55">{fileName}</span>
            </div>

            {summaryChips.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {summaryChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-[#C8A24A]/35 bg-[#181714] px-2.5 py-1 text-[11px] text-[#FAF6F0]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#FAF6F0]/65">
                No clear fields detected — please fill the form below.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {summaryChips.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onApply(extracted);
                    setExtracted(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#C8A24A] px-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Apply to Form
                </button>
              )}
              <button
                type="button"
                onClick={() => setExtracted(null)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C8A24A]/35 px-4 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF6F0]/80"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Dismiss
              </button>
            </div>
          </div>
        ) : (
          <label className="flex min-h-[60px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#C8A24A]/45 bg-[#0B0B0C] px-4 py-3 text-center transition-colors hover:border-[#F2D88F]">
            <div className="flex items-center gap-2 text-xs font-medium text-[#FAF6F0]">
              <FileUp className="h-4 w-4 text-[#C8A24A]" aria-hidden="true" />
              <span>Upload Card Photo or PDF</span>
            </div>
            <span className="text-[10px] text-[#FAF6F0]/55">
              JPG, PNG, WebP, or PDF · up to 5MB
            </span>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => void processFile(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        )}

        {errorMsg && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-[11px] text-red-300">
            <span>{errorMsg}</span>
            {needsSignIn && (
              <button
                type="button"
                onClick={() => void onSignInPrompt()}
                className="rounded-full border border-[#C8A24A] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F2D88F]"
              >
                Sign In
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

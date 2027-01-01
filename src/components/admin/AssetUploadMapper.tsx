'use client';

import { useState, type ChangeEvent } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { Check, Upload } from 'lucide-react';
import { getFirebaseDb, getFirebaseStorage } from '@/lib/firebase/client';
import { THEME_REGISTRY } from '@/lib/themes/registry';
import { sanitizeSlug } from '@/lib/admin/asset-prompt-config';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { ShimmerButton } from '@/components/ui/ShimmerButton';

const LIBRARY_SLOTS = [
  'scenes',
  'florals',
  'seals',
  'ribbons',
  'frames',
  'papers',
  'tiles-borders',
] as const;

async function compressToWebpUnder150Kb(file: File): Promise<{ blob: Blob; previewUrl: string; sizeKb: number }> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1280;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable.');
  ctx.drawImage(bitmap, 0, 0, w, h);

  let q = 0.84;
  let blob: Blob | null = null;
  while (q >= 0.42) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', q));
    if (blob && blob.size <= 150 * 1024) break;
    q -= 0.08;
  }
  if (!blob) throw new Error('WebP compression failed.');
  return {
    blob,
    previewUrl: URL.createObjectURL(blob),
    sizeKb: Math.round(blob.size / 1024),
  };
}

interface AssetUploadMapperProps {
  defaultSlug: string;
  onSuccess: (msg: string) => void;
}

/**
 * CR-37E Step 5: Upload an externally generated PNG/JPG/WebP image,
 * compress client-side to <150KB WebP, upload to Firebase Storage `assets/custom/`,
 * and persist its mapping doc in Firestore `assetMappings`.
 */
export function AssetUploadMapper({ defaultSlug, onSuccess }: AssetUploadMapperProps) {
  const [targetType, setTargetType] = useState<'library' | 'template'>('template');
  const [librarySlot, setLibrarySlot] = useState<string>('scenes');
  const [templateId, setTemplateId] = useState<string>(THEME_REGISTRY[0]?.id ?? 'rajputana-jharokha');
  const [compressed, setCompressed] = useState<{ blob: Blob; previewUrl: string; sizeKb: number } | null>(null);
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedUrl, setSavedUrl] = useState('');

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setSavedUrl('');
    try {
      const result = await compressToWebpUnder150Kb(file);
      setCompressed(result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not process image.');
    }
  };

  const handleUploadAndMap = async () => {
    if (!compressed) {
      setErrorMsg('Choose an image first.');
      return;
    }
    const storage = getFirebaseStorage();
    const db = getFirebaseDb();
    if (!storage || !db) {
      setErrorMsg('Firebase Storage/Firestore not configured.');
      return;
    }

    setBusy(true);
    setErrorMsg('');
    try {
      const targetId = targetType === 'library' ? sanitizeSlug(defaultSlug || librarySlot) : templateId;
      const fileName = `${sanitizeSlug(targetId)}-${Date.now()}.webp`;
      const storageRef = ref(storage, `assets/custom/${fileName}`);
      await uploadBytes(storageRef, compressed.blob, { contentType: 'image/webp' });
      const imageUrl = await getDownloadURL(storageRef);

      const mappingId = `${targetType}-${sanitizeSlug(targetId)}`;
      await setDoc(doc(db, 'assetMappings', mappingId), {
        targetType,
        targetId,
        category: targetType === 'library' ? librarySlot : undefined,
        imageUrl,
        label: label.trim() || targetId,
        updatedAt: new Date().toISOString(),
      });

      setSavedUrl(imageUrl);
      onSuccess(`Uploaded (${compressed.sizeKb} KB WebP) & mapped to ${targetId}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed — check admin rules.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 3-Step Micro-Guide */}
      <ol className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-3" style={{ color: 'var(--portal-ink-muted)' }}>
        <li className="rounded-xl border p-2.5" style={{ borderColor: 'var(--portal-border)' }}>
          <strong className="block text-[#F2D88F]">1. Generate</strong>
          Paste prompt in Gemini / ChatGPT / Canva / Firefly / Ideogram &amp; download image.
        </li>
        <li className="rounded-xl border p-2.5" style={{ borderColor: 'var(--portal-border)' }}>
          <strong className="block text-[#F2D88F]">2. Compress</strong>
          Drop it below — auto-converted to lightweight <code>&lt;150KB</code> WebP in browser.
        </li>
        <li className="rounded-xl border p-2.5" style={{ borderColor: 'var(--portal-border)' }}>
          <strong className="block text-[#F2D88F]">3. Map &amp; Save</strong>
          Pick a library slot or any of the 44 templates &amp; save straight to Zari.
        </li>
      </ol>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
            Map Destination
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTargetType('template')}
              className="min-h-[42px] rounded-xl border text-xs font-medium"
              style={{
                borderColor: targetType === 'template' ? '#C8A24A' : 'var(--portal-border)',
                backgroundColor: targetType === 'template' ? '#0B0B0C' : 'transparent',
                color: targetType === 'template' ? '#F2D88F' : 'var(--portal-ink)',
              }}
            >
              Template Cover
            </button>
            <button
              type="button"
              onClick={() => setTargetType('library')}
              className="min-h-[42px] rounded-xl border text-xs font-medium"
              style={{
                borderColor: targetType === 'library' ? '#C8A24A' : 'var(--portal-border)',
                backgroundColor: targetType === 'library' ? '#0B0B0C' : 'transparent',
                color: targetType === 'library' ? '#F2D88F' : 'var(--portal-ink)',
              }}
            >
              Library Slot
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
            {targetType === 'library' ? 'Library Category' : 'Target Template (44)'}
          </span>
          {targetType === 'library' ? (
            <ZariSelect
              value={librarySlot}
              onChange={setLibrarySlot}
              ariaLabel="Library Category"
              options={LIBRARY_SLOTS.map((s) => ({ value: s, label: s }))}
            />
          ) : (
            <ZariSelect
              value={templateId}
              onChange={setTemplateId}
              ariaLabel="Target Template"
              options={THEME_REGISTRY.map((t) => ({
                value: t.id,
                label: t.name,
                sublabel: `${t.requiredTier.toUpperCase()} · ${t.tradition}`,
              }))}
            />
          )}
        </div>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C8A24A]/55 bg-[#0B0B0C]/60 px-4 py-6 text-center transition hover:border-[#F2D88F]">
        <Upload className="h-5 w-5 text-[#F2D88F]" aria-hidden="true" />
        <span className="text-xs font-medium text-[#FAF6F0]">
          {compressed ? `Ready: ${compressed.sizeKb} KB WebP (tap to replace)` : 'Tap or drop PNG / JPG / WebP'}
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFile} className="sr-only" />
      </label>

      {compressed && (
        <div className="flex items-center gap-3 rounded-xl border border-[#C8A24A]/35 bg-[#0B0B0C] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={compressed.previewUrl} alt="Compressed preview" className="h-20 w-14 rounded-lg object-cover" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-medium text-[#F2D88F]">WebP Preview · {compressed.sizeKb} KB</p>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Optional caption / label"
              className="mt-1.5 min-h-[36px] w-full rounded-lg border border-[#C8A24A]/30 bg-[#121110] px-2.5 text-xs text-[#FAF6F0]"
            />
          </div>
        </div>
      )}

      {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
      {savedUrl && (
        <p className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
          <Check className="h-3.5 w-3.5" /> Saved to Storage &amp; Firestore <code>assetMappings</code>.
        </p>
      )}

      <ShimmerButton
        type="button"
        disabled={busy || !compressed}
        onClick={() => void handleUploadAndMap()}
        className="min-h-[44px] w-full"
      >
        {busy ? 'Uploading & Mapping...' : 'Upload & Map Asset'}
      </ShimmerButton>
    </div>
  );
}

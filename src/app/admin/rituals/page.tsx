'use client';

import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react';
import Link from 'next/link';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  LogOut,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getFirebaseAuth, getFirebaseDb } from '@/lib/firebase/client';
import { sanitizeSlug } from '@/lib/admin/asset-prompt-config';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ZariSelect } from '@/components/ui/ZariSelect';
import { ShimmerButton } from '@/components/ui/ShimmerButton';

type RitualBaseType =
  | 'doors-split'
  | 'wax-seal-break'
  | 'silk-bow-untie'
  | 'tassel-pull'
  | 'envelope-glow'
  | 'curtain-part';

interface CustomRitualDoc {
  slug: string;
  name: string;
  baseType: RitualBaseType;
  gesture: string;
  hintLabel: string;
  accentColor: string;
  bgColor: string;
  durationSec: number;
  nonFigurative: boolean;
  tags: string[];
  updatedAt: string;
}

const BASE_ANIMATIONS: Array<{
  id: RitualBaseType;
  label: string;
  gesture: string;
  defaultHint: string;
}> = [
  { id: 'doors-split', label: 'Carved Doors Split', gesture: 'swipe-apart', defaultHint: 'Slide Apart or Tap to Open' },
  { id: 'wax-seal-break', label: 'Wax Seal Break', gesture: 'press-hold', defaultHint: 'Press & Hold or Tap to Break Seal' },
  { id: 'silk-bow-untie', label: 'Silk Bow Untie', gesture: 'swipe-horizontal', defaultHint: 'Swipe to Untie' },
  { id: 'tassel-pull', label: 'Hanging Tassel Pull', gesture: 'pull-down', defaultHint: 'Pull Down' },
  { id: 'envelope-glow', label: 'Envelope Seam Glow', gesture: 'tap-unseal', defaultHint: 'Tap to Unseal' },
  { id: 'curtain-part', label: 'Velvet Curtain Part', gesture: 'swipe-apart', defaultHint: 'Slide Apart or Tap to Open' },
];

export default function AdminRitualBuilderPage() {
  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );

  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [rituals, setRituals] = useState<CustomRitualDoc[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [baseType, setBaseType] = useState<RitualBaseType>('doors-split');
  const [hintLabel, setHintLabel] = useState('Slide Apart or Tap to Open');
  const [accentColor, setAccentColor] = useState('#C8A24A');
  const [bgColor, setBgColor] = useState('#3B0D19');
  const [durationSec, setDurationSec] = useState(1.2);
  const [tagsInput, setTagsInput] = useState('heritage, non-figurative');
  const [nonFigurative, setNonFigurative] = useState(true);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedMeta = BASE_ANIMATIONS.find((b) => b.id === baseType) ?? BASE_ANIMATIONS[0];

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setIsAdmin(null);
        setAuthResolved(true);
        return;
      }
      try {
        const token = await u.getIdTokenResult(true);
        setIsAdmin(token.claims.admin === true);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthResolved(true);
      }
    });
  }, []);

  const loadRituals = async () => {
    const db = getFirebaseDb();
    if (!db) return;
    try {
      const snap = await getDocs(collection(db, 'customRituals'));
      setRituals(snap.docs.map((d) => d.data() as CustomRitualDoc));
    } catch {
      // ignore read errors on initial empty collection
    }
  };

  useEffect(() => {
    if (isAdmin !== true) return;
    let active = true;
    const id = window.setTimeout(() => {
      if (active) void loadRituals();
    }, 0);
    return () => {
      active = false;
      window.clearTimeout(id);
    };
  }, [isAdmin]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setNotice('');
    setErrorMsg('');
    const db = getFirebaseDb();
    if (!db) {
      setErrorMsg('Firestore unavailable.');
      return;
    }
    const cleanSlug = sanitizeSlug(slug || name);
    if (!cleanSlug || cleanSlug.length < 3) {
      setErrorMsg('Please enter a valid slug (at least 3 lowercase characters).');
      return;
    }
    const tags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);

    const payload: CustomRitualDoc = {
      slug: cleanSlug,
      name: name.trim() || cleanSlug,
      baseType,
      gesture: selectedMeta.gesture,
      hintLabel: hintLabel.trim() || selectedMeta.defaultHint,
      accentColor,
      bgColor,
      durationSec: Math.min(2.0, Math.max(0.6, Number(durationSec) || 1.2)),
      nonFigurative,
      tags,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      await setDoc(doc(db, 'customRituals', cleanSlug), payload);
      setNotice(`Saved custom ritual "${payload.name}" — live inside /create.`);
      setName('');
      setSlug('');
      await loadRituals();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save custom ritual.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ritualSlug: string) => {
    const db = getFirebaseDb();
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'customRituals', ritualSlug));
      setRituals((prev) => prev.filter((r) => r.slug !== ritualSlug));
      setNotice(`Deleted ritual "${ritualSlug}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const triggerPreview = () => {
    setPreviewPlaying(false);
    window.setTimeout(() => setPreviewPlaying(true), 20);
    window.setTimeout(() => setPreviewPlaying(false), Math.round(durationSec * 1000) + 550);
  };

  const loading = authAvailable && !authResolved;

  return (
    <main className="min-h-[100dvh] bg-[#0B0B0C] px-4 py-6 pb-20 text-[#FAF6F0] sm:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <ZariBrandMark variant="compact" />
              <span className="font-serif text-lg font-medium tracking-[0.2em] text-[#F2D88F]">
                ZARI
              </span>
            </Link>
            <span className="rounded-full border border-[#C8A24A]/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2D88F]">
              Ritual Builder
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C8A24A]/40 px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-[#FAF6F0]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Admin
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => {
                  const auth = getFirebaseAuth();
                  if (auth) void signOut(auth);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C8A24A]/30 px-3 text-[11px]"
              >
                <LogOut className="h-3.5 w-3.5" /> Out
              </button>
            )}
          </div>
        </header>

        {loading && (
          <div className="rounded-2xl border border-[#C8A24A]/25 p-10 text-center text-xs">
            Checking credentials...
          </div>
        )}

        {!loading && !user && (
          <section className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-[#C8A24A]/35 bg-[#121110] p-8 text-center">
            <ShieldCheck className="h-10 w-10 text-[#C8A24A]" />
            <h1 className="font-serif text-3xl font-medium">Opening Ritual Builder</h1>
            <ShimmerButton
              type="button"
              onClick={() => {
                const auth = getFirebaseAuth();
                if (auth) void signInWithPopup(auth, new GoogleAuthProvider());
              }}
              className="min-h-[44px] w-full"
            >
              Sign in with Google
            </ShimmerButton>
          </section>
        )}

        {!loading && user && isAdmin === false && (
          <section className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border border-red-500/40 bg-[#121110] p-8 text-center">
            <ShieldAlert className="h-10 w-10 text-red-400" />
            <h1 className="font-serif text-2xl">Admin access required</h1>
          </section>
        )}

        {!loading && user && isAdmin === true && (
          <>
            {notice && (
              <div className="rounded-xl border border-[#C8A24A]/60 bg-[#161412] px-4 py-2.5 text-xs text-[#F2D88F]">
                {notice}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Builder Form */}
              <form
                onSubmit={handleSave}
                className="flex flex-col gap-4 rounded-2xl border border-[#C8A24A]/30 bg-[#121110] p-5 lg:col-span-7"
              >
                <h1 className="font-serif text-2xl font-medium text-[#F2D88F]">
                  Craft Custom Opening Ritual
                </h1>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Ritual Name</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (!slug) setSlug(sanitizeSlug(e.target.value));
                      }}
                      placeholder="e.g. Emerald Courtyard Doors"
                      className="min-h-[42px] rounded-xl border border-[#C8A24A]/30 bg-[#0B0B0C] px-3 text-xs"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Slug</span>
                    <input
                      type="text"
                      required
                      maxLength={48}
                      value={slug}
                      onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
                      placeholder="emerald-courtyard-doors"
                      className="min-h-[42px] rounded-xl border border-[#C8A24A]/30 bg-[#0B0B0C] px-3 font-mono text-xs"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Base Animation</span>
                    <ZariSelect
                      value={baseType}
                      onChange={(v) => {
                        const next = v as RitualBaseType;
                        setBaseType(next);
                        const meta = BASE_ANIMATIONS.find((b) => b.id === next);
                        if (meta) setHintLabel(meta.defaultHint);
                      }}
                      ariaLabel="Base Animation"
                      options={BASE_ANIMATIONS.map((b) => ({
                        value: b.id,
                        label: b.label,
                        sublabel: `Gesture: ${b.gesture}`,
                      }))}
                    />
                  </div>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">
                      Trigger Gesture (Auto-Matched)
                    </span>
                    <input
                      type="text"
                      readOnly
                      value={selectedMeta.gesture}
                      className="min-h-[42px] rounded-xl border border-[#C8A24A]/20 bg-[#171614] px-3 font-mono text-xs text-[#F2D88F]"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Hint Label</span>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={hintLabel}
                    onChange={(e) => setHintLabel(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-[#C8A24A]/30 bg-[#0B0B0C] px-3 text-xs"
                  />
                </label>

                <div className="grid grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Accent</span>
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-10 w-full cursor-pointer rounded-lg border border-[#C8A24A]/30 bg-[#0B0B0C]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">Background</span>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="h-10 w-full cursor-pointer rounded-lg border border-[#C8A24A]/30 bg-[#0B0B0C]"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">
                      Duration ({durationSec}s)
                    </span>
                    <input
                      type="range"
                      min={0.6}
                      max={2.0}
                      step={0.1}
                      value={durationSec}
                      onChange={(e) => setDurationSec(Number(e.target.value))}
                      className="mt-2 accent-[#C8A24A]"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-xs">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#FAF6F0]/65">
                    Cultural Tags (comma separated)
                  </span>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-[#C8A24A]/30 bg-[#0B0B0C] px-3 text-xs"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={nonFigurative}
                    onChange={(e) => setNonFigurative(e.target.checked)}
                    className="h-4 w-4 accent-[#C8A24A]"
                  />
                  <span>Strictly non-figurative (safe for Islamic themes)</span>
                </label>

                <div className="flex flex-wrap gap-2 pt-2">
                  <ShimmerButton type="submit" disabled={saving} className="min-h-[44px] flex-1">
                    {saving ? 'Saving...' : 'Save Custom Ritual'}
                  </ShimmerButton>
                  <button
                    type="button"
                    onClick={triggerPreview}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C8A24A]/50 px-5 text-xs font-medium text-[#F2D88F]"
                  >
                    <Play className="h-3.5 w-3.5" /> Live Mini-Preview
                  </button>
                </div>
              </form>

              {/* Live Preview Stage */}
              <aside className="flex flex-col gap-4 lg:col-span-5">
                <div
                  className="relative flex aspect-[9/14] w-full items-center justify-center overflow-hidden rounded-3xl border border-[#C8A24A]/40"
                  style={{ backgroundColor: bgColor }}
                >
                  {/* Split doors / curtain preview */}
                  <div
                    className="absolute inset-y-0 left-0 w-1/2 border-r transition-transform"
                    style={{
                      backgroundColor: bgColor,
                      borderColor: accentColor,
                      transitionDuration: `${durationSec}s`,
                      transform:
                        previewPlaying && (baseType === 'doors-split' || baseType === 'curtain-part')
                          ? 'translateX(-100%)'
                          : 'translateX(0)',
                    }}
                  />
                  <div
                    className="absolute inset-y-0 right-0 w-1/2 border-l transition-transform"
                    style={{
                      backgroundColor: bgColor,
                      borderColor: accentColor,
                      transitionDuration: `${durationSec}s`,
                      transform:
                        previewPlaying && (baseType === 'doors-split' || baseType === 'curtain-part')
                          ? 'translateX(100%)'
                          : 'translateX(0)',
                    }}
                  />
                  <div
                    className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 shadow-xl transition-all"
                    style={{
                      borderColor: accentColor,
                      backgroundColor: '#0B0B0C',
                      color: accentColor,
                      transitionDuration: `${durationSec}s`,
                      transform: previewPlaying ? 'scale(0.6)' : 'scale(1)',
                      opacity: previewPlaying ? 0 : 1,
                    }}
                  >
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <span className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#F2D88F]/45 bg-black/75 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FAF6F0] backdrop-blur-md">
                    {hintLabel}
                  </span>
                </div>

                {/* Saved Rituals List */}
                <div className="rounded-2xl border border-[#C8A24A]/30 bg-[#121110] p-4">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F2D88F]">
                    Saved Custom Rituals ({rituals.length})
                  </p>
                  {rituals.length === 0 ? (
                    <p className="text-xs text-[#FAF6F0]/60">No custom rituals yet.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {rituals.map((r) => (
                        <div
                          key={r.slug}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#C8A24A]/20 bg-[#0B0B0C] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#FAF6F0]">{r.name}</p>
                            <p className="truncate text-[10px] text-[#FAF6F0]/60">
                              {r.baseType} · {r.durationSec}s
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDelete(r.slug)}
                            aria-label={`Delete ${r.name}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-500/35 text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

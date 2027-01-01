'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
import { AssetUploadMapper } from '@/components/admin/AssetUploadMapper';
import {
  AI_APP_LAUNCHERS,
  PROMPT_ART_FINISHES,
  PROMPT_ASPECT_RATIOS,
  PROMPT_ASSET_SLOTS,
  PROMPT_COLOR_PALETTES,
  PROMPT_TRADITIONS,
  buildCliCommand,
  buildLauncherUrl,
  compileGuardedAssetPrompt,
  sanitizeSlug,
  type AiAppLauncher,
  type ArtFinishId,
  type AspectRatio,
  type AssetSlotId,
  type ColorPaletteId,
  type PromptTraditionId,
} from '@/lib/admin/asset-prompt-config';

type StudioStep = 1 | 2 | 3 | 4 | 5;

function AccordionStep({
  step,
  title,
  chip,
  open,
  onToggle,
  children,
}: {
  step: StudioStep;
  title: string;
  chip: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section
      className="overflow-hidden rounded-2xl border transition-colors"
      style={{
        backgroundColor: 'var(--portal-surface)',
        borderColor: open ? '#C8A24A' : 'var(--portal-border)',
      }}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-start"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C8A24A]/20 text-[11px] font-semibold text-[#F2D88F]">
            {step}
          </span>
          <span className="truncate text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--portal-accent-strong)' }}>
            {title}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="max-w-[140px] truncate rounded-full border border-[#C8A24A]/35 bg-[#0B0B0C]/65 px-2.5 py-0.5 text-[10px] font-medium text-[#F2D88F]">
            {chip}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-[#F2D88F] transition-transform ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </div>
      </button>

      {open && (
        <div className="border-t p-4" style={{ borderColor: 'var(--portal-border)' }}>
          {children}
        </div>
      )}
    </section>
  );
}

/**
 * CR-37E: Redesigned Asset Prompt Studio with 5 clean collapsible step accordions
 * including active-selection chips and Step 5: Upload & Map External Image.
 */
export default function AdminAssetPromptStudioPage() {
  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );

  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [openStep, setOpenStep] = useState<StudioStep>(1);
  const [tradition, setTradition] = useState<PromptTraditionId>('hindu');
  const [slot, setSlot] = useState<AssetSlotId>('cover-backdrop');
  const [finish, setFinish] = useState<ArtFinishId>('watercolor');
  const [palette, setPalette] = useState<ColorPaletteId>('obsidian-gold');
  const [aspect, setAspect] = useState<AspectRatio>('9:16');
  const [customDetail, setCustomDetail] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [toast, setToast] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setIsAdmin(null);
        setAuthResolved(true);
        return;
      }
      try {
        const tokenRes = await u.getIdTokenResult(true);
        setIsAdmin(tokenRes.claims.admin === true);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthResolved(true);
      }
    });
    return () => unsub();
  }, []);

  const showToast = (msg: string, id?: string) => {
    setToast(msg);
    if (id) setCopiedId(id);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? '' : cur));
      if (id) setCopiedId((cur) => (cur === id ? null : cur));
    }, 2800);
  };

  const compiled = useMemo(
    () =>
      compileGuardedAssetPrompt({
        tradition,
        slot,
        finish,
        palette,
        aspect,
        customDetail,
        slug: customSlug,
      }),
    [tradition, slot, finish, palette, aspect, customDetail, customSlug]
  );

  const cliCommand = useMemo(
    () =>
      buildCliCommand(
        { tradition, slot, finish, palette, aspect, customDetail, slug: customSlug },
        compiled
      ),
    [tradition, slot, finish, palette, aspect, customDetail, customSlug, compiled]
  );

  async function copyText(text: string, message: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message, id);
    } catch {
      showToast('Clipboard blocked — select and copy manually.');
    }
  }

  async function handleLaunchApp(launcher: AiAppLauncher) {
    const url = buildLauncherUrl(launcher, compiled.prompt);
    try {
      await navigator.clipboard.writeText(compiled.prompt);
      showToast(`Prompt copied — opening ${launcher.name}...`, launcher.id);
    } catch {
      showToast(`Opening ${launcher.name}...`);
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  async function handleSignIn() {
    const auth = getFirebaseAuth();
    if (!auth) return;
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch {
      showToast('Google Sign-In failed or was cancelled.');
    }
  }

  const traditionLabel = PROMPT_TRADITIONS.find((t) => t.id === tradition)?.label ?? tradition;
  const slotLabel = PROMPT_ASSET_SLOTS.find((s) => s.id === slot)?.label ?? slot;
  const finishLabel = PROMPT_ART_FINISHES.find((f) => f.id === finish)?.label ?? finish;
  const paletteLabel = PROMPT_COLOR_PALETTES.find((p) => p.id === palette)?.label ?? palette;
  const loading = authAvailable && !authResolved;

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-24 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <ZariBrandMark variant="compact" />
              <span className="font-serif text-lg font-medium tracking-[0.2em]" style={{ color: 'var(--portal-accent-strong)' }}>
                ZARI
              </span>
            </Link>
            <span
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
              style={{ borderColor: 'var(--portal-accent)', color: 'var(--portal-accent-strong)' }}
            >
              Asset Studio
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.12em]"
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
                className="zari-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium"
              >
                <LogOut className="h-3.5 w-3.5" /> Out
              </button>
            )}
          </div>
        </header>

        {loading && (
          <div className="rounded-2xl border p-10 text-center text-xs" style={{ borderColor: 'var(--portal-border)' }}>
            Checking credentials...
          </div>
        )}

        {!loading && !user && (
          <section
            className="mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border p-8 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <ShieldCheck className="h-10 w-10" style={{ color: 'var(--portal-accent)' }} />
            <h1 className="font-serif text-3xl font-medium">Asset Prompt Studio</h1>
            <ShimmerButton type="button" onClick={handleSignIn} className="min-h-[44px] w-full">
              Sign in with Google
            </ShimmerButton>
          </section>
        )}

        {!loading && user && isAdmin === false && (
          <section
            className="mx-auto flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border p-8 text-center"
            style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
          >
            <ShieldAlert className="h-10 w-10 text-red-500" />
            <h1 className="font-serif text-2xl font-medium">Unauthorized — Admin access required</h1>
          </section>
        )}

        {!loading && user && isAdmin === true && (
          <>
            <div>
              <h1 className="font-serif text-3xl font-medium">Asset Prompt Studio</h1>
              <p className="mt-1 text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
                Build culturally guarded prompts, launch external AI apps, and upload compressed WebP art directly to Zari.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {/* Step 1: Culture & Slot */}
              <AccordionStep
                step={1}
                title="Culture & Slot"
                chip={`${traditionLabel} · ${slotLabel}`}
                open={openStep === 1}
                onToggle={() => setOpenStep(openStep === 1 ? 4 : 1)}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    {PROMPT_TRADITIONS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTradition(item.id)}
                        className="min-h-[40px] rounded-full border px-3.5 text-xs font-medium"
                        style={{
                          borderColor: tradition === item.id ? '#C8A24A' : 'var(--portal-border)',
                          backgroundColor: tradition === item.id ? '#0B0B0C' : 'transparent',
                          color: tradition === item.id ? '#F2D88F' : 'var(--portal-ink)',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PROMPT_ASSET_SLOTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSlot(item.id);
                          setAspect(item.recommendedAspect);
                        }}
                        className="flex min-h-[46px] flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-start"
                        style={{
                          borderColor: slot === item.id ? '#C8A24A' : 'var(--portal-border)',
                          backgroundColor: slot === item.id ? '#0B0B0C' : 'transparent',
                          color: slot === item.id ? '#F2D88F' : 'var(--portal-ink)',
                        }}
                      >
                        <span className="text-xs font-medium">{item.label}</span>
                        <span className="text-[10px] opacity-65">{item.libraryCategory} · {item.recommendedAspect}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </AccordionStep>

              {/* Step 2: Finish & Palette */}
              <AccordionStep
                step={2}
                title="Finish & Palette"
                chip={`${finishLabel} · ${paletteLabel}`}
                open={openStep === 2}
                onToggle={() => setOpenStep(openStep === 2 ? 4 : 2)}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    {PROMPT_ART_FINISHES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFinish(item.id)}
                        className="min-h-[40px] rounded-full border px-3.5 text-xs font-medium"
                        style={{
                          borderColor: finish === item.id ? '#C8A24A' : 'var(--portal-border)',
                          backgroundColor: finish === item.id ? '#0B0B0C' : 'transparent',
                          color: finish === item.id ? '#F2D88F' : 'var(--portal-ink)',
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PROMPT_COLOR_PALETTES.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPalette(item.id)}
                        className="flex min-h-[44px] items-center gap-2 rounded-xl border px-3 text-xs font-medium"
                        style={{
                          borderColor: palette === item.id ? '#C8A24A' : 'var(--portal-border)',
                          backgroundColor: palette === item.id ? '#0B0B0C' : 'transparent',
                          color: palette === item.id ? '#F2D88F' : 'var(--portal-ink)',
                        }}
                      >
                        <span className="flex shrink-0 -space-x-1">
                          {item.swatches.map((hex) => (
                            <span key={hex} className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ backgroundColor: hex }} />
                          ))}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </AccordionStep>

              {/* Step 3: Aspect & Slug */}
              <AccordionStep
                step={3}
                title="Aspect & Slug"
                chip={`${aspect} · ${compiled.suggestedSlug}`}
                open={openStep === 3}
                onToggle={() => setOpenStep(openStep === 3 ? 4 : 3)}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap gap-2">
                    {PROMPT_ASPECT_RATIOS.map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspect(ratio)}
                        className="min-h-[40px] rounded-full border px-4 text-xs font-medium tabular-nums"
                        style={{
                          borderColor: aspect === ratio ? '#C8A24A' : 'var(--portal-border)',
                          backgroundColor: aspect === ratio ? '#0B0B0C' : 'transparent',
                          color: aspect === ratio ? '#F2D88F' : 'var(--portal-ink)',
                        }}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={customDetail}
                      onChange={(e) => setCustomDetail(e.target.value)}
                      placeholder="Custom subject / detail (optional)"
                      className="min-h-[42px] rounded-xl border px-3 text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(sanitizeSlug(e.target.value))}
                      placeholder={compiled.suggestedSlug}
                      className="min-h-[42px] rounded-xl border px-3 font-mono text-xs"
                      style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
                    />
                  </div>
                </div>
              </AccordionStep>

              {/* Step 4: Copy Prompt & Launch AI App */}
              <AccordionStep
                step={4}
                title="Copy Prompt & Launch AI App"
                chip={`${compiled.guardrails.length} guards`}
                open={openStep === 4}
                onToggle={() => setOpenStep(openStep === 4 ? 5 : 4)}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--portal-accent-strong)' }}>
                      <Sparkles className="h-3.5 w-3.5" /> Guarded Prompt:
                    </span>
                    {compiled.guardrails.map((badge) => (
                      <span
                        key={badge}
                        className="rounded-full border border-[#C8A24A]/60 bg-[#C8A24A]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#F2D88F]"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  <p className="rounded-xl border p-3.5 text-xs leading-relaxed" style={{ borderColor: 'var(--portal-border)', backgroundColor: 'var(--portal-bg)' }}>
                    {compiled.prompt}
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {AI_APP_LAUNCHERS.map((launcher) => (
                      <ShimmerButton
                        key={launcher.id}
                        type="button"
                        onClick={() => void handleLaunchApp(launcher)}
                        className="min-h-[44px] w-full justify-between px-4"
                      >
                        <span>{launcher.name}</span>
                        <span className="inline-flex items-center gap-1 text-[10px] opacity-80">
                          {launcher.note} <ExternalLink className="h-3.5 w-3.5" />
                        </span>
                      </ShimmerButton>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => void copyText(compiled.prompt, 'Prompt copied!', 'prompt')}
                      className="zari-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      {copiedId === 'prompt' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy Prompt Only
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyText(cliCommand, 'CR-13 CLI command copied!', 'cli')}
                      className="zari-btn-secondary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      {copiedId === 'cli' ? <Check className="h-3.5 w-3.5" /> : <Terminal className="h-3.5 w-3.5" />}
                      Copy CLI Command
                    </button>
                  </div>
                </div>
              </AccordionStep>

              {/* Step 5: Upload & Map External Image */}
              <AccordionStep
                step={5}
                title="Upload & Map Asset"
                chip="WebP <150KB"
                open={openStep === 5}
                onToggle={() => setOpenStep(openStep === 5 ? 4 : 5)}
              >
                <AssetUploadMapper
                  defaultSlug={compiled.suggestedSlug}
                  onSuccess={(msg) => showToast(msg, 'upload')}
                />
              </AccordionStep>
            </div>
          </>
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C8A24A] bg-[#0B0B0C] px-5 py-2.5 text-xs font-medium text-[#F2D88F] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </main>
  );
}

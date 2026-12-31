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
  Copy,
  ExternalLink,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getFirebaseAuth } from '@/lib/firebase/client';
import { PortalThemeToggle } from '@/components/providers/ThemeProvider';
import { ZariBrandMark } from '@/components/ui/ZariBrandMark';
import { ShimmerButton } from '@/components/ui/ShimmerButton';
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

export default function AdminAssetPromptStudioPage() {
  const authAvailable = useSyncExternalStore(
    () => () => {},
    () => Boolean(getFirebaseAuth()),
    () => false
  );

  const [user, setUser] = useState<User | null>(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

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

  const loading = authAvailable && !authResolved;

  return (
    <main
      className="min-h-[100dvh] px-4 py-6 pb-20 sm:px-8"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <ZariBrandMark variant="compact" />
              <span
                className="font-serif text-lg font-medium tracking-[0.2em]"
                style={{ color: 'var(--portal-accent-strong)' }}
              >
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
              className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.12em]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Admin
            </Link>
            <PortalThemeToggle />
            {user && (
              <button
                type="button"
                onClick={() => {
                  const auth = getFirebaseAuth();
                  if (auth) void signOut(auth);
                }}
                className="zari-btn-secondary inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium"
              >
                <LogOut className="h-3.5 w-3.5" /> Out
              </button>
            )}
          </div>
        </header>

        {/* Auth Gates — identical to /admin */}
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
            <p className="text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
              Sign in with an authorized Google account carrying the Firebase{' '}
              <code>admin: true</code> custom claim.
            </p>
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
            <p className="text-xs" style={{ color: 'var(--portal-ink-muted)' }}>
              Signed in as {user.email ?? user.uid}. Grant <code>admin: true</code> via{' '}
              <code>scripts/set-admin.mjs</code> and sign back in.
            </p>
          </section>
        )}

        {/* Authorized Studio */}
        {!loading && user && isAdmin === true && (
          <>
            <div>
              <h1 className="font-serif text-3xl font-medium sm:text-4xl">
                Asset Prompt Studio
              </h1>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--portal-ink-muted)' }}>
                Compose culturally guarded prompts, launch external AI image tools with 1 click, or copy the{' '}
                <code>CR-13</code> local WebP CLI command.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Configurator */}
              <div className="flex flex-col gap-5 lg:col-span-7">
                {/* Tradition */}
                <section
                  className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                    1. Cultural Tradition
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {PROMPT_TRADITIONS.map((item) => {
                      const active = tradition === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTradition(item.id)}
                          className="min-h-[44px] rounded-full border px-4 text-xs font-medium transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#0B0B0C' : 'transparent',
                            color: active ? '#F2D88F' : 'var(--portal-ink)',
                          }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Asset Slot */}
                <section
                  className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                    2. Asset Slot
                  </h2>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PROMPT_ASSET_SLOTS.map((item) => {
                      const active = slot === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSlot(item.id);
                            setAspect(item.recommendedAspect);
                          }}
                          className="flex min-h-[48px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-start transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#0B0B0C' : 'transparent',
                            color: active ? '#F2D88F' : 'var(--portal-ink)',
                          }}
                        >
                          <span className="text-xs font-medium">{item.label}</span>
                          <span className="text-[10px] opacity-70">
                            {item.libraryCategory} · {item.recommendedAspect}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Art Finish */}
                <section
                  className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                    3. Art Finish
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {PROMPT_ART_FINISHES.map((item) => {
                      const active = finish === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setFinish(item.id)}
                          className="min-h-[44px] rounded-full border px-4 text-xs font-medium transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#0B0B0C' : 'transparent',
                            color: active ? '#F2D88F' : 'var(--portal-ink)',
                          }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Color Palette */}
                <section
                  className="rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                    4. Color Palette
                  </h2>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {PROMPT_COLOR_PALETTES.map((item) => {
                      const active = palette === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPalette(item.id)}
                          className="flex min-h-[48px] items-center gap-2.5 rounded-xl border px-3 text-start text-xs font-medium transition-colors"
                          style={{
                            borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                            backgroundColor: active ? '#0B0B0C' : 'transparent',
                            color: active ? '#F2D88F' : 'var(--portal-ink)',
                          }}
                        >
                          <span className="flex shrink-0 -space-x-1">
                            {item.swatches.map((hex) => (
                              <span
                                key={hex}
                                className="h-3.5 w-3.5 rounded-full border border-white/40"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Aspect Ratio & Custom Details */}
                <section
                  className="flex flex-col gap-4 rounded-2xl border p-4"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: 'var(--portal-border)' }}
                >
                  <div>
                    <h2 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                      5. Aspect Ratio
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {PROMPT_ASPECT_RATIOS.map((ratio) => {
                        const active = aspect === ratio;
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setAspect(ratio)}
                            className="min-h-[44px] rounded-full border px-4 text-xs font-medium tabular-nums"
                            style={{
                              borderColor: active ? '#C8A24A' : 'var(--portal-border)',
                              backgroundColor: active ? '#0B0B0C' : 'transparent',
                              color: active ? '#F2D88F' : 'var(--portal-ink)',
                            }}
                          >
                            {ratio}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-xs">
                      <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Custom Subject / Detail (optional)
                      </span>
                      <input
                        type="text"
                        value={customDetail}
                        onChange={(e) => setCustomDetail(e.target.value)}
                        placeholder="e.g. misty Mussoorie pine silhouette"
                        className="min-h-[44px] rounded-xl border px-3 text-xs"
                        style={{
                          borderColor: 'var(--portal-border)',
                          backgroundColor: 'var(--portal-bg)',
                          color: 'var(--portal-ink)',
                        }}
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs">
                      <span className="text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: 'var(--portal-ink-muted)' }}>
                        Asset Slug ([a-z0-9-]+)
                      </span>
                      <input
                        type="text"
                        value={customSlug}
                        onChange={(e) => setCustomSlug(sanitizeSlug(e.target.value))}
                        placeholder={compiled.suggestedSlug}
                        className="min-h-[44px] rounded-xl border px-3 font-mono text-xs"
                        style={{
                          borderColor: 'var(--portal-border)',
                          backgroundColor: 'var(--portal-bg)',
                          color: 'var(--portal-ink)',
                        }}
                      />
                    </label>
                  </div>
                </section>
              </div>

              {/* Right Live Output & Launchers */}
              <aside className="flex flex-col gap-4 lg:col-span-5">
                <div
                  className="sticky top-6 flex flex-col gap-4 rounded-2xl border p-5"
                  style={{ backgroundColor: 'var(--portal-surface)', borderColor: '#C8A24A' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-accent-strong)' }}>
                      <Sparkles className="h-3.5 w-3.5" /> Guarded Prompt
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {compiled.guardrails.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-full border border-[#C8A24A]/60 bg-[#C8A24A]/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]"
                          style={{ color: 'var(--portal-accent-strong)' }}
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p
                    className="rounded-xl border p-3.5 text-xs leading-relaxed"
                    style={{
                      borderColor: 'var(--portal-border)',
                      backgroundColor: 'var(--portal-bg)',
                      color: 'var(--portal-ink)',
                    }}
                  >
                    {compiled.prompt}
                  </p>

                  <p className="text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
                    Target library path:{' '}
                    <code>/assets/library/{compiled.suggestedCategory}/{compiled.suggestedSlug}.webp</code>
                  </p>

                  {/* 1-Click AI App Deep-Link Launchers */}
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--portal-ink-muted)' }}>
                      Copy Prompt &amp; Open AI App
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                      {AI_APP_LAUNCHERS.map((launcher) => (
                        <ShimmerButton
                          key={launcher.id}
                          type="button"
                          onClick={() => void handleLaunchApp(launcher)}
                          className="min-h-[44px] w-full justify-between px-4"
                        >
                          <span>{launcher.name}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] opacity-80">
                            {launcher.note}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </span>
                        </ShimmerButton>
                      ))}
                    </div>
                  </div>

                  {/* Secondary Copy Actions */}
                  <div className="grid grid-cols-1 gap-2 border-t pt-4 sm:grid-cols-2 lg:grid-cols-1" style={{ borderColor: 'var(--portal-border)' }}>
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(compiled.prompt, 'Prompt copied to clipboard.', 'prompt')
                      }
                      className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      {copiedId === 'prompt' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy Prompt Only
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void copyText(cliCommand, 'CR-13 CLI command copied.', 'cli')
                      }
                      className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 text-[11px] font-medium uppercase tracking-[0.14em]"
                    >
                      {copiedId === 'cli' ? <Check className="h-3.5 w-3.5" /> : <Terminal className="h-3.5 w-3.5" />}
                      Copy CR-13 CLI Command
                    </button>
                  </div>

                  <pre
                    className="overflow-x-auto rounded-xl border p-3 font-mono text-[10px] leading-relaxed"
                    style={{
                      borderColor: 'var(--portal-border)',
                      backgroundColor: 'var(--portal-bg)',
                      color: 'var(--portal-ink-muted)',
                    }}
                  >
                    {cliCommand}
                  </pre>
                </div>
              </aside>
            </div>
          </>
        )}
      </div>

      {/* Crisp Non-Blocking Toast */}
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

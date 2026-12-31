'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Mic, MicOff } from 'lucide-react';
import type { ThemeConfig } from '@/lib/themes/registry';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface BlowToRevealProps {
  theme: ThemeConfig;
  animating: boolean;
  prefersReduced: boolean;
  onRevealOpen: () => void;
  enableBreathLabel?: string;
  listeningLabel?: string;
}

/**
 * Privacy-safe Blow-to-Reveal Opening Engine (CR-27).
 * - Mode 1 (Optional Mic): Reads transient RMS wind-energy spikes via Web Audio
 *   AnalyserNode ONLY — never records, buffers, or transmits audio. Stops mic
 *   tracks immediately after opening or unmount.
 * - Mode 2 (Default Instant): Finger-swipe dust wipe parts curtains & scatters dust.
 * - Mode 3 (Tap Fallback): Single tap on the centerpiece clasp opens smoothly.
 */
export function BlowToReveal({
  theme,
  animating,
  prefersReduced,
  onRevealOpen,
  enableBreathLabel = 'Enable breath',
  listeningLabel = 'Blow gently…',
}: BlowToRevealProps) {
  const { palette } = theme;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<DustParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const micRafRef = useRef<number | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const [wipeProgress, setWipeProgress] = useState(0); // 0..1
  const [micActive, setMicActive] = useState(false);
  const [micDenied, setMicDenied] = useState(false);
  const [breathLevel, setBreathLevel] = useState(0);

  const releaseMicResources = useCallback(() => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const stopMic = useCallback(() => {
    releaseMicResources();
    setMicActive(false);
    setBreathLevel(0);
  }, [releaseMicResources]);

  const scatterImpulseRef = useRef<{ x: number; y: number } | null>(null);

  // Cleanup microphone & animation loops on unmount or reveal start (no sync setState in effect)
  useEffect(() => {
    if (animating) releaseMicResources();
  }, [animating, releaseMicResources]);

  useEffect(() => {
    return () => {
      releaseMicResources();
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [releaseMicResources]);

  // Seed delicate gold & garnet stardust particles floating across the plum velvet
  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const colors = ['#E2C379', '#FFF8DC', '#8B2635', '#C8A24A', '#F4E4B5'];
    const w = Math.min(window.innerWidth, 430);
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particlesRef.current = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.5) * 10 - 4,
      size: 1.2 + Math.random() * 2.6,
      alpha: 0.3 + Math.random() * 0.65,
      color: colors[i % colors.length],
    }));

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const impulse = scatterImpulseRef.current;
      if (impulse) scatterImpulseRef.current = null;
      for (const p of particlesRef.current) {
        if (impulse) {
          const dx = p.x - impulse.x;
          const dy = p.y - impulse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const force = ((110 - dist) / 110) * 180;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }
        p.x += p.vx * 0.016;
        p.y += p.vy * 0.016;
        if (animating) {
          // Outward scatter burst when revealed
          const cx = w / 2;
          const cy = h / 2;
          p.vx += (p.x - cx) * 0.045;
          p.vy += (p.y - cy) * 0.045;
          p.alpha = Math.max(0, p.alpha - 0.018);
        } else {
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafRef.current = window.requestAnimationFrame(render);
    };

    rafRef.current = window.requestAnimationFrame(render);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced, animating]);

  const scatterNear = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    scatterImpulseRef.current = { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handleEnableBreath = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (micActive) {
      stopMic();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicDenied(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      setMicActive(true);
      setMicDenied(false);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let sustainedFrames = 0;

      const sample = () => {
        if (!streamRef.current) return;
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / data.length);
        setBreathLevel(Math.min(1, rms * 5));

        if (rms > 0.14) {
          sustainedFrames += 1;
          setWipeProgress((prev) => Math.min(1, prev + 0.08));
          // Gently push particles outward while blowing
          for (const p of particlesRef.current) {
            p.vx += (Math.random() - 0.5) * 45;
            p.vy -= 12 + Math.random() * 18;
          }
          if (sustainedFrames >= 8) {
            stopMic();
            onRevealOpen();
            return;
          }
        } else {
          sustainedFrames = Math.max(0, sustainedFrames - 1);
        }

        micRafRef.current = window.requestAnimationFrame(sample);
      };

      micRafRef.current = window.requestAnimationFrame(sample);
    } catch {
      setMicDenied(true);
      stopMic();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    scatterNear(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || animating) return;
    scatterNear(e.clientX, e.clientY);
    const dist = Math.hypot(
      e.clientX - dragStartRef.current.x,
      e.clientY - dragStartRef.current.y
    );
    const next = Math.min(1, dist / 140);
    setWipeProgress(next);
    if (next >= 0.45) {
      dragStartRef.current = null;
      stopMic();
      onRevealOpen();
    }
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    if (!animating) setWipeProgress(0);
  };

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      {/* Left draped plum-obsidian velvet curtain */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden shadow-2xl"
        style={{
          background: `radial-gradient(circle at 75% 40%, ${palette.doorPrimary} 0%, #160A14 55%, #0B0B0C 100%)`,
          borderRight: `1px solid ${palette.accentSoft}`,
        }}
        animate={animating ? { x: '-102%', opacity: 0.2 } : { x: `${-wipeProgress * 38}%`, opacity: 1 }}
        transition={
          animating
            ? { duration: 1.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }
            : { type: 'spring', stiffness: 260, damping: 28 }
        }
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'linear-gradient(125deg, rgba(139,38,53,0.45) 0%, transparent 45%, rgba(226,195,121,0.22) 100%)',
          }}
        />
      </motion.div>

      {/* Right draped plum-obsidian velvet curtain */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden shadow-2xl"
        style={{
          background: `radial-gradient(circle at 25% 40%, ${palette.doorPrimary} 0%, #160A14 55%, #0B0B0C 100%)`,
          borderLeft: `1px solid ${palette.accentSoft}`,
        }}
        animate={animating ? { x: '102%', opacity: 0.2 } : { x: `${wipeProgress * 38}%`, opacity: 1 }}
        transition={
          animating
            ? { duration: 1.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }
            : { type: 'spring', stiffness: 260, damping: 28 }
        }
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'linear-gradient(235deg, rgba(139,38,53,0.45) 0%, transparent 45%, rgba(226,195,121,0.22) 100%)',
          }}
        />
      </motion.div>

      {/* Luminous gold & garnet stardust layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Optional privacy-safe "Enable Breath" micro-chip (top-left, clear of sound & skip) */}
      {!animating && !micDenied && (
        <button
          type="button"
          onClick={(e) => void handleEnableBreath(e)}
          className="absolute left-4 top-4 z-50 inline-flex min-h-[38px] touch-manipulation items-center gap-1.5 rounded-full border border-[#E2C379]/35 bg-[#0B0B0C]/65 px-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#E2C379] backdrop-blur-md transition-colors hover:border-[#E2C379]/75"
        >
          {micActive ? <Mic className="h-3.5 w-3.5 animate-pulse" /> : <MicOff className="h-3.5 w-3.5 opacity-75" />}
          <span>{micActive ? listeningLabel : enableBreathLabel}</span>
          {micActive && (
            <span
              aria-hidden="true"
              className="h-1.5 w-8 overflow-hidden rounded-full bg-white/15"
            >
              <span
                className="block h-full rounded-full bg-[#E2C379] transition-all duration-75"
                style={{ width: `${Math.round(breathLevel * 100)}%` }}
              />
            </span>
          )}
        </button>
      )}
    </div>
  );
}

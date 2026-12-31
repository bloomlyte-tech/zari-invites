'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { ThemeConfig } from '@/lib/themes/registry';

type SparkleShape = 'spark' | 'diamond' | 'star' | 'starburst';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  age: number;
  life: number;
  color: string;
  shape: SparkleShape;
}

function getSparklePreset(theme: ThemeConfig): { shape: SparkleShape; colors: string[] } {
  const id = theme.id;
  if (id === 'gulbahar-velvet-seal') {
    return { shape: 'spark', colors: ['#D9A7A0', '#E8C97A', '#C8A24A', '#FAF3E9'] };
  }
  if (
    id === 'mughal-jaali' ||
    id === 'andalusian-courtyard-tile' ||
    id === 'royal-dakhni-velvet' ||
    id === 'noor-e-deccan-pavilion'
  ) {
    return { shape: 'diamond', colors: ['#F2D88F', '#C8A24A', '#34D399', '#A7F3D0'] };
  }
  if (
    id === 'obsidian-gold-soiree' ||
    id === 'midnight-starlight' ||
    id === 'velvet-noir-soiree'
  ) {
    return { shape: 'starburst', colors: ['#FFF8DC', '#E2C379', '#8B2635', '#FFFFFF'] };
  }
  if (
    id === 'dilwara-lotus' ||
    id === 'zen-paper-gold' ||
    id === 'cathedral-stained-glass' ||
    id === 'ivory-lace-pearl'
  ) {
    return { shape: 'star', colors: ['#FFFDF8', '#F2D88F', '#E5D8C0', '#D8B36A'] };
  }
  return { shape: 'spark', colors: ['#F2D88F', '#FFBE55', '#E67E22', '#D4AF37'] };
}

interface RoyalTouchSparklesProps {
  theme: ThemeConfig;
  enabled: boolean;
}

/**
 * Lightweight, non-blocking pointer/touch sparkle burst for Royal & Concierge
 * invitations once opened (CR-22). Canvas rAF loop runs ONLY while particles live.
 */
export function RoyalTouchSparkles({ theme, enabled }: RoyalTouchSparklesProps) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const preset = getSparklePreset(theme);

    const drawShape = (p: Particle, alpha: number) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      const s = p.size;
      if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.25);
        ctx.lineTo(s * 0.72, 0);
        ctx.lineTo(0, s * 1.25);
        ctx.lineTo(-s * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'star' || p.shape === 'starburst') {
        const inner = p.shape === 'starburst' ? s * 0.22 : s * 0.34;
        const spikes = p.shape === 'starburst' ? 6 : 4;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? s * 1.4 : inner;
          const angle = (i * Math.PI) / spikes;
          const px = Math.cos(angle) * r;
          const py = Math.sin(angle) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        // Warm diya spark / teardrop petal
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.58, s * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (ts: number) => {
      const dt = lastTsRef.current ? Math.min((ts - lastTsRef.current) / 1000, 0.05) : 0.016;
      lastTsRef.current = ts;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.age += dt;
        if (p.age >= p.life) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 42 * dt; // gentle drift downward
        p.vx *= 0.96;
        p.rot += p.vRot * dt;
        const progress = p.age / p.life;
        const alpha = Math.max(0, 1 - progress * progress);
        drawShape(p, alpha);
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastTsRef.current = 0;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const count = 10;
      // Cap total concurrent particles for flat memory on rapid taps
      if (particlesRef.current.length > 70) {
        particlesRef.current.splice(0, count);
      }
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = 46 + Math.random() * 68;
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 24,
          size: 3 + Math.random() * 3.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 4.5,
          age: 0,
          life: 0.65 + Math.random() * 0.2,
          color: preset.colors[i % preset.colors.length],
          shape: preset.shape,
        });
      }
      if (!rafRef.current) {
        lastTsRef.current = 0;
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', resize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      particlesRef.current = [];
    };
  }, [enabled, prefersReduced, theme]);

  if (!enabled || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

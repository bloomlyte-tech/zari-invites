'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface CrackerParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  color: string;
}

const FESTIVE_COLORS = ['#F2D88F', '#FFBE55', '#E67E22', '#FFD966', '#FFF8DC', '#D4AF37'];

interface FestiveCrackersCanvasProps {
  /** Increment to fire a fresh burst of warm gold/marigold anar & phuljhadi sparks */
  triggerKey: number;
  enabled: boolean;
}

/**
 * Opt-in festive phuljhadi / anar micro-firework bursts for celebratory Hindu
 * invitations (CR-26). Pointer-events-none, auto-cleans after ~1.2s, idle rAF stops.
 */
export function FestiveCrackersCanvas({ triggerKey, enabled }: FestiveCrackersCanvasProps) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<CrackerParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || prefersReduced || triggerKey <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Spawn 2 tasteful side-corner fountain bursts + 1 upper starburst
    const origins = [
      { x: w * 0.2, y: h * 0.78, vyBase: -240, spread: 130, count: 18 },
      { x: w * 0.8, y: h * 0.78, vyBase: -240, spread: 130, count: 18 },
      { x: w * 0.5, y: h * 0.28, vyBase: -40, spread: 150, count: 22 },
    ];

    for (const o of origins) {
      for (let i = 0; i < o.count; i++) {
        const angle = o.vyBase < -100
          ? -Math.PI / 2 + (Math.random() - 0.5) * 0.75
          : Math.random() * Math.PI * 2;
        const speed = o.vyBase < -100
          ? 140 + Math.random() * o.spread
          : 45 + Math.random() * o.spread;
        particlesRef.current.push({
          x: o.x,
          y: o.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.8 + Math.random() * 2.4,
          age: 0,
          life: 0.95 + Math.random() * 0.3,
          color: FESTIVE_COLORS[i % FESTIVE_COLORS.length],
        });
      }
    }

    const tick = (ts: number) => {
      const dt = lastTsRef.current ? Math.min((ts - lastTsRef.current) / 1000, 0.05) : 0.016;
      lastTsRef.current = ts;
      ctx.clearRect(0, 0, w, h);

      const next: CrackerParticle[] = [];
      for (const p of particlesRef.current) {
        p.age += dt;
        if (p.age >= p.life) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 195 * dt; // warm falling arc
        p.vx *= 0.98;
        const progress = p.age / p.life;
        const alpha = Math.max(0, 1 - progress * progress);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
        // Tiny trailing glint
        ctx.globalAlpha = alpha * 0.45;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.65;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastTsRef.current = 0;
        ctx.clearRect(0, 0, w, h);
      }
    };

    if (!rafRef.current) {
      lastTsRef.current = 0;
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [triggerKey, enabled, prefersReduced]);

  if (!enabled || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}

'use client';

import { useEffect, useRef } from 'react';
import type { AtmosphereMode } from '@/lib/themes/registry';

interface LivingAtmosphereProps {
  atmosphere: AtmosphereMode;
  prefersReduced: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
  rot: number;
  vRot: number;
}

const MAX_PARTICLES = 22;

function createPalette(mode: AtmosphereMode): string[] {
  switch (mode) {
    case 'marigold-sparks':
      return ['#F4B41A', '#E67E22', '#F2D88F'];
    case 'lantern-embers':
      return ['#F5C469', '#E09F3E', '#FFF3C4'];
    case 'rose-petals':
      return ['#E8C2C8', '#D8A3AC', '#F7E7EA'];
    case 'dawn-mist':
      return ['#FFFDF5', '#F2E7CF', '#E8D6B0'];
    case 'starlight-glint':
      return ['#FFFDF8', '#F2D88F', '#DFB962'];
    default:
      return [];
  }
}

/**
 * Feather-light opt-in 2D canvas atmosphere layer (<=22 particles, DPR capped at 2).
 * Automatically pauses when document.hidden and disables completely for
 * prefers-reduced-motion or atmosphere === 'none'.
 */
export function LivingAtmosphere({ atmosphere, prefersReduced }: LivingAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (atmosphere === 'none' || prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = createPalette(atmosphere);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = canvas.clientWidth || 430;
    let height = canvas.clientHeight || window.innerHeight;

    const resize = () => {
      width = canvas.clientWidth || 430;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: MAX_PARTICLES }, (_, i) => {
      const isRising = atmosphere === 'lantern-embers' || atmosphere === 'marigold-sparks';
      const isMist = atmosphere === 'dawn-mist';
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isMist ? 0.25 : 0.45),
        vy: isMist
          ? (Math.random() - 0.5) * 0.14
          : isRising
            ? -(0.28 + Math.random() * 0.48)
            : 0.28 + Math.random() * 0.5,
        size: isMist
          ? 24 + Math.random() * 34
          : atmosphere === 'rose-petals'
            ? 3.5 + Math.random() * 4.5
            : 1.4 + Math.random() * 2.6,
        alpha: isMist ? 0.08 + Math.random() * 0.09 : 0.25 + Math.random() * 0.45,
        phase: (i / MAX_PARTICLES) * Math.PI * 2,
        color: palette[i % palette.length],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025,
      };
    });

    let rafId: number | null = null;
    let running = !document.hidden;
    let tick = 0;

    const render = () => {
      if (!running) {
        rafId = null;
        return;
      }
      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.phase) * 0.18;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y < -48) p.y = height + 36;
        if (p.y > height + 48) p.y = -36;
        if (p.x < -48) p.x = width + 36;
        if (p.x > width + 48) p.x = -36;

        const twinkle =
          atmosphere === 'starlight-glint'
            ? 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(tick * 2.4 + p.phase))
            : 0.75 + 0.25 * Math.sin(tick * 1.4 + p.phase);

        ctx.save();
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;

        if (atmosphere === 'rose-petals') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (atmosphere === 'dawn-mist') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(255,253,245,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const onVisibility = () => {
      running = !document.hidden;
      if (running && rafId === null) {
        rafId = window.requestAnimationFrame(render);
      } else if (!running && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (running) rafId = window.requestAnimationFrame(render);

    return () => {
      running = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [atmosphere, prefersReduced]);

  if (atmosphere === 'none' || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-[12] h-[100dvh] w-full max-w-[430px] -translate-x-1/2"
    />
  );
}

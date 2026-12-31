'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n';

interface ScratchRevealCardProps {
  revealText: string;
  accent: string;
  surface: string;
  ink: string;
  dict: Dictionary;
}

export function ScratchRevealCard({
  revealText,
  accent,
  surface,
  ink,
  dict,
}: ScratchRevealCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F2D88F');
    grad.addColorStop(0.5, '#C8A24A');
    grad.addColorStop(1, '#8F6B24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 65; i++) {
      ctx.fillRect((i * 47) % w, (i * 29) % h, 2, 2);
    }

    ctx.fillStyle = '#332209';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dict.scratchHint.toUpperCase(), w / 2, h / 2);
  }, [dict.scratchHint, revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Estimate cleared area
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    for (let i = 3; i < data.length; i += 32) {
      if (data[i] === 0) cleared++;
    }
    if (cleared / (data.length / 32) > 0.42) {
      setRevealed(true);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <p
        className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em]"
        style={{ color: accent }}
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
        {dict.scratchToReveal}
      </p>

      <div
        className="relative h-28 w-full overflow-hidden rounded-xl border"
        style={{ borderColor: accent, backgroundColor: surface }}
      >
        <div className="flex h-full w-full items-center justify-center px-5 text-center">
          <p className="font-serif text-lg font-medium leading-snug" style={{ color: ink }}>
            {revealText}
          </p>
        </div>

        {!revealed && (
          <canvas
            ref={canvasRef}
            width={380}
            height={112}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none"
            onPointerDown={(e) => {
              drawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
          />
        )}
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="min-h-[44px] touch-manipulation text-[10px] uppercase tracking-[0.18em] underline opacity-70 hover:opacity-100"
          style={{ color: ink }}
        >
          {dict.scratchToReveal}
        </button>
      )}
    </div>
  );
}

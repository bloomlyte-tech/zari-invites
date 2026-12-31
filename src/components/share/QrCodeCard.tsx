'use client';

import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { Download, Printer } from 'lucide-react';

interface QrCodeCardProps {
  url: string;
  slug: string;
  hostNames?: string;
}

/**
 * Pure local SVG QR code card (zero external QR APIs).
 * Includes crisp SVG download and 1024px PNG export for printed wedding inserts.
 */
export function QrCodeCard({ url, slug, hostNames }: QrCodeCardProps) {
  const [downloaded, setDownloaded] = useState<'svg' | 'png' | null>(null);

  const { modules, count } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(url, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    const darkCells: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (qr.isDark(r, c)) darkCells.push({ r, c });
      }
    }
    return { modules: darkCells, count: n };
  }, [url]);

  const quiet = 4;
  const viewSize = count + quiet * 2;
  const fgColor = '#1A1512';
  const bgColor = '#FFFDF8';

  const buildSvgMarkup = (pixelSize = 512) => {
    const rects = modules
      .map(
        ({ r, c }) =>
          `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" rx="0.18" fill="${fgColor}" />`
      )
      .join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewSize} ${viewSize}" width="${pixelSize}" height="${pixelSize}" role="img" aria-label="QR code for ${slug}"><rect width="${viewSize}" height="${viewSize}" fill="${bgColor}" />${rects}</svg>`;
  };

  function markDownloaded(kind: 'svg' | 'png') {
    setDownloaded(kind);
    window.setTimeout(() => setDownloaded(null), 1800);
  }

  function downloadSvg() {
    const svg = buildSvgMarkup(1024);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = `zari-${slug}-qr.svg`;
    a.click();
    URL.revokeObjectURL(objectUrl);
    markDownloaded('svg');
  }

  function downloadPng() {
    const size = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    const cell = size / viewSize;
    ctx.fillStyle = fgColor;
    for (const { r, c } of modules) {
      ctx.fillRect(
        Math.floor((c + quiet) * cell),
        Math.floor((r + quiet) * cell),
        Math.ceil(cell),
        Math.ceil(cell)
      );
    }

    canvas.toBlob((blob) => {
      if (!blob) return;
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = `zari-${slug}-qr.png`;
      a.click();
      URL.revokeObjectURL(objectUrl);
      markDownloaded('png');
    }, 'image/png');
  }

  return (
    <section
      className="flex flex-col items-center gap-4 rounded-2xl border p-5"
      style={{
        backgroundColor: 'var(--portal-surface)',
        borderColor: 'var(--portal-border)',
      }}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div>
          <p
            className="text-[10px] font-medium uppercase tracking-[0.2em]"
            style={{ color: 'var(--portal-accent)' }}
          >
            Print Insert Ready
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-medium">Invitation QR Code</h2>
        </div>
        <Printer className="h-4 w-4 shrink-0" style={{ color: 'var(--portal-ink-muted)' }} />
      </div>

      <div
        className="flex flex-col items-center gap-2 rounded-xl border p-4 shadow-sm"
        style={{ backgroundColor: bgColor, borderColor: '#E5D8C0' }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          className="h-44 w-44 sm:h-48 sm:w-48"
          role="img"
          aria-label={`QR code for ${hostNames || slug}`}
        >
          <rect width={viewSize} height={viewSize} fill={bgColor} />
          {modules.map(({ r, c }) => (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              rx={0.18}
              fill={fgColor}
            />
          ))}
        </svg>
        <p className="max-w-[200px] truncate text-[10px] uppercase tracking-[0.16em] text-[#5E400C]">
          {hostNames || `/i/${slug}`}
        </p>
      </div>

      <div className="grid w-full grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={downloadSvg}
          className="zari-btn-secondary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
        >
          <Download className="h-3.5 w-3.5" />
          {downloaded === 'svg' ? 'Saved SVG' : 'Save SVG'}
        </button>
        <button
          type="button"
          onClick={downloadPng}
          className="zari-btn-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-3 text-[11px] font-medium uppercase tracking-[0.12em]"
        >
          <Download className="h-3.5 w-3.5" />
          {downloaded === 'png' ? 'Saved PNG' : 'Save PNG'}
        </button>
      </div>
      <p className="text-center text-[11px]" style={{ color: 'var(--portal-ink-muted)' }}>
        Generated locally in your browser — scan-safe at 1024×1024 for physical wedding inserts.
      </p>
    </section>
  );
}

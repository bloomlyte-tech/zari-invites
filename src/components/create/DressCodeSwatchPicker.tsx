'use client';

import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';

const LUXURY_SWATCHES: Array<{ name: string; hex: string }> = [
  { name: 'Antique Gold', hex: '#C8A24A' },
  { name: 'Ivory', hex: '#FAF6F0' },
  { name: 'Emerald', hex: '#0B3B2E' },
  { name: 'Maroon', hex: '#5D1A2B' },
  { name: 'Blush', hex: '#E2B5BE' },
  { name: 'Navy', hex: '#162447' },
  { name: 'Sage', hex: '#8BA38F' },
  { name: 'Champagne', hex: '#E8D5B0' },
  { name: 'Terracotta', hex: '#9E5536' },
  { name: 'Obsidian', hex: '#0B0B0C' },
  { name: 'Pearl', hex: '#EFECE6' },
  { name: 'Plum', hex: '#4A102A' },
];

interface DressCodeSwatchPickerProps {
  colors: string[];
  onChange: (next: string[]) => void;
  maxColors?: number;
}

/**
 * Curated 12-swatch Zari Dress Code Picker popover (BUG-05) — replaces raw OS
 * `<input type="color">` rainbow dialogs with luxury stationery swatches + hex input.
 */
export function DressCodeSwatchPicker({
  colors,
  onChange,
  maxColors = 4,
}: DressCodeSwatchPickerProps) {
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState('#C8A24A');

  const addColor = (hex: string) => {
    const clean = hex.trim().toUpperCase();
    if (!/^#[0-9A-F]{6}$/.test(clean)) return;
    if (colors.includes(clean) || colors.length >= maxColors) return;
    onChange([...colors, clean]);
    setOpen(false);
  };

  const removeColor = (idx: number) => {
    onChange(colors.filter((_, i) => i !== idx));
  };

  return (
    <div className="relative flex flex-wrap items-center gap-2">
      {colors.map((hex, idx) => (
        <button
          key={`${hex}-${idx}`}
          type="button"
          onClick={() => removeColor(idx)}
          title={`Remove ${hex}`}
          aria-label={`Remove swatch ${hex}`}
          className="group relative h-8 w-8 rounded-full ring-1 ring-[#C8A24A]/55 transition-transform hover:scale-105"
          style={{ backgroundColor: hex }}
        >
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
            <X className="h-3 w-3 text-white" aria-hidden="true" />
          </span>
        </button>
      ))}

      {colors.length < maxColors && (
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#C8A24A]/55 px-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#F2D88F] hover:border-[#F2D88F]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>Swatch</span>
        </button>
      )}

      {open && (
        <div className="absolute bottom-[calc(100%+8px)] start-0 z-50 w-64 rounded-2xl border border-[#C8A24A]/55 bg-[#121110] p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2D88F]">
              Luxury Palette
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close swatch picker"
              className="text-[#FAF6F0]/60 hover:text-[#F2D88F]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {LUXURY_SWATCHES.map((sw) => {
              const chosen = colors.includes(sw.hex.toUpperCase());
              return (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  onClick={() => addColor(sw.hex)}
                  className="flex flex-col items-center gap-1 rounded-lg p-1 hover:bg-[#C8A24A]/12"
                >
                  <span
                    className="relative flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-white/25"
                    style={{ backgroundColor: sw.hex }}
                  >
                    {chosen && <Check className="h-3.5 w-3.5 text-[#C8A24A] drop-shadow" />}
                  </span>
                  <span className="w-full truncate text-center text-[8px] text-[#FAF6F0]/75">
                    {sw.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-1.5 border-t border-[#C8A24A]/20 pt-2.5">
            <input
              type="text"
              value={hexDraft}
              onChange={(e) => setHexDraft(e.target.value)}
              placeholder="#C8A24A"
              maxLength={7}
              className="min-h-[34px] flex-1 rounded-lg border border-[#C8A24A]/35 bg-[#0B0B0C] px-2 font-mono text-[11px] text-[#FAF6F0]"
            />
            <button
              type="button"
              onClick={() => addColor(hexDraft)}
              className="min-h-[34px] rounded-lg bg-[#C8A24A] px-3 text-[10px] font-semibold uppercase text-[#0B0B0C]"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

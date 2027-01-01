'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ChapterId } from './layouts/types';

interface JumpSection {
  id: Exclude<ChapterId, 'all'>;
  label: string;
}

interface TopJumpChipProps {
  sections: JumpSection[];
  jumpLabel?: string;
}

/**
 * BUG-14A: Sleek compact top-center collapsible `"Jump to ▾"` chip replacing
 * the overlapping right-edge floating dot rail so nothing covers cards or inputs.
 */
export function TopJumpChip({ sections, jumpLabel = 'Jump to' }: TopJumpChipProps) {
  const [open, setOpen] = useState(false);
  const [availableIds, setAvailableIds] = useState<string[]>(sections.map((s) => s.id));

  const toggleMenu = () => {
    if (!open && typeof document !== 'undefined') {
      const present = sections
        .filter((s) => s.id === 'cover' || Boolean(document.getElementById(`chapter-${s.id}`)))
        .map((s) => s.id);
      setAvailableIds(present.length > 0 ? present : sections.map((s) => s.id));
    }
    setOpen((v) => !v);
  };

  const visibleSections = sections.filter((s) => availableIds.includes(s.id));

  const jumpTo = (id: string) => {
    setOpen(false);
    if (id === 'cover') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(`chapter-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative" dir="ltr">
      <button
        type="button"
        onClick={toggleMenu}
        aria-expanded={open}
        className="inline-flex h-10 touch-manipulation items-center gap-1 rounded-full border border-amber-300/25 bg-black/50 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-100 backdrop-blur-md transition-colors hover:bg-black/70"
      >
        <span>{jumpLabel}</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-1/2 top-[calc(100%+6px)] z-50 min-w-[138px] -translate-x-1/2 rounded-2xl border border-[#C8A24A]/45 bg-[#0B0B0C]/95 p-1.5 shadow-2xl backdrop-blur-md">
          {visibleSections.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpTo(s.id)}
              className="flex min-h-[38px] w-full touch-manipulation items-center rounded-xl px-3 text-start text-[11px] font-medium text-[#FAF6F0]/88 hover:bg-[#C8A24A]/20 hover:text-[#F2D88F]"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import type { ChapterId } from './layouts/types';

interface RailSection {
  id: Exclude<ChapterId, 'all'>;
  label: string;
}

interface RightProgressRailProps {
  sections: RailSection[];
  accentColor: string;
}

/**
 * CR-37B: Refined minimalist right-edge vertical gold dot rail replacing the
 * bulky bottom Chapter Dock. Tapping any dot opens a compact frosted jump
 * popover with section names and closes automatically on selection.
 */
export function RightProgressRail({ sections, accentColor }: RightProgressRailProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? 'cover');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(`chapter-${s.id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id.replace('chapter-', ''));
        }
      },
      { threshold: [0.15, 0.45], rootMargin: '-18% 0px -40% 0px' }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  const jumpTo = (id: string) => {
    setActiveId(id);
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
    <nav
      dir="ltr"
      aria-label="Chapter progress"
      className="fixed right-2.5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-end gap-2"
    >
      <div className="flex flex-col items-center gap-2 rounded-full border border-[#C8A24A]/25 bg-[#0B0B0C]/60 px-1.5 py-2.5 backdrop-blur-md">
        {sections.map((s) => {
          const active = activeId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-label={`Jump to ${s.label}`}
              className="flex h-4 w-4 touch-manipulation items-center justify-center rounded-full focus:outline-none"
            >
              <span
                className="block rounded-full transition-all duration-300"
                style={{
                  width: active ? 7 : 4,
                  height: active ? 7 : 4,
                  backgroundColor: active ? accentColor : 'rgba(250,246,240,0.42)',
                  boxShadow: active ? `0 0 8px ${accentColor}` : 'none',
                }}
              />
            </button>
          );
        })}
      </div>

      {open && (
        <div
          className="absolute right-8 top-1/2 min-w-[132px] -translate-y-1/2 rounded-2xl border border-[#C8A24A]/45 bg-[#0B0B0C]/92 p-1.5 shadow-2xl backdrop-blur-md"
        >
          {sections.map((s) => {
            const active = activeId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => jumpTo(s.id)}
                className={`flex min-h-[38px] w-full touch-manipulation items-center gap-2 rounded-xl px-3 text-start text-[11px] font-medium transition-colors ${
                  active ? 'bg-[#C8A24A]/20 text-[#F2D88F]' : 'text-[#FAF6F0]/80 hover:bg-white/5'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: active ? accentColor : 'rgba(250,246,240,0.35)' }}
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}

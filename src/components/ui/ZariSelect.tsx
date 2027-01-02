'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ZariSelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface ZariSelectProps {
  value: string;
  onChange: (next: string) => void;
  options: ZariSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  compact?: boolean;
  tone?: 'dark' | 'light';
  align?: 'left' | 'right';
}

/**
 * Custom accessible Matte Obsidian & Antique Gold dropdown (BUG-04).
 * Replaces native OS `<select>` radio popups on Android/iOS with >=44px rows,
 * gold active checkmark, keyboard navigation (ArrowUp/Down/Enter/Esc), and RTL safety.
 */
export function ZariSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  disabled = false,
  ariaLabel,
  className = '',
  compact = false,
  tone = 'dark',
  align = 'left',
}: ZariSelectProps) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [menuMaxHeight, setMenuMaxHeight] = useState(256);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const computeMenuPlacement = () => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return { upward: false, maxHeight: 256 };
    const rect = el.getBoundingClientRect();
    const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 14);
    const spaceAbove = Math.max(0, rect.top - 14);
    const upward = spaceBelow < 220 && spaceAbove > spaceBelow;
    const available = upward ? spaceAbove : spaceBelow;
    return {
      upward,
      maxHeight: Math.max(132, Math.min(272, Math.floor(available - 8))),
    };
  };

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    if (!open) {
      const next = computeMenuPlacement();
      setOpenUpward(next.upward);
      setMenuMaxHeight(next.maxHeight);
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }
    setOpen((prev) => !prev);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        const next = computeMenuPlacement();
        setOpenUpward(next.upward);
        setMenuMaxHeight(next.maxHeight);
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1) % Math.max(1, options.length));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        const next = computeMenuPlacement();
        setOpenUpward(next.upward);
        setMenuMaxHeight(next.maxHeight);
        setActiveIndex(selectedIndex >= 0 ? selectedIndex : Math.max(0, options.length - 1));
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 + Math.max(1, options.length)) % Math.max(1, options.length));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (open && options[activeIndex]) {
        e.preventDefault();
        onChange(options[activeIndex].value);
        setOpen(false);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const triggerTone =
    tone === 'light'
      ? 'border-[rgba(154,118,34,0.35)] bg-[#FFFDF9] text-[#1E1815] hover:border-[#9A7622]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-gold)]';

  const menuTone =
    tone === 'light'
      ? 'border-[rgba(154,118,34,0.35)] bg-[#FFFDF9] text-[#1E1815]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]';

  return (
    <div ref={containerRef} className={`relative ${compact ? 'w-full min-w-[104px]' : 'w-full'} ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`flex w-full touch-manipulation items-center justify-between gap-1.5 rounded-xl border text-start transition-colors focus:outline-none focus:ring-1 focus:ring-[#C8A24A] disabled:opacity-50 ${
          compact ? 'min-h-[38px] px-2.5 text-[11px]' : 'min-h-[44px] px-3.5 text-sm'
        } ${triggerTone}`}
      >
        <span className={`truncate ${selected ? '' : 'opacity-60'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#C8A24A] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className={`absolute z-[80] min-w-[168px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border shadow-2xl ${
            openUpward ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
          } ${
            align === 'right' ? 'right-0 left-auto' : 'left-0 right-auto'
          } ${menuTone}`}
        >
          <ul
            role="listbox"
            style={{ maxHeight: menuMaxHeight }}
            className="overflow-y-auto p-1 pb-3 [scrollbar-color:rgba(200,162,74,0.45)_transparent] [scrollbar-width:thin]"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isFocused = idx === activeIndex;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex min-h-[44px] w-full touch-manipulation items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                      isSelected
                        ? 'bg-[#C8A24A]/20 font-medium text-[var(--portal-accent-strong)]'
                        : isFocused
                          ? 'bg-[#C8A24A]/12'
                          : 'hover:bg-[#C8A24A]/10'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate">{opt.label}</span>
                      {opt.sublabel && (
                        <span className="block truncate text-[10px] opacity-65">{opt.sublabel}</span>
                      )}
                    </div>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-[#C8A24A]" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {options.length > 5 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[var(--bg-elevated)] to-transparent"
            />
          )}
        </div>
      )}
    </div>
  );
}

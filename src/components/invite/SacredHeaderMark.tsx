import type { SacredHeader } from '@/types/invitation';

interface SacredHeaderMarkProps {
  header: SacredHeader;
  color: string;
}

export function SacredHeaderMark({ header, color }: SacredHeaderMarkProps) {
  if (header === 'none') return null;

  return (
    <div
      className="flex flex-col items-center justify-center gap-1.5"
      aria-label={`Sacred header: ${header}`}
    >
      {header === 'om' && (
        <span
          className="font-serif text-2xl leading-none"
          style={{ color, fontFamily: 'var(--font-noto-devanagari), serif' }}
        >
          ॐ
        </span>
      )}

      {header === 'ganesha' && (
        <div className="flex flex-col items-center gap-1" style={{ color }}>
          <svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <path
              d="M24 6C19 6 16 10 16 14C16 17 18 19 20 20C15 21 12 25 12 29C12 33 15 36 18 36C20 36 21 35 21 33C21 31 19.5 30 19 28C19 25 21 23 24 23C27 23 29 25 29 28C29 31 27.5 33 27.5 36C27.5 39 30 41 33 40C35.5 39.2 36.5 37 36 35"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="24" cy="14" r="2" fill="currentColor" />
            <path d="M18 10L24 5L30 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span
            className="text-[11px] tracking-[0.14em]"
            style={{ fontFamily: 'var(--font-noto-devanagari), serif' }}
          >
            ॥ श्री गणेशाय नमः ॥
          </span>
        </div>
      )}

      {header === 'bismillah' && (
        <span
          dir="rtl"
          className="text-lg leading-[2.1] tracking-normal"
          style={{ color, fontFamily: 'var(--font-noto-urdu), Georgia, serif' }}
        >
          بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ
        </span>
      )}

      {header === 'cross' && (
        <svg width="26" height="34" viewBox="0 0 28 36" fill="none" aria-hidden="true" style={{ color }}>
          <line x1="14" y1="3" x2="14" y2="33" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="6" y1="12" x2="22" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="14" cy="12" r="2.2" fill="currentColor" opacity="0.55" />
        </svg>
      )}

      {header === 'ik-onkar' && (
        <span
          className="text-2xl font-medium leading-none"
          style={{ color }}
          aria-label="Ik Onkar"
        >
          ੴ
        </span>
      )}

      {header === 'lotus' && (
        <svg width="42" height="28" viewBox="0 0 48 32" fill="none" aria-hidden="true" style={{ color }}>
          <path
            d="M24 6C20 12 20 20 24 26C28 20 28 12 24 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M24 26C16 24 11 19 10 12C16 14 21 19 24 26Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M24 26C32 24 37 19 38 12C32 14 27 19 24 26Z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M12 26C16 28 32 28 36 26" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}

      {header === 'botanical' && (
        <svg width="56" height="20" viewBox="0 0 64 24" fill="none" aria-hidden="true" style={{ color }}>
          <path d="M8 14C20 14 24 10 32 10C40 10 44 14 56 14" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M22 12C20 8 16 7 14 8C16 11 19 12 22 12Z" stroke="currentColor" strokeWidth="1.1" />
          <path d="M42 12C44 8 48 7 50 8C48 11 45 12 42 12Z" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="32" cy="10" r="2" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}

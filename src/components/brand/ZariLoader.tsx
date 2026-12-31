interface ZariLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullscreen?: boolean;
}

const SIZE_MAP = {
  sm: { box: 'h-10 w-10', img: 'h-6 w-6' },
  md: { box: 'h-16 w-16', img: 'h-10 w-10' },
  lg: { box: 'h-24 w-24', img: 'h-14 w-14' },
};

/**
 * Reusable Always-Obsidian Gold Zari Loader (CR-18).
 * Crisp SVG dual-arc orbital spinner rendering cleanly in both Dark Mode
 * and Porcelain Ivory Light Mode with zero layout shift.
 */
export function ZariLoader({
  size = 'md',
  label,
  fullscreen = false,
}: ZariLoaderProps) {
  const s = SIZE_MAP[size];

  const spinner = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3"
    >
      <div className={`relative flex items-center justify-center ${s.box}`}>
        {/* Dual-arc Antique Gold SVG orbital spinner */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 80"
          className="absolute inset-0 h-full w-full animate-spin"
          style={{ animationDuration: '1.6s' }}
          fill="none"
        >
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#C8A24A"
            strokeOpacity="0.18"
            strokeWidth="2"
          />
          <path
            d="M40 4 A36 36 0 0 1 76 40"
            stroke="#C8A24A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M40 76 A36 36 0 0 1 4 40"
            stroke="#F2D88F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Matte Deep Burgundy crest center medallion */}
        <div
          className="flex h-[74%] w-[74%] items-center justify-center rounded-full border border-[#C8A24A]/45 shadow-md"
          style={{
            backgroundColor: '#3B0D19',
            backgroundImage: 'radial-gradient(circle at 50% 42%, #471120 0%, #3B0D19 60%, #290710 100%)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/zari-crest.svg"
            alt=""
            className={`${s.img} object-contain`}
          />
        </div>
      </div>

      {label ? (
        <span
          className="text-[11px] font-medium uppercase tracking-[0.22em]"
          style={{ color: 'var(--portal-accent-strong)' }}
        >
          {label}
        </span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </div>
  );

  if (!fullscreen) return spinner;

  return (
    <div
      className="flex min-h-[100dvh] w-full items-center justify-center px-6"
      style={{ backgroundColor: 'var(--portal-bg)', color: 'var(--portal-ink)' }}
    >
      {spinner}
    </div>
  );
}

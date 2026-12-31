'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { DEFAULT_PORTAL_UI_CONFIG, type PortalUiConfig } from '@/lib/config/uiConfig';

interface ShimmerButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  cta?: PortalUiConfig['cta'];
  className?: string;
  ariaLabel?: string;
}

/**
 * Config-driven Matte Obsidian & Gold Shimmer primary CTA.
 * GPU-composited metallic gold sheen sweep on hover/focus + gentle idle glint,
 * automatically respecting `prefers-reduced-motion`.
 */
export function ShimmerButton({
  children,
  href,
  onClick,
  type = 'button',
  disabled = false,
  cta = DEFAULT_PORTAL_UI_CONFIG.cta,
  className = '',
  ariaLabel,
}: ShimmerButtonProps) {
  const shimmerClass = cta.shimmerEnabled
    ? cta.shimmerIdlePulse
      ? 'zari-shimmer-btn zari-shimmer-idle'
      : 'zari-shimmer-btn'
    : 'zari-shimmer-static';

  const baseClass = `${shimmerClass} relative inline-flex min-h-[44px] touch-manipulation items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-[11px] font-semibold uppercase tracking-[0.16em] transition-transform duration-150 active:scale-[0.98] disabled:opacity-55 ${className}`;

  const style = {
    color: cta.primaryTextHex,
    borderColor: `${cta.goldRimHex}8C`,
  };

  if (href) {
    return (
      <Link href={href} aria-label={ariaLabel} className={baseClass} style={style}>
        <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={baseClass}
      style={style}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

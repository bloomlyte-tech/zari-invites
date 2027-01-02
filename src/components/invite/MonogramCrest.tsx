'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { firstGrapheme, takeGraphemes } from '@/lib/text/grapheme';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(DrawSVGPlugin);
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const OUTER_RING_CIRCUMFERENCE = 2 * Math.PI * 82;

interface MonogramCrestProps {
  hostNames: string;
  accent: string;
  surface: string;
  size?: number;
  isRtl?: boolean;
  /** Concierge override: 2–4 character text monogram (e.g. R&K) */
  customMonogram?: string;
  /** Concierge override: transparent SVG/PNG custom crest URL */
  customMonogramUrl?: string;
  /** CR-54b: Trace outer geometric ring with GSAP DrawSVGPlugin on settle */
  animateRing?: boolean;
}

function getInitials(hostNames: string): string {
  const parts = hostNames
    .split(/\s*(?:&|and|\+|و|और|ಮತ್ತು|மற்றும்|మరియు)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    const a = firstGrapheme(parts[0]);
    const b = firstGrapheme(parts[1]);
    return `${a} · ${b}`;
  }
  const words = hostNames.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${firstGrapheme(words[0])} · ${firstGrapheme(words[1])}`;
  }
  return takeGraphemes(hostNames, 2) || 'Z';
}

export function MonogramCrest({
  hostNames,
  accent,
  surface,
  size = 148,
  isRtl = false,
  customMonogram,
  customMonogramUrl,
  animateRing = false,
}: MonogramCrestProps) {
  const [imgErr, setImgErr] = useState(false);
  const ringRef = useRef<SVGCircleElement | null>(null);
  const hasAnimatedRef = useRef(false);
  const overrideText = customMonogram?.trim().slice(0, 6);
  const initials = overrideText || getInitials(hostNames);
  const showCustomCrest = Boolean(customMonogramUrl) && !imgErr;

  // BUG-33: Run synchronously before paint via useLayoutEffect (and only once per mount)
  // so the outer geometric ring never flashes 100% -> 0% -> 100% right as the hero settles.
  useIsomorphicLayoutEffect(() => {
    const circle = ringRef.current;
    if (!animateRing || !circle || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      circle.style.strokeDasharray = '';
      circle.style.strokeDashoffset = '';
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(circle, {
        strokeDasharray: OUTER_RING_CIRCUMFERENCE,
        strokeDashoffset: OUTER_RING_CIRCUMFERENCE,
      });
      gsap.to(circle, {
        strokeDashoffset: 0,
        duration: 0.65,
        ease: 'power2.out',
      });
    });
    return () => ctx.revert();
  }, [animateRing]);

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`Monogram ${initials}`}
    >
      <svg
        viewBox="0 0 180 180"
        className="absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
        style={{ color: accent }}
      >
        <circle
          ref={ringRef}
          cx="90"
          cy="90"
          r="82"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.72"
        />
        <circle cx="90" cy="90" r="74" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 5" opacity="0.8" />
        <circle cx="90" cy="90" r="66" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 90 90)`}>
            <polygon points="90,4 93,10 90,15 87,10" fill="currentColor" opacity="0.85" />
          </g>
        ))}
        <circle cx="90" cy="90" r="58" fill={surface} opacity="0.82" />
      </svg>
      {showCustomCrest ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={customMonogramUrl}
          alt={`Custom crest ${initials}`}
          onError={() => setImgErr(true)}
          className="relative z-10 h-[58%] w-[58%] object-contain"
        />
      ) : (
        <span
          dir={overrideText ? 'ltr' : isRtl ? 'rtl' : 'ltr'}
          className={`relative z-10 whitespace-nowrap text-center font-serif font-medium tracking-wider ${
            isRtl && !overrideText
              ? 'text-3xl leading-[1.8]'
              : overrideText && overrideText.length >= 4
                ? 'text-2xl'
                : size <= 72
                  ? 'text-base'
                  : 'text-3xl'
          }`}
          style={{ color: accent }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}

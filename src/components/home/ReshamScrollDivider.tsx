'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Scroll-linked golden resham thread hairline divider (CR-33A).
 * Smoothly draws scaleX from 0 -> 1 as the divider enters the viewport.
 */
export function ReshamScrollDivider({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 92%', 'end 55%'],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`mx-auto flex w-full max-w-5xl items-center justify-center px-6 py-6 ${className}`}
    >
      <motion.div
        style={{ scaleX: prefersReduced ? 1 : scaleX, transformOrigin: 'left center' }}
        className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C8A24A]/65 to-[#F2D88F]/80"
      />
      <span className="mx-3 h-1.5 w-1.5 rotate-45 bg-[#C8A24A]/85 shadow-[0_0_8px_rgba(200,162,74,0.55)]" />
      <motion.div
        style={{ scaleX: prefersReduced ? 1 : scaleX, transformOrigin: 'right center' }}
        className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C8A24A]/65 to-[#F2D88F]/80"
      />
    </div>
  );
}

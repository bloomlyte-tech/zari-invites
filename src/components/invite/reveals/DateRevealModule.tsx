'use client';

import type { DateRevealKind } from '@/lib/themes/revealShowcase';
import type { DateRevealProps } from './types';
import { SilkBowReveal } from './SilkBowReveal';
import { AstrolabeDialReveal } from './AstrolabeDialReveal';
import { LanternTasselReveal } from './LanternTasselReveal';
import { GoldFoilScratchReveal } from './GoldFoilScratchReveal';
import { SplitFlapDateReveal } from './SplitFlapDateReveal';

export function DateRevealModule({
  kind,
  ...props
}: DateRevealProps & { kind: DateRevealKind }) {
  return (
    <div className="relative z-10 px-5 py-4">
      {kind === 'silk-bow' && <SilkBowReveal {...props} />}
      {kind === 'astrolabe-dial' && <AstrolabeDialReveal {...props} />}
      {kind === 'lantern-tassel' && <LanternTasselReveal {...props} />}
      {kind === 'gold-foil-scratch' && <GoldFoilScratchReveal {...props} />}
      {kind === 'split-flap' && <SplitFlapDateReveal {...props} />}
    </div>
  );
}

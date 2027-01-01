'use client';

import type { MiniGameKind } from '@/lib/themes/miniGames';
import type { MiniGameBaseProps } from './types';
import { JaaliGateLockGame } from './JaaliGateLockGame';
import { LanternIgniteGame } from './LanternIgniteGame';
import { CrestSnapPuzzleGame } from './CrestSnapPuzzleGame';
import { GoldenPetalsCatchGame } from './GoldenPetalsCatchGame';
import { BrassPolishRevealGame } from './BrassPolishRevealGame';
import { QuickTriviaRevealGame } from './QuickTriviaRevealGame';

export function MiniGameModule({
  kind,
  ...props
}: MiniGameBaseProps & { kind: MiniGameKind }) {
  return (
    <div className="relative z-10 px-5 py-4">
      {kind === 'jaali-gate-lock' && <JaaliGateLockGame {...props} />}
      {kind === 'lantern-ignite' && <LanternIgniteGame {...props} />}
      {kind === 'crest-snap-puzzle' && <CrestSnapPuzzleGame {...props} />}
      {kind === 'golden-petals-catch' && <GoldenPetalsCatchGame {...props} />}
      {kind === 'brass-polish-reveal' && <BrassPolishRevealGame {...props} />}
      {kind === 'quick-trivia-reveal' && <QuickTriviaRevealGame {...props} />}
    </div>
  );
}

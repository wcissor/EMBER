// Scene J: the lockup. A hard cut on the hit: the maroon button that grew out of the bar is the bull, a touch large,
// settling into the lockup (v6's). Then the line, the call to action and the plans.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TL} from './config';
import {perLang, copy} from './copy';
import {C, FONT, TYPE} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {FULL, MarkFull} from '../film/Mark';
import {serifW} from '../film/metrics';
import {Box} from '../v6/ui';

const MARK_H = 176;
const MARK_W = (MARK_H * FULL.w) / FULL.h;
const GAP = 30;
const LY = 392;
const BIG_H = 360;
const lockup = perLang((T) => {
  const wordW = serifW(T.word, 124, 500, -0.02);
  return {left: 540 - (MARK_W + GAP + wordW) / 2, ctaW: serifW(T.cta, 30) + 84};
});

export const End: React.FC<{f: number}> = ({f}) => {
  if (f < TL.bull) return null;
  const T = copy();
  const L = lockup();
  const bullIn = ease(f, TL.bull, 10, EASE.settle);
  const lock = ease(f, TL.lockup, 18, EASE.camera);
  const h = lerp(BIG_H, MARK_H, lock);
  const cx = lerp(540, L.left + MARK_W / 2, lock);
  const cy = lerp(540, LY, lock);
  const word = ease(f, TL.wordmark, 14, EASE.enter);
  const tag = ease(f, TL.tagline - 4, 12, EASE.enter);
  const cta = ease(f, TL.cta, 12, EASE.settle);
  const plans = ease(f, TL.plans, 12, EASE.enter);
  return (
    <AbsoluteFill style={{background: C.page}}>
      <div style={{position: 'absolute', left: cx - (h * FULL.w) / FULL.h / 2, top: cy - h / 2, transform: `scale(${1.05 - 0.05 * bullIn})`}}>
        <MarkFull height={h} color={C.maroon} eye={C.page} blink={bump(f, TL.blink, 8)} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: L.left + MARK_W + GAP,
          top: LY - 70,
          height: 140,
          display: 'flex',
          alignItems: 'center',
          maskImage: `linear-gradient(to right, black ${lerp(-30, 100, word)}%, transparent ${lerp(0, 130, word)}%)`,
          WebkitMaskImage: `linear-gradient(to right, black ${lerp(-30, 100, word)}%, transparent ${lerp(0, 130, word)}%)`,
          transform: `translateX(${(1 - word) * -24}px)`,
        }}
      >
        <span style={{...TYPE.word, color: C.maroon}}>{T.word}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: LY + 150 - 26,
          height: 52,
          textAlign: 'center',
          fontFamily: FONT.serif,
          fontWeight: 500,
          fontSize: 42,
          lineHeight: '52px',
          letterSpacing: '-0.01em',
          color: C.maroon,
          whiteSpace: 'pre',
          opacity: tag,
          transform: `translateY(${(1 - tag) * 12}px)`,
        }}
      >
        {T.tagline}
      </div>
      <Box
        x={540}
        y={LY + 262}
        w={L.ctaW}
        h={76}
        style={{
          borderRadius: 38,
          background: C.maroon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: ease(f, TL.cta, 5, EASE.linear),
          transform: `scale(${0.9 + 0.1 * cta})`,
        }}
      >
        <span style={{...TYPE.node, color: C.cream}}>{T.cta}</span>
      </Box>
      <div style={{position: 'absolute', left: 0, width: 1080, top: LY + 340 - 12, textAlign: 'center', ...TYPE.label, opacity: plans}}>{T.plans}</div>
    </AbsoluteFill>
  );
};

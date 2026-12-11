// Scene I: the lockup, as in v7 (end.tsx), on v8's soft light. A hard cut on the bar: the maroon button that grew out
// of the bar is the bull, a touch large, settling into the lockup; then the line, the call to action and the plans.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT, TYPE} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {FULL, MarkFull} from '../film/Mark';
import {serifW} from '../film/metrics';
import {perLang, copy} from '../v7/copy';
import {Box} from '../v6/ui';
import {Backdrop} from './backdrop';
import {TL} from './config';

const MARK_H = 176;
const MARK_W = (MARK_H * FULL.w) / FULL.h;
const GAP = 30;
const LY = 392;
const BIG_H = 360;
const lockup = perLang((T) => {
  const wordW = serifW(T.word, 124, 500, -0.02);
  return {left: 540 - (MARK_W + GAP + wordW) / 2, ctaW: serifW(T.cta, 30) + 84};
});

// after the cut (TL.bull): the lockup settles, then the wordmark, the line, the button and the plans; a blink
export const AT = {lockup: 15, wordmark: 28, tagline: 45, cta: 75, plans: 85, blink: 108};

export const End8: React.FC<{f: number}> = ({f}) => {
  if (f < TL.bull) return null;
  const t = f - TL.bull;
  const T = copy();
  const L = lockup();
  const bullIn = ease(t, 0, 10, EASE.settle);
  const lock = ease(t, AT.lockup, 18, EASE.camera);
  const h = lerp(BIG_H, MARK_H, lock);
  const cx = lerp(540, L.left + MARK_W / 2, lock);
  const cy = lerp(540, LY, lock);
  const word = ease(t, AT.wordmark, 14, EASE.enter);
  const tag = ease(t, AT.tagline - 4, 12, EASE.enter);
  const cta = ease(t, AT.cta, 12, EASE.settle);
  const plans = ease(t, AT.plans, 12, EASE.enter);
  const mask = `linear-gradient(to right, black ${lerp(-30, 100, word)}%, transparent ${lerp(0, 130, word)}%)`;
  return (
    <AbsoluteFill>
      <Backdrop f={f} />
      <div style={{position: 'absolute', left: cx - (h * FULL.w) / FULL.h / 2, top: cy - h / 2, transform: `scale(${1.05 - 0.05 * bullIn})`}}>
        <MarkFull height={h} color={C.maroon} eye={C.page} blink={bump(t, AT.blink, 8)} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: L.left + MARK_W + GAP,
          top: LY - 70,
          height: 140,
          display: 'flex',
          alignItems: 'center',
          maskImage: mask,
          WebkitMaskImage: mask,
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
          opacity: ease(t, AT.cta, 5, EASE.linear),
          transform: `scale(${0.9 + 0.1 * cta})`,
        }}
      >
        <span style={{...TYPE.node, color: C.cream}}>{T.cta}</span>
      </Box>
      <div style={{position: 'absolute', left: 0, width: 1080, top: LY + 340 - 12, textAlign: 'center', ...TYPE.label, opacity: plans}}>{T.plans}</div>
    </AbsoluteFill>
  );
};

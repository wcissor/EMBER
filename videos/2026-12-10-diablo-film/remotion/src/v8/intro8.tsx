// The opening (scene O, the film's first bar): the film says its name, as a product's launch film does. On the soft
// light, the bull settles in with "Introducing" over it, the wordmark is drawn in beside it, and after a second's hold
// all of it lifts away as the conversation's bar comes up; the ask then types where the name was. The lockup is the
// end card's (end8.tsx), so the film opens and closes on the same mark.
import React from 'react';
import {C, FONT, TYPE} from '../film/theme';
import {EASE, ease} from '../film/motion';
import {FULL, MarkFull} from '../film/Mark';
import {serifW} from '../film/metrics';
import {perLang, copy, Lang} from '../v7/copy';
import {COPY8} from './copy8';
import {INTRO_AT} from './config';

const MARK_H = 176;
const MARK_W = (MARK_H * FULL.w) / FULL.h;
const GAP = 30;
/** The lockup's middle, a little above the frame's, with "Introducing" over it. */
const LY = 560;
const EYEBROW = {size: 28, gap: 64};

const lockup = perLang((T) => {
  const wordW = serifW(T.word, 124, 500, -0.02);
  return {left: 540 - (MARK_W + GAP + wordW) / 2};
});

export const Intro8: React.FC<{f: number; lang: Lang}> = ({f, lang}) => {
  const T = copy();
  const L = lockup();
  const mark = ease(f, INTRO_AT.mark, 14, EASE.settle);
  const brow = ease(f, INTRO_AT.eyebrow, 12, EASE.enter);
  const word = ease(f, INTRO_AT.word, 14, EASE.enter);
  const out = ease(f, INTRO_AT.out, 12, EASE.camera); // a smooth lift: it is gone as the caret shows
  if (out >= 0.999) return null;
  const mask = `linear-gradient(to right, black ${-30 + 130 * word}%, transparent ${130 * word}%)`;
  const lift = -26 * out;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateY(${lift.toFixed(2)}px)`, filter: out > 0.001 ? `blur(${(6 * out).toFixed(2)}px)` : undefined}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: LY - MARK_H / 2 - EYEBROW.gap - EYEBROW.size,
          height: EYEBROW.size + 8,
          textAlign: 'center',
          fontFamily: FONT.mono,
          fontWeight: 500,
          fontSize: EYEBROW.size,
          lineHeight: `${EYEBROW.size + 8}px`,
          letterSpacing: '0.16em',
          color: C.muted,
          whiteSpace: 'pre',
          opacity: brow,
          transform: `translateY(${((1 - brow) * 10).toFixed(2)}px)`,
        }}
      >
        {COPY8[lang].introducing.toLocaleUpperCase(lang === 'az' ? 'az' : 'en')}
      </div>
      <div style={{position: 'absolute', left: L.left, top: LY - MARK_H / 2, opacity: Math.min(1, mark * 1.6), transform: `scale(${(0.94 + 0.06 * mark).toFixed(4)})`, transformOrigin: '50% 60%'}}>
        <MarkFull height={MARK_H} color={C.maroon} eye={C.page} />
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
          transform: `translateX(${((1 - word) * -24).toFixed(2)}px)`,
        }}
      >
        <span style={{...TYPE.word, color: C.maroon}}>{T.word}</span>
      </div>
    </div>
  );
};

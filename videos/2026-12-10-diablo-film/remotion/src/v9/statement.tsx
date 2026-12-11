// A statement, as the reference film sets them: a short line or two in the serif, large, each word fading and
// sharpening in a moment after the one before, held while the device beside it works, then lifted away together.
import React from 'react';
import {C, FONT} from '../film/theme';
import {EASE, clamp01, ease} from '../film/motion';
import {serifW} from '../film/metrics';

const LH = 1.1;
const TRACK = -0.02;
/** Frames between one word and the next. */
export const WORD_STAGGER = 6;
const IN = 14;
const OUT = 10;

/** The size the lines take: `px`, or smaller if the widest line would not fit `maxW`. */
export const statementPx = (lines: string[], px: number, maxW: number) => {
  const w = Math.max(...lines.map((l) => serifW(l, 1, 400, TRACK)));
  return Math.min(px, Math.floor(maxW / w));
};

/** One word's look at frame f: it rises out of a blur from `at`, and goes from `out`. */
export const wordLook = (f: number, at: number, out: number, size: number) => {
  const p = ease(f, at, IN, EASE.enter);
  const e = ease(f, out, OUT, EASE.exit);
  return {
    opacity: clamp01(1.4 * p) * (1 - e),
    blur: 12 * (1 - p) + 8 * e,
    dy: 0.28 * size * (1 - p) - 0.24 * size * e,
  };
};

// The words sit in one inline span: a flex line would drop the spaces between them.
export const Words: React.FC<{f: number; text: string; at: number; out: number; size: number; color?: string; weight?: 400 | 500; first?: number}> = ({
  f,
  text,
  at,
  out,
  size,
  color = C.maroon,
  weight = 400,
  first = 0,
}) => (
  <span style={{whiteSpace: 'pre'}}>
    {text.split(' ').map((w, i) => {
      const k = first + i;
      const l = wordLook(f, at + k * WORD_STAGGER, out + k * 1.5, size);
      return (
        <React.Fragment key={i}>
          {i > 0 ? ' ' : null}
          <span
            style={{
              display: 'inline-block',
              opacity: l.opacity,
              filter: l.blur > 0.05 ? `blur(${l.blur.toFixed(2)}px)` : undefined,
              transform: `translateY(${l.dy.toFixed(2)}px)`,
              fontFamily: FONT.serif,
              fontWeight: weight,
              color,
            }}
          >
            {w}
          </span>
        </React.Fragment>
      );
    })}
  </span>
);

/** The statement's lines, left-aligned at x, centred on yMid. */
export const Statement: React.FC<{f: number; lines: string[]; x: number; yMid: number; at: number; out: number; px: number; maxW: number}> = ({
  f,
  lines,
  x,
  yMid,
  at,
  out,
  px,
  maxW,
}) => {
  if (f < at - 1 || f > out + 30) return null;
  const size = statementPx(lines, px, maxW);
  const lh = size * LH;
  const top = yMid - (lines.length * lh) / 2;
  let first = 0;
  return (
    <>
      {lines.map((line, i) => {
        const el = (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: top + i * lh,
              height: lh,
              display: 'flex',
              alignItems: 'center',
              whiteSpace: 'pre',
              fontSize: size,
              lineHeight: 1,
              letterSpacing: `${TRACK}em`,
            }}
          >
            <Words f={f} text={line} at={at} out={out} size={size} first={first} />
          </div>
        );
        first += line.split(' ').length;
        return el;
      })}
    </>
  );
};

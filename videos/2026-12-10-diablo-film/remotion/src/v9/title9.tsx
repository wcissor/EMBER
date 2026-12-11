// The name, as the reference film introduces its product after a short opening: the bull draws itself into its
// tile, a small pill says "Introducing", the wordmark writes in beside the tile, and the line comes in word by word.
// The end card is the same lockup with the button to get it and the plans.
import React from 'react';
import {C, FONT} from '../film/theme';
import {FULL, MARK_PARTS, MARK_PATH, MARK_TIPS} from '../film/Mark';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {SANS} from '../v8/fonts8';
import {Words} from './statement';
import {LOCK} from './config';
import {SHADOW} from './chat9';

// ---- The bull, drawn stroke by stroke, then filled
/** When each outline draws, as parts of the drawing's time (0–1): the head and its horn first, the tail, the eyes. */
const ORDER: {d: string; a: number; b: number}[] = [
  {d: MARK_PARTS.head, a: 0, b: 0.6},
  {d: MARK_PARTS.horn, a: 0.46, b: 0.64},
  {d: MARK_PARTS.tail, a: 0.2, b: 0.78},
  {d: MARK_PARTS.tailTip, a: 0.72, b: 0.84},
  {d: MARK_PARTS.eyeL, a: 0.62, b: 0.9},
  {d: MARK_PARTS.eyeR, a: 0.7, b: 1},
];

/** The mark `height` px tall: `draw` 0 → 1 draws its outlines, `fill` 0 → 1 fills it (the outlines give way). */
export const DrawnMark: React.FC<{height: number; draw: number; fill: number; color?: string; style?: React.CSSProperties}> = ({height, draw, fill, color = C.cream, style}) => {
  const width = (height * FULL.w) / FULL.h;
  const sw = (1.9 * FULL.h) / height; // a 1.9 px line at any size
  return (
    <svg width={width} height={height} viewBox={`${FULL.x} ${FULL.y} ${FULL.w} ${FULL.h}`} style={{display: 'block', overflow: 'visible', ...style}}>
      {fill > 0.001 ? (
        <g opacity={fill}>
          <path d={MARK_PATH} fill={color} fillRule="evenodd" />
          <path d={MARK_TIPS} fill={color} />
        </g>
      ) : null}
      {fill < 0.999
        ? ORDER.map((o, i) => {
            const p = ease(draw, o.a, o.b - o.a, EASE.camera);
            if (p <= 0) return null;
            return (
              <path
                key={i}
                d={o.d}
                pathLength={1}
                fill="none"
                stroke={color}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1 1"
                strokeDashoffset={1 - p}
                opacity={1 - fill}
              />
            );
          })
        : null}
    </svg>
  );
};

// ---- The lockup
export const WORD_TRACK = -0.02;
export const lockupGeo = (word: string, cy: number) => {
  const wordW = serifW(word, LOCK.word, 500, WORD_TRACK);
  const total = LOCK.tile + LOCK.gap + wordW;
  const left = 960 - total / 2;
  return {tileCx: left + LOCK.tile / 2, tileCy: cy, wordX: left + LOCK.tile + LOCK.gap, wordW, cy};
};

/** The wordmark, written in from its left edge (`p` 0 → 1) as it slides a little to its place. */
export const Wordmark: React.FC<{x: number; cy: number; text: string; p: number; a?: number}> = ({x, cy, text, p, a = 1}) => {
  if (p <= 0.001 || a <= 0.001) return null;
  const e = ease(p, 0, 1, EASE.enter);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: cy - LOCK.word * 0.62,
        height: LOCK.word * 1.24,
        display: 'flex',
        alignItems: 'center',
        whiteSpace: 'pre',
        fontFamily: FONT.serif,
        fontWeight: 500,
        fontSize: LOCK.word,
        lineHeight: 1,
        letterSpacing: `${WORD_TRACK}em`,
        color: C.maroon,
        opacity: a,
        clipPath: `inset(-20% ${((1 - e) * 100).toFixed(2)}% -20% 0)`,
        transform: `translateX(${lerp(-24, 0, e).toFixed(2)}px)`,
      }}
    >
      {text}
    </div>
  );
};

/** The small pill over the name. */
export const IntroPill: React.FC<{cx: number; cy: number; text: string; p: number; out: number}> = ({cx, cy, text, p, out}) => {
  if (p <= 0.001 || out >= 0.999) return null;
  const px = 28;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy - 28,
        height: 56,
        padding: '0 30px',
        borderRadius: 28,
        background: '#FFFFFF',
        boxShadow: SHADOW(0.3),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: clamp01(1.5 * p) * (1 - out),
        transform: `translate(-50%, ${(14 * (1 - p) - 16 * out).toFixed(2)}px) scale(${lerp(0.92, 1, p).toFixed(4)})`,
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: px,
        lineHeight: 1,
        color: C.maroon,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** A line under the lockup, its words coming in one after another (as the statements'). */
export const Tagline: React.FC<{f: number; cy: number; text: string; at: number; out: number; px?: number; color?: string}> = ({f, cy, text, at, out, px = 64, color = C.maroon}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      width: 1920,
      top: cy - px * 0.62,
      height: px * 1.24,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      whiteSpace: 'pre',
      fontSize: px,
      lineHeight: 1,
      letterSpacing: '-0.01em',
    }}
  >
    <Words f={f} text={text} at={at} out={out} size={px} color={color} />
  </div>
);

/** The button to get it: maroon, cream type, as the bar's button is. */
export const CtaButton: React.FC<{cx: number; cy: number; text: string; p: number}> = ({cx, cy, text, p}) => {
  if (p <= 0.001) return null;
  const px = 40;
  const w = serifW(text, px, 400) + 96;
  const h = 92;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        borderRadius: h / 2,
        background: C.maroon,
        boxShadow: SHADOW(0.4),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: clamp01(1.5 * p),
        transform: `translateY(${(18 * (1 - p)).toFixed(2)}px) scale(${lerp(0.94, 1, p).toFixed(4)})`,
        fontFamily: FONT.serif,
        fontWeight: 400,
        fontSize: px,
        lineHeight: 1,
        color: C.cream,
        whiteSpace: 'pre',
      }}
    >
      {text}
    </div>
  );
};

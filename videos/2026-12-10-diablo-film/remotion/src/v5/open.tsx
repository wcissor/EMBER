// The open: on the light ground the maroon bull comes into focus out of the aura, then the word sweeps in on
// "Diablo". Both breathe; both leave out of focus as the bar rises. The end lockup reuses Mark5 and Wordmark.
import React from 'react';
import {C, FONT} from '../film/theme';
import {EASE, clamp01, ease, lerp, wave} from '../film/motion';
import {MarkFull} from '../film/Mark';
import {dissolve} from './aura';
import type {Timeline} from './timing';

const TRACK = -0.02;

/** The bull, `height` px tall, centred on (x, y), coming into focus from `at`. */
export const Mark5: React.FC<{f: number; x: number; y: number; height: number; at: number; dur?: number; color?: string}> = ({
  f,
  x,
  y,
  height,
  at,
  dur = 30,
  color = C.maroon,
}) => {
  const t = ease(f, at, dur, EASE.enter);
  if (t <= 0) return null;
  const width = (height * 312) / 445;
  const breathe = 1 + 0.006 * wave(f - at, 150);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - width / 2,
        top: y - height / 2,
        width,
        height,
        opacity: clamp01(t * 1.4),
        filter: t < 1 ? `blur(${(1 - t) * 16}px)` : undefined,
        transform: `scale(${lerp(0.9, 1, t) * breathe})`,
      }}
    >
      <MarkFull height={height} color={color} />
    </div>
  );
};

/** "Diablo" in Newsreader 500, centred on (x, y), swept in from the left from `at` (a soft edge, as if written in light). */
export const Wordmark: React.FC<{f: number; x: number; y: number; size: number; at: number; dur?: number; color?: string}> = ({
  f,
  x,
  y,
  size,
  at,
  dur = 22,
  color = C.maroon,
}) => {
  const t = ease(f, at, dur, EASE.settle);
  if (t <= 0) return null;
  const edge = lerp(-30, 130, t); // the sweep's leading edge, % of the word's width
  const mask = t >= 1 ? undefined : `linear-gradient(90deg, #000 ${edge - 30}%, transparent ${edge}%)`;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: y - size / 2,
        height: size,
        display: 'flex',
        justifyContent: 'center',
        transform: `translate(${x - 540}px, ${(1 - t) * size * 0.16}px)`,
      }}
    >
      <div
        style={{
          fontFamily: FONT.serif,
          fontWeight: 500,
          fontSize: size,
          lineHeight: `${size}px`,
          letterSpacing: `${TRACK}em`,
          color,
          whiteSpace: 'pre',
          maskImage: mask,
          WebkitMaskImage: mask,
          filter: t < 0.7 ? `blur(${(0.7 - t) * 8}px)` : undefined,
        }}
      >
        Diablo
      </div>
    </div>
  );
};

export const Open: React.FC<{f: number; T: Timeline}> = ({f, T}) => {
  const out = dissolve(f, T.barIn - 6, 16, 14, 0.95);
  if (out.t <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: '540px 500px', ...out.style}}>
      <Mark5 f={f} x={540} y={420} height={196} at={T.markIn} />
      <Wordmark f={f} x={540} y={648} size={112} at={T.wordIn} />
    </div>
  );
};

// Motion tokens and helpers. Everything is computed from the frame number (fractional frames are fine: the
// motion-blur render samples several instants inside each frame, as many as its speed needs: shutter.ts).
import {Easing, interpolate} from 'remotion';

export const EASE = {
  enter: Easing.bezier(0.16, 1, 0.3, 1), // entrances: fast start, long soft landing (0.3–0.45 s)
  camera: Easing.bezier(0.65, 0, 0.35, 1), // camera and layout moves
  snap: Easing.bezier(0.05, 0.75, 0.1, 1), // a snap: most of the move in the first frames
  exit: Easing.bezier(0.7, 0, 0.84, 0), // exits: slow start, gone fast (0.25 s)
  // measured from the reference film (reference/tokens.json)
  step: Easing.bezier(0.8, 0, 0, 1), // a list advancing one row: a slow wind-up, a snap, a long settle (0.7 s)
  settle: Easing.bezier(0.2, 0.8, 0.5, 1), // coming to rest after a move (0.55 s)
  drift: Easing.bezier(0.1, 0.4, 0.1, 1), // easing to rest after a morph (0.8 s)
  accel: Easing.bezier(0.55, 0, 1, 0.45), // faster and faster (a fly-through, the run into the next scene)
  linear: (t: number) => t,
};

export const D = {
  enter: 12, // 0.4 s
  text: 12, // each word rises out of its line in 0.4 s
  textStagger: 2, // frames between words
  exitStagger: 1.5,
  exit: 8, // 0.27 s
  draw: 9, // a connection draws in 9 frames
  lead: 6, // a line leads its piece by 6 frames
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (f: number, start: number, dur: number, fn: (t: number) => number = EASE.enter) =>
  interpolate(f, [start, start + dur], [0, 1], {easing: fn, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Critically damped spring from 0 to 1 starting at `start`, settled (99.5 %) after `dur` frames. No overshoot. */
export const crit = (f: number, start: number, dur: number) => {
  const t = f - start;
  if (t <= 0) return 0;
  const w = 7.43 / dur;
  const v = 1 - (1 + w * t) * Math.exp(-w * t);
  return t >= dur * 1.6 ? 1 : v;
};

/** In at `a` over `din` frames, out at `b` over `dout` frames: 0 → 1 → 0. */
export const inOut = (f: number, a: number, din: number, b: number, dout: number, fin = EASE.enter, fout = EASE.exit) =>
  Math.min(ease(f, a, din, fin), 1 - ease(f, b, dout, fout));

/** Smooth periodic drift; `period` in frames, so a loop of that length has no jump where it wraps. */
export const wave = (f: number, period: number, phase = 0) => Math.sin(((f / period) + phase) * Math.PI * 2);

/** A short bump 0 → 1 → 0 over `len` frames from `t` (sine). */
export const bump = (f: number, t: number, len: number) => {
  const x = f - t;
  return x < 0 || x > len ? 0 : Math.sin((x / len) * Math.PI);
};

/** Deterministic hash noise in [0, 1). */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

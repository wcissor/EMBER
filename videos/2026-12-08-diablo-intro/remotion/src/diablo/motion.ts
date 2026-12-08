// Motion tokens and helpers. Everything is computed from the frame number.
import {Easing, interpolate} from 'remotion';

export const EASE = {
  enter: Easing.bezier(0.22, 1, 0.36, 1), // entrances, 0.5–0.7 s
  camera: Easing.bezier(0.65, 0, 0.35, 1), // camera and layout moves, 0.8–1.2 s
  exit: Easing.bezier(0.4, 0, 1, 1), // exits, 0.2–0.3 s
  linear: (t: number) => t,
};

export const D = {
  enter: 16, // 0.53 s
  text: 18, // statements rise 14 px over 0.6 s
  textStagger: 2.4, // 0.08 s between lines
  exit: 8, // 0.27 s
  camera: 30, // 1 s
  draw: 16, // a connection draws in 16 frames, ease-out
  lead: 8, // lines lead their nodes by 8 frames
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

/** Smooth periodic drift; `period` in frames, so a loop of that length is seamless. */
export const wave = (f: number, period: number, phase = 0) => Math.sin(((f / period) + phase) * Math.PI * 2);

/** Deterministic hash noise in [0, 1). */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

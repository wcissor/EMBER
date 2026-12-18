// Motion helpers: the site's easing curves (--ease-out, --ease-expo, --ease-in-out) and a few physical moves.
import {Easing, interpolate} from 'remotion';

export const E = {
  out: Easing.bezier(0.22, 1, 0.36, 1),
  expo: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.76, 0, 0.24, 1),
  cam: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.33, 1, 0.68, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  inCubic: Easing.bezier(0.32, 0, 0.67, 0),
  linear: (t: number) => t,
};

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 from frame a over d frames. */
export const prog = (f: number, a: number, d: number, e: (t: number) => number = E.expo) =>
  d <= 0 ? (f >= a ? 1 : 0) : interpolate(f, [a, a + d], [0, 1], {...CL, easing: e});
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Deterministic random numbers (mulberry32). */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Mix two #rrggbb colours. */
export const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp01(t)).toString(16).padStart(2, '0')).join('');
};

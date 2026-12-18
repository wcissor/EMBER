// Acting helpers: keyframes, smooth noise, blinks and breathing. Everything is a pure function of the frame number
// (seeded, no clock), so every frame renders the same way twice.
import {Easing, random} from 'remotion';

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // entrances
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // camera and body moves
  in: Easing.bezier(0.55, 0, 1, 0.45), // exits
  snap: Easing.bezier(0.3, 1.35, 0.5, 1), // a small overshoot for toy-like pops (props, sunglasses)
  linear: (t: number) => t,
};

export type Key = [number, number] | [number, number, (t: number) => number];

/** Piecewise keyframes [frame, value, easing into this key]. Holds before the first key and after the last. */
export const kf = (f: number, keys: Key[], def: (t: number) => number = EASE.inOut): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const p = keys[i - 1];
    if (f <= k[0]) {
      const t = (f - p[0]) / Math.max(1e-6, k[0] - p[0]);
      return p[1] + (k[1] - p[1]) * (k[2] ?? def)(Math.max(0, Math.min(1, t)));
    }
  }
  return keys[keys.length - 1][1];
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number, e: (t: number) => number = EASE.inOut) => e(clamp01((f - a) / Math.max(1e-6, b - a)));

/** Smooth value noise in −1…1 (one knot per unit of t). */
export const noise = (seed: string, t: number) => {
  const i = Math.floor(t);
  const u = t - i;
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  const s = u * u * (3 - 2 * u);
  return a + (b - a) * s;
};

/** 0 open … 1 shut. A blink every 2.4–4.6 s (seeded per character), 6 frames long: 2 to close, 4 to open. */
export const blink = (f: number, seed: string) => {
  let t = Math.floor(random(`${seed}-b0`) * 60);
  for (let k = 1; t <= f + 6; k++) {
    const d = f - t;
    if (d >= 0 && d < 6) return d < 2 ? (d + 1) / 2 : 1 - (d - 1) / 5;
    t += 72 + Math.floor(random(`${seed}-b${k}`) * 66);
  }
  return 0;
};

/** Breathing scale (1 ± 0.6 %), a 3.6 s cycle with a seeded phase. */
export const breathe = (f: number, seed: string) => 1 + 0.006 * Math.sin((f / 108) * Math.PI * 2 + random(`${seed}-br`) * 6.28);

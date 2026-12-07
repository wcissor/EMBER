// Motion tokens (section 7), in frames at 30 fps, plus the rig's acting helpers (from the courtyard reels).
import {Easing, interpolate, random, spring} from 'remotion';
import {FPS} from './config';

export const EASE = {
  ui: Easing.bezier(0.16, 1, 0.3, 1), // labels, sticker, bubble
  push: Easing.bezier(0.65, 0, 0.35, 1), // the row 9 push-in
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
};

export const T = {
  labelIn: 10.5, // 0.35 s, scale 0.92 → 1 + opacity
  textSwap: 6, // 0.2 s crossfade
  // RULE BREAK (on purpose): the «huss» sticker and the bubble land on the beat, so they pop in 0.18 s, not 0.35 s.
  stickerIn: 5.4, // 0.18 s, scale 0.6 → 1
  stickerOut: 3.6, // 0.12 s
  pushIn: 43, // 1.43 s, 100% → 112%
  pump: 6, // 0.2 s, 1 → 1.035 → 1 (once, f386)
  logoIn: 12, // 0.4 s, 0.96 → 1 + fade
  endStagger: 4.5, // 0.15 s between the logo, URL and CTA
  cursorIn: 6, // 0.2 s ease-out into each click; a one-frame press
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (frame: number, start: number, dur: number, fn: (t: number) => number = EASE.out) =>
  interpolate(frame, [start, start + dur], [0, 1], {easing: fn, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const SPRING = {
  pose: {damping: 14, stiffness: 220, mass: 0.8},
  settle: {damping: 200, stiffness: 120, mass: 1},
  hero: {damping: 19, stiffness: 170, mass: 1},
};
export const springAt = (frame: number, start: number, name: keyof typeof SPRING, durationInFrames?: number) =>
  spring({frame: frame - start, fps: FPS, config: SPRING[name], durationInFrames});

export const rand = (seed: string, a = 0, b = 1) => a + random(seed) * (b - a);
export const noise1D = (seed: string, t: number) => {
  const i = Math.floor(t);
  const f = t - i;
  const a = random(`${seed}-${i}`) * 2 - 1;
  const b = random(`${seed}-${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};
/** Pose-to-pose acting with a little anticipation (the rig's keys use it). */
export const act = (frame: number, start: number, anticipation = 4, amount = 0.12) => {
  if (frame < start - anticipation) return 0;
  if (frame < start) return -amount * Math.sin(((frame - (start - anticipation)) / anticipation) * Math.PI * 0.5);
  return springAt(frame, start, 'pose');
};

/** Label entrance: scale 0.92 → 1 and opacity over 0.35 s. The cue frame already shows the first step (f + 1), so
 *  nothing lands a frame late. */
export const labelIn = (f: number, at: number) => {
  const t = ease(f + 1, at, T.labelIn, EASE.ui);
  return {opacity: t, scale: 0.92 + 0.08 * t};
};
/** Sticker / bubble pop: scale 0.6 → 1 in 0.18 s, visible on its own frame (f + 1); fades in 0.12 s before `until`. */
export const pop = (f: number, at: number, until: number) => {
  const t = ease(f + 1, at, T.stickerIn, EASE.ui);
  const out = until > at ? 1 - ease(f, until - T.stickerOut, T.stickerOut, EASE.in) : 1;
  return {opacity: Math.min(t, out) * (f >= at ? 1 : 0), scale: 0.6 + 0.4 * t};
};

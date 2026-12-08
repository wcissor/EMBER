// Shared state of the system as a function of the frame: camera, parallax, focus (code flips), ripple, gather.
import {TL} from './config';
import {CAM_LEFT, GATHER} from './layout';
import {EASE, clamp01, ease, inOut, lerp, wave} from './motion';

export type Mode = 'film' | 'poster' | 'loop';

/** Camera on the system: identity in shots 1–4, then the system moves left for shots 5–7. */
export const camAt = (f: number, mode: Mode) => {
  if (mode !== 'film') return {s: 1, tx: 0, ty: 0};
  const p = ease(f, TL.camLeft, 32, EASE.camera);
  return {s: lerp(1, CAM_LEFT.s, p), tx: lerp(0, CAM_LEFT.tx, p), ty: lerp(0, CAM_LEFT.ty, p)};
};

/** Whole-frame hits (at most three): the send, the Go live tap. (The third is the logo forming.) */
export const pumpAt = (f: number) => {
  const bump = (t: number, amp: number) => {
    const x = f - t;
    if (x < 0 || x > 14) return 0;
    return amp * Math.sin((x / 14) * Math.PI) * Math.exp(-x / 10);
  };
  return 1 + bump(TL.send, 0.012) + bump(TL.tap, 0.014);
};

// Depth of each row for parallax (the infrastructure layer sits lowest).
export const DEPTH = {chip: 1.15, labels: 1, agents: 1, tools: 0.9, chamber: 0.8, infra: 0.6};

/** Row offset: the slabs lock in with a small tilt, then a slow drift (8 s period, so the loop is seamless). */
export const rowOffset = (f: number, mode: Mode, depth: number) => {
  const tilt = mode === 'film' ? ease(f, TL.slabs[0] - 4, 28, EASE.camera) : 1;
  const on = mode === 'film' ? ease(f, TL.rest, 40, EASE.camera) * (1 - ease(f, TL.gather, 10)) : 1;
  const dx = 6 * wave(f, 240) * on;
  const dy = 3.5 * wave(f, 240, 0.25) * on;
  return {x: dx * depth, y: dy * depth - 14 * tilt * (depth - 0.6)};
};

/** Focus on a flipped piece dims the rest. */
export const FLIPS = [
  {at: TL.flip1, hold: 34},
  {at: TL.flip2, hold: 24},
];
export const flipPhase = (f: number, at: number, hold: number) => {
  const lift = inOut(f, at, 10, at + 26 + hold + 18, 10);
  const open = ease(f, at + 6, 20, EASE.camera) - ease(f, at + 26 + hold, 18, EASE.camera);
  return {lift, open};
};
export const dimAt = (f: number, mode: Mode) => {
  if (mode !== 'film') return 1;
  let focus = 0;
  for (const fl of FLIPS) focus = Math.max(focus, inOut(f, fl.at + 4, 12, fl.at + 26 + fl.hold + 6, 14));
  return 1 - 0.6 * focus;
};

/** Shot 7: a ripple runs from the prompt bar (right) across the system; a piece glows as it passes. */
export const rippleGlow = (f: number, screenX: number) => {
  const startX = 1170;
  const speed = 40; // px a frame
  const t = TL.ripple + Math.max(0, startX - screenX) / speed;
  const x = f - t;
  if (x < 0 || x > 16) return 0;
  return Math.sin((x / 16) * Math.PI);
};

/** Shot 8: pieces gather to the centre; nearer pieces leave a little later. */
export const gatherAt = (f: number, mode: Mode, screenX: number, screenY: number) => {
  if (mode !== 'film') return 0;
  const d = Math.hypot(screenX - GATHER.x, screenY - GATHER.y);
  const delay = 10 - Math.min(10, d / 90);
  return clamp01(ease(f, TL.gather + delay, 24, EASE.camera));
};

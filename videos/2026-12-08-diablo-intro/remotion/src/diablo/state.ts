// Shared state of the system as a function of the frame: parallax, focus (code flips), the ripple.
import {TL} from './config';
import {Cam, Mode, toScreen} from './camera';
import {SLOT} from './layout';
import {EASE, ease, inOut, wave} from './motion';

export type {Mode};

// Depth of each row for parallax (the infrastructure layer sits lowest).
export const DEPTH = {chip: 1.15, labels: 1, agents: 1, tools: 0.9, chamber: 0.8, infra: 0.6};

/** Row offset: the slabs lock in with a small tilt, then a slow drift, a figure of eight (8 s across, 4 s up and down,
 *  so the 8 s loop is seamless). Both waves cross frame 0 mid-move: Chrome sets text on whole pixels, and a drift that
 *  turns at the loop's seam would flip that rounding there and back in a single frame. */
export const rowOffset = (f: number, mode: Mode, depth: number) => {
  const tilt = mode === 'film' ? ease(f, TL.slabs[0] - 4, 24, EASE.camera) : 1;
  const on = mode === 'film' ? ease(f, TL.rest, 40, EASE.camera) : 1;
  const dx = 5 * wave(f, 240) * on;
  const dy = 3 * wave(f, 120) * on;
  return {x: dx * depth, y: dy * depth - 10 * tilt * (depth - 0.6)};
};

/** Two pieces flip to show their code: lift, turn and grow to a readable size, hold, turn back. */
export const FLIPS = [
  {at: TL.flip1, hold: 42},
  {at: TL.flip2, hold: 32},
];
export const flipPhase = (f: number, at: number, hold: number) => {
  const lift = inOut(f, at, 8, at + 18 + hold + 14, 8);
  const open = ease(f, at + 4, 16, EASE.camera) - ease(f, at + 18 + hold, 14, EASE.camera);
  return {lift, open};
};
/** Focus on a flipped piece dims the rest. In the dive the focus moves to the Live pill, and the system (which does not
 *  hold the pill) dims all the way to nothing. */
export const dimAt = (f: number, mode: Mode) => {
  if (mode !== 'film') return 1;
  let focus = 0;
  for (const fl of FLIPS) focus = Math.max(focus, inOut(f, fl.at + 3, 10, fl.at + 18 + fl.hold + 4, 12));
  return (1 - 0.65 * focus) * (1 - ease(f, TL.clearSystem, 14, EASE.camera));
};

/** Shot 7: a ripple runs from the second sentence (right) across the agents, which move to the new model; an agent
 *  brightens and takes a maroon edge as it passes. */
export const rippleGlow = (f: number, cam: Cam, x: number, y: number) => {
  const startX = SLOT.x;
  const speed = 40; // px a frame
  const sx = toScreen(cam, x, y).x;
  const t = TL.ripple + Math.max(0, startX - sx) / speed;
  const u = f - t;
  if (u < 0 || u > 16) return 0;
  return Math.sin((u / 16) * Math.PI);
};

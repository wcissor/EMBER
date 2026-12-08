// Two cameras.
// - The world camera frames the system (and the grid it stands on): it pushes in on the bar while the sentence is
//   typed, snaps back on the send, pushes in on the build, tilts down to the foundation, pulls out to the complete
//   system, and moves it left for the proof, Go live and the change. Keys are eased in log zoom, so a push reads as
//   a steady dolly.
// - The shot camera moves the whole scene: a 3 % punch on the Go live tap, and the dive into the Live pill that
//   becomes the end card. Statements, truth tags, the end card and the grain stay outside both cameras.
import {TL} from './config';
import {CAM_LEFT, GO_LIVE, PILL_CENTRE} from './layout';
import {EASE, clamp01, lerp} from './motion';

export type Mode = 'film' | 'poster' | 'loop';
type Ease = (t: number) => number;
type Key = {f: number; z: number; x: number; y: number; e?: Ease};
const K = (f: number, z: number, x: number, y: number, e?: Ease): Key => ({f, z, x, y, e});

/** Zoom z centred on world point (x, y): screen = (world − (x, y)) · z + (960, 540). The ease is the move into the key. */
export const WORLD_KEYS: Key[] = [
  K(0, 1, 960, 560),
  K(146, 1.14, 960, 604, EASE.linear), // push in on the bar while the sentence is typed
  K(TL.send, 1.14, 960, 604, EASE.linear),
  K(TL.send + 14, 1, 960, 540, EASE.snap), // the send: the camera snaps back as the bar lifts (whole-frame hit 1)
  K(TL.unfold + 1, 1, 960, 540, EASE.linear),
  K(254, 1.16, 840, 498, EASE.camera), // push in on the build; the row labels stay inside title-safe
  K(312, 1.175, 840, 503, EASE.linear),
  K(336, 1.2, 840, 584, EASE.camera), // tilt down to the foundation as the slabs come (above the truth tags)
  K(344, 1.2, 840, 586, EASE.linear),
  K(TL.rest, 1, 960, 540, EASE.camera), // pull out: the complete system, readable as one diagram
  K(TL.camLeft, 1, 960, 540, EASE.linear),
  K(TL.camLeft + 20, CAM_LEFT.z, CAM_LEFT.x, CAM_LEFT.y, EASE.camera), // the system moves left
];

const sample = (keys: Key[], f: number) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (f <= b.f) {
      const a = keys[i - 1];
      const t = (b.e ?? EASE.camera)(clamp01((f - a.f) / (b.f - a.f)));
      return {z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t)};
    }
  }
  return keys[keys.length - 1];
};

export type Cam = {z: number; x: number; y: number; s: number; tx: number; ty: number};
/** The world camera at frame f, with its matrix: screen = world · s + (tx, ty). */
export const camAt = (f: number, mode: Mode): Cam => {
  const k = mode === 'film' ? sample(WORLD_KEYS, f) : {z: 1, x: 960, y: 540};
  return {z: k.z, x: k.x, y: k.y, s: k.z, tx: 960 - k.x * k.z, ty: 540 - k.y * k.z};
};
export const toScreen = (cam: Cam, x: number, y: number) => ({x: x * cam.s + cam.tx, y: y * cam.s + cam.ty});
export const worldTransform = (cam: Cam) => `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`;

// ---- The shot camera: screen = (ax, ay) + (p − (px, py)) · z
export type Shot = {z: number; ax: number; ay: number; px: number; py: number};
const IDENTITY: Shot = {z: 1, ax: 0, ay: 0, px: 0, py: 0};
export const DIVE_ZOOM = 26; // the 184 × 60 pill covers the frame from about 18×

export const shotAt = (f: number, mode: Mode): Shot => {
  if (mode !== 'film') return IDENTITY;
  if (f >= TL.push) {
    // the dive: slow at first, then faster and faster (zoom ∝ e^(d⁴)); the pill travels to the centre on the way
    const d = clamp01((f - TL.push) / (TL.hit - TL.push));
    const z = Math.exp(Math.log(DIVE_ZOOM) * d ** 4);
    const c = d < 0.5 ? 4 * d ** 3 : 1 - (-2 * d + 2) ** 3 / 2;
    return {z, ax: lerp(PILL_CENTRE.x, 960, c), ay: lerp(PILL_CENTRE.y, 540, c), px: PILL_CENTRE.x, py: PILL_CENTRE.y};
  }
  // the Go live tap: a 3 % push about the button in 3 frames, back in half a second
  const x = f - TL.tap;
  if (x <= 0 || x > 24) return IDENTITY;
  const p = x < 3 ? Math.sin((x / 3) * (Math.PI / 2)) : Math.exp(-(x - 3) / 5.5);
  const px = GO_LIVE.x + GO_LIVE.w / 2;
  const py = GO_LIVE.y + GO_LIVE.h / 2;
  return {z: 1 + 0.032 * p, ax: px, ay: py, px, py};
};
export const shotTransform = (s: Shot) =>
  s.z === 1 ? undefined : `translate(${s.ax}px, ${s.ay}px) scale(${s.z}) translate(${-s.px}px, ${-s.py}px)`;

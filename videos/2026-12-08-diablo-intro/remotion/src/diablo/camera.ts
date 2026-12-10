// Two cameras.
// - The world camera moves the system Diablo builds over the page, which stays still (the tiles, the curve, the bull,
//   the section label and the tag never move with it): it pushes in on the bar while the sentence is typed, snaps back
//   on the send, pushes in on the build, tilts down to the infrastructure under the curve, pulls out to the complete
//   system, and moves it left and smaller for the tests, Go live and the change. Keys are eased in log zoom, so a push
//   reads as a steady dolly.
// - The shot camera moves the whole frame, page and all: a small punch on the send, a 3 % punch on the Go live tap, and
//   the dive into the Live pill that becomes the end card (the film's three whole-frame hits). The captions, the end
//   card and the grain stay outside both cameras.
import {TL} from './config';
import {CAM_LEFT, GO_LIVE, PILL_CENTRE, SEND} from './layout';
import {EASE, clamp01, lerp} from './motion';

export type Mode = 'film' | 'poster' | 'loop';
type Ease = (t: number) => number;
type Key = {f: number; z: number; x: number; y: number; e?: Ease};
const K = (f: number, z: number, x: number, y: number, e?: Ease): Key => ({f, z, x, y, e});

/** Zoom z centred on world point (x, y): screen = (world − (x, y)) · z + (960, 540). The ease is the move into the key.
 *  Every key keeps the system right of the tiles (x ≥ 400 on screen) and clear of the truth tag (bottom right). */
export const WORLD_KEYS: Key[] = [
  K(0, 1, 960, 540),
  K(146, 1.14, 851, 518, EASE.linear), // push in on the bar while the sentence is typed (the bar stays right of the tiles)
  K(TL.send, 1.14, 851, 518, EASE.linear),
  K(TL.send + 14, 1, 960, 540, EASE.snap), // the send: the camera snaps back as the bar lifts into the chip
  K(TL.unfold + 1, 1, 960, 540, EASE.linear),
  // push in on the build: the sentence down to the knowledge chamber. The page's curve runs through the chamber's
  // clear glass, its band (screen y 553–584) centred in it, so the glass bends and frosts it as the files fall in;
  // it stays clear of the tool chips and of the knowledge label above the chamber
  K(254, 1.15, 935, 481, EASE.camera),
  K(312, 1.165, 935, 482, EASE.linear),
  // tilt down to the infrastructure as the slabs come: now the curve runs between the knowledge (bottom 531) and the
  // infrastructure label (top 611), and the sentence chip stays whole in frame (top 34)
  K(336, 1.12, 945, 548, EASE.camera),
  K(344, 1.12, 945, 550, EASE.linear),
  K(TL.rest, 1, 960, 540, EASE.camera), // pull out: the complete system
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
export const DIVE_ZOOM = 26; // the 184 × 50 pill covers the frame from about 22×

/** A punch: up to `amount` in 3 frames, about (px, py), back in about half a second. */
const punch = (f: number, at: number, amount: number, px: number, py: number): Shot | null => {
  const x = f - at;
  if (x <= 0 || x > 24) return null;
  const p = x < 3 ? Math.sin((x / 3) * (Math.PI / 2)) : Math.exp(-(x - 3) / 5.5);
  return {z: 1 + amount * p, ax: px, ay: py, px, py};
};

export const shotAt = (f: number, mode: Mode): Shot => {
  if (mode !== 'film') return IDENTITY;
  if (f >= TL.push) {
    // the dive: slow at first, then faster and faster (zoom ∝ e^(d⁴)); the pill travels to the centre on the way
    const d = clamp01((f - TL.push) / (TL.hit - TL.push));
    const z = Math.exp(Math.log(DIVE_ZOOM) * d ** 4);
    const c = d < 0.5 ? 4 * d ** 3 : 1 - (-2 * d + 2) ** 3 / 2;
    return {z, ax: lerp(PILL_CENTRE.x, 960, c), ay: lerp(PILL_CENTRE.y, 540, c), px: PILL_CENTRE.x, py: PILL_CENTRE.y};
  }
  // the send: a 2 % punch about the send button, where the world camera holds it at that moment
  const k = sample(WORLD_KEYS, TL.send);
  const send = punch(f, TL.send, 0.02, (SEND.x - k.x) * k.z + 960, (SEND.y - k.y) * k.z + 540);
  if (send) return send;
  // the Go live tap: a 3 % push about the button
  return punch(f, TL.tap, 0.032, GO_LIVE.x + GO_LIVE.w / 2, GO_LIVE.y + GO_LIVE.h / 2) ?? IDENTITY;
};
export const shotTransform = (s: Shot) =>
  s.z === 1 ? undefined : `translate(${s.ax}px, ${s.ay}px) scale(${s.z}) translate(${-s.px}px, ${-s.py}px)`;

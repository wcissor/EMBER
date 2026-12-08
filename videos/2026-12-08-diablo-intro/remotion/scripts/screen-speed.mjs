// How fast things move on screen, frame by frame, from the film's own motion code, for scripts/motion_blur.py (the
// motion-blur schedule). Three measurements, in px per frame, the fastest while the shutter is open (n ± 0.25):
//   camera: the fastest point of the world on screen, from the world and shot cameras (camera.ts), over a grid of
//           screen points; zero once the end card covers the world (Film.tsx stops drawing it);
//   text:   the fastest piece of kinetic text (kinetic.ts) as it rises out of its line or leaves it: the hook (which
//           the cameras also scale), the statements and the end card's three lines. Optical flow cannot follow these,
//           since each piece slides behind its own mask;
//   flips:  the corners of the two pieces that turn to show their code (Diagram.tsx, Flip), under perspective and
//           through both cameras. They move fastest edge-on, where the face changes from front to back, so flow
//           (which keeps only motion it can follow both ways) misses them there.
// Usage (from remotion/): node scripts/screen-speed.mjs   → ../build/screen-speed.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(root, '..', 'build', 'screen-speed.json');
const res = await build({
  stdin: {
    contents: "export * from './config'; export * from './camera'; export * from './kinetic'; export * from './motion'; export * from './theme'; export * from './layout'; export * from './state';",
    resolveDir: path.join(root, 'src/diablo'),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const {DURATION, TL, TEXT, TYPE, END, D, W, H, camAt, shotAt, pieceIn, pieceOut} = m;
const {AGENT_BOX, SLAB_BOX, AGENT_CODE_BOX, DB_CODE_BOX, DEPTH, FLIPS, flipPhase, rowOffset} = m;

const STEP = 1 / 16;
const shutter = (n) => {
  const t = [];
  for (let k = 0; k < 8; k++) t.push(n - 0.25 + k * STEP);
  return t;
};

// ---- camera
const toScreen = (t, x, y) => {
  const c = camAt(t, 'film');
  const s = shotAt(t, 'film');
  return [s.ax + (x * c.s + c.tx - s.px) * s.z, s.ay + (y * c.s + c.ty - s.py) * s.z];
};
const toWorld = (t, X, Y) => {
  const c = camAt(t, 'film');
  const s = shotAt(t, 'film');
  return [((X - s.ax) / s.z + s.px - c.tx) / c.s, ((Y - s.ay) / s.z + s.py - c.ty) / c.s];
};
const grid = [];
for (let X = 0; X <= W; X += W / 16) for (let Y = 0; Y <= H; Y += H / 9) grid.push([X, Y]);
const cameraAt = (n) => {
  let v = 0;
  if (n >= TL.hit + 5) return 0;
  for (const t of shutter(n)) {
    for (const [X, Y] of grid) {
      const [x, y] = toWorld(t, X, Y);
      const [X2, Y2] = toScreen(t + STEP, x, y);
      v = Math.max(v, Math.hypot(X2 - X, Y2 - Y) / STEP);
    }
  }
  return v;
};

// ---- kinetic text: a piece travels 112 % of its line box (ui.tsx); `scale` is what the cameras do to it
const lineBox = (t) => t.fontSize * t.lineHeight;
const lines = [
  {text: TEXT.hook, inAt: TL.hookIn, outAt: TL.hookOut, box: lineBox(TYPE.hook), world: true},
  ...['builds', 'layers', 'code', 'tested', 'live', 'change'].map((k) => ({text: TEXT[k], inAt: TL[`${k}In`], outAt: TL[`${k}Out`], box: lineBox(TYPE.statement)})),
  {text: TEXT.intro, inAt: TL.introIn, outAt: 1e9, box: 40 * 1.1},
  {text: TEXT.word, inAt: TL.wordIn, outAt: 1e9, box: END.wordSize, letters: true, stagger: 2},
  {text: TEXT.tagline, inAt: TL.taglineIn, outAt: 1e9, box: 44 * 1.1},
];
const textAt = (n) => {
  let v = 0;
  for (const l of lines) {
    const pieces = l.letters ? l.text.split('') : l.text.split(' ');
    const travel = 1.12 * l.box;
    for (const t of shutter(n)) {
      const scale = l.world ? camAt(t, 'film').s * shotAt(t, 'film').z : 1.03;
      pieces.forEach((_, i) => {
        const y = (f) => (1 - pieceIn(f, l.inAt, i, l.stagger ?? D.textStagger)) - pieceOut(f, l.outAt, i);
        const a = pieceIn(t, l.inAt, i, l.stagger ?? D.textStagger);
        const b = pieceOut(t, l.outAt, i);
        if (a <= 0.001 || b >= 0.999) return;
        v = Math.max(v, (Math.abs(y(t + STEP) - y(t)) / STEP) * travel * scale);
      });
    }
  }
  return v;
};

// ---- flips: the same geometry as Flip in Diagram.tsx. The card turns about its vertical centre line with
// `perspective(1600px) rotateY(angle) scale(s)`: the front face (the piece) up to 90°, then the back (its code).
const PERSPECTIVE = 1600;
const FLIP_CARDS = [
  {fl: FLIPS[0], box: AGENT_BOX[1], to: AGENT_CODE_BOX, depth: DEPTH.agents},
  {fl: FLIPS[1], box: SLAB_BOX[1], to: DB_CODE_BOX, depth: DEPTH.infra},
];
/** The card's four corners on screen at time t, drawn with the face showing at time `faceAt`: so a velocity is
 *  measured on one face, never across the swap from front to back. */
const flipCorners = (t, c, faceAt) => {
  const {lift, open} = flipPhase(t, c.fl.at, c.fl.hold);
  const o = rowOffset(t, 'film', c.depth);
  const from = {x: c.box.x + o.x, y: c.box.y + o.y, w: c.box.w, h: c.box.h};
  const fc = [from.x + from.w / 2, from.y + from.h / 2];
  const tc = [c.to.x + c.to.w / 2, c.to.y + c.to.h / 2];
  const cx = fc[0] + (tc[0] - fc[0]) * open;
  const cy = fc[1] + (tc[1] - fc[1]) * open - 28 * lift * (1 - open);
  const angle = open * 180;
  const w0 = from.w * (1 + 0.08 * lift);
  const wNow = w0 + (c.to.w - w0) * open;
  const front = flipPhase(faceAt, c.fl.at, c.fl.hold).open * 180 < 90;
  const face = front ? from : c.to;
  const a = ((front ? angle : angle - 180) * Math.PI) / 180;
  const s = wNow / face.w;
  const pts = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const x = (sx * face.w * s) / 2;
      const y = (sy * face.h * s) / 2;
      const q = 1 + (x * Math.sin(a)) / PERSPECTIVE; // rotateY sends x to depth −x·sin(a); the perspective divides by this
      pts.push(toScreen(t, cx + (x * Math.cos(a)) / q, cy + y / q));
    }
  }
  return pts;
};
const flipsAt = (n) => {
  let v = 0;
  for (const t of shutter(n)) {
    for (const c of FLIP_CARDS) {
      const ph = flipPhase(t, c.fl.at, c.fl.hold);
      if (ph.lift <= 0.001 && ph.open <= 0.001) continue; // the piece sits in its slot (Diagram.tsx draws it there)
      const p0 = flipCorners(t, c, t);
      const p1 = flipCorners(t + STEP, c, t);
      for (let k = 0; k < 4; k++) v = Math.max(v, Math.hypot(p1[k][0] - p0[k][0], p1[k][1] - p0[k][1]) / STEP);
    }
  }
  return v;
};

const camera = [];
const text = [];
const flips = [];
for (let n = 0; n < DURATION; n++) {
  camera.push(Math.round(cameraAt(n) * 10) / 10);
  text.push(Math.round(textAt(n) * 10) / 10);
  flips.push(Math.round(flipsAt(n) * 10) / 10);
}
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, JSON.stringify({unit: 'px per frame', camera, text, flips}));
const top = (a) => a.map((v, n) => [v, n]).sort((x, y) => y[0] - x[0]).slice(0, 4).map(([v, n]) => `${n} (${v})`).join(', ');
console.log(out);
console.log('camera, fastest:', top(camera));
console.log('text, fastest:', top(text));
console.log('flips, fastest:', top(flips));

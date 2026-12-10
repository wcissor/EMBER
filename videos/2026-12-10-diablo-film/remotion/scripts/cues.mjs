// Export the film's cues for the sound (scripts/audio/make_audio.py), from the same config and geometry the picture
// reads, so the score and the sound effects land on the frames the picture uses: the timeline (TL), the typed text
// with its per-character frames, the 40 test passes, the frames the riders of scene O pass each test, and the
// positions the sound pans to.
// Usage (from remotion/): node scripts/cues.mjs   → ../build/cues.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(root, '..', 'build', 'cues.json');

const res = await build({
  stdin: {contents: "export * from './config'; export * from './geom';", resolveDir: path.join(root, 'src/film'), loader: 'ts'},
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);

// The camera easing of motion.ts (cubic-bezier 0.65, 0, 0.35, 1), for the riders of scene O.
const bezier = (x1, y1, x2, y2) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = (t) => ((ax * t + bx) * t + cx) * t;
  const Y = (t) => ((ay * t + by) * t + cy) * t;
  const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    let t = x;
    for (let i = 0; i < 30; i++) {
      const e = X(t) - x;
      if (Math.abs(e) < 1e-9) break;
      t -= e / dX(t);
    }
    return Y(t);
  };
};
const camera = bezier(0.65, 0, 0.35, 1);
// Mirrors ship.tsx: the tracks run from x 1230 to 1630 with 8 tests; a test lights as the rider reaches it.
const TR = {a: 1230, b: 1630};
const TICKS = 8;
const tickX = (k) => TR.a + 25 + k * ((TR.b - TR.a - 50) / (TICKS - 1));
const ridePasses = Array.from({length: TICKS}, (_, k) => {
  for (let f = m.TL.ride; f <= m.TL.merge; f += 0.05) {
    const ride = camera(Math.min(1, Math.max(0, (f - m.TL.ride) / (m.TL.merge - m.TL.ride))));
    if (TR.a + (TR.b - TR.a) * ride - tickX(k) >= 7) return Math.round(f * 100) / 100;
  }
  return m.TL.merge;
});

const cues = {
  fps: m.FPS,
  bpm: m.BPM,
  beat: m.BEAT,
  downbeat: 0, // bar 1 starts on frame 0; scenes start on beats
  duration: m.DURATION,
  scenes: m.SCENES,
  tl: m.TL,
  text: {headline: m.TEXT.headline, rest: m.TEXT.sentence.join(' ').slice(m.TEXT.headline.length), change: m.TEXT.change, word: m.TEXT.word},
  tests: Array.from({length: m.TEST_COUNT}, (_, i) => m.testFrame(i)),
  ridePasses,
  // Screen x (px) of what makes each sound, for a light pan (the frame is 1080 wide; 540 is the centre).
  layout: {
    width: m.W,
    send: m.BTN.x,
    typeX: m.BAR.x - m.BAR.w / 2 + m.BAR.pad,
    children: m.CHILD_X,
    channels: m.CHANNEL.xs,
    topics: m.TOPIC_LAYOUT.map((t) => ({x: t.x, d: t.d})),
    chart: m.CHART_GEOM.xs,
  },
};
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, JSON.stringify(cues, null, 1));
console.log(out);

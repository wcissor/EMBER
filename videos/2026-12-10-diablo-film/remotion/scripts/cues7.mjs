// Export the v7 film's cues for its sound (scripts/audio/make_audio7.py), from the same config and words the picture
// reads, so the score and the sound effects land on the frames the picture uses: the timeline (TL), every typed text
// with each character's frame, the code lines as they stream, and the screen x of what makes each sound (for a light
// pan). One file a language (the typing differs).
// Usage (from remotion/): node scripts/cues7.mjs   → ../build/cues7.en.json, ../build/cues7.az.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const res = await build({
  stdin: {contents: "export * from './config'; export * from './copy'; export {serifW} from '../film/metrics';", resolveDir: path.join(root, 'src/v7'), loader: 'ts'},
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);

/** The frame each character of `text` lands on, typed evenly over `span` (as typedN draws it). */
const typed = (text, span) => Array.from(text, (_, i) => Math.round(m.typedFrame(i, text.length, span) * 100) / 100);
const r1 = (v) => Math.round(v * 10) / 10;

for (const lang of ['en', 'az']) {
  const T = m.COPY[lang];
  const TL = m.TL;
  const rest = T.ask1.full.slice(T.ask1.big.length);
  // the code streams a line at a time, each line over 5 frames (lineSpan in thread.tsx)
  const n = T.code.lines.length;
  const lines = T.code.lines.map((line, i) => {
    const a = TL.lines[0] + (i * (TL.lines[1] - TL.lines[0])) / n;
    return {text: line, frames: typed(line, [a, a + 5])};
  });
  const xOf = (i) => m.COL.l + m.CHART.x0 + (i * (m.CHART.x1 - m.CHART.x0)) / 4;
  const bigW = m.serifW(T.ask1.big, 112, 500, -0.02);
  const cues = {
    lang,
    fps: m.FPS,
    bpm: m.BPM,
    beat: m.BEAT,
    downbeat: 0, // bar 1 starts on frame 0
    duration: m.DURATION,
    scenes: m.SCENES,
    tl: TL,
    text: {
      big: {text: T.ask1.big, frames: typed(T.ask1.big, TL.bigType)},
      rest: {text: rest, frames: typed(rest, TL.rest)},
      ask2: {text: T.ask2, frames: typed(T.ask2, TL.type2)},
      errands: T.errands.map((e, i) => ({text: e.text, frames: typed(e.text, TL.errands[i])})),
      code: lines,
    },
    // Screen x (px) of what makes each sound (the frame is 1080 wide; 540 is the centre).
    layout: {
      width: m.W,
      send: m.BTN.x,
      typeX: m.TEXT_LEFT,
      bigX: r1(540 - bigW / 2),
      bigStep: r1(bigW / T.ask1.big.length),
      days: [0, 1, 2, 3, 4].map((i) => r1(xOf(i))),
      trace: m.COL.l + 64,
      badge: m.COL.r - 120,
      test: m.COL.l + 54,
      appRows: 540 + m.APP.w / 2 - 72,
      errandRows: m.COL.l + m.COL.w - 46,
      book: 880, // the notification's "Book it" (right-aligned in the card)
    },
  };
  const out = path.resolve(root, '..', 'build', `cues7.${lang}.json`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(cues, null, 1));
  console.log(out);
}

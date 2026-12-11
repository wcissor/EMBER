// Export the v6 film's cues for its sound (scripts/audio/make_audio6.py), from the same config and words the picture
// reads, so the score and the sound effects land on the frames the picture uses: the timeline (TL), the typed text
// with each character's frame, and the positions the sound pans to. One file a language (the typing differs).
// Usage (from remotion/): node scripts/cues6.mjs   → ../build/cues6.en.json, ../build/cues6.az.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const res = await build({
  stdin: {contents: "export * from './config'; export * from './copy';", resolveDir: path.join(root, 'src/v6'), loader: 'ts'},
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);

/** The frame each character of `text` lands on, typed evenly over `span` (as typedN draws it). */
const typed = (text, span) => Array.from(text, (_, i) => Math.round(m.typedFrame(i, text.length, span) * 100) / 100);

for (const lang of ['en', 'az']) {
  const T = m.COPY[lang];
  const full = T.sentence.join(' ');
  const rest = full.slice(T.headline.length);
  const cues = {
    lang,
    fps: m.FPS,
    bpm: m.BPM,
    beat: m.BEAT,
    downbeat: 0, // bar 1 starts on frame 0
    duration: m.DURATION,
    scenes: m.SCENES,
    tl: m.TL,
    text: {
      headline: {text: T.headline, frames: typed(T.headline, m.TL.headline)},
      rest: {text: rest, frames: typed(rest, m.TL.rest)},
      change: {text: T.change, frames: typed(T.change, m.TL.change)},
    },
    // Screen x (px) of what makes each sound, for a light pan (the frame is 1080 wide; 540 is the centre).
    layout: {
      width: m.W,
      send: m.BTN.x,
      typeX: m.BAR.x - m.BAR.w / 2 + m.BAR.pad,
      children: m.CHILD_X,
      channels: m.CHANNEL.xs,
      topics: m.TOPIC_LAYOUT.map((t) => ({x: t.x, d: t.d})),
    },
  };
  const out = path.resolve(root, '..', 'build', `cues6.${lang}.json`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(cues, null, 1));
  console.log(out);
}

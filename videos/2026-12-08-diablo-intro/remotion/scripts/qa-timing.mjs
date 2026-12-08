// How long each line of text can be read, from the same curves the film draws it with (ui.tsx Statement, End.tsx),
// for the QA report (scripts/qa.py). Legible: opacity at least 0.5. Settled: fully in and not yet leaving.
// Usage (from remotion/): node scripts/qa-timing.mjs   → ../build/qa-timing.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(root, '..', 'build', 'qa-timing.json');
const res = await build({
  stdin: {contents: "export * from './config'; export * from './motion';", resolveDir: path.join(root, 'src/diablo'), loader: 'ts'},
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const {TL, TEXT, D, EASE, ease, FPS, DURATION} = m;

// Statement (ui.tsx): opacity = ease(f + 1, inAt, D.text) * (1 - ease(f, outAt, D.exit, EASE.exit)).
const statement = (key, text, inAt, outAt) => {
  const o = (f) => ease(f + 1, inAt, D.text) * (1 - ease(f, outAt, D.exit, EASE.exit));
  let legible = 0, settled = 0;
  for (let f = 0; f < DURATION; f++) {
    if (o(f) >= 0.5) legible++;
    if (o(f) >= 0.98) settled++;
  }
  const words = text.trim().split(/\s+/).length;
  return {key, text, words, inAt, outAt, legibleS: legible / FPS, settledS: settled / FPS, guidelineS: 0.3 * words + 0.5};
};
const lines = [
  statement('hook', TEXT.hook, TL.hookIn, TL.hookOut),
  statement('builds', TEXT.builds, TL.buildsIn, TL.buildsOut),
  statement('layers', TEXT.layers, TL.layersIn, TL.layersOut),
  statement('code', TEXT.code, TL.codeIn, TL.codeOut),
  statement('tested', TEXT.tested, TL.testedIn, TL.testedOut),
  statement('live', TEXT.live, TL.liveIn, TL.liveOut),
  statement('change', TEXT.change, TL.changeIn, TL.changeOut),
];
// End card (End.tsx): "Introducing" eases in over 18 frames from introIn, the name letter by letter from wordIn
// (16 frames each, 2 apart), the tagline over 18 from taglineIn; all hold to the last frame.
const lastFrame = DURATION - 1;
const holdFrom = (start, dur) => {
  for (let f = 0; f < DURATION; f++) if (ease(f + 1, start, dur) >= 0.98) return (lastFrame - f + 1) / FPS;
  return 0;
};
const word = TEXT.word.length;
const endCard = {
  introS: holdFrom(TL.introIn, 18),
  wordS: holdFrom(TL.wordIn + (word - 1) * 2, 16),
  taglineS: holdFrom(TL.taglineIn, 18),
  markFromRevealS: (lastFrame - TL.reveal + 1) / FPS,
  lastFrame,
};
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, JSON.stringify({fps: FPS, lines, endCard}, null, 1));
console.log(out);

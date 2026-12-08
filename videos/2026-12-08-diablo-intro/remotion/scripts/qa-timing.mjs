// How long each line of text can be read, from the same functions the film draws it with (kinetic.ts, used by the
// Kinetic text in ui.tsx and End.tsx; the end card's typed lines from End.tsx's one character a frame), for the QA report (scripts/qa.py). Every word (every letter of the name) rises
// out of its own line and leaves upwards the same way. A line is legible while every piece shows at least half of
// itself, and settled while every piece is fully in place.
// Usage (from remotion/): node scripts/qa-timing.mjs   → ../build/qa-timing.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(root, '..', 'build', 'qa-timing.json');
const res = await build({
  stdin: {
    contents: "export * from './config'; export * from './motion'; export * from './kinetic';",
    resolveDir: path.join(root, 'src/diablo'),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const {TL, TEXT, D, FPS, DURATION, pieceIn, pieceOut} = m;
const lastFrame = DURATION - 1;

/** The least-shown piece of a line on frame f (1 = every piece fully in place). */
const shownAt = (pieces, inAt, outAt, stagger) => (f) =>
  Math.min(...pieces.map((_, i) => Math.min(pieceIn(f, inAt, i, stagger), 1 - pieceOut(f, outAt, i))));

const statement = (key, text, inAt, outAt) => {
  const shown = shownAt(text.split(' '), inAt, outAt, D.textStagger);
  let legible = 0, settled = 0;
  for (let f = 0; f < DURATION; f++) {
    const s = shown(f);
    if (s >= 0.5) legible++;
    if (s >= 0.98) settled++;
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

// End card (End.tsx): the mark flies in on the hit and stays; "Introducing" and the mono tagline type on a character a
// frame (settled on their last character); the name rises letter by letter; the caption line says the tagline's last
// sentence, word by word. All hold to the last frame.
const settledFrom = (shown, notBefore = 0) => {
  for (let f = notBefore; f < DURATION; f++) if (shown(f) >= 0.98) return f;
  return null;
};
const holdS = (from) => (from === null ? 0 : (lastFrame - from + 1) / FPS);
const typedAt = (text, at) => at + text.length - 1; // Typed in End.tsx: one character a frame from `at`
const cut = TEXT.tagline.indexOf('. ');
const tagMono = TEXT.tagline.slice(0, cut);
const tagLine = TEXT.tagline.slice(cut + 2);
const intro = typedAt(TEXT.intro, TL.introIn);
const word = settledFrom(shownAt(TEXT.word.split(''), TL.wordIn, 1e9, 2));
const tagline = typedAt(tagMono, TL.taglineIn);
const caption = settledFrom(shownAt(tagLine.split(' '), TL.taglineIn + 14, 1e9, D.textStagger));
const endCard = {
  introSettled: intro,
  introS: holdS(intro),
  wordSettled: word,
  wordS: holdS(word),
  taglineSettled: tagline,
  taglineS: holdS(tagline),
  captionSettled: caption,
  captionS: holdS(caption),
  markIn: TL.markIn,
  markS: (lastFrame - TL.markIn + 1) / FPS, // the mark lands on the cut and stays to the end
  lastFrame,
};
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, JSON.stringify({fps: FPS, duration: DURATION, lines, endCard}, null, 1));
console.log(out);
for (const l of lines) console.log(`${l.key.padEnd(8)} legible ${l.legibleS.toFixed(2)} s, settled ${l.settledS.toFixed(2)} s (guideline ${l.guidelineS.toFixed(1)} s)`);
console.log(`end card: intro ${endCard.introS.toFixed(2)} s, name ${endCard.wordS.toFixed(2)} s, tagline ${endCard.taglineS.toFixed(2)} s, caption ${endCard.captionS.toFixed(2)} s, mark ${endCard.markS.toFixed(2)} s`);

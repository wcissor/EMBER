// Write ../reference/tokens.json from the film's own code (theme.ts, layout.ts, motion.ts, config.ts, shutter.ts, and
// the paper shadow in Glass.tsx), so the reference copy of the design tokens cannot drift from what the film draws.
// Usage (from remotion/): node scripts/tokens.mjs
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = path.join(root, 'src/diablo');
const out = path.resolve(root, '..', 'reference', 'tokens.json');
const res = await build({
  stdin: {
    contents:
      "export * from './config'; export * from './theme'; export * from './layout'; export * from './motion'; export * from './shutter';",
    resolveDir: src,
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const read = (f) => fs.readFileSync(path.join(src, f), 'utf8');

// Easing objects do not expose their control points, so they are read from motion.ts itself.
const ease = {};
for (const [, name, pts] of read('motion.ts').matchAll(/(\w+): Easing\.bezier\(([^)]+)\)/g)) ease[name] = pts.split(',').map(Number);
// The paper shadow and the grain's strength are read from the components that draw them.
const paperSrc = /export const paperShadow = \(lift = 0\) =>\s*(`[^`]*`);/.exec(read('Glass.tsx'));
const paperShadow = new Function('lift', `return ${paperSrc[1]};`);
const grain = Number(/<Grain f=\{n\} amount=\{([\d.]+)\}/.exec(read('Film.tsx'))[1]);

const {TL} = m;
const tokens = {
  _note:
    'Reference copy of the film\'s tokens, written by remotion/scripts/tokens.mjs from remotion/src/diablo (theme.ts, layout.ts, ' +
    'motion.ts, config.ts). Nothing was measured from a reference film: these are the brief\'s starting values. Maroon and cream ' +
    'are sampled from the Diablo logo icon.',
  canvas: {width: m.W, height: m.H, fps: m.FPS, frames: m.DURATION, seconds: m.DURATION / m.FPS, titleSafe: m.SAFE},
  colour: m.C,
  colourRoles: {
    field: 'stone, with peach / rose / cream atmosphere',
    text: 'ink (statements, UI), body (labels), muted (code punctuation and line numbers only)',
    accent: 'maroon only: connection lines, status lights (badges on the icons), Go live, the Live pill, key numbers (40/40), the end-card field (flat)',
    onMaroon: 'cream',
  },
  font: m.FONT,
  type: m.TYPE,
  glass: m.GLASS,
  paper: {background: m.C.surface, boxShadow: paperShadow(0)},
  grain: {opacity: grain, canvas: [960, 540], noise: 'triangular, monochrome, new seeded pattern every frame, normal blending'},
  motion: {
    ease: {...ease, spring: 'critically damped, no overshoot'},
    framesAt30fps: m.D,
    bpm: m.BPM,
    beatFrames: m.BEAT,
    barFrames: 4 * m.BEAT,
    firstDownbeat: m.DOWNBEAT,
    wholeFrameHits: [`send (frame ${TL.send})`, `Go live tap (${TL.tap})`, `icon lands on the end card (${TL.hit})`],
    motionBlur: {
      shutter: `${m.MB_SHUTTER * 360}°`,
      instantsPerFrame: [Math.min(...m.MB_SAMPLES), Math.max(...m.MB_SAMPLES)],
      instants: m.MB_SAMPLES.reduce((a, b) => a + b, 0),
      rule:
        'each frame averages instants spread evenly over the shutter, centred on the frame; as many as keep them at most ' +
        '2 px apart at the measured speed (scripts/motion_blur.py writes shutter.ts)',
    },
  },
  logo: {
    source: 'Diablo app icon supplied by the client (415 px JPEG, not in the repo)',
    mark: 'traced with potrace to MARK_PATH in Mark.tsx; 99.6 % overlap with the source',
    presentation: 'icon tile: rounded square, radius 22.5 % of the side, mark bleeds off top and bottom; never a circle (it clips the horn)',
    colours: {tile: m.C.maroon, mark: m.C.cream},
  },
  layout: {
    grid: m.GRID,
    statementTop: m.STATEMENT_TOP,
    hookTop: m.HOOK_TOP,
    bar: m.BAR,
    chip: m.CHIP,
    rows: m.ROW,
    camLeft: m.CAM_LEFT,
    right: m.RIGHT,
    testsPanel: m.TESTS_PANEL,
    goLive: m.GO_LIVE,
    livePill: m.LIVE_PILL,
    chat: m.CHAT,
    bar2: m.BAR2,
    version: m.VERSION,
    tags: m.TAGS,
    end: m.END,
    diveCentre: m.PILL_CENTRE,
  },
};
fs.writeFileSync(out, `${JSON.stringify(tokens, null, 2)}\n`);
console.log(out);

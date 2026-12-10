// Write ../reference/tokens.json from the film's own code (theme.ts, layout.ts, motion.ts, config.ts, shutter.ts,
// camera.ts and Page.tsx), so the reference copy of the design tokens cannot drift from what the film draws.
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
      "export * from './config'; export * from './theme'; export * from './layout'; export * from './motion'; export * from './shutter'; " +
      "export {DIVE_ZOOM} from './camera'; export {TILES, TILE, CELL, CURVE_W, BULL, FOLD, SECTIONS, SECTION_RIGHT, TAG_POS, curveY, bullBox} from './Page';",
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
// The grain's strength and the curve's formula are read from the code that draws them.
const grain = Number(/<Grain f=\{n\} amount=\{([\d.]+)\}/.exec(read('Film.tsx'))[1]);
const curve = /const u = x \/ 1920;\s*return ([^;]+);/.exec(read('Page.tsx'))[1];

const {TL} = m;
const r1 = (v) => Math.round(v * 10) / 10;
const tokens = {
  _note:
    "Reference copy of the film's tokens, written by remotion/scripts/tokens.mjs from remotion/src/diablo. v3 takes its design " +
    "language from the client's own explainer film, measured from its frames (reference/style.md says how); the words, story, " +
    'data and motion are this film\'s own. The liquid glass is this film\'s own too.',
  canvas: {width: m.W, height: m.H, fps: m.FPS, frames: m.DURATION, seconds: m.DURATION / m.FPS, titleSafe: m.SAFE},
  colour: m.C,
  colourRoles: {
    field: 'field: the cream page, the whole film until the end card',
    text: 'maroon: every line of text and every line drawn; muted for the section label, the truth tag and line numbers',
    secondary: 'rose for strings in code and details; pink for the cards\' hard shadow and in the tile textures; ochre and deep only inside the tiles',
    endCard: 'maroon field (the Live pill\'s maroon, grown to fill the frame) with cream type and mark',
  },
  font: m.FONT,
  type: m.TYPE,
  monoAdvance: '0.6 em a character (Geist Mono)',
  glass: m.GLASS,
  card: m.CARD,
  chip: m.CHIP_STYLE,
  page: {
    curve: {formula: `y = ${curve}, with u = x / 1920`, width: m.CURVE_W, lowest: {x: 960, y: r1(m.curveY(960))}},
    tiles: {cell: m.CELL, tile: m.TILE, items: m.TILES},
    bull: {...m.BULL, box: Object.fromEntries(Object.entries(m.bullBox()).map(([k, v]) => [k, r1(v)]))},
    sectionLabel: {rightEdge: m.SECTION_RIGHT, steps: m.SECTIONS},
    truthTag: {rightEdge: m.TAG_POS.right, top: m.TAG_POS.y, align: 'right, on the section label\'s edge', text: `${m.TEXT.preview} · ${m.TEXT.demo}`, onScreen: 'the whole film, until the Live pill covers it in the dive', inTheDive: 'keeps its place on the screen until the Live pill covers it'},
    diveClears: {
      _note: 'frames at which each part of the page goes while the dive is slow, farthest from the Live pill first',
      sectionLabel: TL.clearLabel,
      bull: TL.clearBull,
      versionChip: TL.clearVersion,
      tiles: Object.fromEntries(m.TILES.map((t, i) => [t.id, TL.clearTiles[i]])),
      tileFold: {cellOrder: m.FOLD.cells.map(([c, r]) => (r ? 'bottom' : 'top') + '-' + (c ? 'right' : 'left')), stagger: m.FOLD.stagger, frames: m.FOLD.dur},
      system: TL.clearSystem,
      curve: TL.clearCurve,
    },
  },
  grain: {opacity: grain, canvas: [960, 540], noise: 'triangular, monochrome, new seeded pattern every frame, normal blending'},
  motion: {
    ease: {...ease, spring: 'critically damped, no overshoot'},
    framesAt30fps: m.D,
    bpm: m.BPM,
    beatFrames: m.BEAT,
    barFrames: 4 * m.BEAT,
    firstDownbeat: m.DOWNBEAT,
    wholeFrameHits: [`send (frame ${TL.send}, a 2 % punch)`, `Go live tap (${TL.tap}, a 3 % punch)`, `the dive lands on the end card (${TL.hit})`],
    diveZoom: m.DIVE_ZOOM,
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
    source: 'Diablo app icon supplied by the client (415 px JPEG, not in the repo); the explainer film for the whole mark',
    mark: 'traced with potrace to MARK_PATH in Mark.tsx (99.6 % overlap with the icon); the horn and tail tips the icon crops are rebuilt from the explainer (MARK_TIPS)',
    presentation: 'the whole mark: maroon on the page (the bull on the curve), cream inside a cream ring on the maroon end card',
    colours: {onPage: m.C.maroon, onMaroon: m.C.cream},
  },
  layout: {
    caption: m.CAPTION,
    hook: m.HOOK,
    bar: m.BAR,
    chip: m.CHIP,
    plan: m.PLAN,
    system: m.SYS,
    rows: m.ROW,
    camLeft: m.CAM_LEFT,
    slot: m.SLOT,
    goLive: m.GO_LIVE,
    livePill: m.LIVE_PILL,
    chat: m.CHAT,
    bar2: m.BAR2,
    version: m.VERSION,
    end: m.END,
    diveCentre: m.PILL_CENTRE,
  },
};
fs.writeFileSync(out, `${JSON.stringify(tokens, null, 2)}\n`);
console.log(out);

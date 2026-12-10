// Positions (px, 1920 × 1080), on the explainer's grid (reference/style.md): the page's tiles hold the left column
// (x 140–380), the content column starts at x 500, the section label ends at x 1798, the curve crosses at y 554–649,
// the truth tag ends on x 1798 at y 797 (bottom right) and the captions sit on the line whose baseline is y 965, centred
// on x 1120.
// Text widths were measured once in Chrome with the real fonts and are written here, so nothing is measured at render
// time. Geist Mono advances 0.6 em a character (theme.ts, monoW).
import {FILES, SLABS, TOOLS} from './config';
import {monoW} from './theme';

export const SAFE = {x: 96, y: 54, w: 1728, h: 972}; // title-safe: the central 90 %
export type Box = {x: number; y: number; w: number; h: number};

// ---- Captions: Newsreader Medium 52, line height 1.2, so a top of 921.6 puts the baseline on 965.
export const CAPTION = {cx: 1120, top: 921.6};

// ---- Shots 1–2: the hook over the glass prompt bar. "One sentence." at 128 px is 778 px wide; this top puts its
// baseline on y 380, 50 px above the bar.
export const HOOK = {cx: 1000, top: 279.5};
// The bar: one line (96 px), then two (142 px). Newsreader 36: line 1 is 400 px wide, line 2 959.2 px.
export const BAR = {x: 450, y: 430, w: 1100, h1: 96, h2: 142, r: 48, padL: 40, padT: 25, lh: 46, size: 36, send: 56};
/** The send button's centre in the world (bottom right of the two-line bar). */
export const SEND = {x: BAR.x + BAR.w - 20 - BAR.send / 2, y: BAR.y + BAR.h2 - (BAR.h1 - BAR.send) / 2 - BAR.send / 2};

// ---- Shot 3 on: the bar lifts into the sentence chip, the root of the system. Newsreader 28: line 2's three phrases
// span these x ranges from the line's start.
export const CHIP = {x: 570, y: 96, w: 826, h: 100, r: 24, padL: 40, padT: 12, lh: 38, size: 28};
export const PHRASE_SPANS = [
  [0, 261],
  [273.9, 405],
  [417.9, 739.3],
] as const;
export const UNDERLINE_Y = 85; // chip-relative: 9 px under line 2's baseline (75.6)
export const PHRASE_X = PHRASE_SPANS.map(([a, b]) => CHIP.x + CHIP.padL + (a + b) / 2); // 740.5, 949.5, 1188.6

// ---- The system (shot 4 on): one row per layer, x 500–1410, centre 955. Each row has a mono label above it whose
// baseline sits 12 px over the row. Lines run straight in the gaps: vertical between rows, horizontal within one.
export const SYS = {x0: 500, x1: 1410, cx: 955};
export const ROW = {
  agents: {y: 248, h: 80},
  tools: {y: 378, h: 44},
  chamber: {y: 472, h: 68},
  infra: {y: 640, h: 72},
};
export const LABEL_X = 500;
export const LABEL_SIZE = 20;
/** Tops of the row labels (Geist Mono 20, line height 1: baseline = top + 17.1). */
export const LABEL_TOP = [ROW.agents.y, ROW.tools.y, ROW.chamber.y, ROW.infra.y].map((y) => y - 12 - 17.1);

// Agents: 290 × 80, 20 apart. Each phrase's line lands inside the agent it becomes.
export const AGENT_BOX: Box[] = [500, 810, 1120].map((x) => ({x, y: ROW.agents.y, w: 290, h: ROW.agents.h}));
export const AGENT_CX = AGENT_BOX.map((b) => b.x + b.w / 2);

// Tools: square chips (2 px border, mono 22 caps, 16 px each side), centred under the line from their agent.
export const TOOL_LINE_X = [645, 845, 1065, 1265];
const TOOL_W = TOOLS.map((t) => Math.round(monoW(t.name, 22) + 32));
export const TOOL_BOX: Box[] = TOOLS.map((_, j) => ({x: TOOL_LINE_X[j] - TOOL_W[j] / 2, y: ROW.tools.y, w: TOOL_W[j], h: ROW.tools.h}));

// Knowledge: clear glass the width of the system; its files are maroon chips (mono 22), centred, 20 apart.
export const CHAMBER: Box = {x: SYS.x0, y: ROW.chamber.y, w: SYS.x1 - SYS.x0, h: ROW.chamber.h};
const FILE_W = FILES.map((f) => monoW(f, 22) + 32);
const centreRow = (widths: number[], gap: number, cx: number) => {
  let x = cx - (widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1)) / 2;
  return widths.map((w) => {
    const out = x;
    x += w + gap;
    return out;
  });
};
const FILE_X = centreRow(FILE_W, 20, SYS.cx);
export const FILE_BOX: Box[] = FILES.map((_, k) => ({x: FILE_X[k], y: CHAMBER.y + 12, w: FILE_W[k], h: 44}));
/** The knowledge lines: from each agent, down through the gaps between the tools, to the chamber. */
export const KNOW_X = [745, 932, 1363];

// Infrastructure, under the curve: slabs 72 px tall (a 34 px glyph cell, 10, the name in Newsreader 24, 18 px each
// side), 14 apart, centred on the system.
const SLAB_W = [148, 175, 236, 129, 168];
const SLAB_X = centreRow(SLAB_W, 14, SYS.cx);
export const SLAB_BOX: Box[] = SLABS.map((_, k) => ({x: SLAB_X[k], y: ROW.infra.y, w: SLAB_W[k], h: ROW.infra.h}));
export const DB_X = SLAB_BOX[1].x + SLAB_BOX[1].w / 2;

// The two pieces that flip to show their code (shot 4) open into cards above the curve.
export const AGENT_CODE_BOX: Box = {x: 625, y: 210, w: 660, h: 318};
export const DB_CODE_BOX: Box = {x: 680, y: 240, w: 550, h: 288};

// ---- Shot 3: the plan card (the explainer's card: cream, 3 px maroon border, pink hard shadow), under the chip and
// above the curve. Rows 46 px apart; their baselines are card-relative.
export const PLAN = {x: 500, y: 216, w: 910, h: 312, titleTop: 28.2, rowBase: 98, rowH: 46, indexX: 24, titleX: 76, detailX: 300};

// ---- Shots 5–7: the system moves left and shrinks (screen x 480–1045, y 104–486), the right slot holds the tests,
// Go live, the chat and the second sentence, all above the curve. As a camera: zoom 0.62 centred on this world point.
export const CAM_LEFT = {z: 0.62, x: 1273, y: 799};
export const SLOT = {x: 1085, y: 104, w: 480, h: 436}; // the right slot: clear of the bull (x ≥ 1589) and the curve
export const TESTS_PANEL: Box = {...SLOT};
export const GO_LIVE: Box = {x: SLOT.x + (SLOT.w - 300) / 2, y: 277, w: 300, h: 96};
/** Once live, the button becomes the Live pill and docks under the system, between it and the curve. */
export const LIVE_PILL: Box = {x: 480, y: 500, w: 184, h: 50};
export const PILL_CENTRE = {x: LIVE_PILL.x + LIVE_PILL.w / 2, y: LIVE_PILL.y + LIVE_PILL.h / 2}; // where the camera dives
export const CHAT: Box = {x: SLOT.x, y: 150, w: SLOT.w, h: 352};
export const BAR2: Box & {r: number; padL: number; size: number} = {x: SLOT.x, y: 280, w: SLOT.w, h: 88, r: 44, padL: 34, size: 30};
export const VERSION: Box = {x: SLOT.x + (SLOT.w - 448) / 2, y: 296, w: 448, h: 56};

// ---- End card: the explainer's lockup (the mark in a cream ring, the name under it, a mono line), our words.
export const END = {
  ringCx: 960,
  ringCy: 300,
  ringR: 140,
  markH: 200,
  introTop: 466, // "Introducing", Geist Mono 24
  wordSize: 150, // "Diablo", Newsreader Medium: 436 px wide
  wordBase: 640,
  taglineTop: 668, // "Your own AI agents and infrastructure", Geist Mono 26
};

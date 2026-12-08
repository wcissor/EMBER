// Positions (px, 1920 × 1080). Text widths were measured once with the real fonts (Pillow + raqm) and are
// written here, so the layout needs no measuring at render time.
import {AGENTS, FILES, SLABS, TOOLS} from './config';

export const SAFE = {x: 96, y: 54, w: 1728, h: 972}; // title-safe: the central 90 %
export const CX = 960;

// Statement slot (top centre) and the hook position (above the prompt bar).
export const STATEMENT_TOP = 60;
export const HOOK_TOP = 380;

// Lab grid: 1 px lines at 3 % ink, 48 px apart; the frame centre sits on a crossing. The grid is the floor the
// camera moves over, so it extends `pad` px past the frame on every side (enough for the widest shot, at 70 %).
export const GRID = {step: 48, ox: 0, oy: 12, alpha: 0.03, pad: 1440};

// ---- Prompt bar (shots 1–2) and the sentence chip it becomes (shot 3 on).
export const BAR = {x: 328, y: 548, w: 1264, h1: 96, h2: 142, r: 48, padL: 40, padT: 25, lh: 46, size: 36, send: 56};
export const CHIP = {x: 516, y: 196, w: 961, h: 112, r: 28, padL: 32, padT: 16, lh: 40, size: 30};
// The three phrases on the sentence's second line, at 30 px: [start, end] from the line's left edge.
export const PHRASE_SPANS = [
  [0, 303],
  [320, 472],
  [489, 888],
] as const;
export const UNDERLINE_Y = CHIP.padT + CHIP.lh + 35; // under line 2's baseline, chip-relative

// ---- The architect canvas (shot 4): one row per layer, lines run in the gaps.
export const ROW = {
  agents: {y: 380, h: 96},
  tools: {y: 548, h: 64},
  chamber: {y: 680, h: 102},
  infra: {y: 850, h: 92},
};
export const LABEL_X = 120;
export const LABEL_Y = [ROW.agents.y + 48, ROW.tools.y + 32, ROW.chamber.y + 51, ROW.infra.y + 46];

export type Box = {x: number; y: number; w: number; h: number};
const centreRow = (widths: number[], gap: number, cx = CX) => {
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  let x = cx - total / 2;
  return widths.map((w) => {
    const out = x;
    x += w + gap;
    return out;
  });
};

export const AGENT_W = 288;
export const AGENT_CX = [632, 960, 1288];
export const AGENT_BOX: Box[] = AGENT_CX.map((cx) => ({x: cx - AGENT_W / 2, y: ROW.agents.y, w: AGENT_W, h: ROW.agents.h}));

// Tools: glyph 26 + 10 + name (Inter Medium 28) + padding; measured name widths.
const TOOL_NAME_W = [140, 121, 203, 72];
const TOOL_W = TOOL_NAME_W.map((n) => 56 + n + 22);
const TOOL_X = centreRow(TOOL_W, 40);
export const TOOL_BOX: Box[] = TOOLS.map((_, i) => ({x: TOOL_X[i], y: ROW.tools.y, w: TOOL_W[i], h: ROW.tools.h}));

// Knowledge chamber and its files (Geist Mono 25: 0.6 em a character).
export const CHAMBER: Box = {x: 558, y: ROW.chamber.y, w: 804, h: ROW.chamber.h};
const FILE_W = FILES.map((f) => Math.round(22 + 10 + f.length * 15 + 36));
const FILE_X = centreRow(FILE_W, 20, CHAMBER.x + CHAMBER.w / 2);
export const FILE_BOX: Box[] = FILES.map((_, i) => ({x: FILE_X[i], y: CHAMBER.y + 22, w: FILE_W[i], h: 58}));

// Infrastructure slabs: a 38 px glyph tile (the status light is a badge on it), 10, the name (Inter Medium 26), and
// 28 px each side.
const SLAB_NAME_W = [82, 118, 198, 61, 107];
const SLAB_W = SLAB_NAME_W.map((n) => 28 + 38 + 10 + n + 28);
const SLAB_X = centreRow(SLAB_W, 28);
export const SLAB_BOX: Box[] = SLABS.map((_, i) => ({x: SLAB_X[i], y: ROW.infra.y, w: SLAB_W[i], h: ROW.infra.h}));

// Where each line leaves and lands (frame coordinates at camera scale 1).
const gapCentre = (a: Box, b: Box) => (a.x + a.w + b.x) / 2;
export const KNOW_X = [gapCentre(TOOL_BOX[0], TOOL_BOX[1]), gapCentre(TOOL_BOX[1], TOOL_BOX[2]), gapCentre(TOOL_BOX[2], TOOL_BOX[3])];
export const PHRASE_X = PHRASE_SPANS.map(([a, b]) => CHIP.x + CHIP.padL + (a + b) / 2);
export const TOOL_PORT_AGENT_X = [600, 870, 1050, 1340]; // on the agent's bottom edge, per tool
export const DB_X = SLAB_BOX[1].x + SLAB_BOX[1].w / 2;

// Where the two flipped pieces show their code (shot 4): the Booking agent, then the Database slab.
export const AGENT_CODE_BOX: Box = {x: 960 - 330, y: 448, w: 660, h: 312};
export const DB_CODE_BOX: Box = {x: 960 - 275, y: 470, w: 550, h: 274};

// ---- Plan card (shot 3).
export const PLAN: Box & {rowY: number; rowH: number; titleX: number; detailX: number} = {
  x: 470, y: 352, w: 980, h: 446, rowY: 104, rowH: 64, titleX: 80, detailX: 300,
};

// ---- Camera for shots 5–7: the system moves to the left (70 %, its left edge at x 20 and top at y 202), the right
// side holds tests, Go live, chat, the bar. As a camera: zoom 0.7 centred on this point of the system.
export const CAM_LEFT = {z: 0.7, x: (960 - 20) / 0.7, y: (540 - 202) / 0.7};
export const RIGHT = {x: 1150, w: 674, cx: 1487};
export const TESTS_PANEL: Box = {x: 1150, y: 236, w: 670, h: 730};
export const GO_LIVE: Box = {x: 1487 - 160, y: 548, w: 320, h: 104};
export const LIVE_PILL: Box = {x: 1487 - 92, y: 252, w: 184, h: 60};
export const CHAT: Box = {x: 1200, y: 352, w: 574, h: 440};
export const BAR2: Box & {r: number} = {x: 1167, y: 552, w: 640, h: 96, r: 48};
export const VERSION: Box = {x: 1487 - 245, y: 568, w: 490, h: 64};

// ---- Corner truth labels (bottom right, inside title-safe).
export const TAGS = {right: 1824, y: 984, h: 40};

// ---- End card: the camera dives into the Live pill, whose maroon becomes the field. The icon lands in the centre,
// then moves left as the name rises beside it: a horizontal lockup centred on the frame, "Introducing" above it,
// the tagline below. "Diablo" at 168 px Inter Display Medium, tracking −3.5 %, is 441 px wide (measured).
const LOCKUP = {tile: 164, gap: 50, wordW: 441};
export const END = {
  ...LOCKUP,
  tileR: 37, // 22.5 %, the icon's own corner
  wordSize: 168,
  left: 960 - (LOCKUP.tile + LOCKUP.gap + LOCKUP.wordW) / 2,
  cy: 530, // the lockup's centre line: the icon's centre and the middle of the name's glyphs
  introTop: 350, // "Introducing", 40 px
  taglineTop: 668, // the tagline, 44 px
};
export const PILL_CENTRE = {x: 1487, y: 282}; // LIVE_PILL's centre: where the camera dives

export const AGENT_IDS = AGENTS.map((a) => a.id);

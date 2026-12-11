// The v6 film: v4's look and its one continuous camera, cut down to the core story in the reference film's format.
// No captions and no voice: the interface tells the story, and one short word at the lower left names each step.
// Frames at 30 fps. The score runs at 120 BPM (a beat is 15 frames, a bar 60); the big moments land on bars, and the
// sound reads these same values (scripts/cues6.mjs).

export const FPS = 30;
export const W = 1080;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
export const DURATION = 1260; // 42 s

export const SCENES = [
  {id: 'A', name: 'Open', from: 0, to: 75},
  {id: 'B', name: 'Code', from: 75, to: 150},
  {id: 'C', name: 'Parts', from: 150, to: 225},
  {id: 'D', name: 'Sentence', from: 225, to: 262},
  {id: 'E', name: 'Bar', from: 262, to: 295},
  {id: 'F', name: 'Plan', from: 295, to: 360},
  {id: 'G', name: 'Agents', from: 360, to: 418},
  {id: 'H', name: 'Tools', from: 418, to: 456},
  {id: 'I', name: 'Tests', from: 456, to: 560},
  {id: 'J', name: 'Channels', from: 560, to: 630},
  {id: 'K', name: 'Chat', from: 630, to: 720},
  {id: 'L', name: 'Topics', from: 720, to: 780},
  {id: 'M', name: 'Change', from: 780, to: 894},
  {id: 'N', name: 'Tests again', from: 894, to: 960},
  {id: 'O', name: 'Saturday', from: 960, to: 1020},
  {id: 'P', name: 'Your turn', from: 1020, to: 1110},
  {id: 'Q', name: 'Mark', from: 1110, to: 1155},
  {id: 'R', name: 'End card', from: 1155, to: 1260},
] as const;

// ---- Timeline (frames): named moments inside the scenes.
export const TL = {
  // A: the bull sharpens, the name types beside it
  markSharp: 18,
  wordType: [24, 28, 31, 34, 37, 40],
  cut: 75, // the hard cut into the code card (the other is the cut onto the bull)
  // B: the code card
  cardGrow: 78,
  codeLines: [92, 96, 100, 104, 108, 112, 116],
  cardShrink: 132,
  // C: the parts circle the square; the fly-through
  orbit: 152,
  fly: 200,
  page: 225,
  // D, E: the sentence types large, drops into the bar, is sent
  headline: [226, 260] as [number, number], // the large part types over these frames
  drop: 262,
  rest: [269, 280] as [number, number], // the rest types in the bar
  ready: 281,
  send: 285,
  collapse: 288,
  // F: the plan
  open: 295,
  rows: [304, 311, 318, 325],
  lift: 346, // the card blurs away; the first agent lifts out of it
  // G: the agents
  message: 368,
  branches: 378,
  children: [384, 389, 394],
  // H: the tools
  tilt: 418,
  tools: [430, 445],
  // I: the tests
  testsIn: 452, // the rows come in, their dots empty
  checks: [474, 490, 508, 526], // each row passes on the active line (its dot turns for 8 frames first)
  steps: [478, 496, 514, 532], // the list moves up one row
  passed: 546, // the last dot rings: all tests pass
  // J: the channels and the dive
  run: 560,
  branch: 566,
  tiles: [578, 582, 586, 590],
  choose: 603,
  dive: 612,
  // K: the chat (the dive lands on the field)
  field: 630,
  chatPill: 633,
  phone: 645,
  messages: [645, 656, 664, 672],
  blob: 720, // the card becomes the first topic; the page opens out of it
  // L: the topics
  topics: [736, 742, 746, 750, 754],
  ring: 765, // Saturday visits is marked
  shrink: 772, // the others leave
  // M: the insight, the change
  card: 780, // the marked topic becomes the insight card's chip
  press: 830, // "Change it"
  bar: 834,
  change: [842, 862] as [number, number],
  ready2: 863,
  send2: 885,
  collapse2: 888,
  // N: the tests again
  dot: 894, // the bar has gathered into its button; the button becomes the dot at the top of the line
  line: 904, // the line draws down from the dot as it lands
  rowsIn: 904,
  rechecks: [910, 914, 918, 922],
  newCheck: 931, // the new test (its dot turns from 923)
  passed2: 936,
  iris2: 950, // the last dot grows into the field (in 10 frames)
  // O: Saturday, on WhatsApp
  field2: 960,
  pill2: 963,
  phone2: 972,
  reply2: 984,
  // P: your turn
  bar3: 1020, // the chat card becomes the empty bar; the page opens out of it
  pageOpen: 1032, // once the card has become the bar
  blinkFrom: 1037,
  press3: 1080,
  grow: 1090,
  // Q, R: the lockup
  bull: 1110,
  lockup: 1125,
  wordmark: 1138,
  tagline: 1155,
  cta: 1185,
  blink: 1208,
};

/** The step words at the lower left: one word for each step, on from `at`, out at `out`. */
export const STEPS = [
  {key: 'describe', at: 228, out: 292},
  {key: 'plan', at: 298, out: 356},
  {key: 'build', at: 364, out: 456},
  {key: 'test', at: 462, out: 558},
  {key: 'live', at: 566, out: 714},
  {key: 'learn', at: 726, out: 826},
  {key: 'improve', at: 834, out: 1010},
] as const;

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). */
export const typedN = (n: number, span: [number, number], f: number) =>
  f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
/** The frame the i-th of n characters typed over [a, b) lands on. */
export const typedFrame = (i: number, n: number, span: [number, number]) => span[0] + (i * (span[1] - span[0])) / n;

// ---- Geometry shared by scenes that hand pieces to each other.
// G–J: one world; the tree, the tools, the tests and the channels hang on one line, top to bottom.
export const ROOT = {x: 540, y: 250};
export const MESSAGE = {x: 540, y: 112};
export const CHILD_Y = 470;
export const CHILD_X = [230, 540, 850];
export const TOOL_Y = [640, 745];
export const TEST_Y0 = 900;
export const TEST_PITCH = 130;
export const END_Y = TEST_Y0 + 4 * TEST_PITCH; // the end dot under the four tests
export const CHANNEL = {bar: END_Y + 190, y: END_Y + 295, size: 116, r: 34, xs: [210, 430, 650, 870], label: END_Y + 380};
/** Scene G's camera at its first frame (the plan's node lands where this camera shows the root). */
export const G_CAM0 = {x: 540, y: 430, s: 1.12};
/** The screen row the active test sits on. */
export const ACTIVE_Y = 470;

// K–L: the topics, circles whose areas follow how often each came up (no numbers on screen). Each circle touches the
// first and the one before it, spiralling clockwise from the top right; the cluster is centred at (540, 500).
export const TOPIC_D0 = 500;
const packTopics = (counts: number[]) => {
  const k = TOPIC_D0 / Math.sqrt(counts[0]);
  const r = counts.map((n) => (k * Math.sqrt(n)) / 2);
  const g = 10;
  const c: {x: number; y: number}[] = [{x: 0, y: 0}];
  const a0 = (-38 * Math.PI) / 180;
  c.push({x: (r[0] + r[1] + g) * Math.cos(a0), y: (r[0] + r[1] + g) * Math.sin(a0)});
  for (let i = 2; i < counts.length; i++) {
    const A = c[0];
    const B = c[i - 1];
    const da = r[0] + r[i] + g;
    const db = r[i - 1] + r[i] + g;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const dd = Math.hypot(dx, dy);
    const a = (da * da - db * db + dd * dd) / (2 * dd);
    const h = Math.sqrt(Math.max(0, da * da - a * a));
    const px = A.x + (a * dx) / dd;
    const py = A.y + (a * dy) / dd;
    c.push({x: px - (h * dy) / dd, y: py + (h * dx) / dd});
  }
  const x0 = Math.min(...c.map((p, i) => p.x - r[i]));
  const x1 = Math.max(...c.map((p, i) => p.x + r[i]));
  const y0 = Math.min(...c.map((p, i) => p.y - r[i]));
  const y1 = Math.max(...c.map((p, i) => p.y + r[i]));
  return c.map((p, i) => ({x: p.x - (x0 + x1) / 2 + 540, y: p.y - (y0 + y1) / 2 + 500, d: 2 * r[i]}));
};
export const TOPIC_LAYOUT = packTopics([412, 138, 96, 52, 40]); // demo counts (never on screen): the smallest circle holds its name at 28 px
export const SAT = 3; // Saturday visits

// E, M, P: the prompt bar (two lines of 33 px) and its send button, inside its right end.
export const BAR = {x: 540, y: 470, w: 920, h: 140, r: 46, pad: 44};
export const BTN = {x: BAR.x + BAR.w / 2 - 34 - 22, y: BAR.y, d: 68};

// N: the tests again, on one line: the four rows and the new one, then the end dot.
export const RETEST = {x: 540, top: 170, y0: 250, pitch: 100, end: 770};

// K, O: the chat card.
export const PHONE = {x: 540, y: 500, w: 560, h: 760, r: 52};

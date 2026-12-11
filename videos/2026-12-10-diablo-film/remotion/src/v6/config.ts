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
  {id: 'B', name: 'Parts', from: 75, to: 140},
  {id: 'C', name: 'Fly', from: 140, to: 177},
  {id: 'D', name: 'Sentence', from: 177, to: 221},
  {id: 'E', name: 'Bar', from: 221, to: 295},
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
  cut: 75, // the hard cut into the parts (the other is the cut onto the bull)
  // B, C: the parts circle the square (the infrastructure), slowly enough to read; the fly-through into the page
  orbit: 77,
  fly: 152,
  page: 177,
  // D, E: the sentence types large from a fixed left edge, drops into the bar, finishes, and waits a second; send
  headline: [179, 219] as [number, number], // the large part types over these frames
  drop: 221, // into the bar, in 12 frames
  rest: [234, 252] as [number, number], // the rest types in the bar
  ready: 253,
  send: 285,
  collapse: 288,
  // F: the plan
  open: 295,
  rows: [301, 305, 309, 313],
  lift: 346, // the card fades; the first agent lifts out of it
  // G: the agents
  message: 368,
  branches: 378,
  children: [384, 389, 394],
  // H: the tools
  tilt: 418,
  tools: [430, 445],
  // I: the tests, framed whole and still: each row passes in place
  testsIn: 452, // the rows come in, their dots empty, as the camera settles on the list
  checks: [490, 501, 512, 523], // each row passes (its dot turns for 8 frames first)
  passed: 534, // the last dot rings: all tests pass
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
  topics: [735, 738, 741, 744, 747],
  ring: 750, // Saturday visits is marked
  dim: 756, // the others step back
  shrink: 776, // the others leave; the marked circle's fill fades, its ring stays
  // M: the insight, the change
  card: 784, // the marked topic's ring becomes the insight card's chip
  press: 830, // "Change it"
  bar: 834,
  change: [842, 862] as [number, number],
  ready2: 863,
  send2: 885,
  collapse2: 888,
  // N: the tests again
  dot: 894, // the bar has gathered into its button; the button becomes the dot at the top of the line
  line: 900, // the line draws down from the dot as it lands
  rowsIn: 900,
  rechecks: [906, 909, 912, 915], // the four pass again in a quick run
  newRun: 913, // then the new test runs on its own
  newCheck: 925,
  passed2: 928,
  iris2: 952, // the last dot grows into the field (in 8 frames)
  // O: Saturday, on WhatsApp: the question is there as the field lands, and the answer holds for 1.5 s
  field2: 960,
  pill2: 960,
  phone2: 961,
  reply2: 968,
  // P: your turn
  bar3: 1026, // the chat card becomes the empty bar (the groove has stopped on the bar line at 1020); the page opens out of it
  pageOpen: 1038, // once the card has become the bar
  blinkFrom: 1043,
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
  {key: 'describe', at: 181, out: 292},
  {key: 'plan', at: 298, out: 356},
  {key: 'build', at: 364, out: 448},
  {key: 'test', at: 456, out: 556},
  {key: 'live', at: 564, out: 714},
  {key: 'learn', at: 726, out: 826},
  {key: 'improve', at: 834, out: 1010},
] as const;

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). Typing changes
 *  on whole frames only: every motion-blur instant of a frame shows the same characters, so no keystroke is averaged
 *  into a double image. */
export const typedN = (n: number, span: [number, number], f0: number) => {
  const f = Math.round(f0);
  return f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
};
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
// first and the one before it, spiralling clockwise from the top right; the cluster is centred at (540, 540), clear of the tag.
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
  return c.map((p, i) => ({x: p.x - (x0 + x1) / 2 + 540, y: p.y - (y0 + y1) / 2 + 540, d: 2 * r[i]}));
};
export const TOPIC_LAYOUT = packTopics([412, 138, 96, 52, 40]); // demo counts (never on screen): the smallest circle holds its name at 28 px
export const SAT = 3; // Saturday visits

// E, M, P: the prompt bar (two lines of 33 px) and its send button, inside its right end.
export const BAR = {x: 540, y: 470, w: 920, h: 140, r: 46, pad: 44};
export const BTN = {x: BAR.x + BAR.w / 2 - 34 - 22, y: BAR.y, d: 68};

// N: the tests again, on one line: the four rows and the new one, then the end dot.
export const RETEST = {x: 540, top: 170, y0: 250, pitch: 100, end: 770};

// K, O: the chat card.
export const PHONE = {x: 540, y: 540, w: 560, h: 740, r: 52}; // its top at y 170, clear of the tag

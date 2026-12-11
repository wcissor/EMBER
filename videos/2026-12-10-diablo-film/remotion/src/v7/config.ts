// The v7 film: one person, one interface. Every request goes into the same bar and every answer lands in the same
// thread above it: an agent that watches flights every morning, messages first and books on one tap; an app written
// in front of you; three errands done at once. Then the camera pulls back to the whole day in one thread and dives
// back into the bar. v6's look (cream page, white cards, maroon type, short maroon field moments, the bull).
// Frames at 30 fps. The score runs at 120 BPM (a beat is 15 frames, a bar 60); the big moments land on bars, and the
// sound reads these same values (scripts/cues7.mjs).

export const FPS = 30;
export const W = 1080;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
export const DURATION = 990; // 33 s

export const SCENES = [
  {id: 'A', name: 'Ask', from: 0, to: 92},
  {id: 'B', name: 'Watch', from: 92, to: 180},
  {id: 'C', name: 'Found', from: 180, to: 240},
  {id: 'D', name: 'Ping', from: 240, to: 315},
  {id: 'E', name: 'Booked', from: 315, to: 420},
  {id: 'F', name: 'Build', from: 420, to: 540},
  {id: 'G', name: 'App', from: 540, to: 630},
  {id: 'H', name: 'Errands', from: 630, to: 750},
  {id: 'I', name: 'One place', from: 750, to: 840},
  {id: 'J', name: 'Mark', from: 840, to: 990},
] as const;

// ---- Timeline (frames)
export const TL = {
  // A: the ask types large, drops into the bar, finishes there; send on the beat
  bigType: [0, 39] as [number, number], // the first letter is already there on frame 0
  drop: 42, // into the bar, in 12 frames
  rest: [56, 74] as [number, number],
  ready: 75,
  send: 90,
  // B: the words rise into the thread; the agent's pill opens into its card; it checks every morning
  lift: 92, // the words leave the bar (14 frames)
  think: 100, // the agent's pill
  unfold: 106, // the pill opens into the card (16 frames)
  days: [120, 135, 150, 165, 180], // each morning's price lands (the check runs for 9 frames before)
  // C: Friday lands under the line
  found: 180,
  // D: it messages first (the field, a hard cut on the bar); Book; the page opens out of the button
  ping: 240,
  tap: 300,
  iris: 303, // 12 frames
  // E: the booking runs, step by step, and becomes the ticket
  page: 315,
  ticks: [330, 345, 360],
  ticket: 368, // the trace becomes the ticket (16 frames)
  // F: the second ask; the code card; the code streams; the tests pass
  type2: [420, 444] as [number, number],
  ready2: 445,
  send2: 450,
  lift2: 452,
  code: 462, // the card unfolds (14 frames)
  lines: [476, 518] as [number, number],
  testRun: 515,
  tests: 525,
  // G: the code card becomes the app; Sam pays
  app: 540,
  rows: [552, 557, 562],
  paid: 585,
  // H: three errands, typed and sent on the beat, done on the beat
  errands: [
    [632, 644],
    [648, 659], // each starts once the last one's words are out of the bar
    [663, 674],
  ] as [number, number][],
  sends: [645, 660, 675],
  done: [690, 705, 720],
  // I: the whole day in one thread; back into the bar; your turn
  pull: 750, // 22 frames out
  dive: 792, // 20 frames in
  placeholder: 806,
  blinkFrom: 812,
  press: 825,
  grow: 829,
  // J: the lockup
  bull: 840,
  lockup: 855,
  wordmark: 868,
  tagline: 885,
  cta: 915,
  plans: 925,
  blink: 948,
};

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). Typing changes
 *  on whole frames only, so no keystroke is averaged into a double image by the motion blur. */
export const typedN = (n: number, span: [number, number], f0: number) => {
  const f = Math.round(f0);
  return f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
};
/** The frame the i-th of n characters typed over [a, b) lands on. */
export const typedFrame = (i: number, n: number, span: [number, number]) => span[0] + (i * (span[1] - span[0])) / n;

// ---- Geometry. The bar is the app's composer at the foot of the frame; the thread is a column above it, in world
// coordinates (y grows down the conversation); the camera scrolls the column the way a chat scrolls.
export const BAR = {x: 540, y: 905, w: 920, h: 100, r: 50, pad: 40};
export const BTN = {x: BAR.x + BAR.w / 2 - 18 - 32, y: BAR.y, d: 64};
export const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
/** The thread's column. */
export const COL = {l: 80, r: 1000, w: 920, x: 540};
/** The bottom of what the thread may show above the bar (screen y). */
export const VIEW_BOTTOM = 820;

/** One-line bubbles (the person's asks). */
export const BUB = {font: 30, line: 38, padX: 26, padY: 17, h: 72, r: 26};
/** Where each item of the thread starts (world y of its top edge). */
export const Y = {
  bub1: 128,
  agent: 236, // the flight agent's card
  trace: 732, // the booking (trace, then ticket)
  bub2: 1062,
  code: 1170, // the code card, then the app
  tasks: 1760, // the three errands
};
export const AGENT = {h: 456, r: 30};
export const TRACE = {h: 290, r: 30};
export const CODE = {h: 520, r: 30};
export const APP = {w: 640, h: 500, r: 40};
export const TASK = {h: 92, gap: 14, r: 28};

/** The agent card's chart, in card space: the days across, the prices up (each language sets its own range). */
export const CHART = {x0: 72, x1: 720, yTop: 160, yBot: 376, days: 418};

// The v8 film (script/beats8.md): v7's story, with the work shown inside the apps. Before bed the person asks Diablo
// to run their Instagram shop; a glass window opens out of the ask on the shop's inbox and Diablo's cursor answers the
// evening's messages, faster each time. The night runs on a clock. At 07:30 Diablo messages first, as a glass card;
// one tap on the refund, and its three steps are done in the apps: the bank, the chat with the customer, the courier.
// A second ask sets up a reminder for Mom; at 20:00 it is sent in WhatsApp and Mom answers. The camera pulls back on
// every window the day used, around the one bar; the bar becomes the bull.
// Frames at 30 fps; the score runs at 120 BPM (a beat is 15 frames, a bar 60), and the sound reads these same values.
// The app moments keep the styleframes' timings (Frame8, Phone8, Mom8), shifted to their place in the film.

export const FPS = 30;
export const W = 1080;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
/** The film opens on its name, as a product's launch film does: one bar (2 s) before the ask. Every frame of the story
 *  after it is v8's, moved on by that bar (`TL` below is written as v8 had it and shifted). */
export const INTRO = 60;
/** The opening's moments: the bull and "Introducing", the wordmark, then all of it lifts away as the bar comes in and
 *  the ask's caret shows where the name was (the ask types from its first letter: TL.bigType). */
export const INTRO_AT = {mark: 2, eyebrow: 5, word: 9, out: 47, bar: 46, caret: 58};
export const DURATION = INTRO + 1180; // 41.3 s

export const SCENES = [
  {id: 'O', name: 'Opening', from: 0, to: INTRO},
  {id: 'A', name: 'Ask', from: INTRO + 0, to: INTRO + 92},
  {id: 'B', name: 'Instagram', from: INTRO + 92, to: INTRO + 228},
  {id: 'C', name: 'Night', from: INTRO + 228, to: INTRO + 326},
  {id: 'D', name: 'Morning', from: INTRO + 326, to: INTRO + 420},
  {id: 'E', name: 'Refund', from: INTRO + 420, to: INTRO + 698},
  {id: 'F', name: 'Mom', from: INTRO + 698, to: INTRO + 790},
  {id: 'G', name: 'Evening', from: INTRO + 790, to: INTRO + 930},
  {id: 'H', name: 'The day', from: INTRO + 930, to: INTRO + 1030},
  {id: 'I', name: 'Mark', from: INTRO + 1030, to: INTRO + 1180},
] as const;

/** An inbox turn: the conversation opens, the answer types, it is sent. */
export type Turn = {row: number; open: number; type: [number, number]; sent: number};

/** Every frame in the timeline moved on by the opening (a turn's `row` is an index, not a frame). */
const later = <V,>(v: V, key = ''): V => {
  if (typeof v === 'number') return (key === 'row' ? v : v + INTRO) as V;
  if (Array.isArray(v)) return v.map((x) => later(x)) as V;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, later(x, k)])) as V;
  return v;
};

/** The timeline as v8 wrote it, from the ask at 0; `TL` is the same moved on by INTRO. */
const V8 = {
  // A: the ask types large, drops into the bar, finishes there and is sent on the bar; it rises to the top right. It
  // types from its first letter once the opening's name has cleared, from the story's first downbeat.
  bigType: [0, 30] as [number, number],
  drop: 42,
  rest: [56, 74] as [number, number],
  ready: 75,
  send: 90,
  lift: 92, // 14 frames
  // B: the inbox opens out of the bubble (Frame8's frame = film frame - igOff) and the evening's three are answered
  igOff: 98,
  turns: [
    {row: 0, open: 138, type: [142, 160], sent: 164},
    {row: 1, open: 176, type: [179, 191], sent: 196},
    {row: 2, open: 206, type: [208, 216], sent: 219},
    // C: two older ones, through the night
    {row: 3, open: 252, type: [254, 262], sent: 265},
    {row: 4, open: 276, type: [278, 285], sent: 288},
  ] as Turn[],
  // C: the night: the bubble goes, the light dims, the clock comes in and runs an hour on each eighth note to 07:30
  bubbleOut: 228,
  nightIn: 230,
  clockIn: 236,
  hours: [256, 264, 271, 279, 286, 294, 301, 309],
  sunrise: 309,
  curOut: 296,
  igOut: 312, // the inbox steps back and goes (16 frames)
  clockOut: 330,
  // D: the morning card; the refund tapped; the card makes room for the phone
  cardIn: 326,
  tap: 384,
  cardMove: 398, // 18 frames, to the left
  // E: the three steps, each in its app, each window out of its step; the step is done as the cursor comes back
  stepStart: [398, 516, 586],
  stepDone: [516, 586, 678],
  bankOff: 416, // Phone8's frame = film frame - bankOff
  bank: {tileAt: 446, amountAt: 464, noteAt: 474, nextAt: 494, doneAt: 500},
  bankClose: 512,
  igmOpen: 520,
  igm: {fieldAt: 546, type: [550, 566] as [number, number], sentAt: 572},
  igmClose: 584,
  woltOff: 588,
  wolt: {fromAt: 618, sizeAt: 628, sendAt: 637, doneAt: 645},
  woltClose: 690,
  // F: the second ask; the card goes; the agent's card, which folds into its chip
  curOut2: 694,
  type2: [698, 714] as [number, number],
  ready2: 715,
  send2: 720,
  lift2: 722,
  cardOut: 704,
  agentIn: 738,
  fold: 772, // 16 frames
  // G: the evening light; the WhatsApp moment (Mom8's frame = film frame - momOff)
  eveningIn: 776,
  momOff: 792,
  wa: {type: [828, 852] as [number, number], sentAt: 856, readAt: 872, typing: [880, 900] as [number, number], replyAt: 902},
  // H: the camera pulls back on the day; the bar waits for what's next; then it gathers into its button
  pull: 930, // 34 frames
  placeholder: 944,
  waitAt: 952, // the cursor waits by the bar
  curOut3: 1017, // just after the press: the cursor fades on the button as it grows
  out: 1004,
  press: 1014,
  grow: 1018,
  // I: the lockup (v7's, shifted)
  bull: 1030,
  endOff: 1030 - 840,
};
export const TL = later(V8);

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). */
export const typedN = (n: number, span: [number, number], f0: number) => {
  const f = Math.round(f0);
  return f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
};

/** The clock through the night: what it shows before the first step, then after each of TL.hours. */
export const CLOCK = ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '07:30'];

// ---- Geometry (as in the styleframes)
/** The bar at the foot, and its send button. */
export const BAR = {x: 110, y: 924, w: 860, h: 80, pad: 34, px: 32};
export const SEND = {x: BAR.x + BAR.w - 12 - 28, y: BAR.y + BAR.h / 2, d: 56};
/** The person's bubbles at the top right. */
export const BUB = {font: 30, padX: 26, h: 64, right: 1000, top: 92};
/** The desktop windows (the inbox, WhatsApp). */
export const DESK = {x: 50, y: 172, w: 980, h: 716};
/** The morning card: where it arrives, and where it waits beside the phone. */
export const CARD_IN = {x: 300, y: 382};
export const CARD_AT = {x: 40, y: 331};
/** The phone window, right of the card. */
export const PHONE_AT = {x: 584, y: 61};
/** The clock chip, top centre. */
export const CLOCK_CHIP = {h: 64, top: 92};
/** The agent's card under the second ask. */
export const AGENT = {w: 560, h: 196, right: 1000, top: 182, r: 34}; // the second line ends 24 px above its foot, as the glyph sits 24 px below its top
/** The agent's chip, top right. */
export const CHIP_AT = {right: 1000, top: 92};

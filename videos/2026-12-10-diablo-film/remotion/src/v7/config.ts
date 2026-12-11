// The v7 film: Diablo as a chief of staff. One person, one interface. Before bed they ask it to run their Instagram
// shop; it builds them a team of agents in the thread, and the team works through the night on a running clock. At
// 07:30 it messages first (the maroon field), and one tap settles a refund, which the team carries out step by step.
// A second ask builds a new agent in three plain lines; that evening Mom answers it. The camera pulls back to the whole
// day in one thread, the new agent joins the team, the camera moves in on the team, and dives back into the bar: your
// turn. No charts.
// v6's look (cream page, white cards, maroon type, one short maroon field moment, the bull).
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
  {id: 'B', name: 'Team', from: 92, to: 165},
  {id: 'C', name: 'Night', from: 165, to: 240},
  {id: 'D', name: 'Message', from: 240, to: 315},
  {id: 'E', name: 'Refund', from: 315, to: 420},
  {id: 'F', name: 'New agent', from: 420, to: 540},
  {id: 'G', name: 'Evening', from: 540, to: 672},
  {id: 'H', name: 'The team grows', from: 672, to: 770},
  {id: 'I', name: 'Your turn', from: 770, to: 840},
  {id: 'J', name: 'Mark', from: 840, to: 990},
] as const;

// ---- Timeline (frames)
export const TL = {
  // A: the ask types large, drops into the bar, finishes there; send on the beat
  bigType: [2, 22] as [number, number], // the first words (ask1.pre) are already there on frame 0; the rest types here
  drop: 42, // into the bar, in 12 frames
  rest: [56, 74] as [number, number],
  ready: 75,
  send: 90,
  // B: the words rise into the thread; Diablo's pill opens into the team card; the three agents join on the beat
  lift: 92, // the words leave the bar (14 frames)
  think: 100, // the pill
  unfold: 106, // the pill opens into the card (16 frames)
  rows: [120, 135, 150],
  // C: the night: the clock turns an hour at a time while the team's counts tick; morning; the app leans in
  hours: [165, 173, 180, 188, 195, 203, 210, 218], // 23:30 → 00:30 → … → 07:30, on the score's eighth notes (165 + 7.5 k)
  morning: 222, // the moon gives way to the sun
  // D: it messages first (the field, a hard cut on the bar); the refund on one tap; the page opens out of the button
  ping: 240,
  tap: 300,
  iris: 303, // 12 frames
  // E: the team carries the refund out, a step each, on the beat
  page: 315,
  ticks: [330, 345, 360],
  // F: the second ask; a new agent is built in three plain lines; ready
  type2: [420, 444] as [number, number],
  ready2: 445,
  send2: 450,
  lift2: 452,
  build: 462, // the new agent's pill (it opens over 14 frames)
  lines: [480, 495, 510], // each line types in 10 frames
  built: 525,
  // G: that evening: the thread moves on to 20:00; Mom types, and answers
  evening: 540,
  divider: 550,
  typing: 566,
  reply: 600,
  // H: the whole day in one thread; the new agent joins the team; the camera moves in on the team, which reads
  pull: 672, // 22 frames out
  dock: 705, // the new agent's row flies into the team card (16 frames)
  focus: 720, // the camera moves in on the team card (24 frames), on the bar the row lands on
  count: 735, // the new row's count shows 1
  // I: back into the bar; your turn
  dive: 770, // 20 frames in
  placeholder: 786,
  blinkFrom: 786,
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

/** The clock in the team card through the night: the hour it shows after each of TL.hours turns (the minutes stay).
 *  When the thread moves on to the evening the card is off screen, and its clock moves on with it (to the divider's
 *  20:00, the moon back). */
export const CLOCK = {hours: [23, 0, 1, 2, 3, 4, 5, 6, 7], minutes: 30, evening: {hour: 20, minutes: 0}};
export const clockText = (i: number) => `${String(CLOCK.hours[i]).padStart(2, '0')}:${CLOCK.minutes}`;

/** The team's counts through the night, one list a row (replies, orders, deliveries): [frame, count]. Nine orders and
 *  nine deliveries, as the morning message says; the deliveries follow the orders. */
export const COUNTS: [number, number][][] = [
  [
    [168, 2],
    [172, 4],
    [176, 7],
    [181, 9],
    [185, 12],
    [189, 15],
    [194, 17],
    [198, 20],
    [202, 23],
    [207, 25],
    [211, 28],
    [215, 30],
    [219, 31],
  ],
  [
    [170, 1],
    [177, 2],
    [183, 3],
    [190, 4],
    [196, 5],
    [201, 6],
    [206, 7],
    [212, 8],
    [217, 9],
  ],
  [
    [174, 1],
    [180, 2],
    [187, 3],
    [192, 4],
    [199, 5],
    [204, 6],
    [209, 7],
    [214, 8],
    [220, 9],
  ],
];
/** What the team has done by the evening (the counts move on, off screen, as the thread moves to the evening): the
 *  shop kept running all day. */
export const COUNTS_EVENING = [74, 22, 19];

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). Typing changes
 *  on whole frames only, so no keystroke is averaged into a double image by the motion blur. */
export const typedN = (n: number, span: [number, number], f0: number) => {
  const f = Math.round(f0);
  return f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
};
/** The frame the i-th of n characters typed over [a, b) lands on. */
export const typedFrame = (i: number, n: number, span: [number, number]) => span[0] + (i * (span[1] - span[0])) / n;
/** The span each of the new agent's lines types over. */
export const lineSpan = (i: number): [number, number] => [TL.lines[i], TL.lines[i] + 10];

// ---- Geometry. The bar is the app's composer at the foot of the frame; the thread is a column above it, in world
// coordinates (y grows down the conversation); the camera scrolls the column the way a chat scrolls.
export const BAR = {x: 540, y: 905, w: 920, h: 100, r: 50, pad: 40};
export const BTN = {x: BAR.x + BAR.w / 2 - 18 - 32, y: BAR.y, d: 64};
export const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
/** The thread's column. */
export const COL = {l: 80, r: 1000, w: 920, x: 540};
/** The bottom of what the thread may show above the bar (screen y). */
export const VIEW_BOTTOM = 800;

/** One-line bubbles (the person's asks, Mom's answer). */
export const BUB = {font: 30, line: 38, padX: 26, padY: 17, h: 72, r: 26};

/** The team card: a header, then a row an agent (the card grows as they join; a fourth joins at the end). */
export const TEAM = {top: 236, head: 126, row: 88, foot: 12, r: 30};
export const teamH = (rows: number) => TEAM.head + rows * TEAM.row + TEAM.foot;
/** A row's centre in the card. */
export const teamRowY = (i: number) => TEAM.head + TEAM.row / 2 + i * TEAM.row;
/** The refund's steps. */
export const STEPS = {h: 296, r: 30, rows: [60, 148, 236]};
/** The new agent's card. */
export const AGENT = {h: 352, r: 30};

/** Where each item of the thread starts (world y of its top edge), with the team at three rows. Everything below the
 *  team card moves down a row when the fourth agent joins. */
export const Y = (() => {
  const steps = TEAM.top + teamH(3) + 40;
  const bub2 = steps + STEPS.h + 40;
  const agent = bub2 + BUB.h + 34;
  const divider = agent + AGENT.h + 56; // its centre line
  const mom = divider + 40; // the name over Mom's answer
  const momBubble = mom + 32;
  return {bub1: 128, team: TEAM.top, steps, bub2, agent, divider, mom, momBubble, end: momBubble + BUB.h};
})();

/** A card closed to a pill (the team and the new agent open out of one). */
export const PILL = {w: 96, h: 52};

// ---- The camera. The thread scrolls (the world y at the top of the screen, at scale 1) to three stops, pulls back to
// the whole day and dives back into the bar.
/** The refund: the team card clear of the top edge's fade, the steps just above the bar. */
export const S_STEPS = 140;
/** The new agent's card above the bar, with the refund's first row scrolled away under the top edge. */
export const S_AGENT = Y.agent + AGENT.h - VIEW_BOTTOM + 28;
/** The evening: Mom's answer just above the bar. */
export const S_EVE = Y.end - VIEW_BOTTOM;
/** The whole day in one frame: the first ask to the bar, with room for the row the team gains. */
const OV_BOTTOM = S_EVE + BAR.y + TEAM.row + BAR.h / 2;
export const OVERVIEW = {x: 540, y: (Y.bub1 + OV_BOTTOM) / 2, s: 0.53};
/** Moved in on the team once the new agent has joined: the first ask, the team (four rows) and the refund, the second
 *  ask's bubble just below the frame; every word on screen at 24 px or more. */
export const TEAM_VIEW = (() => {
  const s = 1.05;
  const bottom = Y.bub2 + TEAM.row - 6; // the frame's lower edge, in the world (the second ask has moved down a row)
  return {x: 540, y: bottom - 540 / s, s};
})();
/** The dive back into the bar: its frames, and where it ends (the bar, a row lower, at the centre of the screen). */
export const DIVE_N = 20;
export const DIVE_TO = {x: 540, y: S_EVE + BAR.y + TEAM.row, s: 1};

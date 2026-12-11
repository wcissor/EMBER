// The v9 film (script/beats9.md): v8's story told in the film language of the reference film the owner sent on
// 11 December, at 16:9. One flat warm field; Diablo's own interface in solid white and maroon; short serif statements
// that build word by word and alternate sides with the device; the apps in a real dark browser window and on a
// real-looking phone. Music and interface sound, no voice.
// Frames at 30 fps; the score runs at 120 BPM (a beat is 15 frames, a bar 60), and the sound reads these same values.

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
export const DURATION = 1470; // 49 s

export const SCENES = [
  {id: 'O', name: 'Opening', from: 0, to: 180},
  {id: 'T', name: 'Title', from: 180, to: 300},
  {id: 'N', name: 'Night', from: 300, to: 576},
  {id: 'M', name: 'Morning', from: 576, to: 990},
  {id: 'P', name: 'Mom', from: 990, to: 1300},
  {id: 'E', name: 'End', from: 1300, to: DURATION},
] as const;

/** An inbox turn: the conversation opens, the answer types, it is sent. */
export type Turn = {row: number; open: number; type: [number, number]; sent: number};

/** The moments that set Birbank's, the phone chat's and Wolt's screens are v8's, 276 frames on (as one block from the
 *  tap on the refund), so the apps keep the timings they were drawn and checked with. */
const M_SHIFT = 276;
const m = (v: number) => v + M_SHIFT;

export const TL = {
  // ---- O: the bull's tile appears and becomes the bar's send button; the first ask types and is sent; Diablo answers
  tileIn: 4,
  barGrow: 20, // 16 frames
  type1: [34, 80] as [number, number],
  send1: 88,
  lift1: 90, // 16 frames: the words rise into the person's bubble; the bar steps down
  dots1: 110,
  reply1: 134,
  outO: 166, // the bubbles go; the bar gathers into its button (12 frames)
  // ---- T: the button grows into the tile on the music's first downbeat; the bull draws itself; the name; the line
  tile: 178, // 16 frames
  draw: 188, // 26 frames
  fill: 210, // 10 frames
  pill: 196,
  word: 204, // 16 frames
  tagline: 226, // a word every 6 frames
  outT: 282, // 14 frames
  // ---- N: "It answers / while you sleep"; the shop's inbox; the night on a clock
  stN: 292, // on the lockup's last frames, so the field is never empty
  browserN: 298, // 20 frames, rising
  curIn: 326,
  turns: [
    {row: 0, open: 336, type: [340, 358], sent: 362},
    {row: 1, open: 374, type: [377, 389], sent: 394},
    {row: 2, open: 404, type: [406, 414], sent: 417},
    // through the night
    {row: 3, open: 450, type: [452, 460], sent: 463},
    {row: 4, open: 474, type: [476, 483], sent: 486},
  ] as Turn[],
  nightIn: 428,
  clockIn: 432,
  hours: [450, 458, 465, 473, 480, 488, 495, 503], // on the music's eighths (450 is a beat), so the clock ticks with it
  sunrise: 503,
  curOut: 500,
  outN: 548, // the statement, the clock and the browser go (16 frames)
  // ---- M: the morning card; "It asks / before money moves"; the tap; the three steps on the phone
  cardIn: 576,
  stM: 588,
  tap: m(384), // 660
  stMOut: 676,
  phoneIn: 680, // 22 frames, rising
  stepStart: [m(398), m(516), m(586)],
  stepDone: [m(516), m(586), m(678)],
  bankAt: m(416),
  bank: {tileAt: m(446), amountAt: m(464), noteAt: m(474), nextAt: m(494), doneAt: m(500)},
  /** The phone switches apps: the screen before shrinks away, the next opens (10 frames). */
  toIgm: m(512),
  igm: {fieldAt: m(546), type: [m(550), m(566)] as [number, number], sentAt: m(572)},
  toWolt: m(586),
  wolt: {fromAt: m(618), sizeAt: m(628), sendAt: m(637), doneAt: m(645)},
  outM: 966, // the phone and the card go (14 frames)
  // ---- P: the second ask and the reminder's card; "It remembers / Mom's pills"; WhatsApp at 20:00
  barP: 994, // 14 frames
  type2: [1008, 1036] as [number, number],
  send2: 1042,
  lift2: 1044,
  dots2: 1060,
  agentIn: 1078,
  outP1: 1140,
  stP: 1150,
  browserP: 1154,
  wa: {type: [1182, 1204] as [number, number], sentAt: 1208, readAt: 1222, typing: [1228, 1246] as [number, number], replyAt: 1248, heartAt: 1260},
  outP: 1290,
  // ---- E: the bar alone; it gathers into its button; the button becomes the bull's tile; the lockup
  barE: 1300,
  gatherE: 1334, // 12 frames
  tileE: 1346, // 16 frames
  wordE: 1356,
  taglineE: 1368,
  ctaE: 1392,
  plansE: 1400,
};

/** How many of n characters typed evenly over [a, b) are on screen at frame f (the first lands on a). */
export const typedN = (n: number, span: [number, number], f0: number) => {
  const f = Math.round(f0);
  return f < span[0] ? 0 : Math.min(n, Math.floor(((f - span[0]) * n) / (span[1] - span[0])) + 1);
};

/** The clock through the night: what it shows before the first hour, then after each of TL.hours. */
export const CLOCK = ['00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00', '07:00', '07:30'];

// ---- Layout (frame pixels)
/** The field: one flat warm mid-tone (relative luminance 0.56: maroon type on it 8.7:1, white 1.7:1). */
export const FIELD = '#DDBFB5';
/** The conversation column in the middle of the frame (O, P, E): the bar, the person's bubbles on its right, Diablo's
 *  on its left. */
export const COL = {x: 400, w: 1120};
/** The bar: its height, where it first sits (the middle of the frame) and where it steps down to. */
export const BAR = {h: 112, y0: 540, y1: 760, pad: 44, px: 46};
/** The send button inside the bar's right end. */
export const SEND = {d: 80, inset: 16};
/** The person's bubble and Diablo's: type size, padding, height, and their rows. */
export const BUB = {px: 44, padX: 34, h: 92, r: 46, foot: 14, person: 300, diablo: 416};
/** The statements: the type size, the left column (N, P) and the right column (M). */
export const ST = {px: 100, leftX: 120, leftW: 680, rightX: 900, rightW: 900};
/** The browser on the right (N, P): the inbox and WhatsApp screens are 980 × 650 under a 66 px toolbar. */
export const DESK = {x: 844, y: 182, w: 980, h: 716};
/** The morning card (480 wide in its own pixels) drawn 1.3 times: beside the statement, then beside the phone. */
export const CARD = {s: 1.3, x0: 150, x1: 298, y: 335};
/** The phone: its screen is 430 × 932 in its own pixels, drawn 1.22 times on the right, cropped by the frame's edge
 *  as the camera follows the work on it. */
export const PHONE9 = {s: 1.22, cx: 1341};
/** The lockup (T and E): the tile, the gap, the wordmark's size; the lockup's middle line. */
export const LOCK = {tile: 176, r: 46, gap: 44, word: 172, y: 470};

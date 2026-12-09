// The beat grid (70 BPM) and the rows of the script. Frames 0–129 and 386+ are locked to the grid; the dialogue
// (129–386) follows the takes, within one beat of the plan. Voice cues come from cues.json, or cues-en.json for the
// English version (scripts/voice/place.py).
import CUES_AZ from './cues.json';
import CUES_EN from './cues-en.json';
import {LANG} from './config';

const CUES = LANG === 'en' ? CUES_EN : CUES_AZ;

export const BPM = 70;
export const BEAT = (30 * 60) / BPM; // 25.714 frames
export const beat = (i: number) => Math.round(i * BEAT);
/** 0, 26, 51, 77, 103, 129, 154, 180, 206, 231, 257, 283, 309, 334, 360, 386, 411, 437, 463, 489, 514 */
export const BEATS = Array.from({length: 21}, (_, i) => beat(i));
export const SIXTEENTH = BEAT / 4; // 6.43 frames
export const THIRTYSECOND = BEAT / 8; // 3.21 frames

export type ShotId = 'S1' | 'S1crop' | 'S2' | 'S3a' | 'S3b' | 'S4' | 'S5' | 'S5x' | 'S2f' | 'S1f' | 'S6' | 'END';
export type Row = {n: number; from: number; to: number; shot: ShotId};

const cut89 = CUES.cut89; // mum's long line ends, then his extra close-up

export const ROWS: Row[] = [
  {n: 1, from: 0, to: 51, shot: 'S1'},
  {n: 2, from: 51, to: 77, shot: 'S1crop'},
  {n: 3, from: 77, to: 129, shot: 'S2'},
  {n: 4, from: 129, to: 167, shot: 'S3a'},
  {n: 5, from: 167, to: 219, shot: 'S3b'},
  {n: 6, from: 219, to: 257, shot: 'S4'},
  {n: 7, from: 257, to: 276, shot: 'S5'},
  {n: 8, from: 276, to: cut89, shot: 'S4'},
  {n: 9, from: cut89, to: 386, shot: 'S5x'},
  {n: 10, from: 386, to: 411, shot: 'S2f'},
  {n: 11, from: 411, to: 437, shot: 'S1f'},
  {n: 12, from: 437, to: 514, shot: 'S6'},
  {n: 13, from: 514, to: 574, shot: 'END'},
];
export const rowAt = (f: number) => ROWS.find((r) => f >= r.from && f < r.to) ?? ROWS[ROWS.length - 1];

/** Every «huss» (onset frames). calm = rhythmic breaths; reply / both = the deadpan answers (kept in the trend mix). */
export const HITS = {
  calm: [0, 26, 51, 77, 103, 129],
  reply: [206],
  frenzy: [386, 399, 411, 424],
  both: [463],
};

/** Apply clicks in rows 1–2 land on the breaths. */
export const APPLY_CLICKS = [0, 26, 51];
/** Row 10: a click on every 16th note. */
export const FRENZY_CLICKS = [0, 1, 2, 3].map((i) => Math.round(386 + i * SIXTEENTH));
/** Row 11: the 7 category chips a 32nd note apart, then «Nəticələri göstər». */
export const CHIP_CLICKS = [0, 1, 2, 3, 4, 5, 6].map((i) => Math.round(411 + i * THIRTYSECOND));
export const SHOW_CLICK = Math.round(411 + 7 * THIRTYSECOND); // 433.5 → 434

/** The counter: hard swaps in rows 1–5, then a roll (ease-in 18→350, ease-out 350→777, lands on f431). */
export const COUNTER = {
  swaps: [
    {at: 0, n: 12},
    {at: 26, n: 13},
    {at: 51, n: 14},
    {at: 77, n: 15},
    {at: 103, n: 16},
    {at: 129, n: 17},
    {at: 206, n: 18},
  ],
  roll1: {from: 386, to: 411, a: 18, b: 350},
  roll2: {from: 411, to: 431, a: 350, b: 777},
  visible: [
    [0, 219],
    [386, 514],
  ] as [number, number][],
};

/** Dialogue (voice onset and end, frames) from the placed takes. */
export const LINE_CUES = CUES.lines as Record<'tea' | 'sleep' | 'neighbour', {start: number; end: number}>;
export const GLASS_DOWN = CUES.glassDown; // the glass meets the saucer
export const MUM_ENTERS = 140; // in the doorway with the tray
export const DOOR_OPENS = 133;

// Text enters piece by piece (words, or the letters of the name): each piece rises out of its own line (a mask), then
// leaves upwards the same way. Pure functions, shared by the picture (ui.tsx, End.tsx) and the timing check
// (scripts/qa-timing.mjs).
import {D, EASE, ease} from './motion';

/** Piece i entering: 0 = below its line (hidden), 1 = in place. Uses f + 1, so the cue frame already shows motion. */
export const pieceIn = (f: number, inAt: number, i: number, stagger: number = D.textStagger, dur: number = D.text) =>
  ease(f + 1, inAt + i * stagger, dur, EASE.enter);
/** Piece i leaving: 0 = in place, 1 = gone above its line. */
export const pieceOut = (f: number, outAt: number, i: number, stagger: number = D.exitStagger) =>
  ease(f, outAt + i * stagger, D.exit, EASE.exit);

export const wordIn = (f: number, inAt: number, i: number) => pieceIn(f, inAt, i);
export const wordOut = (f: number, outAt: number, i: number) => pieceOut(f, outAt, i);
/** How much of word i shows (1 = all of it): the smaller of how far it has risen in and how far it has not left. */
export const wordShown = (f: number, inAt: number, outAt: number, i: number) => Math.min(wordIn(f, inAt, i), 1 - wordOut(f, outAt, i));

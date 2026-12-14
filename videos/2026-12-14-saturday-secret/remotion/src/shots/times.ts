// Timing shared by the shots and the sound cues (../cues.ts): pure functions of a beat, no drawing here.
import {lineIn, wordAt, type BeatT} from '../timeline';

/** Sneak: the clock close-up cuts to the wide right after "8 am." */
export const sneakCut = (b: BeatT) => wordAt(b, 'm1', 1) + 12;
/** Shades: the glasses land just after "followed". */
export const shadesHit = (b: BeatT) => wordAt(b, 'm2', 4) + 4;
/** Boulevard: from over her shoulder to her front behind the post, on "In December". */
export const boulevardCut = (b: BeatT) => wordAt(b, 'm3', 5) - 3;
/** Pay 3: the push-in and the slipping glasses on "Nothing?". */
export const pay3Hit = (b: BeatT) => lineIn(b, 'm6').at;
/** Jobs: phone up, the screen opens out of it, three ads land, the red tags stamp in, the screen closes. */
export const jobsTimes = (b: BeatT) => {
  const open = wordAt(b, 's3', 0) + 4;
  return {raise: open - 10, open, ins: [open + 8, open + 13, open + 18], stamp: wordAt(b, 's3', 6), close: b.dur - 9};
};
/** Not trash: the bag goes up, the CV opens out of it, the new line is added. */
export const notTrashTimes = (b: BeatT) => ({raise: wordAt(b, 's4', 0) - 4, open: wordAt(b, 's4', 4), add: wordAt(b, 's4', 7), close: b.dur - 9});
/** VolunTrack: phone up, the catalog opens out of it and its cards rise. */
export const vtTimes = (b: BeatT) => {
  const open = wordAt(b, 's5', 0) - 2;
  return {raise: open - 10, open, rise: open + 8, close: b.dur - 8};
};

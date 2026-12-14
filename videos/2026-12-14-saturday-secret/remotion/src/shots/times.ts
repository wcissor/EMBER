// Timing shared by the shots and the sound cues (../cues.ts): pure functions of a beat, no drawing here.
import {LINES, lineIn, wordAt, type BeatT} from '../timeline';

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
/** Not trash: the bag goes up, the CV opens out of it on "trash", the new line is added on "picking", and the card
 *  stays up through the beat's long tail (about 2 s with the new line in) before it closes. */
export const notTrashTimes = (b: BeatT) => ({raise: wordAt(b, 's4', 0) - 4, open: wordAt(b, 's4', 2), add: wordAt(b, 's4', 5), close: b.dur - 9});
/** Mums: the son turns to us and grins once "Anything for mums?" is over and its caption has gone. */
export const mumsTurn = (b: BeatT) => lineIn(b, 'm8').at + LINES.m8.dur + 6;
/** VolunTrack: phone up, the catalog opens out of it and its cards rise; in the pause after "online." the list
 *  scrolls so all three roles are on screen for the rest of the line and the beat's tail. */
export const vtTimes = (b: BeatT) => {
  const open = wordAt(b, 's5', 0) - 2;
  const rise = open + 8;
  return {raise: open - 10, open, rise, scroll: [rise + 72, rise + 102] as const, close: b.dur - 8};
};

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
/** Jobs: he says "Every job ad I" to Mum on camera with the phone coming up; the screen opens out of it on "open",
 *  three ads land, the red tags stamp in on "experience", the screen closes. */
export const jobsTimes = (b: BeatT) => {
  const open = wordAt(b, 's3', 4);
  return {raise: open - 10, open, ins: [open + 6, open + 10, open + 14], stamp: wordAt(b, 's3', 6), close: b.dur - 9};
};
/** Not trash: the bag goes up as he says "It's not trash," on camera, the CV opens out of it on "Mum.", the new line
 *  is added on "picking", and the card stays up through the beat's long tail (about 2 s with the new line in). */
export const notTrashTimes = (b: BeatT) => ({raise: wordAt(b, 's4', 0) - 4, open: wordAt(b, 's4', 3), add: wordAt(b, 's4', 5), close: b.dur - 9});
/** Mums: the son turns to us and grins once "Anything for mums?" is over and its caption has gone. */
export const mumsTurn = (b: BeatT) => lineIn(b, 'm8').at + LINES.m8.dur + 6;
/** VolunTrack: he holds the phone up and says "VolunTrack." on camera; the catalog opens out of it on "Free" and its
 *  cards rise; in the pause after "online." the list scrolls so all three roles are on screen for the rest of the line
 *  and the beat's tail. */
export const vtTimes = (b: BeatT) => {
  const open = wordAt(b, 's5', 1) - 2;
  const rise = open + 8;
  const scroll = wordAt(b, 's5', 6) + 5;
  return {raise: Math.max(0, wordAt(b, 's5', 0) - 4), open, rise, scroll: [scroll, scroll + 30] as const, close: b.dur - 8};
};

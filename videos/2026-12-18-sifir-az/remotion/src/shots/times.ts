// Timing shared by the shots, the overlays and the sound cues (../cues.ts): pure functions of a beat, no drawing.
import {LINES, lineIn, wordAt, type BeatT} from '../timeline';

export const lineEnd = (b: BeatT, id: string) => lineIn(b, id).at + LINES[id].dur;

/** Hook: he looks up from the CV at us on "könüllülük?". */
export const hookLook = (b: BeatT) => wordAt(b, 'b1', 2);

/** Ask ID: the CV goes down on the desk and the glasses slide down his nose before he asks. */
export const askTimes = (_b: BeatT) => ({lower: [0, 9] as const, slide: [4, 13] as const});

/** Check: the phone comes up as he says "Yoxlama pulsuzdur."; the verify page opens out of it right after, the ID
 *  field is tapped, the ID typed (one character a frame, 25 frames), «Yoxla» pressed, and the example result slides
 *  up just before "Otuz." The film cuts away on the result, so the card never closes on screen. */
export const checkTimes = (b: BeatT) => {
  const at = lineIn(b, 'b3').at;
  const open = lineEnd(b, 'b3') - 6;
  const focus = open + 13;
  const type0 = focus + 4;
  const hover = type0 + 27;
  const press = hover + 3;
  const result = press + 4;
  return {raise: Math.max(0, at - 6), open, focus, type0, hover, press, result, otuz: lineIn(b, 'b4').at};
};

/** Fall: the zero peels up from its left edge, lets go and hops off the front edge of the desk. */
export const fallTimes = (_b: BeatT) => ({peel: [3, 14] as const, off: 14, gone: 27});

/** Call me: the zero drops into the low shot, bounces, rolls out through the door; the cut to the officer; his line. */
export const callTimes = (b: BeatT) => ({land: 7, bounce: 14, roll: 14, cut: 50, line: lineIn(b, 'b5').at});

/** Distance rolled (m) k frames after the roll starts: it sets off at 1.5 m/s and keeps speeding up. */
export const rollDist = (k: number) => 0.05 * k + 0.0007 * k * k;
/** Where it lands (x, z), and the frames into the roll at which it crosses the door line (x = −2.4). */
export const ROLL = {from: [-0.3, 0.02] as [number, number], to: [-3.4, 0.95] as [number, number], r: 0.031};
export const rollExitK = (() => {
  const dx = ROLL.to[0] - ROLL.from[0];
  const dz = ROLL.to[1] - ROLL.from[1];
  const need = ((-2.4 - ROLL.from[0]) / dx) * Math.hypot(dx, dz);
  return (-0.05 + Math.sqrt(0.0025 + 4 * 0.0007 * need)) / (2 * 0.0007);
})();

// Sound cues for the mix (scripts/make_audio.py, via remotion/scripts/cues.mjs): the beats with their voice lines,
// and the frames where something on screen makes a sound, from the same timing functions the shots draw with.
import type {Hook} from './config';
import {BODY, hookBeats, hookDur, type BeatT} from './timeline';
import {askTimes, callTimes, checkTimes, fallTimes, hookLook, rollDist, rollExitK} from './shots/times';

export type Cue = {kind: string; t: number; v?: number};

/** Every beat with its start on the film's clock. */
export const beats = (h: Hook): BeatT[] => [
  ...hookBeats(h).map((b) => ({...b})),
  ...BODY.beats.map((b) => ({...b, start: b.start + hookDur(h)})),
];

export const cues = (h: Hook): Cue[] => {
  const B = Object.fromEntries(beats(h).map((b) => [b.shot, b])) as Record<string, BeatT>;
  const out: Cue[] = [];
  const at = (shot: string, f: number, kind: string, v?: number) => out.push({kind, t: B[shot].start + f, ...(v === undefined ? {} : {v})});

  // the hook: the CV held up, a rustle; he looks up over his glasses
  at('hook', 0, 'cvHold');
  at('hook', hookLook(B.hook) - 3, 'look');
  // the smug reply: cut in already leaning back; the chair creaks as he settles
  at('smug', 0, 'leanBack');
  // the ID question: the CV goes down onto the desk, the glasses slide down his nose; the music stops as it goes down
  const A = askTimes(B.askId);
  at('askId', A.lower[0] + 1, 'musicStop');
  at('askId', A.lower[0], 'cvLower');
  at('askId', A.lower[1], 'cvDesk');
  // sweat: the drop appears, he swallows before "Mütləqdir?"
  at('sweat', 5, 'sweatDrop');
  at('sweat', 2, 'gulp');
  // the check: the phone comes up, the page opens out of it, the field is tapped, the ID typed, «Yoxla» pressed,
  // the example result slides up and the music stops for "Otuz."
  const T = checkTimes(B.check);
  at('check', T.raise, 'phoneUp');
  at('check', T.open, 'pageOpen');
  at('check', T.focus - 2, 'tap');
  for (let i = 0; i < 25; i++) at('check', T.type0 + i, 'key', i);
  at('check', T.press - 1, 'tap');
  at('check', T.result, 'result');
  // the excuse: he scratches his head (one stroke each way of the rub, as the shot draws it)
  for (let k = 1; k <= 6; k++) at('excuse', Math.round(6.91 * k), 'scratch', k);
  // the fall: the tape peels, the zero lets go
  const F = fallTimes(B.fall);
  at('fall', F.peel[0], 'peel', F.peel[1] - F.peel[0]);
  at('fall', F.off, 'flick');
  // call me: it lands, bounces, rolls (its speed each frame, m/frame) and goes out through the door; the cut back
  const C = callTimes(B.callme);
  at('callme', C.land, 'land', 1);
  at('callme', C.bounce, 'land', 0.5);
  for (let k = 0; k + C.roll < C.cut + 8; k++) at('callme', C.roll + k, 'roll', rollDist(k + 1) - rollDist(k));
  at('callme', C.roll + rollExitK, 'doorPass');
  at('callme', C.cut, 'cutBoss');
  // the end card
  at('end', 0, 'endIn');
  return out.sort((a, b) => a.t - b.t);
};

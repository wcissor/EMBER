// Every cue of the reel, all from the voice timeline (timeline.json). The film draws from these, and
// scripts/cues.mjs exports them (with soundCues below) for the mix, so picture and sound share one timing.
// Plain data only: no React, no scene modules, so it bundles for node as it is.
import {STR} from './config';
import {beat, lineAt, wordAt, wordEnd} from './timeline';
import type {PlanetCues} from './scenes/Planet';
import type {VerifyCues} from './scenes/Verify';
import type {EndCues} from './scenes/End';

/* the hook: "Volunteer" typed from before frame 0, the caret to HOURS, "3", "0", then the added zero on "zero" */
export const HOOK = {
  roleType: [-8, 4] as [number, number], // start frame, frames per letter
  caretToHours: 30,
  digits: [34, 39, wordAt('L2', 3)],
};

/* the dive through the added zero */
export const DIVE = {portal: wordEnd('L2', 3) - 2, start: wordEnd('L2', 3), dur: 22};
export const SETTLE = DIVE.start + DIVE.dur;

/* the planet: you, the three roles, the confirmed hours flying into the small certificate */
export const FLY = 14; // frames a "+N h" chip takes to reach the certificate
export const L4 = (i: number) => wordAt('L4', i);
export const L5 = (i: number) => wordAt('L5', i);
export const PC: PlanetCues = {
  youDrop: wordAt('L3', 2),
  pinsUp: L4(1),
  pick: L4(3),
  showUp: L4(6),
  certIn: L5(6),
  roles: {
    A: {apply: L4(4), applyDur: 18, confirm: L5(2), confirmDur: 12, chip: L5(2) + 12, fly: L5(8) - 5},
    B: {apply: L5(8) - 1, applyDur: 10, confirm: L5(8) + 11, confirmDur: 8, chip: L5(8) + 19, fly: L5(8) + 27},
    C: {apply: L5(8) + 9, applyDur: 10, confirm: L5(8) + 23, confirmDur: 8, chip: L5(8) + 31, fly: L5(8) + 41},
  },
  hideAt: beat('cert').start + 18,
};

/* the light sheet and the certificate */
export const CERT_IN = beat('cert').start;
export const SHEET_RISE = 14;
export const CERT_MORPH = 20;
export const MARK = {at: wordAt('L6', 5) - 2, dur: 8}; // the marker under the ID, on "ID"

/* the verify page */
export const LIFT = {at: beat('verify').start, dur: 15};
export const VC: VerifyCues = (() => {
  const t = lineAt('L7');
  return {
    focus: t + 2,
    type: t + 5,
    hover: wordAt('L7', 4) + 2,
    press: wordAt('L7', 5) + 3,
    release: wordAt('L7', 5) + 9,
    result: wordAt('L7', 6) + 7,
    free: wordAt('L7', 7) - 2,
  };
})();
export const ID_LEN = 25; // characters typed into the field, one a frame

/* the dare: the zero again, the record, the zero turns red and falls */
export const DARE = {
  start: beat('dare').start,
  zero: wordAt('L8', 5),
  record: wordAt('L8', 6),
  reject: wordAt('L8', 6) + 3,
  drop: wordAt('L8', 6) + 12,
};

/* the end card; the film fills in where the falling zero enters (zeroX0, rot0) */
export const EC_BASE: EndCues = {
  enter: beat('end').start,
  land: beat('end').start + 12,
  word: lineAt('L9'),
  qr: wordAt('L9', 3) - 10,
  zeroX0: 0,
  rot0: 0,
  size0: 240,
};

export type SoundCue = {kind: string; t: number; dur?: number; i?: number; role?: string};

/** Every moment the mix places a sound, in frames, straight from the cues above. */
export const soundCues = (): SoundCue[] => {
  const out: SoundCue[] = [];
  const push = (kind: string, t: number, extra: Partial<SoundCue> = {}) => out.push({kind, t, ...extra});
  // typing "Volunteer": letter n shows at roleType[0] + (n - 1) * per; only those from frame 0 are heard
  const [r0, per] = HOOK.roleType;
  for (let n = 1; n <= STR.cv.role.length; n++) {
    const t = r0 + (n - 1) * per;
    if (t >= 0) push('key', t, {i: n});
  }
  push('caret', HOOK.caretToHours);
  push('digit', HOOK.digits[0], {i: 0});
  push('digit', HOOK.digits[1], {i: 1});
  push('zero', HOOK.digits[2]);
  push('portal', DIVE.portal);
  push('dive', DIVE.start, {dur: DIVE.dur});
  push('settle', SETTLE);
  push('youDrop', PC.youDrop);
  ['A', 'B', 'C'].forEach((k, i) => push('pin', PC.pinsUp + i * 4, {i, role: k}));
  push('pick', PC.pick);
  push('showUp', PC.showUp);
  push('miniIn', PC.certIn);
  (['A', 'B', 'C'] as const).forEach((k) => {
    const r = PC.roles[k];
    push('apply', r.apply, {dur: r.applyDur, role: k});
    push('confirm', r.confirm, {dur: r.confirmDur, role: k});
    push('check', r.confirm + r.confirmDur - 2, {role: k});
    push('chip', r.chip, {role: k});
    push('fly', r.fly, {dur: FLY, role: k});
    push('land', r.fly + FLY, {role: k});
  });
  push('sheet', CERT_IN, {dur: SHEET_RISE});
  push('morph', CERT_IN, {dur: CERT_MORPH});
  push('mark', MARK.at, {dur: MARK.dur});
  push('lift', LIFT.at, {dur: LIFT.dur});
  push('focus', VC.focus);
  for (let k = 0; k < ID_LEN; k++) push('type', VC.type + k, {i: k});
  push('hover', VC.hover);
  push('press', VC.press);
  push('release', VC.release);
  push('result', VC.result);
  push('free', VC.free, {dur: 11});
  push('dareZero', DARE.zero);
  push('record', DARE.record);
  push('reject', DARE.reject);
  push('drop', DARE.drop);
  push('enter', EC_BASE.enter, {dur: EC_BASE.land - EC_BASE.enter});
  push('ring', EC_BASE.land);
  push('parts', EC_BASE.land + 2);
  push('word', EC_BASE.word);
  push('qr', EC_BASE.qr);
  return out.sort((a, b) => a.t - b.t);
};

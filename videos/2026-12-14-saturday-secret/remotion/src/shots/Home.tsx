// The flat on Saturday morning: the three hooks, the sneak past the 08:00 clock and the sunglasses.
// Mum sits at the table with the front door over her right shoulder; the son tiptoes behind her to the door.
import React from 'react';
import {Person, upright, type Pose} from '../chars/Person';
import {EASE, kf, ramp} from '../anim';
import {Shoes, TeaGlass} from '../three/props';
import {Lights, Stage, type Cam} from '../three/Stage';
import {closeUp, faceOf, mixCam} from '../three/frame';
import {APT_BG, APT_LIGHT, Apartment} from '../sets/Apartment';
import {LINES, lineIn, wordAt, type BeatT} from '../timeline';
import {live, stride} from './act';
import {shadesHit, sneakCut} from './times';

export {shadesHit, sneakCut};

export const SEAT = {x: 1.5, y: -0.12, z: -1.12, s: 0.95};
const FACE = faceOf(SEAT.x, SEAT.y, SEAT.z, SEAT.s);
const EXPO = 1.15;

type ShotP = {b: BeatT; f: number};

const lineEnd = (b: BeatT, id: string) => {
  const l = lineIn(b, id);
  return l.at + LINES[id].dur;
};

/** Mum at the table with her tea; `o` overrides the resting pose. */
const seated = (f: number, o: Partial<Pose>, b?: BeatT): Pose =>
  live(f, 'mum', {x: SEAT.x, y: SEAT.y, z: SEAT.z, shL: [-0.5, 0, -0.18], shR: [-0.95, 0, 0.12], elL: -1.15, elR: -1.0, ...o}, b, 'mum');

const Tea: React.FC<{p: Pose}> = ({p}) => <TeaGlass p={[0, -0.04, 0.05]} r={upright(p, 'R')} saucer={false} s={0.9} />;

/** The son tiptoeing with his shoes in his hands, at phase `ph`, position (x, z), facing `rotY`. */
const tiptoe = (f: number, x: number, z: number, rotY: number, ph: number, o: Partial<Pose> = {}): Pose => {
  const s = stride(ph, 1.15);
  return live(f, 'son', {
    x, y: s.bob * 1.6, z, rotY, lean: 0.22, legL: s.legL, legR: s.legR,
    shL: [-0.95, 0, -0.25], shR: [-0.95, 0, 0.25], elL: -1.25, elR: -1.25,
    headPitch: -0.08, browL: 0.55, browR: 0.55, smile: 0.35, eyeX: -0.6, ...o,
  });
};

// ───────────────────────────── Hook A: "My son vanishes every Saturday." ─────────────────────────────
export const HookA: React.FC<ShotP> = ({b, f}) => {
  const L = lineIn(b, 'hA');
  const close = wordAt(b, 'hA', 2); // "vanishes"
  const door = kf(f, [[0, 0.85], [close - 6, 0.85], [close + 8, 0, EASE.in]]);
  // he is in the doorway at the start, walks on into the hall, and the door shuts behind him on "vanishes"
  const sz = kf(f, [[0, -2.35], [close - 4, -2.95, EASE.linear], [close + 8, -3.35, EASE.linear]]);
  const son = tiptoe(f, 2.14, sz, Math.PI, f / 3.2);
  const mum = seated(f, {browL: -0.35, browR: -0.15, smile: -0.1, headRoll: -0.04, eyeX: kf(f, [[close + 10, 0], [close + 16, 0.7], [L.at + 46, 0.7], [L.at + 52, 0]])}, b);
  // Mum left of centre, the door right of her head: the son is seen, not hidden behind her
  const cam = mixCam(closeUp(FACE, 0.05, {dist: 4.6, side: 0.3}), closeUp(FACE, 0.05, {dist: 4.05, side: 0.27}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Stage cam={cam} bg={APT_BG} exposure={EXPO}>
      <Lights l={APT_LIGHT} />
      <Apartment doorOpen={door} />
      <Person look="mum" scale={SEAT.s} pose={mum} holdR={<Tea p={mum} />} />
      {f <= close + 8 ? <Person look="son" pose={son} backpack socks holdR={<Shoes p={[0.04, 0.02, 0.06]} r={upright(son, 'R', [0, 0, 0])} />} /> : null}
    </Stage>
  );
};

// ───────────────────────────── Hook B: "Mum doesn't know where I go on Saturdays." ─────────────────────────────
export const HookB: React.FC<ShotP> = ({b, f}) => {
  const L = lineIn(b, 'hB');
  const end = L.at + LINES.hB.dur;
  // a whisper over his shoulder to us, from the hall; Mum's back at the table behind him
  const son = live(
    f,
    'son',
    {
      x: 2.22, z: -2.05, rotY: Math.PI + 0.12, lean: 0.12,
      shL: [-1.6, 0, 0.55], elL: -1.4, shR: [-0.2, 0, 0.12],
      browL: 0.45, browR: 0.65, smile: 0.35, eyeX: 0.1,
      headYaw: kf(f, [[0, 0], [end - 2, 0], [end + 6, 0.55]]),
    },
    b,
    'son',
  );
  const face = faceOf(2.22, 0, -2.05);
  const cam = mixCam(closeUp(face, Math.PI + 0.1, {dist: 4.5, dy: 0.05, drop: 0.2}), closeUp(face, Math.PI + 0.1, {dist: 4.0, dy: 0.05, drop: 0.2}), ramp(f, 0, b.dur, EASE.linear));
  const mum = seated(f, {headPitch: 0.08});
  return (
    <Stage cam={cam} bg={APT_BG} exposure={EXPO}>
      <Lights l={APT_LIGHT} />
      <pointLight position={[2.3, 1.9, -3.6]} intensity={2.2} distance={6} decay={1.4} color="#FFE6C8" />
      <Apartment doorOpen={1.2} hallBack={false} />
      <Person look="mum" scale={SEAT.s} pose={mum} holdR={<Tea p={mum} />} />
      <Person look="son" pose={son} backpack socks />
    </Stage>
  );
};

// ───────────────────────────── Hook C: "Where's your kid on Saturday mornings?" ─────────────────────────────
export const HookC: React.FC<ShotP> = ({b, f}) => {
  const point = wordAt(b, 'hC', 1) - 4; // "your"
  const arm = ramp(f, point, point + 9, EASE.out);
  const mum = seated(
    f,
    {
      lean: 0.12 * arm,
      shR: [-0.95 - 0.55 * arm, 0, 0.12 + 0.1 * arm], elR: -1.0 + 0.92 * arm,
      browL: 0.15 + 0.45 * arm, browR: -0.2, smile: 0.1, headRoll: 0.05 * arm,
    },
    b,
  );
  const cam = mixCam(closeUp(FACE, 0.08, {dist: 4.7, drop: 0.22}), closeUp(FACE, 0.08, {dist: 4.1, drop: 0.22}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Stage cam={cam} bg={APT_BG} exposure={EXPO}>
      <Lights l={APT_LIGHT} />
      <Apartment />
      <Person look="mum" scale={SEAT.s} pose={mum} pointR={arm} />
    </Stage>
  );
};

// ───────────────────────────── Sneak: "8 am. Not a word to me." ─────────────────────────────
export const Sneak: React.FC<ShotP> = ({b, f}) => {
  const cut = sneakCut(b);
  const E = lineEnd(b, 'm1');
  const clock: Cam = {pos: [0.95, 1.98, kf(f, [[0, -0.55], [cut, -0.8, EASE.linear]])], target: [0.95, 2.03, -2.14], fov: 32};
  const wide = mixCam(closeUp(FACE, 0, {dist: 5.7, fov: 38, drop: 0.2}), closeUp(FACE, 0, {dist: 5.3, fov: 38, drop: 0.2}), ramp(f, cut, b.dur, EASE.linear));
  const cam = f < cut ? clock : wide;
  // the son: crosses behind her and slips out as the line ends
  const x = kf(f, [[cut - 4, -0.5], [E - 16, 2.08]], EASE.linear);
  const z = kf(f, [[E - 16, -1.6], [E + 2, -2.95]], EASE.linear);
  const rotY = kf(f, [[E - 21, Math.PI / 2], [E - 11, Math.PI]]);
  const door = kf(f, [[E - 26, 0], [E - 16, 1, EASE.out], [E + 1, 1], [E + 8, 0, EASE.in]]);
  const son = tiptoe(f, x, z, rotY, f / 3.4);
  const mum = seated(f, {browL: -0.25, browR: 0.25, smile: -0.15, eyeX: kf(f, [[E - 2, 0], [E + 6, 0.8]])}, b);
  return (
    <Stage cam={cam} bg={APT_BG} exposure={EXPO}>
      <Lights l={APT_LIGHT} />
      <Apartment doorOpen={door} />
      <Person look="mum" scale={SEAT.s} pose={mum} holdR={<Tea p={mum} />} />
      {f < E + 6 ? <Person look="son" pose={son} backpack socks holdR={<Shoes p={[0.04, 0.02, 0.06]} r={upright(son, 'R', [0, 0, 0])} />} /> : null}
    </Stage>
  );
};

// ───────────────────────────── Shades: "So last Saturday, I followed him." ─────────────────────────────
export const Shades: React.FC<ShotP> = ({b, f}) => {
  const fw = wordAt(b, 'm2', 4) - 4;
  const him = wordAt(b, 'm2', 5);
  const gt = kf(f, [[fw, 0], [fw + 8, 1, EASE.snap]]);
  const nod = Math.sin(Math.PI * ramp(f, him, him + 10, EASE.linear)) * 0.12;
  const set = ramp(f, fw, fw + 8, EASE.out);
  const mum = live(
    f,
    'mum',
    {
      x: 2.55, z: -1.55, rotY: -0.18,
      shR: [-0.35 - 0.2 * (1 - set), 0, 0.2], elR: -0.5, shL: [-0.15, 0, -0.15],
      browL: -0.1 - 0.5 * set, browR: -0.1 - 0.5 * set, smile: -0.1 + 0.25 * set, headPitch: nod,
    },
    b,
    'mum',
  );
  const face = faceOf(2.55, 0, -1.55, 0.95);
  const cam = mixCam(closeUp(face, -0.22, {dist: 4.6}), closeUp(face, -0.22, {dist: 3.9}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Stage cam={cam} bg={APT_BG} exposure={EXPO}>
      <Lights l={APT_LIGHT} />
      <Apartment />
      <Person look="mum" outfit="spy" scale={0.95} pose={mum} sunglasses glassesT={gt} />
    </Stage>
  );
};

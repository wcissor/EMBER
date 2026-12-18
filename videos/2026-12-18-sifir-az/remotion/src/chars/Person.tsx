// A toy-like character: rounded-cube head, short body, mitten hands. Posed by plain numbers so shots can keyframe it.
// Units: the ground is y = 0 and a character stands about 1.72 tall. Rotations in radians.
// Two looks for the interview: the admissions officer ('boss': suit, moustache, reading glasses, a comb-over) and the
// student ('son': white shirt and a crooked tie, the same face and hair as the series' son).
import React from 'react';
import * as THREE from 'three';
import {M, cap, capsule, cylinder, mat, rbox, sphere, torus} from '../three/toy';

export type Look = 'boss' | 'son';

export type Pose = {
  x: number;
  y: number;
  z: number;
  rotY: number;
  lean: number; // torso pitch, + forward
  tilt: number; // torso roll
  headYaw: number;
  headPitch: number; // + looks down
  headRoll: number;
  shL: [number, number, number]; // left shoulder rotation (x: − raises forward, z: − splays out)
  shR: [number, number, number]; // right shoulder (z: + splays out)
  elL: number; // elbow bend, − bends forward/up
  elR: number;
  legL: number; // hip swing, − steps forward (−π/2 = thigh straight out, seated)
  legR: number;
  kneeL: number; // knee bend, + folds the shin back (π/2 with the thigh out = seated)
  kneeR: number;
  mouth: number; // 0 closed … 1 wide open
  smile: number; // −1 frown … 1 smile
  browL: number; // −1 angry … 1 raised
  browR: number;
  blink: number; // 0 open … 1 shut
  eyeX: number; // −1 … 1 look direction (+ = the character's left, which is screen right when it faces the camera)
  eyeY: number;
  squash: number; // breathing / bounce, 1 = rest
  lids: number; // 0 open … 1 lids down to the middle of the eye (sleepy, smug, deadpan)
  lidTilt: number; // + drops the lids' outer corners (sad, smug), − the inner corners (cross)
  smirk: number; // −1 … 1 lifts one corner of the smile
};

export const REST: Pose = {
  x: 0, y: 0, z: 0, rotY: 0, lean: 0, tilt: 0, headYaw: 0, headPitch: 0, headRoll: 0,
  shL: [0, 0, -0.1], shR: [0, 0, 0.1], elL: -0.15, elR: -0.15, legL: 0, legR: 0, kneeL: 0, kneeR: 0,
  mouth: 0, smile: 0.2, browL: 0, browR: 0, blink: 0, eyeX: 0, eyeY: 0, squash: 1, lids: 0, lidTilt: 0, smirk: 0,
};

/** Seated on a chair whose seat is 0.2 high: thighs out, shins down, feet on the floor. */
export const SEATED: Partial<Pose> = {y: -0.19, legL: -Math.PI / 2, legR: -Math.PI / 2, kneeL: Math.PI / 2, kneeR: Math.PI / 2};

/** Rotation that cancels the arm's swing, so a prop in that hand stays upright and faces the character's front.
 *  Exact when the shoulder's y and z rotations are small. */
export const upright = (p: Pose, side: 'L' | 'R', extra: [number, number, number] = [0, 0, 0]): [number, number, number] => [
  -(p.lean + (side === 'L' ? p.shL[0] + p.elL : p.shR[0] + p.elR)) + extra[0],
  extra[1],
  extra[2],
];

export const pose = (o: Partial<Pose>): Pose => ({...REST, ...o});

export type Props = {
  look: Look;
  pose: Pose;
  /** Reading glasses (the officer): 0 = on the eyes … 1 = slid down the nose, looking over them. Leave out for none. */
  readT?: number;
  /** A drop of sweat on the right temple: 0 = none, then it swells (to 0.25) and runs down (to 1). */
  sweat?: number;
  /** Right index finger out, 0…1 (pointing). */
  pointR?: number;
  holdR?: React.ReactNode; // attached to the right hand
  holdL?: React.ReactNode;
  scale?: number;
};

type Palette = {skin: string; skinDark: string; hair: string; hair2: string; top: string; top2: string; tie: string; bottom: string; shoe: string; sole: string};

const PAL: Record<Look, Palette> = {
  boss: {skin: '#E2A882', skinDark: '#C98C6A', hair: '#3F3733', hair2: '#A9A39C', top: '#3C4252', top2: '#F5F3EE', tie: '#7C2433', bottom: '#333846', shoe: '#2A2421', sole: '#141110'},
  son: {skin: '#E4AE88', skinDark: '#D09374', hair: '#2B201A', hair2: '#2B201A', top: '#F3F2EC', top2: '#E4E2DA', tie: '#2D5FCB', bottom: '#33456A', shoe: '#2C2A2B', sole: '#151414'},
};

const INK = '#1C1714';

/** The face on the front of the head (z = +0.31). */
const Face: React.FC<{p: Pose; pal: Palette; look: Look}> = ({p, pal, look}) => {
  const open = Math.max(0, Math.min(1, p.mouth));
  const eyeOpen = 1 - Math.max(0, Math.min(1, p.blink)) * 0.92;
  const ex = p.eyeX * 0.018;
  const ey = p.eyeY * 0.014;
  const eyeY = 0.03;
  const boss = look === 'boss';
  const browBase = boss ? 0.14 : 0.13;
  const brow = boss ? rbox(0.17, 0.052, 0.034, 0.02) : rbox(0.15, 0.036, 0.03, 0.016);
  const mouthClosed = open < 0.12;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* eye */}
          <M geo={sphere(0.05)} m={mat(INK, {rough: 0.25})} p={[s * 0.135 + ex, eyeY + ey, 0.297]} s={[0.92, 1.28 * eyeOpen, 0.5]} cast={false} />
          {p.lids > 0.02 ? (
            <group position={[s * 0.135 + ex, eyeY + ey, 0.297]} rotation={[0, 0, s * -p.lidTilt * 0.35]}>
              <M geo={cap(0.05, Math.acos(1 - 2 * Math.min(0.95, p.lids * 0.5 + (1 - eyeOpen) * 0.5)))} m={mat(pal.skin)} s={[1.05, 1.36 * eyeOpen, 0.62]} cast={false} />
            </group>
          ) : null}
          {eyeOpen > 0.5 && p.lids < 0.55 ? (
            <M geo={sphere(0.0145, 12, 10)} m={mat('#FFFFFF', {emissive: '#FFFFFF', emissiveIntensity: 0.6})} p={[s * 0.135 + ex + 0.016, eyeY + ey + 0.03, 0.322]} cast={false} />
          ) : null}
          {/* brow: inner end drops when angry (−), the whole brow lifts when raised (+) */}
          <M
            geo={brow}
            m={mat(pal.hair)}
            p={[s * 0.14, browBase + Math.max(0, s < 0 ? p.browL : p.browR) * 0.035, 0.305]}
            r={[0, 0, s * (0.06 - Math.min(0, s < 0 ? p.browL : p.browR) * 0.32 - Math.max(0, s < 0 ? p.browL : p.browR) * 0.1)]}
            cast={false}
          />
          {/* cheek */}
          <M geo={sphere(0.06, 16, 12)} m={mat('#F2928E', {rough: 0.85})} p={[s * 0.215, -0.085, 0.284]} s={[1, 0.62, 0.3]} cast={false} />
          {/* ear */}
          <M geo={rbox(0.07, 0.14, 0.07, 0.03)} m={mat(pal.skin)} p={[s * 0.37, -0.01, 0]} />
          {/* the officer's moustache: two thick halves that droop at the ends */}
          {boss ? <M geo={rbox(0.15, 0.062, 0.06, 0.028)} m={mat(pal.hair, {rough: 0.8})} p={[s * 0.07, -0.112, 0.318]} r={[0, 0, s * -0.2]} cast={false} /> : null}
        </group>
      ))}
      {/* nose */}
      <M geo={sphere(0.048, 16, 12)} m={mat(pal.skinDark)} p={[0, -0.055, 0.312]} s={[1, 0.85, 0.75]} cast={false} />
      {/* mouth */}
      <group position={[p.smirk * 0.018, -0.165, 0.302]} rotation={[0, 0, p.smirk * 0.32]}>
        {mouthClosed ? (
          Math.abs(p.smile) > 0.25 ? (
            <M
              geo={torus(0.055, 0.0125, Math.PI)}
              m={mat('#5B1E22')}
              r={[0, 0, p.smile > 0 ? Math.PI : 0]}
              p={[0, p.smile > 0 ? 0.03 : -0.025, 0]}
              s={[1, 0.55 + Math.abs(p.smile) * 0.35, 1]}
              cast={false}
            />
          ) : (
            <M geo={capsule(0.012, 0.075)} m={mat('#5B1E22')} r={[0, 0, Math.PI / 2]} cast={false} />
          )
        ) : (
          <group>
            <M geo={sphere(0.062, 20, 14)} m={mat('#5B1E22', {rough: 0.5})} s={[1 + Math.max(0, p.smile) * 0.25, 0.16 + 0.72 * open, 0.34]} cast={false} />
            {open > 0.35 ? <M geo={sphere(0.03, 12, 10)} m={mat('#D9646A')} p={[0, -0.03 * open, 0.008]} s={[1.2, 0.6, 0.5]} cast={false} /> : null}
          </group>
        )}
      </group>
    </group>
  );
};

const Hair: React.FC<{look: Look; pal: Palette}> = ({look, pal}) => {
  const h = mat(pal.hair, {rough: 0.7});
  if (look === 'boss') {
    // bald on top with a grey horseshoe round the sides and back, and three strands combed over the dome
    const grey = mat(pal.hair2, {rough: 0.85});
    return (
      <group>
        {[-1, 1].map((s) => (
          <M key={s} geo={rbox(0.075, 0.26, 0.46, 0.035)} m={grey} p={[s * 0.372, 0.07, -0.06]} />
        ))}
        <M geo={rbox(0.76, 0.3, 0.14, 0.06)} m={mat('#8F8881', {rough: 0.85})} p={[0, 0.06, -0.29]} />
        {[-0.07, 0.02, 0.11].map((z, i) => (
          <M key={z} geo={rbox(0.56, 0.016, 0.028, 0.008)} m={h} p={[0.02, 0.322, z]} r={[0, 0.06 * (i - 1), -0.03]} cast={false} />
        ))}
      </group>
    );
  }
  // the son: short and a little messy, a cap of hair, three fringe tufts and a swoosh on top
  return (
    <group>
      <M geo={rbox(0.78, 0.2, 0.7, 0.1)} m={h} p={[0, 0.35, -0.02]} />
      <M geo={rbox(0.27, 0.12, 0.16, 0.055)} m={h} p={[-0.2, 0.27, 0.26]} r={[0.35, 0, 0.18]} />
      <M geo={rbox(0.27, 0.13, 0.16, 0.055)} m={h} p={[0.02, 0.28, 0.27]} r={[0.4, 0, -0.08]} />
      <M geo={rbox(0.25, 0.12, 0.16, 0.055)} m={h} p={[0.22, 0.27, 0.25]} r={[0.35, 0, -0.25]} />
      <M geo={rbox(0.32, 0.12, 0.24, 0.055)} m={h} p={[0.06, 0.46, 0.1]} r={[-0.35, 0, 0.22]} />
      {[-1, 1].map((s) => (
        <M key={s} geo={rbox(0.08, 0.26, 0.42, 0.035)} m={h} p={[s * 0.375, 0.17, -0.08]} />
      ))}
      <M geo={rbox(0.76, 0.42, 0.22, 0.08)} m={h} p={[0, 0.14, -0.25]} />
    </group>
  );
};

/** Thin reading glasses: two rectangular rims, a bridge and arms back to the ears. `t` slides them down the nose. */
const ReadingGlasses: React.FC<{t: number}> = ({t}) => {
  const frame = mat('#3A2A22', {rough: 0.3, metal: 0.2});
  const lens = mat('#DDEBF2', {rough: 0.05, opacity: 0.16});
  const W = 0.17;
  const H = 0.1;
  const b = 0.014;
  return (
    <group position={[0, 0.03 - 0.078 * t, 0.336 + 0.016 * t]} rotation={[0.14 * t, 0, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.135, 0, 0]}>
          <M geo={rbox(W, b, b, 0.006)} m={frame} p={[0, H / 2, 0]} cast={false} />
          <M geo={rbox(W, b, b, 0.006)} m={frame} p={[0, -H / 2, 0]} cast={false} />
          <M geo={rbox(b, H, b, 0.006)} m={frame} p={[-W / 2, 0, 0]} cast={false} />
          <M geo={rbox(b, H, b, 0.006)} m={frame} p={[W / 2, 0, 0]} cast={false} />
          <M geo={rbox(W - b, H - b, 0.003, 0.002)} m={lens} cast={false} />
          {/* hinge out to the side of the head, and the arm back to the ear */}
          <M geo={rbox(0.11, 0.012, 0.012, 0.005)} m={frame} p={[s * 0.135, H / 2 - 0.012, -0.01]} cast={false} />
          <M geo={rbox(0.012, 0.012, 0.34, 0.005)} m={frame} p={[s * 0.235, H / 2 - 0.012, -0.18]} cast={false} />
        </group>
      ))}
      <M geo={rbox(0.06, 0.014, 0.014, 0.006)} m={frame} p={[0, H / 2 - 0.02, 0.004]} cast={false} />
    </group>
  );
};

/** A cartoon drop of sweat on the right temple. */
const Sweat: React.FC<{t: number}> = ({t}) => {
  if (t <= 0) return null;
  const grow = Math.min(1, t / 0.25);
  const run = Math.max(0, (t - 0.25) / 0.75);
  const s = 0.4 + 0.6 * grow;
  const water = mat('#9FD4FF', {rough: 0.08, emissive: '#7FB8E8', emissiveIntensity: 0.35});
  return (
    <group position={[0.262, 0.16 - 0.26 * run * run, 0.3 - 0.015 * run]} scale={s * 1.25} rotation={[0, 0.28, 0]}>
      <M geo={sphere(0.034, 20, 14)} m={water} s={[0.82, 1, 0.62]} cast={false} />
      <M geo={sphere(0.018, 14, 10)} m={water} p={[0, 0.032, 0]} s={[0.7, 1.2, 0.6]} cast={false} />
      <M geo={sphere(0.009, 10, 8)} m={mat('#FFFFFF', {emissive: '#FFFFFF', emissiveIntensity: 0.8})} p={[-0.012, 0.01, 0.018]} cast={false} />
    </group>
  );
};

const Arm: React.FC<{side: -1 | 1; sh: [number, number, number]; el: number; sleeve: THREE.Material; cuff?: THREE.Material; hand: THREE.Material; hold?: React.ReactNode; point?: number}> = ({
  side, sh, el, sleeve, cuff, hand, hold, point = 0,
}) => (
  <group position={[side * 0.33, 0.55, 0]} rotation={sh}>
    <M geo={sphere(0.088, 18, 14)} m={sleeve} />
    <M geo={capsule(0.078, 0.17)} m={sleeve} p={[0, -0.15, 0]} />
    <group position={[0, -0.29, 0]} rotation={[el, 0, 0]}>
      <M geo={capsule(0.072, 0.13)} m={sleeve} p={[0, -0.1, 0]} />
      {cuff ? <M geo={cylinder(0.068, 0.068, 0.04, 20)} m={cuff} p={[0, -0.19, 0]} /> : null}
      <M geo={sphere(0.086, 18, 14)} m={hand} p={[0, -0.25, 0]} s={[1, 1.05, 0.9]} />
      {point > 0.01 ? <M geo={capsule(0.03, 0.1)} m={hand} p={[0, -0.25 - 0.11 * point, 0.035]} s={[1, point, 1]} /> : null}
      <group position={[0, -0.27, 0.02]}>{hold}</group>
    </group>
  </group>
);

export const Person: React.FC<Props> = ({look, pose: p, readT, sweat = 0, pointR, holdL, holdR, scale = 1}) => {
  const pal = PAL[look];
  const boss = look === 'boss';
  const skin = mat(pal.skin);
  const top = mat(pal.top, {rough: boss ? 0.72 : 0.85});
  const shirt = mat(pal.top2, {rough: 0.85});
  const tie = mat(pal.tie, {rough: 0.55});
  const bottom = mat(pal.bottom, {rough: 0.8});
  const shoe = mat(pal.shoe, {rough: 0.4});
  const sole = mat(pal.sole);
  return (
    <group position={[p.x, p.y, p.z]} rotation={[0, p.rotY, 0]} scale={scale}>
      {/* legs swing from the hips and fold at the knees */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.12, 0.44, 0]} rotation={[s < 0 ? p.legL : p.legR, 0, 0]}>
          <M geo={capsule(0.09, 0.12)} m={bottom} p={[0, -0.1, 0]} />
          <group position={[0, -0.2, 0]} rotation={[s < 0 ? p.kneeL : p.kneeR, 0, 0]}>
            <M geo={sphere(0.089, 16, 12)} m={bottom} />
            <M geo={capsule(0.086, 0.1)} m={bottom} p={[0, -0.1, 0]} />
            <M geo={rbox(0.2, 0.1, 0.3, 0.045)} m={shoe} p={[0, -0.19, 0.045]} />
            <M geo={rbox(0.205, 0.035, 0.31, 0.015)} m={sole} p={[0, -0.23, 0.045]} />
          </group>
        </group>
      ))}
      {/* body from the hips up */}
      <group position={[0, 0.44, 0]} rotation={[p.lean, 0, p.tilt]} scale={[1, p.squash, 1]}>
        <M geo={rbox(0.5, 0.2, 0.32, 0.08)} m={bottom} p={[0, 0.06, 0]} />
        <M geo={rbox(0.58, 0.5, 0.38, 0.15)} m={top} p={[0, 0.36, 0]} />
        {boss ? (
          <>
            {/* suit: the shirt and tie in the V of the lapels, two buttons */}
            <M geo={rbox(0.17, 0.27, 0.02, 0.02)} m={shirt} p={[0, 0.47, 0.186]} cast={false} />
            <M geo={rbox(0.068, 0.25, 0.02, 0.02)} m={tie} p={[0, 0.44, 0.198]} cast={false} />
            <M geo={sphere(0.036, 12, 10)} m={tie} p={[0, 0.575, 0.196]} s={[1, 0.85, 0.7]} cast={false} />
            {[-1, 1].map((s) => (
              <group key={s}>
                <M geo={rbox(0.12, 0.31, 0.024, 0.02)} m={mat('#30364A', {rough: 0.6})} p={[s * 0.105, 0.46, 0.195]} r={[0, 0, s * 0.36]} cast={false} />
                <M geo={rbox(0.11, 0.06, 0.03, 0.02)} m={shirt} p={[s * 0.06, 0.605, 0.16]} r={[-0.3, s * 0.3, s * -0.45]} cast={false} />
              </group>
            ))}
            {[0.25, 0.17].map((y) => (
              <M key={y} geo={sphere(0.019, 10, 8)} m={mat('#1E222C', {rough: 0.3})} p={[0, y, 0.192]} cast={false} />
            ))}
          </>
        ) : (
          <>
            {/* white shirt: collar points (one flipped up), a row of buttons, the tie knotted crooked */}
            {[-1, 1].map((s) => (
              <M key={s} geo={rbox(0.13, 0.065, 0.03, 0.02)} m={shirt} p={[s * 0.065, 0.6, 0.16]} r={[s < 0 ? -0.6 : -0.15, s * 0.3, s * -0.5]} cast={false} />
            ))}
            {[0.47, 0.37, 0.27, 0.17].map((y) => (
              <M key={y} geo={sphere(0.013, 10, 8)} m={mat('#C9C6BC', {rough: 0.4})} p={[-0.045, y, 0.19]} cast={false} />
            ))}
            <group position={[0.012, 0.575, 0.196]} rotation={[0, 0, 0.24]}>
              <M geo={sphere(0.034, 12, 10)} m={tie} s={[1.05, 0.85, 0.7]} cast={false} />
              <M geo={rbox(0.066, 0.22, 0.02, 0.02)} m={tie} p={[0.004, -0.125, 0.002]} r={[0, 0, -0.05]} cast={false} />
            </group>
          </>
        )}
        <Arm side={-1} sh={p.shL} el={p.elL} sleeve={top} cuff={boss ? shirt : undefined} hand={skin} hold={holdL} />
        <Arm side={1} sh={p.shR} el={p.elR} sleeve={top} cuff={boss ? shirt : undefined} hand={skin} hold={holdR} point={pointR} />
        {/* head */}
        <group position={[0, 0.62, 0]} rotation={[p.headPitch, p.headYaw, p.headRoll]}>
          <M geo={cylinder(0.085, 0.095, 0.1)} m={skin} p={[0, 0.03, 0]} />
          <group position={[0, 0.37, 0]}>
            <M geo={rbox(0.72, 0.64, 0.62, 0.2, 5)} m={skin} />
            <Face p={p} pal={pal} look={look} />
            <Hair look={look} pal={pal} />
            {readT !== undefined ? <ReadingGlasses t={readT} /> : null}
            <Sweat t={sweat} />
          </group>
        </group>
      </group>
    </group>
  );
};

// A toy-like character: rounded-cube head, short body, mitten hands. Posed by plain numbers so shots can keyframe it.
// Units: the ground is y = 0 and the son stands about 1.72 tall. Rotations in radians.
import React from 'react';
import * as THREE from 'three';
import {M, capsule, cylinder, mat, rbox, sphere, torus} from '../three/toy';

export type Look = 'mum' | 'son' | 'volA' | 'volB';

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
  shR: [number, number, number];
  elL: number; // elbow bend, − bends forward/up
  elR: number;
  legL: number; // hip swing, − steps forward
  legR: number;
  mouth: number; // 0 closed … 1 wide open
  smile: number; // −1 frown … 1 smile
  browL: number; // −1 angry … 1 raised
  browR: number;
  blink: number; // 0 open … 1 shut
  eyeX: number; // −1 … 1 look direction
  eyeY: number;
  squash: number; // breathing / bounce, 1 = rest
};

export const REST: Pose = {
  x: 0, y: 0, z: 0, rotY: 0, lean: 0, tilt: 0, headYaw: 0, headPitch: 0, headRoll: 0,
  shL: [0, 0, -0.1], shR: [0, 0, 0.1], elL: -0.15, elR: -0.15, legL: 0, legR: 0,
  mouth: 0, smile: 0.2, browL: 0, browR: 0, blink: 0, eyeX: 0, eyeY: 0, squash: 1,
};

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
  /** Props held or worn. */
  sunglasses?: boolean;
  sunglassesUp?: boolean; // pushed up onto the head
  glassesT?: number; // 0 = pushed up on the head … 1 = on the eyes (overrides sunglassesUp)
  backpack?: boolean;
  gloves?: boolean;
  /** Socks instead of shoes (the son sneaking out carries his shoes). */
  socks?: boolean;
  /** Right index finger out, 0…1 (pointing). */
  pointR?: number;
  holdR?: React.ReactNode; // attached to the right hand
  holdL?: React.ReactNode;
  scale?: number;
  /** The mum's coat for following her son: a belted trench with the collar up. */
  outfit?: 'home' | 'spy';
};

type Palette = {skin: string; skinDark: string; hair: string; top: string; top2: string; bottom: string; shoe: string; sole: string};

const PAL: Record<Look, Palette> = {
  mum: {skin: '#EDB993', skinDark: '#DA9C7C', hair: '#4A2C20', top: '#C98F2C', top2: '#F4E9D8', bottom: '#3E4156', shoe: '#5A3328', sole: '#2B1B16'},
  son: {skin: '#E4AE88', skinDark: '#D09374', hair: '#2B201A', top: '#2D5FCB', top2: '#2550AE', bottom: '#33456A', shoe: '#F1EFEA', sole: '#C9C4BA'},
  volA: {skin: '#D9A07A', skinDark: '#C4876A', hair: '#2A1C15', top: '#7C8794', top2: '#F07A2A', bottom: '#3B3F4A', shoe: '#2F2F33', sole: '#1E1E21'},
  volB: {skin: '#EDBE98', skinDark: '#DDA584', hair: '#5A3A22', top: '#A35F7A', top2: '#F07A2A', bottom: '#454B5E', shoe: '#E9E4DC', sole: '#BDB6AA'},
};

const INK = '#1C1714';
const GLOVE = '#F4C531';

/** The face on the front of the head (z = +0.31). */
const Face: React.FC<{p: Pose; pal: Palette; look: Look}> = ({p, pal, look}) => {
  const open = Math.max(0, Math.min(1, p.mouth));
  const eyeOpen = 1 - Math.max(0, Math.min(1, p.blink)) * 0.92;
  const ex = p.eyeX * 0.018;
  const ey = p.eyeY * 0.014;
  const eyeY = 0.03;
  const browBase = look === 'mum' ? 0.135 : 0.13;
  const mouthClosed = open < 0.12;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {/* eye */}
          <M geo={sphere(0.05)} m={mat(INK, {rough: 0.25})} p={[s * 0.135 + ex, eyeY + ey, 0.297]} s={[0.92, 1.28 * eyeOpen, 0.5]} cast={false} />
          {eyeOpen > 0.5 ? (
            <M geo={sphere(0.0145, 12, 10)} m={mat('#FFFFFF', {emissive: '#FFFFFF', emissiveIntensity: 0.6})} p={[s * 0.135 + ex + 0.016, eyeY + ey + 0.03, 0.322]} cast={false} />
          ) : null}
          {/* brow: inner end drops when angry (−), the whole brow lifts when raised (+) */}
          <M
            geo={rbox(0.15, 0.036, 0.03, 0.016)}
            m={mat(pal.hair)}
            p={[s * 0.14, browBase + Math.max(0, s < 0 ? p.browL : p.browR) * 0.035, 0.305]}
            r={[0, 0, s * (0.06 - Math.min(0, s < 0 ? p.browL : p.browR) * 0.32 - Math.max(0, s < 0 ? p.browL : p.browR) * 0.1)]}
            cast={false}
          />
          {/* cheek */}
          <M geo={sphere(0.06, 16, 12)} m={mat('#F2928E', {rough: 0.85})} p={[s * 0.215, -0.085, 0.284]} s={[1, 0.62, 0.3]} cast={false} />
          {/* ear */}
          <M geo={rbox(0.07, 0.14, 0.07, 0.03)} m={mat(pal.skin)} p={[s * 0.37, -0.01, 0]} />
        </group>
      ))}
      {/* nose */}
      <M geo={sphere(0.048, 16, 12)} m={mat(pal.skinDark)} p={[0, -0.055, 0.312]} s={[1, 0.85, 0.75]} cast={false} />
      {/* mouth */}
      <group position={[0, -0.165, 0.302]}>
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
  if (look === 'mum') {
    // centre parting, hair framing the face to the jaw, a bun on top with a scarf-red band
    return (
      <group>
        <M geo={rbox(0.79, 0.2, 0.7, 0.1)} m={h} p={[0, 0.35, -0.02]} />
        <M geo={rbox(0.4, 0.13, 0.12, 0.06)} m={h} p={[-0.19, 0.27, 0.27]} r={[0.15, 0, 0.3]} />
        <M geo={rbox(0.4, 0.13, 0.12, 0.06)} m={h} p={[0.19, 0.27, 0.27]} r={[0.15, 0, -0.3]} />
        {[-1, 1].map((s) => (
          <M key={s} geo={rbox(0.1, 0.56, 0.42, 0.05)} m={h} p={[s * 0.385, 0.03, -0.07]} />
        ))}
        <M geo={rbox(0.78, 0.66, 0.24, 0.1)} m={h} p={[0, 0.06, -0.24]} />
        <M geo={sphere(0.17, 20, 16)} m={h} p={[0, 0.5, -0.12]} />
        <M geo={torus(0.12, 0.028)} m={mat('#A8323C', {rough: 0.6})} p={[0, 0.43, -0.12]} r={[Math.PI / 2, 0, 0]} />
      </group>
    );
  }
  if (look === 'son') {
    // short and a little messy: a cap of hair, three fringe tufts and a swoosh on top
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
  }
  // volunteers: a knitted beanie
  return (
    <group>
      <M geo={rbox(0.8, 0.3, 0.7, 0.14)} m={mat(look === 'volA' ? '#2F5D8A' : '#E2B33C', {rough: 0.9})} p={[0, 0.31, -0.02]} />
      <M geo={rbox(0.82, 0.09, 0.72, 0.04)} m={mat(look === 'volA' ? '#244A6E' : '#C99A2B', {rough: 0.9})} p={[0, 0.17, -0.02]} />
      <M geo={sphere(0.08)} m={mat('#F1ECE2', {rough: 0.95})} p={[0, 0.5, -0.02]} />
      <M geo={rbox(0.74, 0.28, 0.2, 0.08)} m={h} p={[0, 0.05, -0.24]} />
    </group>
  );
};

const Arm: React.FC<{side: -1 | 1; sh: [number, number, number]; el: number; sleeve: THREE.Material; hand: THREE.Material; hold?: React.ReactNode; point?: number}> = ({
  side, sh, el, sleeve, hand, hold, point = 0,
}) => (
  <group position={[side * 0.33, 0.55, 0]} rotation={sh}>
    <M geo={sphere(0.088, 18, 14)} m={sleeve} />
    <M geo={capsule(0.078, 0.17)} m={sleeve} p={[0, -0.15, 0]} />
    <group position={[0, -0.29, 0]} rotation={[el, 0, 0]}>
      <M geo={capsule(0.072, 0.13)} m={sleeve} p={[0, -0.1, 0]} />
      <M geo={sphere(0.086, 18, 14)} m={hand} p={[0, -0.25, 0]} s={[1, 1.05, 0.9]} />
      {point > 0.01 ? <M geo={capsule(0.03, 0.1)} m={hand} p={[0, -0.25 - 0.11 * point, 0.035]} s={[1, point, 1]} /> : null}
      <group position={[0, -0.27, 0.02]}>{hold}</group>
    </group>
  </group>
);

export const Person: React.FC<Props> = ({look, pose: p, sunglasses, sunglassesUp, glassesT, backpack, gloves, socks, pointR, holdL, holdR, scale = 1, outfit = 'home'}) => {
  const spy = look === 'mum' && outfit === 'spy';
  // sunglasses: 0 = pushed up on the hair, 1 = on the eyes, above 1 = slid down the nose
  const gt = glassesT ?? (sunglassesUp ? 0 : 1);
  const gOn = Math.max(0, Math.min(1, gt));
  const gOver = Math.max(0, gt - 1);
  const pal = PAL[look];
  const skin = mat(pal.skin);
  const top = mat(spy ? '#C9A46A' : pal.top, {rough: 0.8});
  const bottom = mat(pal.bottom, {rough: 0.8});
  const shoe = mat(pal.shoe, {rough: 0.55});
  const sole = mat(pal.sole);
  const hand = gloves ? mat(GLOVE, {rough: 0.45}) : skin;
  const vest = look === 'volA' || look === 'volB';
  return (
    <group position={[p.x, p.y, p.z]} rotation={[0, p.rotY, 0]} scale={scale}>
      {/* legs swing from the hips */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.12, 0.44, 0]} rotation={[s < 0 ? p.legL : p.legR, 0, 0]}>
          <M geo={capsule(0.09, 0.24)} m={bottom} p={[0, -0.19, 0]} />
          {socks ? (
            <M geo={rbox(0.17, 0.085, 0.27, 0.04)} m={mat('#4E5568', {rough: 0.95})} p={[0, -0.395, 0.04]} />
          ) : (
            <>
              <M geo={rbox(0.2, 0.1, 0.3, 0.045)} m={shoe} p={[0, -0.39, 0.045]} />
              <M geo={rbox(0.205, 0.035, 0.31, 0.015)} m={sole} p={[0, -0.43, 0.045]} />
            </>
          )}
        </group>
      ))}
      {/* body from the hips up */}
      <group position={[0, 0.44, 0]} rotation={[p.lean, 0, p.tilt]} scale={[1, p.squash, 1]}>
        <M geo={rbox(0.5, 0.2, 0.32, 0.08)} m={bottom} p={[0, 0.06, 0]} />
        <M geo={rbox(0.58, 0.5, 0.38, 0.15)} m={top} p={[0, 0.36, 0]} />
        {look === 'mum' && !spy ? (
          <>
            {/* a cream blouse collar over the cardigan, and its buttons */}
            {[-1, 1].map((s) => (
              <M key={s} geo={rbox(0.17, 0.09, 0.03, 0.04)} m={mat(pal.top2, {rough: 0.85})} p={[s * 0.08, 0.585, 0.15]} r={[-0.55, s * 0.25, s * -0.4]} cast={false} />
            ))}
            {[0.47, 0.36, 0.25].map((y) => (
              <M key={y} geo={sphere(0.02, 10, 8)} m={mat('#E8D7B0', {rough: 0.4})} p={[0, y, 0.192]} cast={false} />
            ))}
          </>
        ) : null}
        {spy ? (
          <>
            {/* trench: popped collar, belt with a buckle, double row of buttons and a hem over the thighs */}
            {[-1, 1].map((s) => (
              <M key={s} geo={rbox(0.2, 0.2, 0.04, 0.05)} m={mat('#B8935C', {rough: 0.8})} p={[s * 0.15, 0.66, 0.08]} r={[0.15, s * 0.5, s * -0.25]} />
            ))}
            <M geo={rbox(0.6, 0.065, 0.4, 0.03)} m={mat('#8A6A3E', {rough: 0.7})} p={[0, 0.2, 0]} />
            <M geo={rbox(0.09, 0.08, 0.02, 0.015)} m={mat('#3A2A1A', {rough: 0.4, metal: 0.4})} p={[0, 0.2, 0.205]} cast={false} />
            {[-1, 1].flatMap((s) => [0.44, 0.33].map((y) => (
              <M key={`${s}${y}`} geo={sphere(0.02, 10, 8)} m={mat('#4A3622', {rough: 0.4})} p={[s * 0.09, y, 0.192]} cast={false} />
            )))}
            <M geo={rbox(0.56, 0.34, 0.38, 0.1)} m={top} p={[0, -0.12, 0]} />
          </>
        ) : null}
        {look === 'son' ? (
          <>
            {/* hood and front pocket */}
            <M geo={rbox(0.46, 0.2, 0.22, 0.09)} m={mat(pal.top2, {rough: 0.85})} p={[0, 0.62, -0.13]} />
            <M geo={rbox(0.32, 0.13, 0.04, 0.03)} m={mat(pal.top2, {rough: 0.85})} p={[0, 0.24, 0.185]} />
          </>
        ) : null}
        {vest ? <M geo={rbox(0.6, 0.42, 0.4, 0.13)} m={mat(pal.top2, {rough: 0.6})} p={[0, 0.39, 0]} s={[1.03, 1, 1.03]} /> : null}
        {vest ? <M geo={rbox(0.61, 0.04, 0.41, 0.02)} m={mat('#E6E6E0', {rough: 0.3, emissive: '#3A3A36'})} p={[0, 0.33, 0]} s={[1.04, 1, 1.04]} /> : null}
        {backpack ? (
          <group position={[0, 0.38, -0.25]}>
            <M geo={rbox(0.44, 0.5, 0.2, 0.1)} m={mat('#E8843A', {rough: 0.7})} />
            <M geo={rbox(0.3, 0.2, 0.06, 0.05)} m={mat('#D4712C', {rough: 0.7})} p={[0, -0.1, -0.11]} />
          </group>
        ) : null}
        <Arm side={-1} sh={p.shL} el={p.elL} sleeve={top} hand={hand} hold={holdL} />
        <Arm side={1} sh={p.shR} el={p.elR} sleeve={top} hand={hand} hold={holdR} point={pointR} />
        {/* head */}
        <group position={[0, 0.62, 0]} rotation={[p.headPitch, p.headYaw, p.headRoll]}>
          <M geo={cylinder(0.085, 0.095, 0.1)} m={skin} p={[0, 0.03, 0]} />
          <group position={[0, 0.37, 0]}>
            <M geo={rbox(0.72, 0.64, 0.62, 0.2, 5)} m={skin} />
            <Face p={p} pal={pal} look={look} />
            <Hair look={look} pal={pal} />
            {sunglasses ? (
              <group
                position={[0, 0.44 + (0.03 - 0.44) * gOn - gOver * 0.22, 0.31 + (0.335 - 0.31) * gOn + 0.07 * Math.sin(Math.PI * gOn) + gOver * 0.03]}
                rotation={[-0.85 * (1 - gOn) + gOver * 0.3, 0, 0]}
              >
                {[-1, 1].map((s) => (
                  <M key={s} geo={rbox(0.2, 0.15, 0.03, 0.05)} m={mat('#141414', {rough: 0.15, metal: 0.2})} p={[s * 0.135, 0, 0]} cast={false} />
                ))}
                <M geo={rbox(0.1, 0.025, 0.025, 0.01)} m={mat('#141414', {rough: 0.2})} p={[0, 0.03, 0]} cast={false} />
              </group>
            ) : null}
          </group>
        </group>
      </group>
    </group>
  );
};

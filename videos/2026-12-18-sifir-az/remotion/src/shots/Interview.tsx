// The interview, shot by shot. The officer sits behind the desk (z −1.35, facing +z), the student across from him
// (z +0.55, facing −z). Every shot is a pure function of its beat (timeline.json), the frame within the beat (f) and
// the film's frame (gf, which keeps breathing and blinks running across cuts).
import React from 'react';
import * as THREE from 'three';
import {Person, SEATED, upright, type Pose} from '../chars/Person';
import {EASE, kf, lerp, noise, ramp} from '../anim';
import {Phone} from '../three/props';
import {Lights, Stage, type Cam, type V3} from '../three/Stage';
import {closeUp, faceOf, mixCam} from '../three/frame';
import {inHand, rectOf} from '../three/rig';
import {BOSS_AT, CVPaper, DESK, OFFICE_BG, OFFICE_LIGHT, Office, SON_AT, Zero, ZERO_ON_CV, ZERO_SIZE} from '../sets/Office';
import {lineIn, type BeatT} from '../timeline';
import {live} from './act';
import {ROLL, askTimes, callTimes, checkTimes, fallTimes, hookLook, lineEnd, rollDist} from './times';

type ShotP = {b: BeatT; f: number; gf: number};
type A3 = [number, number, number];

const EXPO = 1.1;
const BF = faceOf(BOSS_AT[0], BOSS_AT[1], BOSS_AT[2]);
const SF = faceOf(SON_AT[0], SON_AT[1], SON_AT[2]);

const ARMS_DESK = {shL: [-0.55, 0, 0.12] as A3, shR: [-0.55, 0, -0.12] as A3, elL: -0.95, elR: -0.95};
const ARMS_LAP = {shL: [-0.35, 0, 0.18] as A3, shR: [-0.35, 0, -0.18] as A3, elL: -0.75, elR: -0.75};
const HOLD_CV = {shL: [-1.35, 0, 0.33] as A3, shR: [-1.35, 0, -0.33] as A3, elL: -0.55, elR: -0.55};
// solved with two-bone IK (hand centres on targets in body space): hands clasped behind the head, elbows out
const BEHIND_HEAD = {shL: [-2.719, 1.035, -0.766] as A3, shR: [-2.719, -1.035, 0.766] as A3, elL: -0.848, elR: -0.848};
const PHONE_UP = {shR: [-1.15, 0, -0.55] as A3, elR: -1.2};
// the right hand at the side of the head, scratching
const SCRATCH = {shR: [-2.299, -0.782, 0.799] as A3, elR: -0.99};
// every camera stays on the −x side of the line between the two (shot / reverse shot keeps screen direction)

const mix3 = (a: A3, b: A3, t: number): A3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** The officer seated behind the desk, breathing and lip-syncing his lines in beat `b` (frame `lf` within it). */
const officer = (gf: number, o: Partial<Pose>, b?: BeatT, lf?: number) =>
  live(gf, 'boss', {...SEATED, x: BOSS_AT[0], y: BOSS_AT[1], z: BOSS_AT[2], ...ARMS_DESK, ...o}, b, 'boss', lf);
/** The student seated across the desk. */
const student = (gf: number, o: Partial<Pose>, b?: BeatT, lf?: number) =>
  live(gf, 'son', {...SEATED, x: SON_AT[0], y: SON_AT[1], z: SON_AT[2], rotY: Math.PI, smile: 0.45, ...ARMS_LAP, ...o}, b, 'son', lf);

/** The CV held up between the officer's hands, facing the student. */
const cvHeld = (p: Pose): V3 => {
  const a = inHand(p, 'L', [0, 0, 0], [0, 0, 0]);
  const c = inHand(p, 'R', [0, 0, 0], [0, 0, 0]);
  return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.15, (a[2] + c[2]) / 2 - 0.035];
};
const CV_HELD_R: V3 = [-0.08, 0, 0];
/** The CV lying on the desk, turned to the student. */
const CV_DESK = {p: [0.0, DESK.top + 0.002, -0.45] as V3, r: [-Math.PI / 2, 0, 0.04] as V3};

/** World position and rotation of the zero while it is still on the CV on the desk. */
const zeroOnDesk = () => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...CV_DESK.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...CV_DESK.r)), new THREE.Vector3(1, 1, 1));
  const v = new THREE.Vector3(ZERO_ON_CV.x, ZERO_ON_CV.y, 0.0022).applyMatrix4(m);
  return [v.x, v.y, v.z] as V3;
};

/** The phone in the officer's right hand, screen turned to his face. */
const phoneInHand = (p: Pose) => {
  const ux = upright(p, 'R', [0.35, 0, 0])[0];
  const P: V3 = [-0.03, 0.08, 0.03];
  const pos: V3 = [P[0], P[1] * Math.cos(ux) - P[2] * Math.sin(ux), P[1] * Math.sin(ux) + P[2] * Math.cos(ux)];
  return {pos, rot: [ux, Math.PI, 0] as V3};
};
/** The phone's outline on the frame, for the verify page to open out of. */
export const phoneRect = (p: Pose, cam: Cam) => {
  const {pos, rot} = phoneInHand(p);
  const pts = [[-0.065, -0.125], [0.065, -0.125], [0.065, 0.125], [-0.065, 0.125]].map(([x, y]) => inHand(p, 'R', pos, rot, [x, y, 0]));
  return rectOf(cam, pts);
};

const Room: React.FC<{cam: Cam; phone?: boolean; door?: number; children: React.ReactNode}> = ({cam, phone, door, children}) => (
  <Stage cam={cam} bg={OFFICE_BG} exposure={EXPO}>
    <Lights l={OFFICE_LIGHT} />
    <Office phone={phone} door={door} />
    {children}
  </Stage>
);

// ───────────────────────────── 1. Hook: "Üç yüz saat könüllülük?" (the student's eyes) ─────────────────────────────
export const Hook: React.FC<ShotP> = ({b, f, gf}) => {
  const look = ramp(f, hookLook(b) - 5, hookLook(b) + 4, EASE.out);
  const p = officer(gf, {
    ...HOLD_CV,
    eyeY: lerp(-0.75, 0.15, look),
    browL: lerp(0.1, 0.9, look),
    browR: lerp(0, 0.3, look),
    headPitch: lerp(0.07, -0.03, look),
  }, b, f);
  const bob: V3 = [0, noise('cvb', gf / 18) * 0.004, 0];
  const push = ramp(f, 0, b.dur, EASE.out);
  // far enough back and level enough that his whole head sits under the POV title, on the wall (no text on his face);
  // the push-in is fastest at the first frame, so the hook already moves
  const cam: Cam = {pos: [0, 1.27, lerp(1.12, 0.94, push)], target: [0, 1.145, -0.92], fov: 44};
  return (
    <Room cam={cam}>
      <Person look="boss" pose={p} readT={lerp(0, 0.45, look)} />
      <CVPaper p={add3(cvHeld(p), bob)} r={CV_HELD_R} />
    </Room>
  );
};

// ───────────────────────────── 2. Smug: "Bəli. Üç yüz." ─────────────────────────────
export const Smug: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 's1');
  const nod = kf(f, [[L.at, 0], [L.at + 4, 0.09], [L.at + 10, 0]]);
  // cut in already leaning back, hands behind the head; he settles a little further back as he speaks
  const settle = ramp(f, 0, 8, EASE.out);
  const s = student(gf, {
    ...BEHIND_HEAD,
    shL: [lerp(-2.6, -2.719, settle), 1.035, -0.766],
    shR: [lerp(-2.6, -2.719, settle), -1.035, 0.766],
    lean: lerp(-0.12, -0.2, settle),
    headPitch: -0.12 + nod,
    headRoll: 0.07,
    smile: 0.95,
    smirk: 0.6,
    lids: 0.95,
    lidTilt: 0.3,
    browL: 0,
    browR: 0.55 + 0.25 * kf(f, [[L.at + 10, 0], [L.at + 13, 1], [L.at + 22, 1], [L.at + 26, 0]]),
  }, b, f);
  const bp = officer(gf, HOLD_CV);
  // a wider lens (the wall is right behind the camera): the whole smug lean-back, the head between the POV title
  // (bottom y 466) and the captions (top y 1131)
  const cam = mixCam(closeUp(SF, Math.PI + 0.45, {dist: 2.9, fov: 47, drop: 0.14}), closeUp(SF, Math.PI + 0.45, {dist: 2.78, fov: 47, drop: 0.14}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Room cam={cam}>
      <Person look="boss" pose={bp} readT={0.45} />
      <CVPaper p={cvHeld(bp)} r={CV_HELD_R} />
      <Person look="son" pose={s} />
    </Room>
  );
};

// ───────────────────────────── 3. Ask ID: "Sertifikatın ID-si?" ─────────────────────────────
export const AskId: React.FC<ShotP> = ({b, f, gf}) => {
  const T = askTimes(b);
  const down = ramp(f, T.lower[0], T.lower[1]);
  const slide = ramp(f, T.slide[0], T.slide[1], EASE.out);
  const p = officer(gf, {
    shL: mix3(HOLD_CV.shL, ARMS_DESK.shL, down),
    shR: mix3(HOLD_CV.shR, ARMS_DESK.shR, down),
    elL: lerp(HOLD_CV.elL, ARMS_DESK.elL, down),
    elR: lerp(HOLD_CV.elR, ARMS_DESK.elR, down),
    lean: 0.06 * slide,
    headPitch: 0.13 * slide,
    eyeY: 0.55 * slide,
    browL: lerp(0.3, 0.9, slide),
    browR: lerp(0.1, -0.35, slide),
    smile: lerp(0.2, -0.1, slide),
  }, b, f);
  const held = cvHeld(p);
  const cvP: V3 = [lerp(held[0], CV_DESK.p[0], down), lerp(held[1], CV_DESK.p[1], down) + 0.06 * Math.sin(Math.PI * down), lerp(held[2], CV_DESK.p[2], down)];
  const cvR: V3 = [lerp(CV_HELD_R[0], CV_DESK.r[0], down), 0, lerp(0, CV_DESK.r[2], down)];
  const cam = mixCam(closeUp(BF, -0.32, {dist: 3.1, fov: 28, drop: 0.32}), closeUp(BF, -0.3, {dist: 2.85, fov: 28, drop: 0.3}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Room cam={cam}>
      <Person look="boss" pose={p} readT={lerp(0.45, 1, slide)} />
      <CVPaper p={cvP} r={cvR} />
      <Person look="son" pose={student(gf, {})} />
    </Room>
  );
};

// ───────────────────────────── 4. Sweat: "...Mütləqdir?" ─────────────────────────────
export const Sweat: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 's2');
  const s = student(gf, {
    smile: kf(f, [[0, 0.9], [5, 0.55], [L.at, 0.35]]),
    browL: kf(f, [[0, 0.3], [4, 0.8]]),
    browR: kf(f, [[0, 0.3], [4, 0.75]]),
    eyeX: kf(f, [[0, 0], [2, -0.85], [6, -0.85], [8, 0.75], [11, 0.75], [13, 0]], EASE.out),
    squash: 0.975,
    shL: [-0.35, 0, 0.1],
    shR: [-0.35, 0, -0.1],
    headPitch: 0.04,
    headRoll: -0.04,
  }, b, f);
  // the officer's point of view, over his glasses: the student looks straight into the lens
  const push = ramp(f, 0, b.dur, EASE.linear);
  // the chin stays above the captions (top y 1131)
  const cam: Cam = {pos: [0, 1.27, lerp(-1.16, -1.09, push)], target: [SF[0], SF[1] - 0.25, SF[2]], fov: 58};
  return (
    <Room cam={cam}>
      <CVPaper p={CV_DESK.p} r={CV_DESK.r} />
      <Person look="son" pose={s} sweat={ramp(f, 0, b.dur + 8, EASE.linear)} />
    </Room>
  );
};

// ───────────────────────────── 5. Check: "Yoxlama pulsuzdur." … "Otuz." ─────────────────────────────
export const checkPose = (b: BeatT, f: number, gf: number) => {
  const T = checkTimes(b);
  const up = ramp(f, T.raise, T.raise + 11, EASE.out);
  return officer(gf, {
    shR: mix3(ARMS_DESK.shR, PHONE_UP.shR, up),
    elR: lerp(ARMS_DESK.elR, PHONE_UP.elR, up),
    headPitch: lerp(0.05, 0.16, up),
    eyeY: lerp(0.3, -0.6, up),
    browL: 0.4,
    browR: -0.1,
    smile: 0,
  }, b, f);
};
export const checkCam = (b: BeatT, f: number): Cam =>
  mixCam(closeUp(BF, -0.34, {dist: 3.0, fov: 29, drop: 0.36}), closeUp(BF, -0.34, {dist: 2.75, fov: 29, drop: 0.36}), ramp(f, 0, b.dur, EASE.linear));

export const Check: React.FC<ShotP> = ({b, f, gf}) => {
  const p = checkPose(b, f, gf);
  const ph = phoneInHand(p);
  return (
    <Room cam={checkCam(b, f)} phone={false}>
      <Person look="boss" pose={p} readT={1} holdR={<Phone p={ph.pos} r={ph.rot} />} />
      <CVPaper p={CV_DESK.p} r={CV_DESK.r} />
      <Person look="son" pose={student(gf, {smile: 0.3, browL: 0.6, browR: 0.6})} sweat={1} />
    </Room>
  );
};

// ───────────────────────────── 6. Excuse: "Sıfır… yəqin yolda düşüb." ─────────────────────────────
export const Excuse: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 's3');
  const up = ramp(f, 0, 7, EASE.out);
  const rub = Math.sin(f / 2.2) * 0.12 * up;
  const s = student(gf, {
    shR: [lerp(-1.4, SCRATCH.shR[0], up) + rub * 0.5, lerp(-0.4, SCRATCH.shR[1], up), lerp(0.3, SCRATCH.shR[2], up)],
    elR: lerp(-1.6, SCRATCH.elR, up) + rub,
    smile: 0.6,
    browL: 0.7,
    browR: 0.45,
    eyeX: kf(f, [[0, 0], [5, 0.8], [L.at + 22, 0.8], [L.at + 27, 0.1]]),
    eyeY: -0.2,
    headRoll: -0.09,
    headYaw: 0.06,
    lean: 0.04,
  }, b, f);
  // wide enough for the scratching hand, the chin above the captions (top y 1131)
  const cam = mixCam(closeUp(SF, Math.PI + 0.42, {dist: 3.0, fov: 34, drop: 0.26}), closeUp(SF, Math.PI + 0.42, {dist: 2.85, fov: 34, drop: 0.25}), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Room cam={cam}>
      <Person look="boss" pose={officer(gf, {})} readT={1} />
      <CVPaper p={CV_DESK.p} r={CV_DESK.r} />
      <Person look="son" pose={s} />
    </Room>
  );
};

// ───────────────────────────── 7. Fall: the zero peels off and hops off the desk ─────────────────────────────
export const Fall: React.FC<ShotP> = ({b, f, gf}) => {
  const T = fallTimes(b);
  const peel = ramp(f, T.peel[0], T.peel[1], EASE.in);
  // from above the student's side of the desk: the CV fills the frame, upright; the zero drops out at the bottom
  const cam: Cam = {pos: [0.07, 1.24, -0.05], target: [0.005, DESK.top - 0.03, -0.43], fov: 40};
  let zero: React.ReactNode = null;
  if (f >= T.off) {
    // let go: it pops up, tumbles towards the student and drops over the front edge of the desk
    const u = (f - T.off) / (T.gone - T.off);
    const p0 = zeroOnDesk();
    // it veers left, towards the door, so it lands clear of the student's shoes
    const p: V3 = [p0[0] - 0.3 * u, p0[1] + 0.11 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.62) - 0.55 * u * u, p0[2] + 0.42 * u];
    zero = <Zero p={p} r={[-Math.PI / 2 + u * 4.2, -0.4 * u, ZERO_ON_CV.rz + u * 1.4]} />;
  }
  return (
    <Room cam={cam}>
      <Person look="boss" pose={officer(gf, {})} readT={1} />
      <CVPaper p={CV_DESK.p} r={CV_DESK.r} zero={f < T.off} peel={peel} />
      {zero}
      <Person look="son" pose={student(gf, {})} />
    </Room>
  );
};

// ───────────────────────────── 8. Call me: the zero rolls out of the door; "Tapanda zəng edərsən." ─────────────────
// ROLL (times.ts): lands left of the student's shoes, rolls out through the open door (crossing the door line at z ≈ 0.65)
const rollDir = (() => {
  const dx = ROLL.to[0] - ROLL.from[0];
  const dz = ROLL.to[1] - ROLL.from[1];
  const n = Math.hypot(dx, dz);
  return {x: dx / n, z: dz / n, yaw: Math.atan2(-dz / n, dx / n)};
})();

/** The zero in the low shot at frame t (fractional): its centre and its roll and lean. */
export const zeroRoll = (b: BeatT, t: number) => {
  const T = callTimes(b);
  const a = ZERO_SIZE.w / 2 + 0.001;
  const c = ZERO_SIZE.h / 2 + 0.001;
  const height = (phi: number) => Math.sqrt((a * Math.sin(phi)) ** 2 + (c * Math.cos(phi)) ** 2);
  if (t < T.land) {
    // dropping from the desk edge, spinning
    const u = Math.max(0, t) / T.land;
    const phi = -2.4 * (1 - u);
    return {p: [ROLL.from[0] + 0.01 * (1 - u), 0.6 - (0.6 - height(0)) * u * u, ROLL.from[1] - 0.12 * (1 - u)] as V3, phi, lean: 0.35 * (1 - u)};
  }
  if (t < T.roll) {
    const u = (t - T.land) / (T.roll - T.land);
    return {p: [ROLL.from[0], height(0) + 0.045 * Math.sin(Math.PI * u), ROLL.from[1]] as V3, phi: 0, lean: 0.12 * Math.sin(Math.PI * u)};
  }
  const k = t - T.roll;
  const s = rollDist(k);
  const phi = -s / ROLL.r;
  return {
    p: [ROLL.from[0] + rollDir.x * s, height(phi), ROLL.from[1] + rollDir.z * s] as V3,
    phi,
    lean: 0.06 * Math.sin(k / 2.3) * Math.min(1, k / 6),
  };
};

const RollingZero: React.FC<{b: BeatT; f: number}> = ({b, f}) => {
  const Z = (t: number, ghost?: number) => {
    const z = zeroRoll(b, t);
    return (
      <group key={ghost ?? 0} position={z.p} rotation={[0, rollDir.yaw, 0]}>
        <group rotation={[z.lean, 0, z.phi]}>
          <Zero ghost={ghost} />
        </group>
      </group>
    );
  };
  // two faint samples a third and two thirds of a frame back: motion blur for the fast roll
  const fast = f >= callTimes(b).roll + 8;
  return (
    <>
      {Z(f)}
      {fast ? Z(f - 0.33, 0.35) : null}
      {fast ? Z(f - 0.66, 0.18) : null}
    </>
  );
};

export const CallMe: React.FC<ShotP> = ({b, f, gf}) => {
  const T = callTimes(b);
  if (f < T.cut) {
    const follow = ramp(f, T.roll, T.cut, EASE.inOut);
    // low, to the student's left, side-on to the zero's path (so the ring shows its face): the camera pans with it,
    // a frame ahead, and holds on the door once it is through
    // (clear of the chair, the shoes and the open door leaf, which stands at z 1.02–1.3)
    const ahead = zeroRoll(b, f + 1).p;
    const aim: V3 = [Math.max(-2.38, ahead[0]), 0.08, Math.min(0.66, ahead[2])];
    const cam: Cam = {pos: [lerp(-0.9, -0.95, follow), 0.28, lerp(1.02, 0.98, follow)], target: aim, fov: 40};
    const watch = ramp(f, T.roll, T.roll + 12);
    return (
      <Room cam={cam}>
        <Person look="boss" pose={officer(gf, {headYaw: -0.6 * watch, headPitch: 0.25})} readT={1} />
        <CVPaper p={CV_DESK.p} r={CV_DESK.r} zero={false} />
        <Person look="son" pose={student(gf, {headYaw: 1.0 * watch, headPitch: 0.3, smile: 0.1})} />
        <RollingZero b={b} f={f} />
      </Room>
    );
  }
  const back = ramp(f, T.cut + 4, T.cut + 12);
  const sag = ramp(f, lineEnd(b, 'b5') + 2, lineEnd(b, 'b5') + 12);
  const bp = officer(gf, {headPitch: 0.1, eyeY: 0.5, browL: 0.25, browR: -0.15, smile: -0.05}, b, f);
  const s = student(gf, {headYaw: lerp(1.05, 0.1, back), headPitch: lerp(0.15, 0.02, back) + 0.12 * sag, smile: lerp(0.3, -0.2, sag), squash: 1 - 0.02 * sag});
  const cam = mixCam(closeUp(BF, -0.3, {dist: 3.45, fov: 26, drop: 0.36}), closeUp(BF, -0.3, {dist: 3.25, fov: 26, drop: 0.36}), ramp(f, T.cut, b.dur, EASE.linear));
  return (
    <Room cam={cam}>
      <Person look="boss" pose={bp} readT={1} />
      <CVPaper p={CV_DESK.p} r={CV_DESK.r} zero={false} />
      <Person look="son" pose={s} />
    </Room>
  );
};

// The seaside in December: Mum behind a lamp post, then behind a newspaper at the balustrade; the son below on the
// beach with a bin bag. Shot and reverse shot across the height of the sea wall (Mum above, son below).
import React from 'react';
import {Person, pose, upright, type Pose} from '../chars/Person';
import {EASE, kf, ramp} from '../anim';
import {Bottle, Newspaper, Phone, TrashBag} from '../three/props';
import {Lights, Stage, type Cam, type V3} from '../three/Stage';
import {closeUp, faceOf, mixCam} from '../three/frame';
import {headPoint, inHand, rectOf} from '../three/rig';
import {Litter, SEA_FOG, SEA_LIGHT, SEA_SKY, Seaside} from '../sets/Seaside';
import {lineIn, wordAt, type BeatT} from '../timeline';
import {live, stride} from './act';
import {boulevardCut, jobsTimes, mumsTurn, notTrashTimes, pay3Hit, vtTimes} from './times';

export {boulevardCut, jobsTimes, mumsTurn, notTrashTimes, pay3Hit, vtTimes};

type ShotP = {b: BeatT; f: number; gf: number};

// Where everyone stands. The sea wall's face is at z 3.6 (top y 1.05); the balustrade rail tops out at y 1.75.
export const SON = {x: 0.6, z: 0.95};
export const MUM = {x: 1.0, y: 1.05, z: 4.12, s: 0.95};
const SON_FACE = faceOf(SON.x, 0, SON.z);
const MUM_FACE = faceOf(MUM.x, MUM.y, MUM.z, MUM.s);
const EYE_Y = MUM_FACE[1] + 0.03 * MUM.s;


const Sea: React.FC<{gf: number; children: React.ReactNode; cam: Cam; litter?: boolean; hide?: number[]}> = ({gf, children, cam, litter = true, hide}) => (
  <Stage cam={cam} bg={SEA_SKY} fog={SEA_FOG} exposure={1.05}>
    <Lights l={SEA_LIGHT} />
    <Seaside frame={gf} />
    {litter ? <Litter area={[-3.2, 4.2, -2.8, 3.1]} n={22} seed="beach" hide={hide} /> : null}
    {children}
  </Stage>
);

/** Volunteers working further along the beach. `far` adds two more behind the son, for the high shots of him from
 *  the sea wall, so the clean-up reads as a group. */
const Crew: React.FC<{gf: number; far?: boolean}> = ({gf, far}) => {
  const bendA = 0.5 + 0.35 * Math.sin(gf / 17);
  const bendC = 0.55 + 0.3 * Math.sin(gf / 15 + 2);
  return (
    <>
      {far ? (
        <>
          <Person
            look="volB"
            scale={0.95}
            pose={live(gf, 'volC', {x: 2.25, z: -2.6, rotY: 2.2, lean: bendC, shR: [-0.8, 0, 0.12], elR: -0.25, headPitch: 0.35})}
            gloves
            holdL={<TrashBag p={[0, -0.02, 0]} fill={0.7} />}
          />
          <Person look="volA" pose={live(gf, 'volD', {x: -1.05, z: -3.7, rotY: 1.0, lean: 0.5 + 0.3 * Math.sin(gf / 19 + 1), shR: [-1.0, 0, 0.1], elR: -0.3, shL: [-0.7, 0, -0.1], headPitch: 0.3})} gloves />
        </>
      ) : null}
      <Person look="volA" pose={live(gf, 'volA', {x: -2.4, z: 0.4, rotY: 0.7, lean: bendA, shL: [-0.9, 0, -0.1], shR: [-1.1, 0, 0.1], elR: -0.3, headPitch: 0.3})} gloves />
      <Person
        look="volB"
        scale={0.95}
        pose={live(gf, 'volB', {x: -1.75, z: 0.0, rotY: -1.05, lean: 0.12, shR: [-0.55, 0, 0.15], elR: -0.3, headPitch: 0.25})}
        gloves
        holdR={<TrashBag p={[0, -0.02, 0]} fill={0.8} />}
      />
    </>
  );
};

// ── Mum at the balustrade ──
/** Mum leaning on the rail. `paper` 1 = newspaper up at her eyes (holes over her eyes), 0 = lowered onto the rail. */
const mumAtRail = (f: number, o: Partial<Pose>, b?: BeatT): Pose =>
  live(f, 'mum', {x: MUM.x, y: MUM.y, z: MUM.z, rotY: Math.PI, lean: 0.12, headPitch: 0.22, shL: [-1.1, 0, -0.3], shR: [-1.1, 0, 0.3], elL: -0.55, elR: -0.55, ...o}, b, 'mum');

/** Where the paper sits when it's up: 10 cm in front of her sunglasses, the eye holes at the lenses, for her head
 *  pitch in the shot (worked out from the same transform chain as Person, so it never cuts into her face). */
const paperTop = (pitch: number): V3 => {
  const g = headPoint(pose({x: MUM.x, y: MUM.y, z: MUM.z, rotY: Math.PI, lean: 0.12, headPitch: pitch}), [0, 0.03, 0.35], MUM.s);
  return [MUM.x, g[1] - 0.0725, g[2] - 0.1];
};
/** Lowered onto the rail. */
const PAPER_DOWN: V3 = [MUM.x, EYE_Y - 0.0725 - 0.62, MUM.z - 0.28];

const Paper: React.FC<{up: number; pitch?: number; holes?: boolean}> = ({up, pitch = 0.22, holes = true}) => {
  const top = paperTop(pitch);
  const p = PAPER_DOWN.map((d, i) => d + (top[i] - d) * up) as V3;
  return <Newspaper p={p} r={[(1 - up) * -0.5, Math.PI, 0]} holes={holes} />;
};

/** Arm pose for holding the paper at height `up` (1 at the eyes … 0 on the rail): with it up, straight arms put her
 *  fists on the paper's side edges (solved against the same chain for head pitch 0.1 and 0.26). */
const paperArms = (up: number, pitch = 0.22): Partial<Pose> => {
  const a = -2.15 + (0.15 * (Math.min(0.26, Math.max(0.1, pitch)) - 0.1)) / 0.16;
  const sh = -0.85 + (a + 0.85) * up;
  const z = 0.42 + (0.05 - 0.42) * up;
  const el = -0.45 * (1 - up);
  return {shL: [sh, 0, -z], shR: [sh, 0, z], elL: el, elR: el};
};

const MumRail: React.FC<{p: Pose; paperUp?: number; pitch?: number; glasses?: number; phone?: boolean; noPaper?: boolean}> = ({p, paperUp = 0, pitch, glasses = 1, phone, noPaper}) => (
  <>
    <Person look="mum" outfit="spy" scale={MUM.s} pose={p} sunglasses glassesT={glasses} holdR={phone ? <Phone p={[0, 0.06, 0.04]} r={upright(p, 'R', [-0.5, 0, 0])} /> : undefined} />
    {noPaper ? null : <Paper up={paperUp} pitch={pitch} />}
  </>
);

/** Low angle on Mum from the beach (the son's eyes). */
const mumCam = (dist = 3.7, dy = -0.62, yaw = Math.PI + 0.12, drop = 0.12): Cam => closeUp(MUM_FACE, yaw, {dist, dy, drop});
/** High angle on the son from the top of the sea wall, in front of the balustrade (Mum's eyes). */
const sonCam = (dist = 2.6, dy = 1.0, yaw = -0.12): Cam => closeUp(SON_FACE, yaw, {dist, dy, drop: 0.24, fov: 38});

/** The son facing the wall, looking up at Mum: breathing on the film's frame `gf`, lip-syncing on the shot's frame `f`. */
const sonUp = (gf: number, f: number, o: Partial<Pose>, b?: BeatT): Pose =>
  live(gf, 'son', {x: SON.x, z: SON.z, rotY: -0.1, headPitch: -0.32, shL: [-0.25, 0, -0.18], elL: -0.3, smile: 0.35, ...o}, b, 'son', f);

const Bag: React.FC<{p: Pose; fill?: number}> = ({p, fill = 0.55}) => <TrashBag p={[0, -0.02, 0]} r={upright(p, 'L')} fill={fill} />;
/** The bottle he picks up, kept in his right hand until the jobs shot. */
const HeldBottle: React.FC<{p: Pose}> = ({p}) => <Bottle p={[0, -0.03, 0.02]} r={upright(p, 'R', [0.2, 0, 0.3])} />;

// ───────────────────────────── Boulevard: "He went to the seaside. In December." ─────────────────────────────
// Two set-ups: over Mum's shoulder from behind a lamp post down to the beach; then, on "In December", her front
// behind the (much too thin) post, shivering.
const POST = {x: 0, z: 4.6};
export const Boulevard: React.FC<ShotP> = ({b, f, gf}) => {
  const cut = boulevardCut(b);
  const shiver = ramp(f, cut, cut + 6) * (1 - ramp(f, b.dur - 8, b.dur));
  const jit = Math.sin(f * 2.6) * 0.016 * shiver;
  const mum = live(f, 'mum', {
    x: POST.x + 0.02 + jit, y: 1.05, z: POST.z + 0.33, rotY: Math.PI, tilt: -0.12, headRoll: -0.18, headYaw: -0.1,
    shL: [-0.55 - 0.45 * shiver, 0, -0.1 + 0.6 * shiver], shR: [-0.55 - 0.45 * shiver, 0, 0.1 - 0.6 * shiver], elL: -0.6 - 1.0 * shiver, elR: -0.6 - 1.0 * shiver,
    browL: 0.1 + 0.6 * shiver, browR: 0.1 + 0.6 * shiver, mouth: 0.22 * shiver * (0.5 + 0.5 * Math.sin(f * 1.7)), smile: -0.35 * shiver,
  }, b, 'mum');
  // the son crosses the beach towards the water
  const t = ramp(f, 0, b.dur, EASE.linear);
  const s = stride(gf / 4.2, 1);
  const son = live(gf, 'son', {x: -0.55 + 0.5 * t, y: s.bob, z: 1.9 - 1.8 * t, rotY: Math.PI - 0.25, legL: s.legL, legR: s.legR, shL: [s.arm, 0, -0.12], shR: [-s.arm, 0, 0.12]});
  const ots = mixCam({pos: [1.25, 3.3, 7.5], target: [-0.6, 0.6, 0.6], fov: 42}, {pos: [1.15, 3.22, 7.1], target: [-0.6, 0.6, 0.6], fov: 41}, ramp(f, 0, cut, EASE.linear));
  const face = faceOf(mum.x - 0.1, 1.05, mum.z, MUM.s);
  const front = mixCam(closeUp(face, Math.PI - 0.08, {dist: 3.3, dy: -0.3, drop: 0.2}), closeUp(face, Math.PI - 0.08, {dist: 2.9, dy: -0.3, drop: 0.2}), ramp(f, cut, b.dur, EASE.linear));
  return (
    <Sea gf={gf} cam={f < cut ? ots : front}>
      <Person look="mum" outfit="spy" scale={MUM.s} pose={mum} sunglasses />
      {f < cut ? <Person look="son" pose={son} backpack gloves /> : null}
      <Crew gf={gf} />
    </Sea>
  );
};

// ───────────────────────────── Pickup: "Then he started picking up trash." ─────────────────────────────
export const Pickup: React.FC<ShotP> = ({b, f, gf}) => {
  const trash = wordAt(b, 'm4', 5); // "trash."
  const p0 = wordAt(b, 'm4', 3) - 6; // bend on "picking"
  const bend = kf(f, [[p0, 0], [p0 + 12, 1], [trash - 2, 1], [trash + 10, 0]]);
  const lift = ramp(f, trash - 2, trash + 10);
  const drop = 0; // he keeps the bottle up, proud, to the end of the shot
  const son = live(gf, 'son', {
    x: 0.8, z: 0.8, rotY: Math.PI / 2 + (Math.PI / 2 - 0.15) * ramp(f, trash + 2, trash + 14, EASE.inOut),
    lean: 0.85 * bend, headPitch: 0.35 * bend - 0.1 * lift,
    shR: [-0.35 - 0.3 * bend - 1.6 * lift * (1 - drop) - 0.9 * drop, 0, 0.12 - 0.35 * lift], elR: -0.1 - 0.6 * lift,
    shL: [-0.55 - 0.3 * bend, 0, -0.32], elL: -0.5,
    legL: -0.25 * bend, legR: 0.1 * bend, y: -0.05 * bend,
    browL: 0.3, browR: 0.3, smile: 0.45,
  });
  const holding = f >= p0 + 12;
  // the bottle lies where his hand reaches at the bottom of the bend
  const bent = live(0, 'son', {x: 0.8, z: 0.8, rotY: Math.PI / 2, lean: 0.85, shR: [-0.65, 0, 0.12], elR: -0.1, shL: [-0.85, 0, -0.32], elL: -0.5, legL: -0.25, legR: 0.1, y: -0.05});
  const at = inHand(bent, 'R', [0, -0.03, 0.02], [0, 0, 0]);
  const paper = 1;
  const mum = mumAtRail(f, {...paperArms(paper, 0.1), headPitch: 0.1}, b);
  const cam = mixCam({pos: [2.6, 1.3, -3.7], target: [0.6, 1.3, 3.6], fov: 40}, {pos: [2.35, 1.3, -3.4], target: [0.45, 1.3, 3.6], fov: 39}, ramp(f, 0, b.dur, EASE.linear));
  return (
    <Sea gf={gf} cam={cam}>
      {f < p0 + 12 ? <Bottle p={[at[0], 0.045, at[2]]} r={[Math.PI / 2, 0, 0.7]} /> : null}
      <Person
        look="son"
        pose={son}
        backpack
        gloves
        holdR={holding ? <HeldBottle p={son} /> : undefined}
        holdL={<Bag p={son} fill={0.5 + 0.06 * drop} />}
      />
      <MumRail p={mum} paperUp={paper} pitch={0.1} />
      <Crew gf={gf} />
    </Sea>
  );
};

// ───────────────────────────── Spotted: "Mum?" ─────────────────────────────
export const Spotted: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 's1');
  const turn = ramp(f, L.at - 8, L.at + 2, EASE.out);
  const son = live(gf, 'son', {
    x: SON.x, z: SON.z, rotY: Math.PI - Math.PI * turn - 0.1 * turn, headPitch: 0.3 - 0.65 * turn,
    browL: 0.2 + 0.8 * turn, browR: 0.2 + 0.8 * turn, smile: 0.4 - 0.4 * turn, mouth: 0.1 * turn,
    shL: [-0.3, 0, -0.2], elL: -0.3, shR: [-1.25 + 0.45 * turn, 0, 0.12], elR: -0.55,
  }, b, 'son', f);
  const cam = mixCam(sonCam(2.65), sonCam(2.35), ramp(f, 0, b.dur, EASE.out));
  return (
    <Sea gf={gf} cam={cam}>
      <Person look="son" pose={son} backpack gloves holdR={<HeldBottle p={son} />} holdL={<Bag p={son} fill={0.56} />} />
      <Crew gf={gf} far />
    </Sea>
  );
};

// ───────────────────────────── Pay 1: "How much do they pay you?" ─────────────────────────────
export const Pay1: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 'm5');
  const up = 1 - ramp(f, L.at - 6, L.at + 6, EASE.inOut);
  const mum = mumAtRail(f, {...paperArms(up, 0.26), browL: 0.25, browR: -0.15, headPitch: 0.26}, b);
  // Pulled back and aimed lower than the default, so her chin clears the caption line.
  const cam = mixCam(mumCam(4.2, -0.62, Math.PI + 0.12, 0.24), mumCam(3.9, -0.62, Math.PI + 0.12, 0.24), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Sea gf={gf} cam={cam} litter={false}>
      <MumRail p={mum} paperUp={up} pitch={0.26} />
    </Sea>
  );
};

// ───────────────────────────── Pay 2: "Nothing." ─────────────────────────────
export const Pay2: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 's2');
  const shrug = Math.sin(Math.PI * ramp(f, L.at - 2, L.at + 14, EASE.linear));
  const son = sonUp(gf, f, {
    shR: [-0.35, 0, 0.35 + 0.35 * shrug], elR: -0.9, shL: [-0.35, 0, -0.35 - 0.35 * shrug], elL: -0.9,
    smile: 0.8, browL: 0.35, browR: 0.35, headRoll: 0.08 * shrug, squash: 1 + 0.015 * shrug,
  }, b);
  // with the bag in his left hand the shrug stays small on that side
  return (
    <Sea gf={gf} cam={sonCam(2.45)}>
      <Person look="son" pose={son} backpack gloves holdR={<HeldBottle p={son} />} holdL={<Bag p={son} fill={0.56} />} />
      <Crew gf={gf} far />
    </Sea>
  );
};

// ───────────────────────────── Pay 3: "Nothing?" ─────────────────────────────
export const Pay3: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 'm6');
  const slide = ramp(f, L.at - 2, L.at + 6, EASE.snap);
  const mum = mumAtRail(f, {...paperArms(0), browL: 0.95, browR: 0.95, blink: 0, smile: -0.35, headPitch: 0.2 - 0.06 * slide, lean: 0.18}, b);
  const zoom = ramp(f, L.at - 2, L.at + 4, EASE.out);
  // the push-in aims lower, so her face rides up the frame and "Nothing?" sits under her chin, not on it
  const cam = mixCam(mumCam(3.6), mumCam(3.0, -0.55, Math.PI + 0.12, 0.34), zoom);
  return (
    <Sea gf={gf} cam={cam} litter={false}>
      <MumRail p={mum} paperUp={0} glasses={1 + 0.36 * slide} />
    </Sea>
  );
};

// ───────────────────────────── Phone helpers for the screen cards ─────────────────────────────
const PHONE_P: V3 = [0, 0.07, 0.05];
const phoneArm = (raise: number): Partial<Pose> => ({shR: [-0.4 - 0.95 * raise, 0, 0.15 - 0.05 * raise], elR: -0.4 - 0.55 * raise});
const phoneRot = (p: Pose): V3 => upright(p, 'R', [-0.25, 0, 0]);
/** The phone screen's rectangle on the frame (for ScreenCard's zoom origin). */
export const phoneRect = (p: Pose, cam: Cam) => {
  const r = phoneRot(p);
  const pts: V3[] = [[-0.056, -0.114, 0.012], [0.056, -0.114, 0.012], [-0.056, 0.114, 0.012], [0.056, 0.114, 0.012]].map((q) => inHand(p, 'R', PHONE_P, r, q as V3));
  return rectOf(cam, pts);
};

// ───────────────────────────── Jobs: "Every job ad I open says “experience required.”" ─────────────────────────────
export const jobsPose = (b: BeatT, f: number, gf: number) => {
  const T = jobsTimes(b);
  const raise = ramp(f, T.raise, T.raise + 9, EASE.out);
  return sonUp(gf, f, {...phoneArm(raise), browL: -0.1, browR: 0.5, smile: -0.1, headPitch: -0.28}, b);
};
export const jobsCam = (b: BeatT, f: number) => mixCam(sonCam(2.65), sonCam(2.4), ramp(f, 0, b.dur, EASE.linear));
export const Jobs: React.FC<ShotP> = ({b, f, gf}) => {
  const son = jobsPose(b, f, gf);
  return (
    <Sea gf={gf} cam={jobsCam(b, f)}>
      <Person look="son" pose={son} backpack gloves holdR={<Phone p={PHONE_P} r={phoneRot(son)} />} holdL={<Bag p={son} fill={0.56} />} />
      <Crew gf={gf} far />
    </Sea>
  );
};

// ───────────────────────────── Not trash: "It's not trash, Mum. I'm picking up experience." ─────────────────────────────
export const notTrashPose = (b: BeatT, f: number, gf: number) => {
  const T = notTrashTimes(b);
  const up = ramp(f, T.raise, T.raise + 10, EASE.snap);
  return sonUp(gf, f, {...phoneArm(0), shL: [-0.3 - 1.25 * up, 0, -0.25 + 0.05 * up], elL: -0.3 - 0.75 * up, smile: 0.7 + 0.2 * up, browL: 0.45, browR: 0.45, headPitch: -0.3, lean: -0.04 * up}, b);
};
const bagCam = (dist: number): Cam => closeUp(SON_FACE, 0.05, {dist, dy: 0.95, drop: 0.24, fov: 38, side: -0.17});
export const notTrashCam = (b: BeatT, f: number) => mixCam(bagCam(2.65), bagCam(2.4), ramp(f, 0, b.dur, EASE.linear));
/** The bag's rectangle on the frame (the CV card opens out of the bag). */
export const bagRect = (p: Pose, cam: Cam) => {
  const r = upright(p, 'L');
  const pts: V3[] = [[-0.22, -0.53, 0], [0.22, -0.53, 0], [-0.22, -0.02, 0], [0.22, -0.02, 0]].map((q) => inHand(p, 'L', [0, -0.02, 0], r, q as V3));
  return rectOf(cam, pts);
};
export const NotTrash: React.FC<ShotP> = ({b, f, gf}) => {
  const son = notTrashPose(b, f, gf);
  return (
    <Sea gf={gf} cam={notTrashCam(b, f)}>
      <Person look="son" pose={son} backpack gloves holdR={<Phone p={PHONE_P} r={phoneRot(son)} />} holdL={<Bag p={son} fill={0.62} />} />
      <Crew gf={gf} far />
    </Sea>
  );
};

// ───────────────────────────── Where: "Where did you even find this?" ─────────────────────────────
export const Where: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 'm7');
  const off = ramp(f, L.at - 10, L.at + 2, EASE.out);
  const mum = mumAtRail(
    f,
    {
      ...paperArms(0),
      shR: [-1.1 - 1.4 * Math.sin(Math.PI * ramp(f, L.at - 12, L.at + 6, EASE.linear)), 0, 0.3], elR: -0.55 - 1.2 * Math.sin(Math.PI * ramp(f, L.at - 12, L.at + 6, EASE.linear)),
      browL: 0.45, browR: 0.2, smile: 0.2, headRoll: -0.06, headPitch: 0.24,
    },
    b,
  );
  // As in Pay1: her chin clears the caption, and the sunglasses she pushes up stay in frame.
  const cam = mixCam(mumCam(4.1, -0.62, Math.PI + 0.12, 0.22), mumCam(3.8, -0.62, Math.PI + 0.12, 0.22), ramp(f, 0, b.dur, EASE.linear));
  return (
    <Sea gf={gf} cam={cam} litter={false}>
      <MumRail p={mum} paperUp={0} glasses={1 - off} />
    </Sea>
  );
};

// ───────────────────────────── VolunTrack: "VolunTrack. Free roles in Baku and online. A moderator checks every one." ─────────────────────────────
export const vtPose = (b: BeatT, f: number, gf: number) => {
  const T = vtTimes(b);
  const raise = ramp(f, T.raise, T.raise + 9, EASE.out);
  return sonUp(gf, f, {...phoneArm(raise), smile: 0.75, browL: 0.4, browR: 0.4, headPitch: -0.3}, b);
};
export const vtCam = (b: BeatT, f: number) => mixCam(sonCam(2.6, 1.0, 0.1), sonCam(2.35, 1.0, 0.1), ramp(f, 0, b.dur, EASE.linear));
export const Vt: React.FC<ShotP> = ({b, f, gf}) => {
  const son = vtPose(b, f, gf);
  return (
    <Sea gf={gf} cam={vtCam(b, f)}>
      <Person look="son" pose={son} backpack gloves holdR={<Phone p={PHONE_P} r={phoneRot(son)} screen="#DCE6FA" />} holdL={<Bag p={son} fill={0.62} />} />
      <Crew gf={gf} far />
    </Sea>
  );
};

// ───────────────────────────── Mums: "Hmm. Anything for mums?" ─────────────────────────────
// Over the son's shoulder up to Mum at the rail, scrolling her phone (the paper on the rail under her other hand);
// once the line and its caption are done he turns to us and grins.
export const Mums: React.FC<ShotP> = ({b, f, gf}) => {
  const L = lineIn(b, 'm8');
  const look = ramp(f, wordAt(b, 'm8', 1) - 6, wordAt(b, 'm8', 1) + 4);
  const scroll = Math.sin(f / 5) * 0.08 * (1 - look);
  const mum = mumAtRail(
    f,
    {
      shL: paperArms(0).shL, elL: paperArms(0).elL, shR: [-1.2 + scroll, 0, 0.16], elR: -1.25,
      headPitch: 0.55 - 0.25 * look, browL: 0.15 + 0.45 * look, browR: 0.05 + 0.45 * look, smile: 0.05 + 0.3 * look, eyeY: -0.7 + 0.7 * look,
    },
    b,
  );
  const turn = ramp(f, mumsTurn(b), mumsTurn(b) + 12, EASE.out);
  const son = sonUp(gf, f, {
    ...phoneArm(0),
    rotY: -0.15 + (Math.PI - 0.12) * turn, headPitch: -0.38 * (1 - turn) - 0.05 * turn,
    smile: 0.55 + 0.45 * turn, browL: 0.3 + 0.35 * turn, browR: 0.5 + 0.35 * turn, eyeX: 0.3 * turn,
  });
  const cam = mixCam({pos: [1.6, 1.0, -2.6], target: [0.52, 1.95, 3.3], fov: 40}, {pos: [1.5, 1.02, -2.3], target: [0.52, 1.95, 3.3], fov: 39}, ramp(f, 0, b.dur, EASE.linear));
  void L;
  return (
    <Sea gf={gf} cam={cam}>
      <MumRail p={mum} glasses={0} phone />
      <Person look="son" pose={son} backpack gloves holdR={<Phone p={PHONE_P} r={phoneRot(son)} />} holdL={<Bag p={son} fill={0.62} />} />
      <Crew gf={gf} />
    </Sea>
  );
};

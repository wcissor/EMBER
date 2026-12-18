// Where things end up on the frame: the world position of a character's hand (same transform chain as Person) and
// the projection of world points onto the 1080×1920 frame, so 2D screen cards can open exactly out of a 3D phone.
import * as THREE from 'three';
import type {Pose} from '../chars/Person';
import {H, W} from '../config';
import type {Cam, V3} from './Stage';

const m4 = (p: V3, r: V3, s: V3 = [1, 1, 1]) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));

/** World matrix of the hold point in a hand (where `holdL`/`holdR` children sit), times an optional local offset. */
export const handMatrix = (p: Pose, side: 'L' | 'R', scale = 1) => {
  const sx = side === 'L' ? -1 : 1;
  const sh = side === 'L' ? p.shL : p.shR;
  const el = side === 'L' ? p.elL : p.elR;
  return m4([p.x, p.y, p.z], [0, p.rotY, 0], [scale, scale, scale])
    .multiply(m4([0, 0.44, 0], [p.lean, 0, p.tilt], [1, p.squash, 1]))
    .multiply(m4([sx * 0.33, 0.55, 0], sh))
    .multiply(m4([0, -0.29, 0], [el, 0, 0]))
    .multiply(m4([0, -0.27, 0.02], [0, 0, 0]));
};

/** World position of a point in a character's head frame (the head box's centre; the face is at +z 0.31). */
export const headPoint = (p: Pose, local: V3, scale = 1): V3 => {
  const m = m4([p.x, p.y, p.z], [0, p.rotY, 0], [scale, scale, scale])
    .multiply(m4([0, 0.44, 0], [p.lean, 0, p.tilt], [1, p.squash, 1]))
    .multiply(m4([0, 0.62, 0], [p.headPitch, p.headYaw, p.headRoll]))
    .multiply(m4([0, 0.37, 0], [0, 0, 0]));
  const v = new THREE.Vector3(...local).applyMatrix4(m);
  return [v.x, v.y, v.z];
};

/** World position of a point given in a prop's local frame (prop placed at `pp`, `pr` inside the hand). */
export const inHand = (p: Pose, side: 'L' | 'R', pp: V3, pr: V3, local: V3 = [0, 0, 0], scale = 1): V3 => {
  const m = handMatrix(p, side, scale).multiply(m4(pp, pr));
  const v = new THREE.Vector3(...local).applyMatrix4(m);
  return [v.x, v.y, v.z];
};

const camOf = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.05, 400);
  c.position.set(...cam.pos);
  c.up.set(0, 1, 0);
  c.lookAt(...cam.target);
  if (cam.roll) c.rotateZ(cam.roll);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
};

/** Frame pixel position of a world point. */
export const project = (cam: Cam, w: V3): [number, number] => {
  const v = new THREE.Vector3(...w).project(camOf(cam));
  return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H];
};

/** Frame rect (x, y, w, h) around world points. */
export const rectOf = (cam: Cam, pts: V3[]) => {
  const xy = pts.map((q) => project(cam, q));
  const xs = xy.map((q) => q[0]);
  const ys = xy.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y};
};

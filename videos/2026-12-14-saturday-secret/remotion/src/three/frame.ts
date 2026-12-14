// Framing helpers. Face heights: a Person's head centre sits 1.43 × scale above its feet.
import type {Cam, V3} from './Stage';

export const FACE_Y = 1.43;
export const faceOf = (x: number, y: number, z: number, scale = 1): V3 => [x, y + FACE_Y * scale, z];

/** A close-up: the camera `dist` from the face, from direction `yaw` (0 = from +z), `dy` above face height, aimed
 *  `drop` below the face so the face sits in the upper half of the 9:16 frame and the chest carries the captions. */
export const closeUp = (face: V3, yaw: number, o: {dist?: number; fov?: number; drop?: number; dy?: number; side?: number} = {}): Cam => {
  const {dist = 4.3, fov = 30, drop = 0.3, dy = 0, side = 0} = o;
  const sx = Math.sin(yaw);
  const sz = Math.cos(yaw);
  return {
    pos: [face[0] + sx * dist + sz * side, face[1] + dy, face[2] + sz * dist - sx * side],
    target: [face[0] + sz * side, face[1] - drop, face[2] - sx * side],
    fov,
  };
};

/** Blend two cameras (t 0…1), for push-ins and drifts. */
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * t, a.pos[1] + (b.pos[1] - a.pos[1]) * t, a.pos[2] + (b.pos[2] - a.pos[2]) * t],
  target: [a.target[0] + (b.target[0] - a.target[0]) * t, a.target[1] + (b.target[1] - a.target[1]) * t, a.target[2] + (b.target[2] - a.target[2]) * t],
  fov: a.fov + (b.fov - a.fov) * t,
  roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * t,
});

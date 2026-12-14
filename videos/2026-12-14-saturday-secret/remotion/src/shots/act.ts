// Acting helpers shared by the shots: a living pose (breath, blinks, lip sync, small head moves while talking) and a
// walk cycle. Pure functions of the frame.
import {pose, type Pose} from '../chars/Person';
import {blink, breathe, noise} from '../anim';
import {mouthOf, talking, type BeatT, type Speaker} from '../timeline';

/** A pose that breathes, blinks, lip-syncs `who`'s lines in beat `b` and nods a little while talking. `f` drives the
 *  breath, blinks and small head moves; `lf`, the frame within beat `b` (default `f`), drives the lip sync. A shot
 *  that keeps a character's breath running across cuts passes the film's frame as `f` and its own frame as `lf`. */
export const live = (f: number, seed: string, o: Partial<Pose>, b?: BeatT, who?: Speaker, lf: number = f): Pose => {
  const t = b && who ? talking(b, lf, who) : 0;
  const m = b && who ? mouthOf(b, lf, who) : 0;
  return pose({
    ...o,
    squash: (o.squash ?? 1) * breathe(f, seed),
    blink: Math.max(o.blink ?? 0, blink(f, seed)),
    mouth: Math.max(o.mouth ?? 0, m),
    headPitch: (o.headPitch ?? 0) + t * 0.05 * Math.sin(f / 4.1) + noise(`${seed}p`, f / 45) * 0.018,
    headYaw: (o.headYaw ?? 0) + noise(`${seed}y`, f / 50) * 0.03,
    headRoll: (o.headRoll ?? 0) + t * 0.03 * Math.sin(f / 6.3 + 1),
  });
};

/** Leg swing, body bob and arm swing for a walk at phase `ph` (radians; one step per π). */
export const stride = (ph: number, amt = 1) => {
  const s = Math.sin(ph);
  return {legL: s * 0.5 * amt, legR: -s * 0.5 * amt, bob: Math.abs(Math.cos(ph)) * 0.04 * amt, arm: s * 0.4 * amt};
};

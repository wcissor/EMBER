// Styleframes: pose tests for the student (one frame each).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, pose, SEATED, type Pose} from '../chars/Person';
import {Lights, Stage} from '../three/Stage';
import {closeUp, faceOf} from '../three/frame';
import {OFFICE_BG, OFFICE_LIGHT, Office, SON_AT} from '../sets/Office';
import {useFontsReady} from '../fonts';

const son = (o: Partial<Pose>) => pose({...SEATED, x: SON_AT[0], y: SON_AT[1], z: SON_AT[2], rotY: Math.PI, ...o});
const SF = faceOf(SON_AT[0], SON_AT[1], SON_AT[2]);
type A3 = [number, number, number];

const BEHIND = {shR: [-2.719, -1.035, 0.766] as A3, elR: -0.848, shL: [-2.719, 1.035, -0.766] as A3, elL: -0.848, lean: -0.2, headPitch: -0.12};
const VARIANTS: Partial<Pose>[] = [
  {...BEHIND, lids: 0.8, lidTilt: 0.2, smirk: 0.5, browL: -0.05, browR: 0.7, headRoll: 0.08},
  {...BEHIND, lids: 1.0, lidTilt: 0.35, smirk: 0.7, browL: 0, browR: 0.5, headRoll: -0.06},
  {...BEHIND, lids: 0.6, lidTilt: 0.0, smirk: 0.4, browL: 0.4, browR: 0.4},
  {...BEHIND, blink: 0.5, lids: 0, smirk: 0.5, browL: -0.05, browR: 0.7},
];

export const Test: React.FC = () => {
  const ready = useFontsReady();
  const f = useCurrentFrame();
  if (!ready) return null;
  const p = son({smile: 0.95, ...VARIANTS[f]});
  return (
    <AbsoluteFill>
      <Stage cam={closeUp(SF, Math.PI + 0.3, {dist: 2.0, fov: 28, drop: 0.2})} bg={OFFICE_BG} exposure={1.1}>
        <Lights l={OFFICE_LIGHT} />
        <Office />
        <Person look="son" pose={p} />
      </Stage>
    </AbsoluteFill>
  );
};

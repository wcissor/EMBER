// Styleframe test: one frame per set-up (apartment close-up, son and mum on the beach, the boulevard wide).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, pose, upright} from '../chars/Person';
import {Newspaper, TeaGlass, TrashBag} from '../three/props';
import {Lights, Stage} from '../three/Stage';
import {closeUp, faceOf} from '../three/frame';
import {APT_BG, APT_LIGHT, Apartment} from '../sets/Apartment';
import {Litter, SEA_FOG, SEA_LIGHT, SEA_SKY, Seaside} from '../sets/Seaside';
import {ensureFonts} from '../fonts';

export const Test: React.FC = () => {
  ensureFonts();
  const f = useCurrentFrame();
  if (f === 0) {
    const mum = pose({x: -0.2, y: -0.12, z: -1.08, shL: [-0.5, 0, -0.18], shR: [-0.95, 0, 0.12], elL: -1.15, elR: -1.0, browL: -0.55, browR: -0.35, blink: 0.3, smile: -0.2, headPitch: 0.05, headRoll: -0.05});
    return (
      <AbsoluteFill>
        <Stage cam={closeUp(faceOf(-0.2, -0.12, -1.08, 0.95), 0.08)} bg={APT_BG} exposure={1.15}>
          <Lights l={APT_LIGHT} />
          <Apartment />
          <Person look="mum" scale={0.95} pose={mum} holdR={<TeaGlass p={[0, -0.04, 0.05]} r={upright(mum, 'R')} saucer={false} s={0.9} />} />
        </Stage>
      </AbsoluteFill>
    );
  }
  if (f === 1) {
    const son = pose({z: -1.2, mouth: 0.5, smile: 0.4, browL: 0.5, browR: 0.6, shR: [-0.6, 0, 0.35], elR: -0.8, headYaw: -0.1});
    return (
      <AbsoluteFill>
        <Stage cam={closeUp(faceOf(0, 0, -1.2), 0.12, {dy: -0.2})} bg={SEA_SKY} fog={SEA_FOG}>
          <Lights l={SEA_LIGHT} />
          <Seaside frame={f} />
          <Litter area={[-2, 2.5, -2.6, 0]} n={10} seed="t1" />
          <Person look="son" pose={son} backpack gloves holdR={<TrashBag p={[0, -0.12, 0.02]} r={upright(son, 'R')} fill={0.5} />} />
          <Person look="volA" pose={pose({x: -3.2, z: -2.8, rotY: 0.6, lean: 0.5, shL: [-1, 0, -0.1], shR: [-1, 0, 0.1]})} gloves />
          <Person look="volB" pose={pose({x: 3.6, z: -3.3, rotY: -0.8, lean: 0.35})} gloves scale={0.95} />
        </Stage>
      </AbsoluteFill>
    );
  }
  if (f === 2) {
    const mum = pose({x: 0.1, z: 0.6, rotY: Math.PI, mouth: 0.35, browL: 0.9, browR: 0.9, shL: [-1.15, 0, -0.25], shR: [-1.15, 0, 0.25], elL: -0.75, elR: -0.75});
    return (
      <AbsoluteFill>
        <Stage cam={closeUp(faceOf(0.1, 0, 0.6, 0.95), Math.PI - 0.1, {dy: -0.15})} bg={SEA_SKY} fog={SEA_FOG}>
          <Lights l={SEA_LIGHT} />
          <Seaside frame={f} />
          <Person look="mum" scale={0.95} pose={mum} sunglasses sunglassesUp holdR={<Newspaper p={[-0.17, 0.02, 0.1]} r={upright(mum, 'R', [-0.15, 0, 0])} holes={false} />} />
        </Stage>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Stage cam={{pos: [-8.5, 3.4, 9.5], target: [0.2, 0.6, -1.2], fov: 34}} bg={SEA_SKY} fog={SEA_FOG}>
        <Lights l={{...SEA_LIGHT, sun: {...SEA_LIGHT.sun, area: 10}}} />
        <Seaside frame={f} />
        <Litter area={[-3, 4, -3.5, 0.5]} n={16} seed="t3" />
        <Person look="son" pose={pose({x: 0.4, z: -1.2, rotY: 0.4, legL: -0.4, legR: 0.4})} backpack />
        <Person look="mum" scale={0.95} pose={pose({x: -5.6, y: 1.05, z: 4.9, rotY: 2.4, headYaw: 0.3})} sunglasses />
      </Stage>
    </AbsoluteFill>
  );
};

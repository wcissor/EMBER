// The 3D stage: a ThreeCanvas the size of the frame, neutral tone mapping, soft shadows and a camera that is set from
// plain numbers every frame (so shots can keyframe it).
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {H, W} from '../config';

export type V3 = [number, number, number];
export type Cam = {pos: V3; target: V3; fov: number; roll?: number};

const CameraRig: React.FC<{cam: Cam}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => {
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 400;
    camera.position.set(...cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(...cam.target);
    if (cam.roll) camera.rotateZ(cam.roll);
    camera.updateProjectionMatrix();
  });
  return null;
};

const Renderer: React.FC<{exposure: number}> = ({exposure}) => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
  });
  return null;
};

export type Light = {
  sun: {pos: V3; target?: V3; color: string; intensity: number; area: number; far?: number};
  hemi: {sky: string; ground: string; intensity: number};
  rim?: {pos: V3; color: string; intensity: number};
  fill?: {pos: V3; color: string; intensity: number};
};

/** Key light with a tight soft shadow, a hemisphere fill, an optional rim and front fill. */
export const Lights: React.FC<{l: Light}> = ({l}) => {
  const target = React.useMemo(() => new THREE.Object3D(), []);
  const t = l.sun.target ?? [0, 0, 0];
  target.position.set(t[0], t[1], t[2]);
  const a = l.sun.area;
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={l.sun.pos}
        color={l.sun.color}
        intensity={l.sun.intensity}
        target={target}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={5}
        shadow-camera-left={-a}
        shadow-camera-right={a}
        shadow-camera-top={a}
        shadow-camera-bottom={-a}
        shadow-camera-near={0.5}
        shadow-camera-far={l.sun.far ?? 40}
      />
      <hemisphereLight args={[l.hemi.sky, l.hemi.ground, l.hemi.intensity]} />
      {l.rim ? <directionalLight position={l.rim.pos} color={l.rim.color} intensity={l.rim.intensity} /> : null}
      {l.fill ? <directionalLight position={l.fill.pos} color={l.fill.color} intensity={l.fill.intensity} /> : null}
    </>
  );
};

export const Stage: React.FC<{
  cam: Cam;
  bg: string;
  fog?: {color: string; near: number; far: number};
  exposure?: number;
  children: React.ReactNode;
}> = ({cam, bg, fog, exposure = 1, children}) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows
    flat
    gl={{antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance'}}
    camera={{fov: cam.fov, near: 0.05, far: 400, position: cam.pos}}
    style={{position: 'absolute', left: 0, top: 0}}
  >
    <color attach="background" args={[bg]} />
    {fog ? <fog attach="fog" args={[fog.color, fog.near, fog.far]} /> : null}
    <Renderer exposure={exposure} />
    <CameraRig cam={cam} />
    {children}
  </ThreeCanvas>
);

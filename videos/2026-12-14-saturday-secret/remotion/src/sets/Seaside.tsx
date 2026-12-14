// The seaside boulevard on an overcast December morning: grey-teal Caspian, a pebble beach with litter, the
// promenade wall with stone balusters, iron lamps, evergreen trees and low buildings behind. Volunteers in orange
// vests work further along the beach.
// World: beach y = 0 from the waterline z = −4.5 to the promenade wall z = 3.6; promenade top y = 1.05.
import React from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {M, mat, plane, rbox, sphere, texMat} from '../three/toy';
import {Balustrade, Bench, Bottle, Can, Instances, LampPost, Tree, TrashBag, Wrapper} from '../three/props';
import type {Light, V3} from '../three/Stage';

export const SEA_LIGHT: Light = {
  sun: {pos: [-5, 9, -4], target: [0, 0.8, 0.5], color: '#F4F2EC', intensity: 1.55, area: 5, far: 30},
  hemi: {sky: '#DCE4E8', ground: '#A28E74', intensity: 1.35},
  fill: {pos: [1, 3, 8], color: '#F2F4F6', intensity: 0.45},
};
export const SEA_SKY = '#C9D4D9';
export const SEA_FOG = {color: '#C9D4D9', near: 16, far: 95};

const drawSky = (c: CanvasRenderingContext2D) => {
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#93A6B2');
  g.addColorStop(0.55, '#B9C7CE');
  g.addColorStop(1, '#D3DCDF');
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 512);
  // soft cloud banks
  for (let i = 0; i < 26; i++) {
    const x = random(`cl-x${i}`) * 1024;
    const y = 60 + random(`cl-y${i}`) * 300;
    const rx = 120 + random(`cl-r${i}`) * 200;
    const rg = c.createRadialGradient(x, y, 0, x, y, rx);
    rg.addColorStop(0, 'rgba(232,236,238,0.45)');
    rg.addColorStop(1, 'rgba(232,236,238,0)');
    c.fillStyle = rg;
    c.beginPath();
    c.ellipse(x, y, rx, rx * 0.38, 0, 0, Math.PI * 2);
    c.fill();
  }
};

const drawSea = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#6B9195';
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i++) {
    const x = random(`sw-x${i}`) * 512;
    const y = random(`sw-y${i}`) * 512;
    const w = 18 + random(`sw-w${i}`) * 60;
    c.fillStyle = random(`sw-c${i}`) > 0.5 ? 'rgba(170,198,200,0.45)' : 'rgba(70,108,114,0.5)';
    c.fillRect(x, y, w, 3);
  }
};

const drawSand = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#BBA98C';
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = random(`sd-x${i}`) * 512;
    const y = random(`sd-y${i}`) * 512;
    const r = 2 + random(`sd-r${i}`) * 7;
    const v = random(`sd-v${i}`);
    c.fillStyle = v < 0.33 ? '#A89577' : v < 0.66 ? '#C9B99E' : '#9C8A6E';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.75, random(`sd-a${i}`) * 3, 0, Math.PI * 2);
    c.fill();
  }
};

const drawTiles = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#B8AD9A';
  c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 128) {
      const off = (y / 64) % 2 ? 64 : 0;
      c.fillStyle = random(`tl-${x}-${y}`) > 0.5 ? '#C5BBA8' : '#BDB29F';
      c.fillRect(x + off + 2, y + 2, 124, 60);
      c.fillRect(x + off - 128 + 2, y + 2, 124, 60);
    }
  }
};

const drawWall = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#C9BBA2';
  c.fillRect(0, 0, 256, 128);
  c.strokeStyle = '#B0A188';
  c.lineWidth = 3;
  for (let y = 0; y <= 128; y += 32) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(256, y);
    c.stroke();
    for (let x = (y / 32) % 2 ? 32 : 0; x < 256; x += 64) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + 32);
      c.stroke();
    }
  }
};

const repeat = (m: THREE.Material, u: number, v: number) => {
  const sm = m as THREE.MeshStandardMaterial;
  if (sm.map) {
    sm.map.wrapS = sm.map.wrapT = THREE.RepeatWrapping;
    sm.map.repeat.set(u, v);
  }
  return m;
};

/** Low city blocks behind the promenade, muted by distance. */
const Buildings: React.FC = () => {
  const cols = ['#D8CBB3', '#CDBB9C', '#E1D7C4', '#C4B596', '#D3C6AE'];
  const blocks = React.useMemo(
    () =>
      Array.from({length: 18}, (_, i) => ({
        x: -60 + i * 7 + random(`bx${i}`) * 2,
        w: 4 + random(`bw${i}`) * 2.5,
        h: 4 + random(`bh${i}`) * 6,
        d: 4,
        z: 48 + random(`bz${i}`) * 10,
        c: cols[i % cols.length],
      })),
    [],
  );
  return (
    <group>
      {blocks.map((b, i) => (
        <group key={i} position={[b.x, 1.05, b.z]}>
          <M geo={rbox(b.w, b.h, b.d, 0.2)} m={mat(b.c, {rough: 0.9})} p={[0, b.h / 2, 0]} cast={false} />
          <M geo={rbox(b.w + 0.3, 0.4, b.d + 0.3, 0.1)} m={mat('#9C5B44', {rough: 0.9})} p={[0, b.h + 0.2, 0]} cast={false} />
          {Array.from({length: Math.floor(b.h / 1.6)}, (_, r) => (
            <M key={r} geo={rbox(b.w * 0.86, 0.5, 0.05, 0.04)} m={mat('#7D8C96', {rough: 0.4})} p={[0, 1.2 + r * 1.6, -b.d / 2 - 0.01]} cast={false} />
          ))}
        </group>
      ))}
    </group>
  );
};

/** A volunteer's litter in the sand: bottles, cans, wrappers (seeded positions). */
export const Litter: React.FC<{area: [number, number, number, number]; n: number; seed: string; hide?: number[]}> = ({area, n, seed, hide = []}) => {
  const [x0, x1, z0, z1] = area;
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        if (hide.includes(i)) return null;
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0);
        const z = z0 + random(`${seed}z${i}`) * (z1 - z0);
        const a = random(`${seed}a${i}`) * 6.28;
        const k = i % 4;
        if (k === 0) return <Bottle key={i} p={[x, 0.05, z]} r={[Math.PI / 2, a, 0]} />;
        if (k === 1) return <Can key={i} p={[x, 0.045, z]} r={[Math.PI / 2, 0, a]} color={i % 3 ? '#C2272D' : '#2F7D4F'} />;
        if (k === 2) return <Wrapper key={i} p={[x, 0.015, z]} r={[0, a, 0.1]} color={i % 3 ? '#F2F2EE' : '#F0B429'} />;
        return <Wrapper key={i} p={[x, 0.015, z]} r={[0, a, -0.08]} color="#D64545" />;
      })}
    </group>
  );
};

export const Seaside: React.FC<{frame: number; showBags?: boolean}> = ({frame, showBags = true}) => {
  const sky = React.useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    drawSky(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map: t, fog: false, toneMapped: false});
  }, []);
  const sea = repeat(texMat('sea', 512, 512, drawSea, {rough: 0.32}), 30, 18);
  const sand = repeat(texMat('sand', 512, 512, drawSand, {rough: 0.95}), 14, 4);
  const tiles = repeat(texMat('tiles', 256, 256, drawTiles, {rough: 0.85}), 30, 3);
  const wall = repeat(texMat('seawall', 256, 128, drawWall, {rough: 0.9}), 40, 1);
  const foamX = Math.sin(frame / 38) * 0.18;
  const foamZ = Math.sin(frame / 38) * 0.12;
  const lamps = [-21, -14, -7, 0, 7, 14, 21];
  const trees = [-17.5, -10.5, -3.5, 3.5, 10.5, 17.5];
  const benches = [-10.5, 3.5];
  return (
    <group>
      {/* sky (unlit, no fog) far behind both directions */}
      <mesh geometry={plane(420, 150)} material={sky} position={[0, 40, -150]} />
      <mesh geometry={plane(420, 150)} material={sky} position={[0, 40, 150]} rotation={[0, Math.PI, 0]} />
      {/* sea */}
      <mesh geometry={plane(420, 150)} material={sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -79]} receiveShadow />
      {/* waterline foam (gently breathing) */}
      <M geo={rbox(140, 0.02, 0.22, 0.01)} m={mat('#EEF3F2', {rough: 0.6})} p={[foamX, -0.005, -4.5 + foamZ]} cast={false} />
      <M geo={rbox(140, 0.015, 0.5, 0.01)} m={mat('#8FB1B2', {rough: 0.4, opacity: 0.6})} p={[-foamX, -0.01, -4.1 + foamZ]} cast={false} />
      {/* beach */}
      <mesh geometry={plane(140, 8.2)} material={sand} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow />
      {/* promenade wall, walk and balustrade */}
      <mesh geometry={plane(140, 1.05)} material={wall} position={[0, 0.525, 3.6]} rotation={[0, Math.PI, 0]} receiveShadow />
      <mesh geometry={plane(140, 1.05)} material={wall} position={[0, 0.525, 3.6]} receiveShadow />
      <mesh geometry={plane(140, 22)} material={tiles} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.05, 14.6]} receiveShadow />
      <Balustrade x0={-30} x1={30} y={1.05} z={3.75} />
      {/* steps down to the beach */}
      {Array.from({length: 5}, (_, i) => (
        <M key={i} geo={rbox(2.2, 0.21, 0.36, 0.03)} m={mat('#CDBFA6', {rough: 0.9})} p={[-6.2, 0.105 + i * 0.21, 3.42 - (4 - i) * 0.36]} />
      ))}
      {lamps.map((x) => (
        <LampPost key={x} p={[x, 1.05, 4.6]} s={0.9} />
      ))}
      {trees.map((x, i) => (
        <Tree key={x} p={[x, 1.05, 7.2 + (i % 2) * 1.2]} s={1.25 + (i % 3) * 0.15} color={i % 2 ? '#3E6B4C' : '#47774F'} />
      ))}
      {benches.map((x) => (
        <Bench key={x} p={[x, 1.05, 5.4]} r={[0, Math.PI, 0]} />
      ))}
      <Buildings />
      {/* collected bags further along the beach */}
      {showBags ? (
        <group>
          <TrashBag p={[-4.6, 0.52, -1.9]} fill={1} />
          <TrashBag p={[-4.15, 0.5, -2.2]} fill={0.9} r={[0, 0.6, 0.06]} />
          <TrashBag p={[5.4, 0.52, -2.6]} fill={1} />
        </group>
      ) : null}
      {/* pebble scatter near the waterline */}
      <Instances
        geo={sphere(0.06, 10, 8)}
        m={mat('#8D8170', {rough: 0.8})}
        items={React.useMemo(
          () =>
            Array.from({length: 120}, (_, i) => ({
              p: [-14 + random(`pb-x${i}`) * 28, 0.01, -4.2 + random(`pb-z${i}`) * 2.6] as V3,
              s: [1 + random(`pb-s${i}`) * 0.8, 0.45, 0.8 + random(`pb-t${i}`) * 0.6] as V3,
            })),
          [],
        )}
        cast={false}
      />
    </group>
  );
};

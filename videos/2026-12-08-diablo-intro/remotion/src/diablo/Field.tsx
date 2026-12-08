// The warm field: stone base and four soft lights that breathe on an 8 s period (so the idle loop is seamless), fixed to
// the frame like studio light; and the lab grid (1 px at 3 % ink, 48 px apart), the floor the camera moves over.
// Glass samples both, so it always has something to bend.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, rgba} from './theme';
import {GRID} from './layout';
import {wave} from './motion';
import {H, W} from './config';

export const atmosphere = (f: number) => {
  const P = 240;
  const cream = {x: 1010 + 40 * wave(f, P, 0.3), y: 70 + 30 * wave(f, P, 0.8), rx: 1150, ry: 470};
  const peach = {x: 470 + 70 * wave(f, P), y: 330 + 45 * wave(f, P, 0.25), rx: 980 * (1 + 0.04 * wave(f, P, 0.1)), ry: 700};
  const rose = {x: 1500 + 55 * wave(f, P, 0.5), y: 720 + 50 * wave(f, P, 0.75), rx: 900, ry: 680 * (1 + 0.05 * wave(f, P, 0.6))};
  const deep = {x: 1840 + 30 * wave(f, P, 0.1), y: 1090, rx: 760, ry: 560};
  return [
    `radial-gradient(${cream.rx}px ${cream.ry}px at ${cream.x}px ${cream.y}px, ${rgba(C.creamLight, 0.95)}, ${rgba(C.creamLight, 0)} 70%)`,
    `radial-gradient(${peach.rx}px ${peach.ry}px at ${peach.x}px ${peach.y}px, ${rgba(C.peach, 0.78)}, ${rgba(C.peach, 0)} 70%)`,
    `radial-gradient(${rose.rx}px ${rose.ry}px at ${rose.x}px ${rose.y}px, ${rgba(C.rose, 0.72)}, ${rgba(C.rose, 0)} 70%)`,
    `radial-gradient(${deep.rx}px ${deep.ry}px at ${deep.x}px ${deep.y}px, ${rgba(C.maroon, 0.11)}, ${rgba(C.maroon, 0)} 70%)`,
  ].join(', ');
};

export const gridImage = (alpha: number) =>
  `repeating-linear-gradient(180deg, rgba(12,10,9,${alpha}) 0 1px, transparent 1px ${GRID.step}px), ` +
  `repeating-linear-gradient(90deg, rgba(12,10,9,${alpha}) 0 1px, transparent 1px ${GRID.step}px)`;

/** The grid as the world's floor: it extends GRID.pad px past the frame on every side; lines at ox + 48k, oy + 48k. */
export const worldGridStyle = (alpha: number): React.CSSProperties => ({
  position: 'absolute',
  left: -GRID.pad,
  top: -GRID.pad,
  width: W + 2 * GRID.pad,
  height: H + 2 * GRID.pad,
  backgroundImage: gridImage(alpha),
  backgroundPosition: `${GRID.ox + GRID.pad}px ${GRID.oy + GRID.pad}px`,
});

/** One frame's worth of the grid at the world origin (for the refraction copy inside world glass). */
export const gridLayer = (alpha: number): React.CSSProperties => ({
  position: 'absolute',
  width: W,
  height: H,
  backgroundImage: gridImage(alpha),
  backgroundPosition: `${GRID.ox}px ${GRID.oy}px`,
});

/** The light: stone and the four soft lights, fixed to the frame. */
export const Atmosphere: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C.stone}}>
    <AbsoluteFill style={{backgroundImage: atmosphere(f)}} />
  </AbsoluteFill>
);

/** The floor: drawn inside the world camera, so it moves with every push, tilt and pan. */
export const WorldGrid: React.FC<{grid?: number}> = ({grid = 1}) => (grid > 0 ? <div style={worldGridStyle(GRID.alpha * grid)} /> : null);

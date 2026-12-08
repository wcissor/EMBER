// The warm field: stone base, four soft lights that breathe on an 8 s period (so the idle loop is seamless),
// and the lab grid (1 px at 3 % ink, 48 px apart). Glass samples this, so it must have something to bend.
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

export const gridLayer = (alpha: number): React.CSSProperties => ({
  position: 'absolute',
  width: W,
  height: H,
  backgroundImage: gridImage(alpha),
  backgroundPosition: `${GRID.ox}px ${GRID.oy}px`,
});

export const Field: React.FC<{f: number; grid?: number}> = ({f, grid = 1}) => (
  <AbsoluteFill style={{background: C.stone}}>
    <AbsoluteFill style={{backgroundImage: atmosphere(f)}} />
    {grid > 0 ? <div style={{...gridLayer(GRID.alpha * grid), left: 0, top: 0}} /> : null}
  </AbsoluteFill>
);

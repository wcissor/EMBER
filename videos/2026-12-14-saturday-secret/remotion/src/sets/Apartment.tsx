// A Baku flat on a Saturday morning: beige wallpaper over a teal dado, a red wall carpet with buta motifs, the
// kitchen table with an armudu glass of tea and jam, a wall clock at 08:00 and the front door.
// World: floor y = 0, back wall z = −2.2, left wall (window) x = −3.2, door centred x = 2.1. The table stands in front of
// the door (centre x 1.5) so whoever sits at it has the door over their shoulder; the clock hangs between carpet and door.
import React from 'react';
import * as THREE from 'three';
import {M, cylinder, disc, mat, plane, rbox, sphere, texMat} from '../three/toy';
import {TeaGlass} from '../three/props';
import type {Light, V3} from '../three/Stage';

export const APT_LIGHT: Light = {
  sun: {pos: [-6.5, 5.2, 1.2], target: [0, 1, -1], color: '#FFE2B6', intensity: 2.4, area: 4.2, far: 20},
  hemi: {sky: '#FFF1DE', ground: '#7C5642', intensity: 0.95},
  rim: {pos: [3, 4, -6], color: '#CFE0FF', intensity: 0.55},
  fill: {pos: [1, 2.2, 6], color: '#FFF6EA', intensity: 0.4},
};
export const APT_BG = '#2A211C';

const buta = (c: CanvasRenderingContext2D, x: number, y: number, s: number, rot: number, fill: string, line: string) => {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(0, 30);
  c.bezierCurveTo(-26, 30, -30, 2, -14, -14);
  c.bezierCurveTo(-4, -24, 6, -34, 2, -46);
  c.bezierCurveTo(20, -34, 26, -8, 22, 8);
  c.bezierCurveTo(18, 22, 10, 30, 0, 30);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = line;
  c.stroke();
  c.beginPath();
  c.arc(2, 8, 8, 0, Math.PI * 2);
  c.fillStyle = line;
  c.fill();
  c.restore();
};

const drawCarpet = (c: CanvasRenderingContext2D) => {
  const w = 1024;
  const h = 680;
  c.fillStyle = '#1F2B4D';
  c.fillRect(0, 0, w, h);
  // outer border motifs
  c.fillStyle = '#E9D9B5';
  for (let x = 30; x < w - 20; x += 46) {
    c.beginPath();
    c.moveTo(x, 34);
    c.lineTo(x + 14, 20);
    c.lineTo(x + 28, 34);
    c.lineTo(x + 14, 48);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(x, h - 34);
    c.lineTo(x + 14, h - 48);
    c.lineTo(x + 28, h - 34);
    c.lineTo(x + 14, h - 20);
    c.closePath();
    c.fill();
  }
  for (let y = 70; y < h - 60; y += 46) {
    [24, w - 52].forEach((x) => {
      c.beginPath();
      c.moveTo(x + 14, y);
      c.lineTo(x + 28, y + 14);
      c.lineTo(x + 14, y + 28);
      c.lineTo(x, y + 14);
      c.closePath();
      c.fill();
    });
  }
  // guard stripes and red field
  c.fillStyle = '#C9A24E';
  c.fillRect(66, 66, w - 132, h - 132);
  c.fillStyle = '#8E1B22';
  c.fillRect(78, 78, w - 156, h - 156);
  // central stepped medallion
  const cx = w / 2;
  const cy = h / 2;
  const diamond = (rx: number, ry: number, col: string) => {
    c.beginPath();
    c.moveTo(cx, cy - ry);
    c.lineTo(cx + rx * 0.35, cy - ry * 0.65);
    c.lineTo(cx + rx, cy);
    c.lineTo(cx + rx * 0.35, cy + ry * 0.65);
    c.lineTo(cx, cy + ry);
    c.lineTo(cx - rx * 0.35, cy + ry * 0.65);
    c.lineTo(cx - rx, cy);
    c.lineTo(cx - rx * 0.35, cy - ry * 0.65);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  };
  diamond(300, 210, '#1F2B4D');
  diamond(270, 186, '#E9D9B5');
  diamond(244, 166, '#2E6F6A');
  diamond(160, 110, '#8E1B22');
  diamond(70, 50, '#E9D9B5');
  buta(c, cx - 120, cy + 8, 1.4, -0.4, '#E9D9B5', '#1F2B4D');
  buta(c, cx + 120, cy + 8, 1.4, 0.4, '#E9D9B5', '#1F2B4D');
  // corner spandrels
  [[78, 78, 1, 1], [w - 78, 78, -1, 1], [78, h - 78, 1, -1], [w - 78, h - 78, -1, -1]].forEach(([x, y, sx, sy]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + sx * 190, y);
    c.lineTo(x, y + sy * 140);
    c.closePath();
    c.fillStyle = '#1F2B4D';
    c.fill();
  });
  // butas scattered in the field
  const spots: [number, number, number][] = [[200, 170, 0.3], [820, 170, -0.3], [200, 510, -0.2], [820, 510, 0.2], [140, 340, 0.6], [884, 340, -0.6], [360, 120, 0], [664, 120, 0], [360, 560, 3.14], [664, 560, 3.14]];
  spots.forEach(([x, y, r], i) => buta(c, x, y, 0.9, r, i % 2 ? '#C9A24E' : '#E9D9B5', '#1F2B4D'));
};

const drawWallpaper = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#E8DCC6';
  c.fillRect(0, 0, 256, 256);
  c.strokeStyle = '#DCCCB0';
  c.lineWidth = 3;
  for (let i = -256; i < 512; i += 64) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + 256, 256);
    c.stroke();
    c.beginPath();
    c.moveTo(i + 256, 0);
    c.lineTo(i, 256);
    c.stroke();
  }
  c.fillStyle = '#D6C3A2';
  for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) c.fillRect(x + 30, y - 2, 4, 4);
};

/** Wallpaper for one piece of the back wall, the pattern pinned to the wall itself (0.9 m tiles counted from x 0,
 *  y 0), so the pieces around the door meet without a seam. */
const TILE = 0.9;
const WALL_TOP = 4.0; // high enough that no shot sees past the top of the wall
const wallPaper = (x0: number, y0: number, w: number, h: number) => {
  const m = texMat(`wallpaper:${x0}:${y0}:${w}:${h}`, 256, 256, drawWallpaper, {rough: 0.9}) as THREE.MeshStandardMaterial;
  if (m.map) {
    m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping;
    m.map.repeat.set(w / TILE, h / TILE);
    m.map.offset.set(x0 / TILE, y0 / TILE);
  }
  return m;
};
/** The back wall's papered pieces around the door (opening x 1.62–2.58, y 0–2.12): [left x, bottom y, width, height]. */
const WALL: [number, number, number, number][] = [
  [-4.0, 0.9, 5.62, WALL_TOP - 0.9],
  [2.58, 0.9, 1.42, WALL_TOP - 0.9],
  [1.62, 2.12, 0.96, WALL_TOP - 2.12],
];

const drawParquet = (c: CanvasRenderingContext2D) => {
  const cols = ['#9B6B45', '#8E603D', '#A47450', '#94653F'];
  for (let y = 0; y < 512; y += 32) {
    for (let x = 0; x < 512; x += 128) {
      const off = (y / 32) % 2 ? 64 : 0;
      c.fillStyle = cols[((x + off) / 64 + y / 32) % cols.length | 0];
      c.fillRect(x + off - 128, y, 126, 30);
      c.fillRect(x + off, y, 126, 30);
    }
  }
};

const drawClock = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#FBFAF6';
  c.beginPath();
  c.arc(128, 128, 126, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#20232A';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 92 : 102;
    c.save();
    c.translate(128 + Math.sin(a) * ((r0 + 114) / 2), 128 - Math.cos(a) * ((r0 + 114) / 2));
    c.rotate(a);
    c.fillRect(-(i % 3 === 0 ? 6 : 3), -(114 - r0) / 2, i % 3 === 0 ? 12 : 6, 114 - r0);
    c.restore();
  }
};

/** A woven cream tablecloth: a fine diamond lattice with small red and navy knots. */
const drawCloth = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#EFE3CC';
  c.fillRect(0, 0, 128, 128);
  c.strokeStyle = '#DCCBAB';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, 64);
  c.lineTo(64, 0);
  c.lineTo(128, 64);
  c.lineTo(64, 128);
  c.closePath();
  c.stroke();
  c.fillStyle = '#B7323A';
  c.beginPath();
  c.arc(64, 64, 7, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#2B3A66';
  for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) {
    c.beginPath();
    c.arc(x, y, 6, 0, Math.PI * 2);
    c.fill();
  }
};

/** Wall clock showing hh:mm with 3D hands (minute hand can tick). */
export const WallClock: React.FC<{p: V3; minutes?: number; s?: number}> = ({p, minutes = 8 * 60, s = 1}) => {
  const face = texMat('clockface', 256, 256, drawClock, {rough: 0.4});
  const hA = ((minutes / 60) % 12) / 12 * Math.PI * 2;
  const mA = (minutes % 60) / 60 * Math.PI * 2;
  const ink = mat('#20232A', {rough: 0.4});
  return (
    <group position={p} scale={s}>
      <M geo={cylinder(0.27, 0.27, 0.06, 40)} m={mat('#B8872E', {rough: 0.35, metal: 0.5})} r={[Math.PI / 2, 0, 0]} />
      <mesh geometry={disc(0.24)} material={face} position={[0, 0, 0.032]} />
      <group position={[0, 0, 0.04]} rotation={[0, 0, -hA]}>
        <M geo={rbox(0.03, 0.15, 0.01, 0.01)} m={ink} p={[0, 0.06, 0]} cast={false} />
      </group>
      <group position={[0, 0, 0.048]} rotation={[0, 0, -mA]}>
        <M geo={rbox(0.02, 0.21, 0.01, 0.008)} m={ink} p={[0, 0.09, 0]} cast={false} />
      </group>
      <M geo={sphere(0.018, 10, 8)} m={mat('#B8872E', {metal: 0.5, rough: 0.3})} p={[0, 0, 0.056]} cast={false} />
    </group>
  );
};

export const Apartment: React.FC<{doorOpen?: number; clockMinutes?: number; hallBack?: boolean}> = ({doorOpen = 0, clockMinutes = 480, hallBack = true}) => {
  const paperSide = texMat('wallpaperSide', 256, 256, drawWallpaper, {rough: 0.9}) as THREE.MeshStandardMaterial;
  if (paperSide.map) {
    paperSide.map.wrapS = paperSide.map.wrapT = THREE.RepeatWrapping;
    paperSide.map.repeat.set(4, 2.6 * (WALL_TOP / 3.2));
  }
  const floor = texMat('parquet', 512, 512, drawParquet, {rough: 0.6}) as THREE.MeshStandardMaterial;
  if (floor.map) {
    floor.map.wrapS = floor.map.wrapT = THREE.RepeatWrapping;
    floor.map.repeat.set(4, 4);
  }
  const carpet = texMat('carpet', 1024, 680, drawCarpet, {rough: 0.95});
  const cloth = texMat('cloth', 128, 128, drawCloth, {rough: 0.92}) as THREE.MeshStandardMaterial;
  if (cloth.map) {
    cloth.map.wrapS = cloth.map.wrapT = THREE.RepeatWrapping;
    cloth.map.repeat.set(9, 3);
  }
  const teal = mat('#3C7A71', {rough: 0.8});
  const trim = mat('#F1E9DA', {rough: 0.6});
  const wood = mat('#94603B', {rough: 0.55});
  const woodDark = mat('#6E4429', {rough: 0.6});
  return (
    <group>
      {/* floor */}
      <mesh geometry={plane(9, 8)} material={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]} receiveShadow />
      {/* back wall in pieces around the door, papered on the room side and dark on the hall side */}
      {WALL.map(([x0, y0, w, h]) => (
        <mesh key={`p${x0}${y0}`} geometry={plane(w, h)} material={wallPaper(x0, y0, w, h)} position={[x0 + w / 2, y0 + h / 2, -2.2]} receiveShadow />
      ))}
      {[...WALL.map(([x0, y0, w, h]) => [x0 + w / 2, y0 + h / 2, w, h]), [-1.19, 0.45, 5.62, 0.9], [3.29, 0.45, 1.42, 0.9]].map(([x, y, w, h]) => (
        <mesh key={`${x}${y}`} geometry={plane(w, h)} material={mat('#4C3D33', {rough: 1})} position={[x, y, -2.23]} rotation={[0, Math.PI, 0]} />
      ))}
      <M geo={rbox(5.62, 0.9, 0.04, 0.01)} m={teal} p={[-1.19, 0.45, -2.19]} cast={false} />
      <M geo={rbox(1.42, 0.9, 0.04, 0.01)} m={teal} p={[3.29, 0.45, -2.19]} cast={false} />
      <M geo={rbox(5.62, 0.06, 0.06, 0.02)} m={trim} p={[-1.19, 0.92, -2.17]} cast={false} />
      <M geo={rbox(1.42, 0.06, 0.06, 0.02)} m={trim} p={[3.29, 0.92, -2.17]} cast={false} />
      {/* left wall with window */}
      <mesh geometry={plane(6, WALL_TOP)} material={paperSide} position={[-3.2, WALL_TOP / 2, 0.8]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
      <M geo={rbox(0.04, 0.9, 6, 0.01)} m={teal} p={[-3.19, 0.45, 0.8]} cast={false} />
      <group position={[-3.17, 1.62, -0.7]}>
        <M geo={rbox(0.08, 1.4, 1.2, 0.02)} m={mat('#DDEBF4', {emissive: '#EAF3FA', emissiveIntensity: 0.9})} cast={false} receive={false} />
        <M geo={rbox(0.12, 1.52, 0.08, 0.02)} m={trim} p={[0.02, 0, -0.62]} />
        <M geo={rbox(0.12, 1.52, 0.08, 0.02)} m={trim} p={[0.02, 0, 0.62]} />
        <M geo={rbox(0.12, 0.08, 1.32, 0.02)} m={trim} p={[0.02, 0.74, 0]} />
        <M geo={rbox(0.2, 0.08, 1.4, 0.02)} m={trim} p={[0.06, -0.74, 0]} />
        <M geo={rbox(0.1, 1.4, 0.05, 0.01)} m={trim} p={[0.03, 0, 0]} />
        <M geo={rbox(0.03, 1.55, 0.5, 0.01)} m={mat('#FFFFFF', {rough: 0.9, opacity: 0.55})} p={[0.12, 0, -0.42]} cast={false} />
        <M geo={rbox(0.03, 1.55, 0.5, 0.01)} m={mat('#FFFFFF', {rough: 0.9, opacity: 0.55})} p={[0.12, 0, 0.42]} cast={false} />
      </group>
      {/* wall carpet with a fringe */}
      <group position={[-0.35, 1.78, -2.17]}>
        <mesh geometry={plane(1.95, 1.3)} material={carpet} receiveShadow />
        <M geo={rbox(1.95, 0.05, 0.03, 0.01)} m={mat('#E9D9B5', {rough: 0.95})} p={[0, -0.675, 0.005]} cast={false} />
        <M geo={rbox(1.95, 0.05, 0.03, 0.01)} m={mat('#E9D9B5', {rough: 0.95})} p={[0, 0.675, 0.005]} cast={false} />
      </group>
      {/* sideboard with a vase */}
      <group position={[-0.35, 0, -2.0]}>
        <M geo={rbox(0.86, 0.82, 0.42, 0.04)} m={wood} p={[0, 0.41, 0]} />
        <M geo={rbox(0.38, 0.6, 0.02, 0.02)} m={woodDark} p={[-0.2, 0.43, 0.215]} cast={false} />
        <M geo={rbox(0.38, 0.6, 0.02, 0.02)} m={woodDark} p={[0.2, 0.43, 0.215]} cast={false} />
        <M geo={sphere(0.11, 18, 14)} m={mat('#2E6F9E', {rough: 0.3})} p={[-0.15, 0.93, 0]} s={[1, 1.2, 1]} />
        <M geo={cylinder(0.04, 0.05, 0.1, 14)} m={mat('#2E6F9E', {rough: 0.3})} p={[-0.15, 1.08, 0]} />
        <M geo={cylinder(0.13, 0.11, 0.05, 20)} m={mat('#F4F0E8', {rough: 0.4})} p={[0.2, 0.845, 0]} />
      </group>
      <WallClock p={[0.95, 2.05, -2.14]} minutes={clockMinutes} s={0.9} />
      {/* door frame, door (hinged on the left) and the dark hall behind */}
      <group position={[2.1, 0, -2.2]}>
        <M geo={rbox(0.1, 2.2, 0.16, 0.02)} m={trim} p={[-0.53, 1.1, 0.03]} />
        <M geo={rbox(0.1, 2.2, 0.16, 0.02)} m={trim} p={[0.53, 1.1, 0.03]} />
        <M geo={rbox(1.16, 0.1, 0.16, 0.02)} m={trim} p={[0, 2.17, 0.03]} />
        {/* the hall: a dim box behind the doorway (its far wall can be left out for a camera in the hall) */}
        {[-1, 1].map((k) => (
          <M key={k} geo={rbox(0.04, 2.4, 1.5, 0.01)} m={mat('#5C4A3E', {rough: 1})} p={[k * 0.62, 1.2, -0.76]} cast={false} />
        ))}
        <M geo={rbox(1.3, 0.04, 1.5, 0.01)} m={mat('#4A3426', {rough: 0.8})} p={[0, -0.01, -0.76]} cast={false} />
        <M geo={rbox(1.3, 0.04, 1.5, 0.01)} m={mat('#3A2E26', {rough: 1})} p={[0, 2.4, -0.76]} cast={false} />
        {hallBack ? <M geo={rbox(1.3, 2.4, 0.04, 0.01)} m={mat('#4C3D33', {rough: 1})} p={[0, 1.2, -1.5]} cast={false} /> : null}
        <group position={[-0.47, 0, 0]} rotation={[0, doorOpen * 1.3, 0]}>
          <group position={[0.47, 1.06, 0]}>
            <M geo={rbox(0.94, 2.1, 0.05, 0.015)} m={mat('#A0704A', {rough: 0.5})} />
            <M geo={rbox(0.62, 0.82, 0.02, 0.02)} m={mat('#8E603D', {rough: 0.5})} p={[0, 0.46, 0.03]} />
            <M geo={rbox(0.62, 0.82, 0.02, 0.02)} m={mat('#8E603D', {rough: 0.5})} p={[0, -0.5, 0.03]} />
            <M geo={sphere(0.04, 12, 10)} m={mat('#D4AF37', {metal: 0.8, rough: 0.25})} p={[0.36, -0.02, 0.06]} />
          </group>
        </group>
      </group>
      {/* kitchen table with a cloth, tea in an armudu glass and jam */}
      <group position={[1.5, 0, -0.45]}>
        <M geo={rbox(1.5, 0.06, 0.92, 0.025)} m={wood} p={[0, 0.55, 0]} />
        {/* a cloth that hangs over the edges (it also hides whoever sits behind the table from the waist down) */}
        <M geo={rbox(1.58, 0.45, 1.0, 0.03)} m={cloth} p={[0, 0.365, 0]} />
        <M geo={rbox(1.6, 0.035, 1.02, 0.012)} m={mat('#B7323A', {rough: 0.85})} p={[0, 0.2, 0]} cast={false} />
        {[[-0.66, -0.38], [0.66, -0.38], [-0.66, 0.38], [0.66, 0.38]].map(([x, z]) => (
          <M key={`${x}${z}`} geo={rbox(0.07, 0.53, 0.07, 0.02)} m={woodDark} p={[x, 0.265, z]} />
        ))}
      </group>
      <M geo={cylinder(0.08, 0.06, 0.05, 20)} m={mat('#F5F2EC', {rough: 0.25, opacity: 0.6})} p={[1.95, 0.617, -0.25]} cast={false} />
      <M geo={cylinder(0.066, 0.05, 0.035, 20)} m={mat('#7A1622', {rough: 0.25})} p={[1.95, 0.612, -0.25]} cast={false} />
      <M geo={cylinder(0.09, 0.07, 0.07, 20)} m={mat('#F4F0E8', {rough: 0.35})} p={[1.08, 0.627, -0.3]} />
      <M geo={sphere(0.035, 10, 8)} m={mat('#FFFFFF', {rough: 0.6})} p={[1.08, 0.68, -0.3]} s={[1.6, 0.8, 1.2]} cast={false} />
      {/* a radiator under the window and a plant in the corner */}
      <group position={[-3.08, 0.45, -0.7]}>
        {Array.from({length: 8}, (_, i) => (
          <M key={i} geo={rbox(0.1, 0.55, 0.08, 0.03)} m={mat('#ECE7DD', {rough: 0.5})} p={[0, 0, -0.35 + i * 0.1]} />
        ))}
      </group>
      <group position={[-2.7, 0, -1.8]}>
        <M geo={cylinder(0.2, 0.15, 0.36, 18)} m={mat('#C4693C', {rough: 0.8})} p={[0, 0.18, 0]} />
        <M geo={sphere(0.38, 16, 12)} m={mat('#4C7A4E', {rough: 0.85})} p={[0, 0.72, 0]} s={[1, 1.2, 1]} />
        <M geo={sphere(0.26, 14, 10)} m={mat('#5A8A58', {rough: 0.85})} p={[0.12, 1.08, 0.05]} />
      </group>
    </group>
  );
};

export {TeaGlass};

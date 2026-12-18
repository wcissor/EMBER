// The admissions office: a warm room with a window over Baku (three flame-shaped towers on the skyline), a bookshelf,
// a framed diploma, the desk between the officer and the student, and a door on the left wall that stands open.
// Also the CV (printed "30 saat" with a blue cut-out zero stuck in the gap) and the zero itself.
// Room: x −2.4…3, z −2.6…2.6, floor y = 0. The officer sits at z −1.35 facing +z, the student at z +0.55 facing −z.
import React from 'react';
import {random} from 'remotion';
import * as THREE from 'three';
import {M, cylinder, disc, mat, plane, rbox, sphere, texMat, torus} from '../three/toy';
import type {Light, V3} from '../three/Stage';

export const OFFICE_BG = '#2A2622';
export const BOSS_AT: V3 = [0, -0.19, -1.35];
export const SON_AT: V3 = [0, -0.19, 0.55];
export const DESK = {top: 0.555, z0: -1.05, z1: -0.15, x0: -0.95, x1: 0.95};
/** The doorway in the left wall (x = −2.4): z from 0.4 to 1.3, 2.1 high; the leaf hangs on the far (z 1.3) jamb. */
export const DOOR = {z0: 0.4, z1: 1.3, h: 2.1, x: -2.4};

export const OFFICE_LIGHT: Light = {
  sun: {pos: [2.4, 4.4, -4.8], target: [0, 0.7, -0.3], color: '#FFF1DE', intensity: 2.5, area: 4.4, far: 14},
  hemi: {sky: '#FBF3E8', ground: '#806752', intensity: 1.15},
  fill: {pos: [-1.6, 2.4, 3.6], color: '#FFE6CC', intensity: 1.0},
  rim: {pos: [-3, 3, -2], color: '#DCE8FF', intensity: 0.35},
};

const FONT = "'Plus Jakarta Sans', sans-serif";

/** An unlit canvas texture (the window's view), cached by key. */
const basicCache = new Map<string, THREE.Material>();
const texBasic = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  let m = basicCache.get(key);
  if (!m) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    m = new THREE.MeshBasicMaterial({map: t, toneMapped: false});
    basicCache.set(key, m);
  }
  return m;
};

// ───────────────────────────── textures ─────────────────────────────
const drawParquet = (c: CanvasRenderingContext2D) => {
  const W = 2048;
  const H = 2048;
  c.fillStyle = '#8E6440';
  c.fillRect(0, 0, W, H);
  const rows = 40; // 5.2 m / 0.13 m (the planks run along x, 5.4 m)
  const rh = H / rows;
  const tones = ['#B98656', '#B07D4F', '#C29261', '#A97749', '#BD8B5A', '#B4835A'];
  for (let r = 0; r < rows; r++) {
    let x = -random(`pq-o${r}`) * 300;
    let k = 0;
    while (x < W) {
      const len = 230 + random(`pq-l${r}-${k}`) * 210;
      c.fillStyle = tones[Math.floor(random(`pq-c${r}-${k}`) * tones.length)];
      c.fillRect(x + 2, r * rh + 2, len - 4, rh - 4);
      // a few grain strokes
      c.strokeStyle = 'rgba(90,55,30,0.18)';
      c.lineWidth = 2;
      for (let g = 0; g < 3; g++) {
        const gy = r * rh + 8 + random(`pq-g${r}-${k}-${g}`) * (rh - 16);
        c.beginPath();
        c.moveTo(x + 10, gy);
        c.bezierCurveTo(x + len * 0.3, gy - 4, x + len * 0.6, gy + 4, x + len - 10, gy);
        c.stroke();
      }
      x += len;
      k++;
    }
  }
};

const drawView = (c: CanvasRenderingContext2D) => {
  const W = 1024;
  const H = 960;
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#8FBFE6');
  sky.addColorStop(0.62, '#D7E9F4');
  sky.addColorStop(1, '#EEF3F2');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  // the three flame-shaped towers on the hill, far away
  const flame = (cx: number, base: number, h: number, w: number, lean: number) => {
    c.beginPath();
    c.moveTo(cx - w / 2, base);
    c.bezierCurveTo(cx - w / 2, base - h * 0.55, cx - w * 0.35 + lean * 0.4, base - h * 0.85, cx + lean, base - h);
    c.bezierCurveTo(cx + w * 0.42 + lean * 0.2, base - h * 0.8, cx + w / 2, base - h * 0.5, cx + w / 2, base);
    c.closePath();
    c.fill();
  };
  c.fillStyle = '#A9BED0';
  flame(560, 700, 330, 92, -14);
  flame(650, 700, 400, 104, 10);
  flame(745, 700, 310, 92, 18);
  // the hill and the low city in front
  c.fillStyle = '#B9C9D2';
  c.beginPath();
  c.moveTo(0, 760);
  c.bezierCurveTo(300, 690, 620, 670, 1024, 700);
  c.lineTo(1024, H);
  c.lineTo(0, H);
  c.fill();
  c.fillStyle = '#C8D3D8';
  for (let i = 0; i < 18; i++) {
    const bw = 40 + random(`vw${i}`) * 70;
    const bh = 60 + random(`vh${i}`) * 130;
    const bx = i * 60 - 20;
    c.fillRect(bx, H - 80 - bh, bw, bh + 80);
  }
};

const drawDiploma = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#F3EBD8';
  c.fillRect(0, 0, 640, 480);
  c.strokeStyle = '#B79A5B';
  c.lineWidth = 10;
  c.strokeRect(26, 26, 588, 428);
  c.lineWidth = 3;
  c.strokeRect(42, 42, 556, 396);
  c.fillStyle = '#8C7A5A';
  c.fillRect(170, 92, 300, 22); // a title bar, unreadable at this size
  c.fillStyle = '#B5A88C';
  for (let i = 0; i < 5; i++) c.fillRect(110, 160 + i * 34, 420 - (i % 2) * 90, 10);
  // the seal with its ribbon
  c.fillStyle = '#9E2B36';
  c.beginPath();
  c.moveTo(480, 360);
  c.lineTo(455, 450);
  c.lineTo(480, 432);
  c.lineTo(500, 452);
  c.lineTo(500, 360);
  c.fill();
  c.beginPath();
  c.arc(486, 356, 44, 0, Math.PI * 2);
  c.fillStyle = '#C9A24E';
  c.fill();
  c.beginPath();
  c.arc(486, 356, 30, 0, Math.PI * 2);
  c.strokeStyle = '#E4C77A';
  c.lineWidth = 4;
  c.stroke();
};

const drawCork = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#C49F72';
  c.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = random(`ck${i}`) > 0.5 ? 'rgba(120,80,40,0.25)' : 'rgba(255,240,210,0.2)';
    c.fillRect(random(`ckx${i}`) * 1024, random(`cky${i}`) * 640, 4, 4);
  }
  const notes = [
    {x: 70, y: 60, w: 210, h: 190, col: '#F6E27A', r: -0.05},
    {x: 330, y: 90, w: 250, h: 170, col: '#FFFFFF', r: 0.03},
    {x: 640, y: 50, w: 200, h: 200, col: '#BFE3C8', r: 0.06},
    {x: 120, y: 340, w: 260, h: 200, col: '#FFFFFF', r: 0.02},
    {x: 450, y: 330, w: 190, h: 190, col: '#F9C9B6', r: -0.07},
    {x: 700, y: 320, w: 230, h: 220, col: '#FFFFFF', r: -0.02},
  ];
  notes.forEach((n, i) => {
    c.save();
    c.translate(n.x + n.w / 2, n.y + n.h / 2);
    c.rotate(n.r);
    c.fillStyle = 'rgba(60,40,20,0.25)';
    c.fillRect(-n.w / 2 + 6, -n.h / 2 + 8, n.w, n.h);
    c.fillStyle = n.col;
    c.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    c.fillStyle = 'rgba(40,40,60,0.35)';
    for (let l = 0; l < 4; l++) c.fillRect(-n.w / 2 + 22, -n.h / 2 + 40 + l * 32, n.w - 44 - ((l + i) % 3) * 30, 8);
    c.fillStyle = ['#D23B3B', '#2D5FCB', '#E0A21B'][i % 3];
    c.beginPath();
    c.arc(0, -n.h / 2 + 16, 10, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
};

const drawNameplate = (c: CanvasRenderingContext2D) => {
  c.fillStyle = '#1E2534';
  c.fillRect(0, 0, 1024, 192);
  c.strokeStyle = '#C9A866';
  c.lineWidth = 6;
  c.strokeRect(14, 14, 996, 164);
  c.fillStyle = '#E2C27E';
  c.font = `700 74px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  (c as unknown as {letterSpacing: string}).letterSpacing = '5px';
  c.fillText('QƏBUL KOMİSSİYASI', 512, 100);
};

// ───────────────────────────── the CV and the zero ─────────────────────────────
/** CV paper, 0.32 × 0.45 (toy scale). The canvas is 1024 × 1440 px, so 1 px = 0.3125 mm. */
export const CV = {w: 0.32, h: 0.45, px: 0.32 / 1024};
/** Where the cut-out zero sits on the CV (CV-local metres, origin at the centre, y up) and its size. */
export const ZERO_ON_CV = {x: (568 - 512) * CV.px, y: (720 - 500) * CV.px, rz: -0.2};
export const ZERO_SIZE = {w: 0.05, h: 0.074, ring: 0.0125, depth: 0.0035};

const drawCV = (c: CanvasRenderingContext2D) => {
  const ink = '#0B1530';
  const soft = '#4A5675';
  c.fillStyle = '#FBFAF6';
  c.fillRect(0, 0, 1024, 1440);
  c.fillStyle = ink;
  c.font = `800 132px ${FONT}`;
  c.textBaseline = 'alphabetic';
  c.fillText('CV', 84, 196);
  // name and contacts as bars (not readable), a photo circle with a little silhouette
  c.fillStyle = '#C9CED8';
  c.fillRect(330, 96, 330, 28);
  c.fillRect(330, 144, 250, 18);
  c.fillRect(330, 176, 280, 18);
  c.fillStyle = '#E6E9EF';
  c.beginPath();
  c.arc(866, 146, 78, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#B9C0CC';
  c.beginPath();
  c.arc(866, 130, 32, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.ellipse(866, 206, 56, 38, 0, Math.PI, 0);
  c.fill();
  c.fillStyle = '#DDE1E8';
  c.fillRect(84, 252, 856, 5);
  const label = (t: string, y: number, size = 58) => {
    c.fillStyle = soft;
    c.font = `800 ${size}px ${FONT}`;
    (c as unknown as {letterSpacing: string}).letterSpacing = '6px';
    c.textAlign = 'left';
    c.fillText(t, 84, y);
    (c as unknown as {letterSpacing: string}).letterSpacing = '0px';
  };
  label('KÖNÜLLÜLÜK', 352);
  // the printed "30", a gap where the space was, and "saat"
  c.fillStyle = ink;
  c.font = `800 300px ${FONT}`;
  c.textAlign = 'right';
  c.fillText('30', 470, 618);
  c.textAlign = 'left';
  c.font = `700 112px ${FONT}`;
  c.fillText('saat', 668, 618);
  c.fillStyle = '#DDE1E8';
  c.fillRect(84, 700, 856, 5);
  label('TƏHSİL', 800, 46);
  c.fillStyle = '#C9CED8';
  [[852, 640], [900, 520], [948, 590]].forEach(([y, w]) => c.fillRect(84, y, w, 22));
  label('BACARIQLAR', 1070, 46);
  c.fillStyle = '#C9CED8';
  [[1122, 600], [1170, 480], [1218, 560]].forEach(([y, w]) => c.fillRect(84, y, w, 22));
};

/** The zero cut out of blue card: an extruded elliptic ring, standing in the x–y plane, front face at +z. */
const zeroGeo = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const {w, h, ring, depth} = ZERO_SIZE;
    const outer = new THREE.Shape();
    outer.absellipse(0, 0, w / 2, h / 2, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, w / 2 - ring, h / 2 - ring * 1.1, 0, Math.PI * 2, true, 0);
    outer.holes.push(hole);
    g = new THREE.ExtrudeGeometry(outer, {depth, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 2, curveSegments: 48});
    g.translate(0, 0, -depth / 2);
    return g;
  };
})();

/** The zero, with the strip of clear tape that held it on. `ghost` draws it faint (a motion-blur sample). */
export const Zero: React.FC<{p?: V3; r?: V3; s?: number; ghost?: number}> = ({p, r, s = 1, ghost}) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={zeroGeo()} m={ghost ? mat('#1F5BC4', {rough: 0.55, opacity: ghost}) : mat('#1F5BC4', {rough: 0.55})} cast={!ghost} />
    {ghost ? null : <M geo={rbox(0.03, 0.1, 0.0016, 0.0008)} m={mat('#EEF1EA', {rough: 0.15, opacity: 0.55})} p={[0.002, 0.004, ZERO_SIZE.depth / 2 + 0.0012]} r={[0, 0, 0.62]} cast={false} />}
  </group>
);

/** The CV lying in its own x–y plane (front at +z). `peel` 0…1 lifts the zero off from its left edge;
 *  `zero: false` once it has come off. */
export const CVPaper: React.FC<{p?: V3; r?: V3; zero?: boolean; peel?: number}> = ({p, r, zero = true, peel = 0}) => {
  const front = texMat('cv-front', 1024, 1440, drawCV, {rough: 0.85});
  const {w} = ZERO_SIZE;
  return (
    <group position={p} rotation={r}>
      <M geo={plane(CV.w, CV.h)} m={front} cast={false} />
      <M geo={plane(CV.w, CV.h)} m={mat('#EFEDE6', {rough: 0.9})} r={[0, Math.PI, 0]} p={[0, 0, -0.0005]} />
      {zero ? (
        <group position={[ZERO_ON_CV.x - w / 2, ZERO_ON_CV.y, 0.0022]} rotation={[0, 0, ZERO_ON_CV.rz]}>
          {/* hinge on the zero's left edge: peeling swings it up off the paper */}
          <group rotation={[0, -peel * 1.1, 0]}>
            <Zero p={[w / 2, 0, 0]} />
          </group>
        </group>
      ) : null}
    </group>
  );
};

// ───────────────────────────── furniture ─────────────────────────────
const Books: React.FC<{x: number; z: number}> = ({x, z}) => {
  const cols = ['#7C2433', '#2F4A6B', '#C9A24E', '#3E6B4C', '#D8CCB4', '#5A4A6E', '#A0522D', '#29343F'];
  const out: React.ReactNode[] = [];
  [0.42, 0.86, 1.3, 1.74].forEach((sy, row) => {
    let bx = x - 0.5;
    let k = 0;
    while (bx < x + 0.44) {
      const bw = 0.04 + random(`bk-w${row}-${k}`) * 0.035;
      const bh = 0.24 + random(`bk-h${row}-${k}`) * 0.12;
      const lean = random(`bk-l${row}-${k}`) > 0.9 ? 0.18 : 0;
      if (random(`bk-gap${row}-${k}`) > 0.12) {
        out.push(
          <M key={`${row}-${k}`} geo={rbox(bw, bh, 0.22, 0.006)} m={mat(cols[Math.floor(random(`bk-c${row}-${k}`) * cols.length)], {rough: 0.75})} p={[bx + bw / 2, sy + bh / 2, z]} r={[0, 0, lean]} />,
        );
      }
      bx += bw + 0.004;
      k++;
    }
  });
  return <>{out}</>;
};

const Plant: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const leaf = mat('#3F7650', {rough: 0.7});
  const leaf2 = mat('#4F8A5C', {rough: 0.7});
  return (
    <group position={p} scale={s}>
      <M geo={cylinder(0.2, 0.15, 0.42, 28)} m={mat('#D9D2C4', {rough: 0.5})} p={[0, 0.21, 0]} />
      <M geo={cylinder(0.185, 0.185, 0.02, 28)} m={mat('#4A3426')} p={[0, 0.41, 0]} />
      {Array.from({length: 11}).map((_, i) => {
        const a = (i / 11) * Math.PI * 2;
        const t = 0.35 + random(`pl${i}`) * 0.5;
        return (
          <M
            key={i}
            geo={sphere(0.13, 14, 10)}
            m={i % 2 ? leaf : leaf2}
            p={[Math.cos(a) * 0.16 * t, 0.62 + t * 0.55, Math.sin(a) * 0.16 * t]}
            r={[Math.sin(a) * 0.6, a, Math.cos(a) * 0.6]}
            s={[0.55, 1.6, 0.18]}
          />
        );
      })}
    </group>
  );
};

const Clock: React.FC<{p: V3; r?: V3}> = ({p, r}) => (
  <group position={p} rotation={r}>
    <M geo={cylinder(0.2, 0.2, 0.05, 40)} m={mat('#2B2E35', {rough: 0.4})} r={[Math.PI / 2, 0, 0]} />
    <M geo={disc(0.175)} m={mat('#F7F5EF', {rough: 0.6})} p={[0, 0, 0.027]} cast={false} />
    {Array.from({length: 12}).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <M key={i} geo={rbox(0.012, i % 3 ? 0.025 : 0.045, 0.004, 0.002)} m={mat('#2B2E35')} p={[Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0.03]} r={[0, 0, -a]} cast={false} />;
    })}
    <M geo={rbox(0.014, 0.09, 0.004, 0.003)} m={mat('#2B2E35')} p={[-0.034, 0.03, 0.034]} r={[0, 0, 0.87]} cast={false} />
    <M geo={rbox(0.01, 0.13, 0.004, 0.003)} m={mat('#2B2E35')} p={[0.05, 0.03, 0.036]} r={[0, 0, -0.98]} cast={false} />
  </group>
);

const BossChair: React.FC = () => {
  const leather = mat('#26272C', {rough: 0.45});
  return (
    <group position={[BOSS_AT[0], 0, BOSS_AT[2]]}>
      <M geo={rbox(0.66, 0.11, 0.6, 0.05)} m={leather} p={[0, 0.15, -0.04]} />
      <M geo={rbox(0.68, 1.0, 0.12, 0.06)} m={leather} p={[0, 0.72, -0.36]} r={[-0.08, 0, 0]} />
      <M geo={rbox(0.56, 0.3, 0.09, 0.05)} m={mat('#303138', {rough: 0.45})} p={[0, 1.08, -0.31]} r={[-0.08, 0, 0]} />
      {[-1, 1].map((s) => (
        <M key={s} geo={rbox(0.07, 0.05, 0.42, 0.02)} m={mat('#1B1C20', {rough: 0.4})} p={[s * 0.36, 0.42, -0.06]} />
      ))}
      <M geo={cylinder(0.04, 0.04, 0.1, 16)} m={mat('#9A9DA4', {metal: 0.6, rough: 0.3})} p={[0, 0.06, -0.04]} />
      {Array.from({length: 5}).map((_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return <M key={i} geo={rbox(0.32, 0.03, 0.05, 0.015)} m={mat('#1B1C20', {rough: 0.4})} p={[Math.cos(a) * 0.15, 0.025, -0.04 + Math.sin(a) * 0.15]} r={[0, -a, 0]} />;
      })}
    </group>
  );
};

const StudentChair: React.FC = () => {
  const wood = mat('#B88A5C', {rough: 0.6});
  return (
    <group position={[SON_AT[0], 0, SON_AT[2]]}>
      <M geo={rbox(0.52, 0.05, 0.48, 0.02)} m={wood} p={[0, 0.18, 0.03]} />
      <M geo={rbox(0.52, 0.32, 0.04, 0.02)} m={wood} p={[0, 0.66, 0.29]} r={[0.1, 0, 0]} />
      {[[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.24], [0.22, 0.24]].map(([x, z], i) => (
        <M key={i} geo={cylinder(0.022, 0.022, i > 1 ? 0.84 : 0.18, 10)} m={mat('#3A3C42', {metal: 0.4, rough: 0.4})} p={[x, i > 1 ? 0.42 : 0.09, z + 0.03]} />
      ))}
    </group>
  );
};

const Desk: React.FC = () => {
  const top = mat('#6E4A30', {rough: 0.45});
  const body = mat('#5E3E28', {rough: 0.6});
  const cz = (DESK.z0 + DESK.z1) / 2;
  const d = DESK.z1 - DESK.z0;
  return (
    <group>
      <M geo={rbox(1.92, 0.06, d, 0.02)} m={top} p={[0, DESK.top - 0.03, cz]} />
      {[-1, 1].map((s) => (
        <M key={s} geo={rbox(0.07, DESK.top - 0.06, d - 0.06, 0.02)} m={body} p={[s * 0.9, (DESK.top - 0.06) / 2, cz]} />
      ))}
      {/* modesty panel on the student's side */}
      <M geo={rbox(1.76, 0.34, 0.04, 0.015)} m={body} p={[0, 0.33, DESK.z1 - 0.06]} />
      {/* a drawer pedestal on the officer's left */}
      <M geo={rbox(0.42, 0.46, d - 0.12, 0.02)} m={body} p={[-0.62, 0.26, cz]} />
    </group>
  );
};

const DeskItems: React.FC<{phone?: boolean}> = ({phone = true}) => {
  const nameplate = texMat('nameplate', 1024, 192, drawNameplate, {rough: 0.5});
  return (
    <group>
      {/* the nameplate faces the student */}
      <group position={[-0.38, DESK.top, DESK.z1 - 0.12]}>
        <M geo={rbox(0.44, 0.02, 0.12, 0.008)} m={mat('#141821', {rough: 0.4})} p={[0, 0.01, 0]} />
        <group position={[0, 0.06, 0.01]} rotation={[-0.32, 0, 0]}>
          <M geo={rbox(0.42, 0.088, 0.02, 0.006)} m={mat('#141821', {rough: 0.4})} />
          <M geo={plane(0.4, 0.075)} m={nameplate} p={[0, 0, 0.0105]} cast={false} />
        </group>
      </group>
      {/* folders, a mug, a pen cup */}
      {[0, 1, 2].map((i) => (
        <M key={i} geo={rbox(0.36, 0.022, 0.27, 0.006)} m={mat(['#2F4A6B', '#C9A24E', '#7C2433'][i], {rough: 0.6})} p={[-0.6, DESK.top + 0.012 + i * 0.023, -0.8]} r={[0, 0.08 * (i - 1), 0]} />
      ))}
      <group position={[0.62, DESK.top, -0.5]}>
        <M geo={cylinder(0.055, 0.05, 0.12, 24)} m={mat('#F2EFE8', {rough: 0.35})} p={[0, 0.06, 0]} />
        <M geo={torus(0.032, 0.01)} m={mat('#F2EFE8', {rough: 0.35})} p={[0.06, 0.065, 0]} r={[0, 0, 0]} />
        <M geo={disc(0.045)} m={mat('#5A3A24', {rough: 0.2})} p={[0, 0.112, 0]} r={[-Math.PI / 2, 0, 0]} cast={false} />
      </group>
      <group position={[0.7, DESK.top, -0.85]}>
        <M geo={cylinder(0.045, 0.045, 0.11, 20)} m={mat('#2B2E35', {rough: 0.4})} p={[0, 0.055, 0]} />
        {[['#2D5FCB', 0.1], ['#C23A3A', -0.12], ['#1C1C1C', 0.02]].map(([col, a], i) => (
          <M key={i} geo={cylinder(0.008, 0.008, 0.17, 8)} m={mat(col as string, {rough: 0.4})} p={[(i - 1) * 0.018, 0.13, 0]} r={[0, 0, a as number]} />
        ))}
      </group>
      {phone ? (
        <group position={[0.32, DESK.top + 0.012, -0.78]} rotation={[-Math.PI / 2, 0, 0.25]}>
          <M geo={rbox(0.13, 0.25, 0.022, 0.024)} m={mat('#1A1D24', {rough: 0.35})} />
          <M geo={rbox(0.112, 0.228, 0.004, 0.016)} m={mat('#0F1218', {rough: 0.2})} p={[0, 0, 0.0115]} cast={false} />
        </group>
      ) : null}
    </group>
  );
};

/** The left wall with the open doorway, its casing, the leaf and a dim corridor behind. `door` = leaf angle (rad). */
const DoorWall: React.FC<{door: number}> = ({door}) => {
  const wall = mat('#E7DECD', {rough: 0.9});
  const low = mat('#A9825C', {rough: 0.7});
  const casing = mat('#F4EFE6', {rough: 0.5});
  const {z0, z1, h, x} = DOOR;
  const seg = (za: number, zb: number) => (
    <group key={za}>
      <M geo={rbox(0.1, 3, zb - za, 0.01)} m={wall} p={[x - 0.05, 1.5, (za + zb) / 2]} />
      <M geo={rbox(0.03, 0.85, zb - za, 0.01)} m={low} p={[x + 0.01, 0.425, (za + zb) / 2]} />
      <M geo={rbox(0.05, 0.05, zb - za, 0.01)} m={casing} p={[x + 0.03, 0.87, (za + zb) / 2]} />
    </group>
  );
  return (
    <group>
      {seg(-2.6, z0)}
      {seg(z1, 2.6)}
      <M geo={rbox(0.1, 3 - h, z1 - z0, 0.01)} m={wall} p={[x - 0.05, h + (3 - h) / 2, (z0 + z1) / 2]} />
      {/* casing round the opening */}
      <M geo={rbox(0.06, 0.08, z1 - z0 + 0.16, 0.01)} m={casing} p={[x + 0.02, h + 0.04, (z0 + z1) / 2]} />
      {[z0 - 0.04, z1 + 0.04].map((z) => (
        <M key={z} geo={rbox(0.06, h, 0.08, 0.01)} m={casing} p={[x + 0.02, h / 2, z]} />
      ))}
      {/* the leaf, hinged on the far jamb, swung into the room */}
      <group position={[x, 0, z1]} rotation={[0, -door, 0]}>
        <M geo={rbox(0.05, h - 0.02, z1 - z0 - 0.02, 0.01)} m={mat('#8E6242', {rough: 0.55})} p={[0, (h - 0.02) / 2, -(z1 - z0) / 2]} />
        <M geo={sphere(0.035, 12, 10)} m={mat('#C9B37A', {metal: 0.6, rough: 0.3})} p={[0.05, 1.0, -(z1 - z0) + 0.1]} />
      </group>
      {/* corridor: floor, far wall and side walls */}
      <M geo={plane(2.2, 2.4)} m={mat('#7C746A', {rough: 0.9})} p={[x - 1.1, 0.001, 0.85]} r={[-Math.PI / 2, 0, 0]} />
      <M geo={rbox(0.1, 3, 2.4, 0.01)} m={mat('#B9B1A3', {rough: 0.9})} p={[x - 2.2, 1.5, 0.85]} />
      {[-0.35, 2.05].map((z) => (
        <M key={z} geo={rbox(2.2, 3, 0.1, 0.01)} m={mat('#B3AB9E', {rough: 0.9})} p={[x - 1.1, 1.5, z]} />
      ))}
    </group>
  );
};

/** The whole room. `door` opens the leaf (radians); `phone` leaves the officer's phone on the desk. */
export const Office: React.FC<{door?: number; phone?: boolean}> = ({door = 1.25, phone = true}) => {
  const wall = mat('#E9E1D1', {rough: 0.9});
  const low = mat('#A9825C', {rough: 0.7});
  const rail = mat('#F4EFE6', {rough: 0.5});
  const floor = texMat('parquet', 2048, 2048, drawParquet, {rough: 0.55});
  return (
    <group>
      <M geo={plane(5.4, 5.2)} m={floor} p={[0.3, 0, 0]} r={[-Math.PI / 2, 0, 0]} cast={false} />
      {/* back wall (behind the officer) with the window, the diploma, the shelf, the clock and a plant */}
      <M geo={rbox(5.6, 3, 0.1, 0.01)} m={wall} p={[0.3, 1.5, -2.65]} />
      <M geo={rbox(5.4, 0.85, 0.03, 0.01)} m={low} p={[0.3, 0.425, -2.59]} />
      <M geo={rbox(5.4, 0.05, 0.05, 0.01)} m={rail} p={[0.3, 0.87, -2.58]} />
      <group position={[1.45, 1.62, -2.585]}>
        <M geo={plane(1.3, 1.22)} m={texBasic('view', 1024, 960, drawView)} cast={false} />
        {[[0, 0.63, 1.42, 0.08], [0, -0.63, 1.42, 0.1], [-0.67, 0, 0.08, 1.34], [0.67, 0, 0.08, 1.34], [0, 0, 0.05, 1.22], [0, 0.12, 1.3, 0.05]].map(([x, y, w, hh], i) => (
          <M key={i} geo={rbox(w, hh, 0.07, 0.01)} m={rail} p={[x, y, 0.02]} />
        ))}
        <M geo={rbox(1.5, 0.06, 0.2, 0.01)} m={rail} p={[0, -0.68, 0.08]} />
      </group>
      <group position={[-0.05, 1.98, -2.59]}>
        <M geo={rbox(0.7, 0.54, 0.04, 0.01)} m={mat('#B08A45', {rough: 0.35, metal: 0.3})} />
        <M geo={plane(0.6, 0.45)} m={texMat('diploma', 640, 480, drawDiploma)} p={[0, 0, 0.021]} cast={false} />
      </group>
      <group position={[-1.75, 0, -2.42]}>
        <M geo={rbox(1.12, 2.1, 0.34, 0.02)} m={mat('#5E3E28', {rough: 0.6})} p={[0, 1.05, -0.02]} />
        <M geo={rbox(1.02, 1.98, 0.02, 0.01)} m={mat('#4A3020', {rough: 0.7})} p={[0, 1.05, -0.17]} />
        {[0.4, 0.84, 1.28, 1.72].map((y) => (
          <M key={y} geo={rbox(1.04, 0.03, 0.3, 0.01)} m={mat('#6E4A30', {rough: 0.55})} p={[0, y, 0]} />
        ))}
        <Books x={0} z={0} />
      </group>
      <Clock p={[2.45, 2.35, -2.58]} />
      <Plant p={[2.55, 0, -2.1]} s={1.05} />
      {/* right wall: a filing cabinet and a calendar grid */}
      <M geo={rbox(0.1, 3, 5.3, 0.01)} m={wall} p={[3.05, 1.5, 0]} />
      <M geo={rbox(0.03, 0.85, 5.2, 0.01)} m={low} p={[2.99, 0.425, 0]} />
      <M geo={rbox(0.05, 0.05, 5.2, 0.01)} m={rail} p={[2.97, 0.87, 0]} />
      <group position={[2.68, 0, -1.4]}>
        <M geo={rbox(0.6, 1.15, 0.55, 0.03)} m={mat('#8D96A3', {rough: 0.45, metal: 0.2})} p={[0, 0.575, 0]} />
        {[0.3, 0.62, 0.94].map((y) => (
          <M key={y} geo={rbox(0.03, 0.04, 0.2, 0.01)} m={mat('#D9DDE3', {metal: 0.5, rough: 0.3})} p={[-0.31, y, 0]} />
        ))}
      </group>
      <Plant p={[2.6, 0, 1.9]} s={0.85} />
      {/* front wall (behind the student): the cork board and a coat stand */}
      <M geo={rbox(5.6, 3, 0.1, 0.01)} m={wall} p={[0.3, 1.5, 2.65]} />
      <M geo={rbox(5.4, 0.85, 0.03, 0.01)} m={low} p={[0.3, 0.425, 2.59]} />
      <M geo={rbox(5.4, 0.05, 0.05, 0.01)} m={rail} p={[0.3, 0.87, 2.58]} />
      <group position={[0.3, 1.6, 2.585]} rotation={[0, Math.PI, 0]}>
        <M geo={rbox(1.5, 0.98, 0.04, 0.02)} m={mat('#7A5236', {rough: 0.5})} />
        <M geo={plane(1.4, 0.875)} m={texMat('cork', 1024, 640, drawCork)} p={[0, 0, 0.021]} cast={false} />
      </group>
      <group position={[-1.75, 0, 2.25]}>
        <M geo={cylinder(0.025, 0.03, 1.8, 12)} m={mat('#3A2A1E', {rough: 0.5})} p={[0, 0.9, 0]} />
        <M geo={cylinder(0.2, 0.22, 0.03, 20)} m={mat('#3A2A1E', {rough: 0.5})} p={[0, 0.015, 0]} />
        <M geo={rbox(0.42, 0.75, 0.2, 0.09)} m={mat('#6B4F3A', {rough: 0.8})} p={[0.05, 1.32, 0.02]} r={[0, 0.3, 0.05]} />
      </group>
      <DoorWall door={door} />
      <Desk />
      <DeskItems phone={phone} />
      <BossChair />
      <StudentChair />
    </group>
  );
};

// Props: the armudu tea glass, phone, newspaper with eye holes, trash bag, litter, lamp post, balustrade and trees.
// Toy scale: hands are big, so hand-held things are about 1.5× real size.
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {M, capsule, cylinder, lathe, mat, plane, rbox, sphere, texMat} from './toy';
import type {V3} from './Stage';

/** Many copies of one mesh in a single draw call. */
export const Instances: React.FC<{geo: THREE.BufferGeometry; m: THREE.Material; items: {p: V3; r?: V3; s?: V3}[]; cast?: boolean}> = ({
  geo, m, items, cast = true,
}) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.rotation.set(...(it.r ?? [0, 0, 0]));
      o.scale.set(...(it.s ?? [1, 1, 1]));
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[geo, m, items.length]} castShadow={cast} receiveShadow />;
};

/** The pear-shaped armudu glass of tea on a saucer, toy scale (about 0.15 tall). */
export const TeaGlass: React.FC<{p?: V3; r?: V3; saucer?: boolean; s?: number}> = ({p, r, saucer = true, s = 1}) => {
  const prof: [number, number][] = [[0, 0], [0.036, 0], [0.042, 0.012], [0.044, 0.032], [0.034, 0.075], [0.031, 0.095], [0.036, 0.125], [0.043, 0.15], [0.041, 0.152]];
  const tea: [number, number][] = [[0, 0.006], [0.036, 0.006], [0.039, 0.016], [0.04, 0.032], [0.031, 0.075], [0.028, 0.095], [0.031, 0.112], [0, 0.112]];
  return (
    <group position={p} rotation={r} scale={s}>
      {saucer ? (
        <group position={[0, -0.012, 0]}>
          <M geo={cylinder(0.105, 0.085, 0.018, 32)} m={mat('#F4F0E8', {rough: 0.35})} />
          <M geo={cylinder(0.106, 0.106, 0.006, 32)} m={mat('#B3262E', {rough: 0.4})} p={[0, 0.007, 0]} cast={false} />
        </group>
      ) : null}
      <M geo={lathe('tea', tea)} m={mat('#9A3412', {rough: 0.25, opacity: 0.92})} cast={false} />
      <M geo={lathe('armudu', prof)} m={mat('#F2F7F7', {rough: 0.08, opacity: 0.32})} cast={false} />
      <M geo={cylinder(0.0435, 0.0435, 0.006, 32)} m={mat('#E2C46A', {rough: 0.3, metal: 0.6})} p={[0, 0.149, 0]} cast={false} />
    </group>
  );
};

/** A phone held upright; the screen shows a simple light UI glow (the readable screen is a 2D overlay). */
export const Phone: React.FC<{p?: V3; r?: V3; screen?: string}> = ({p, r, screen = '#EAF1FF'}) => (
  <group position={p} rotation={r}>
    <M geo={rbox(0.13, 0.25, 0.022, 0.024)} m={mat('#1A1D24', {rough: 0.35})} />
    <M geo={rbox(0.112, 0.228, 0.004, 0.016)} m={mat(screen, {rough: 0.3, emissive: screen, emissiveIntensity: 0.55})} p={[0, 0, 0.0115]} cast={false} />
    <M geo={rbox(0.096, 0.03, 0.003, 0.01)} m={mat('#1F5BC4', {emissive: '#1F5BC4', emissiveIntensity: 0.5})} p={[0, 0.088, 0.0135]} cast={false} />
    {[0, 1, 2].map((i) => (
      <M key={i} geo={rbox(0.096, 0.042, 0.003, 0.008)} m={mat('#FFFFFF', {emissive: '#FFFFFF', emissiveIntensity: 0.45})} p={[0, 0.04 - i * 0.052, 0.0135]} cast={false} />
    ))}
  </group>
);

/** A folded newspaper held open, with two eye holes cut in it (alpha-tested canvas). */
export const Newspaper: React.FC<{p?: V3; r?: V3; holes?: boolean}> = ({p, r, holes = true}) => {
  const draw = (c: CanvasRenderingContext2D, side: 'L' | 'R') => {
    c.fillStyle = '#EDE8DC';
    c.fillRect(0, 0, 512, 704);
    c.fillStyle = '#2B2B2B';
    if (side === 'L') {
      c.font = 'bold 64px Georgia, serif';
      c.fillText('THE MORNING', 34, 86);
      c.fillRect(30, 104, 452, 5);
    }
    c.fillStyle = '#4A4A4A';
    for (let col = 0; col < 2; col++) {
      for (let row = 0; row < 26; row++) {
        const y = 150 + row * 21;
        const w = 200 - ((row * 37 + col * 11) % 5) * 14;
        c.fillRect(34 + col * 232, y, w, 8);
      }
    }
    c.fillStyle = '#9A9A9A';
    c.fillRect(side === 'L' ? 266 : 34, 150, 212, 150);
    if (holes) {
      c.globalCompositeOperation = 'destination-out';
      c.beginPath();
      c.ellipse(side === 'L' ? 330 : 182, 250, 58, 50, 0, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
    }
  };
  const mL = texMat(`paperL${holes}`, 512, 704, (c) => draw(c, 'L'), {side: THREE.DoubleSide});
  const mR = texMat(`paperR${holes}`, 512, 704, (c) => draw(c, 'R'), {side: THREE.DoubleSide});
  (mL as THREE.MeshStandardMaterial).alphaTest = 0.5;
  (mR as THREE.MeshStandardMaterial).alphaTest = 0.5;
  (mL as THREE.MeshStandardMaterial).transparent = false;
  (mR as THREE.MeshStandardMaterial).transparent = false;
  return (
    <group position={p} rotation={r}>
      <mesh geometry={plane(0.36, 0.5)} material={mL} position={[-0.175, 0, 0.02]} rotation={[0, 0.16, 0]} castShadow receiveShadow />
      <mesh geometry={plane(0.36, 0.5)} material={mR} position={[0.175, 0, 0.02]} rotation={[0, -0.16, 0]} castShadow receiveShadow />
    </group>
  );
};

/** A bin bag held by its gathered, knotted neck (the origin is the knot, the sack hangs below); `fill` 0…1. */
export const TrashBag: React.FC<{p?: V3; r?: V3; fill?: number; color?: string}> = ({p, r, fill = 0.6, color = '#2A2E35'}) => {
  const k = 0.6 + 0.4 * fill;
  const m = mat(color, {rough: 0.3, metal: 0.05});
  const prof: [number, number][] = [[0, 0], [0.11, 0.012], [0.19, 0.06], [0.225, 0.15], [0.215, 0.27], [0.17, 0.37], [0.1, 0.44], [0.045, 0.49], [0.03, 0.52], [0, 0.53]];
  return (
    <group position={p} rotation={r}>
      <group position={[0, -0.53 * k, 0]} scale={[k, k, k * 0.92]}>
        <M geo={lathe('sack', prof)} m={m} />
        {/* creases */}
        <M geo={rbox(0.03, 0.2, 0.42, 0.014)} m={m} p={[0.08, 0.2, 0]} r={[0, 0, 0.25]} />
        <M geo={rbox(0.03, 0.16, 0.4, 0.014)} m={m} p={[-0.1, 0.26, 0]} r={[0, 0, -0.3]} />
      </group>
      <M geo={sphere(0.04, 12, 10)} m={m} p={[0.045, 0.01, 0]} s={[1.4, 0.7, 0.8]} r={[0, 0, 0.5]} />
      <M geo={sphere(0.04, 12, 10)} m={m} p={[-0.045, 0.01, 0]} s={[1.4, 0.7, 0.8]} r={[0, 0, -0.5]} />
    </group>
  );
};

/** Sunglasses on their own (in a hand). */
export const Shades: React.FC<{p?: V3; r?: V3}> = ({p, r}) => (
  <group position={p} rotation={r}>
    {[-1, 1].map((s) => (
      <M key={s} geo={rbox(0.2, 0.15, 0.03, 0.05)} m={mat('#141414', {rough: 0.15, metal: 0.2})} p={[s * 0.135, 0, 0]} cast={false} />
    ))}
    <M geo={rbox(0.1, 0.025, 0.025, 0.01)} m={mat('#141414', {rough: 0.2})} p={[0, 0.03, 0]} cast={false} />
  </group>
);

/** A pair of shoes carried by the heels. */
export const Shoes: React.FC<{p?: V3; r?: V3}> = ({p, r}) => (
  <group position={p} rotation={r}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.06, -0.12, 0]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
        <M geo={rbox(0.16, 0.26, 0.1, 0.045)} m={mat('#F1EFEA', {rough: 0.55})} />
        <M geo={rbox(0.165, 0.27, 0.03, 0.014)} m={mat('#C9C4BA')} p={[0, 0, -0.05]} />
      </group>
    ))}
  </group>
);

export const Bottle: React.FC<{p?: V3; r?: V3}> = ({p, r}) => (
  <group position={p} rotation={r}>
    <M geo={capsule(0.045, 0.13)} m={mat('#A9CFE2', {rough: 0.15, opacity: 0.75})} />
    <M geo={cylinder(0.022, 0.024, 0.04, 12)} m={mat('#A9CFE2', {rough: 0.15, opacity: 0.75})} p={[0, 0.125, 0]} />
    <M geo={cylinder(0.025, 0.025, 0.022, 12)} m={mat('#2F6FD0', {rough: 0.4})} p={[0, 0.155, 0]} />
    <M geo={cylinder(0.047, 0.047, 0.05, 16)} m={mat('#E8EEF2', {rough: 0.5})} p={[0, 0.01, 0]} cast={false} />
  </group>
);

export const Can: React.FC<{p?: V3; r?: V3; color?: string}> = ({p, r, color = '#C2272D'}) => (
  <group position={p} rotation={r}>
    <M geo={cylinder(0.045, 0.045, 0.13, 18)} m={mat(color, {rough: 0.35, metal: 0.3})} />
    <M geo={cylinder(0.042, 0.045, 0.012, 18)} m={mat('#C9CED3', {rough: 0.3, metal: 0.7})} p={[0, 0.071, 0]} />
  </group>
);

export const Wrapper: React.FC<{p?: V3; r?: V3; color?: string}> = ({p, r, color = '#F2F2EE'}) => (
  <M geo={rbox(0.16, 0.03, 0.11, 0.014, 2)} m={mat(color, {rough: 0.7})} p={p} r={r} />
);

/** A boulevard lamp: dark green iron post, curled arm and a milk-glass globe. */
export const LampPost: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => {
  const iron = mat('#24352E', {rough: 0.45, metal: 0.4});
  return (
    <group position={p} scale={s}>
      <M geo={cylinder(0.14, 0.18, 0.35, 16)} m={iron} p={[0, 0.175, 0]} />
      <M geo={cylinder(0.05, 0.07, 3.2, 12)} m={iron} p={[0, 1.95, 0]} />
      <M geo={cylinder(0.09, 0.09, 0.1, 12)} m={iron} p={[0, 3.55, 0]} />
      <M geo={sphere(0.23, 20, 16)} m={mat('#F6F1E4', {rough: 0.3, emissive: '#FFF4DC', emissiveIntensity: 0.25})} p={[0, 3.82, 0]} />
      <M geo={cylinder(0.04, 0.09, 0.12, 12)} m={iron} p={[0, 4.08, 0]} />
    </group>
  );
};

/** A run of stone balusters with a top rail along x, from x0 to x1 at height y on line z. */
export const Balustrade: React.FC<{x0: number; x1: number; y: number; z: number; color?: string}> = ({x0, x1, y, z, color = '#D9CDB8'}) => {
  const stone = mat(color, {rough: 0.85});
  const prof: [number, number][] = [[0, 0], [0.07, 0], [0.07, 0.06], [0.045, 0.1], [0.075, 0.32], [0.04, 0.5], [0.05, 0.56], [0.07, 0.6], [0, 0.6]];
  const items = React.useMemo(() => {
    const out: {p: V3}[] = [];
    for (let x = x0; x <= x1 + 1e-6; x += 0.26) out.push({p: [x, y, z]});
    return out;
  }, [x0, x1, y, z]);
  const posts = React.useMemo(() => {
    const out: {p: V3}[] = [];
    for (let x = x0 - 0.13; x <= x1 + 0.2; x += 2.6) out.push({p: [x, y + 0.36, z]});
    return out;
  }, [x0, x1, y, z]);
  return (
    <group>
      <Instances geo={lathe('baluster', prof)} m={stone} items={items} />
      <Instances geo={rbox(0.24, 0.72, 0.24, 0.03)} m={stone} items={posts} />
      <M geo={rbox(x1 - x0 + 0.5, 0.1, 0.26, 0.035)} m={stone} p={[(x0 + x1) / 2, y + 0.65, z]} />
      <M geo={rbox(x1 - x0 + 0.5, 0.08, 0.22, 0.03)} m={stone} p={[(x0 + x1) / 2, y + 0.02, z]} />
    </group>
  );
};

/** A soft rounded pine for the boulevard (evergreen, so it still reads as December). */
export const Tree: React.FC<{p: V3; s?: number; color?: string}> = ({p, s = 1, color = '#3E6B4C'}) => (
  <group position={p} scale={s}>
    <M geo={cylinder(0.09, 0.13, 1.4, 10)} m={mat('#6B4A33', {rough: 0.9})} p={[0, 0.7, 0]} />
    <M geo={sphere(0.75, 18, 14)} m={mat(color, {rough: 0.9})} p={[0, 1.75, 0]} s={[1, 0.8, 1]} />
    <M geo={sphere(0.55, 18, 14)} m={mat(color, {rough: 0.9})} p={[0.1, 2.35, 0.05]} s={[1, 0.85, 1]} />
    <M geo={sphere(0.32, 16, 12)} m={mat(color, {rough: 0.9})} p={[-0.05, 2.8, 0]} />
  </group>
);

export const Bench: React.FC<{p: V3; r?: V3}> = ({p, r}) => {
  const wood = mat('#8B5E3C', {rough: 0.75});
  const iron = mat('#24352E', {rough: 0.5, metal: 0.4});
  return (
    <group position={p} rotation={r}>
      {[0, 1, 2].map((i) => (
        <M key={i} geo={rbox(1.6, 0.04, 0.12, 0.015)} m={wood} p={[0, 0.45, -0.14 + i * 0.14]} />
      ))}
      {[0, 1].map((i) => (
        <M key={i} geo={rbox(1.6, 0.12, 0.04, 0.015)} m={wood} p={[0, 0.62 + i * 0.15, -0.24]} r={[-0.12, 0, 0]} />
      ))}
      {[-0.65, 0.65].map((x) => (
        <M key={x} geo={rbox(0.06, 0.45, 0.42, 0.02)} m={iron} p={[x, 0.225, -0.04]} />
      ))}
    </group>
  );
};

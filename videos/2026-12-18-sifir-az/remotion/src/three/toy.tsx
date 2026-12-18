// Toy-like building blocks: cached rounded boxes, capsules, spheres and soft matte materials.
// Everything in the film is made from these, so the look stays consistent and the scene graph stays cheap.
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const geoCache = new Map<string, THREE.BufferGeometry>();
const matCache = new Map<string, THREE.Material>();

const cached = <T extends THREE.BufferGeometry>(key: string, make: () => T): T => {
  let g = geoCache.get(key) as T | undefined;
  if (!g) {
    g = make();
    geoCache.set(key, g);
  }
  return g;
};

export const rbox = (w: number, h: number, d: number, r: number, seg = 4) =>
  cached(`rb:${w}:${h}:${d}:${r}:${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2) - 1e-4));
export const sphere = (r: number, ws = 28, hs = 20) => cached(`sp:${r}:${ws}:${hs}`, () => new THREE.SphereGeometry(r, ws, hs));
export const capsule = (r: number, len: number) => cached(`cap:${r}:${len}`, () => new THREE.CapsuleGeometry(r, len, 6, 16));
export const cylinder = (rt: number, rb: number, h: number, seg = 24) =>
  cached(`cy:${rt}:${rb}:${h}:${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
/** The top of a sphere down to polar angle theta (0 = the pole, π = the whole sphere): an eyelid. Theta is rounded so few shapes get made. */
export const cap = (r: number, theta: number, ws = 24, hs = 12) => {
  const t = Math.round(Math.max(0.05, Math.min(Math.PI, theta)) * 50) / 50;
  return cached(`lid:${r}:${t}:${ws}:${hs}`, () => new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, t));
};
export const torus = (r: number, tube: number, arc = Math.PI * 2) =>
  cached(`to:${r}:${tube}:${arc}`, () => new THREE.TorusGeometry(r, tube, 10, 32, arc));
export const plane = (w: number, h: number, sw = 1, sh = 1) => cached(`pl:${w}:${h}:${sw}:${sh}`, () => new THREE.PlaneGeometry(w, h, sw, sh));
export const disc = (r: number, seg = 48) => cached(`dc:${r}:${seg}`, () => new THREE.CircleGeometry(r, seg));
export const lathe = (key: string, pts: [number, number][]) =>
  cached(`la:${key}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 32));

type MatOpts = {rough?: number; metal?: number; emissive?: string; emissiveIntensity?: number; opacity?: number; side?: THREE.Side};

/** A soft matte material (vinyl-toy finish). Cached per colour and options. */
export const mat = (color: string, o: MatOpts = {}) => {
  const key = `${color}:${JSON.stringify(o)}`;
  let m = matCache.get(key);
  if (!m) {
    const sm = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: o.rough ?? 0.62,
      metalness: o.metal ?? 0,
      transparent: o.opacity !== undefined && o.opacity < 1,
      opacity: o.opacity ?? 1,
      side: o.side ?? THREE.FrontSide,
    });
    if (o.emissive) {
      sm.emissive = new THREE.Color(o.emissive);
      sm.emissiveIntensity = o.emissiveIntensity ?? 1;
    }
    m = sm;
    matCache.set(key, m);
  }
  return m;
};

/** A material with a canvas-drawn texture (cached by key). */
export const texMat = (key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, o: MatOpts = {}) => {
  const k = `tex:${key}`;
  let m = matCache.get(k);
  if (!m) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d')!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    m = new THREE.MeshStandardMaterial({map: t, roughness: o.rough ?? 0.7, metalness: 0, side: o.side ?? THREE.FrontSide});
    matCache.set(k, m);
  }
  return m;
};

type V3 = [number, number, number];
type MeshProps = {
  geo: THREE.BufferGeometry;
  m: THREE.Material;
  p?: V3;
  r?: V3;
  s?: V3 | number;
  cast?: boolean;
  receive?: boolean;
};

/** One shadow-casting mesh. */
export const M: React.FC<MeshProps> = ({geo, m, p, r, s, cast = true, receive = true}) => (
  <mesh geometry={geo} material={m} position={p} rotation={r} scale={s} castShadow={cast} receiveShadow={receive} />
);

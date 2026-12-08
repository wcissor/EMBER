// Liquid glass in CSS, built in code (no Apple assets):
// - frost: a real backdrop blur (σ 6–14 behind text, 0–2 on clear glass)
// - refraction: a copy of the lab grid scaled about the glass centre, shown only in the outer ~12 % of the edge,
//   so lines bend by up to `bend` px (≤ 16) where the edge curves
// - one light from the top left (it may drift by up to 10°): a 1.25 px rim on the lit edges, a soft sheen, and a
//   faint inner shadow on the far side
// - tint 6–12 % white (or maroon with a cream rim), a 0.5 px hairline, and a contact shadow (y 8, blur 24, 6 %)
// Never put opacity or filters on an ancestor of a Glass: the backdrop blur would stop seeing the field.
import React from 'react';
import {C, GLASS, GlassKind, rgba} from './theme';
import {GRID} from './layout';
import {gridLayer, worldGridStyle} from './Field';
import {H, W} from './config';

export type GlassProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  kind?: GlassKind;
  opacity?: number;
  transform?: string; // about the centre
  light?: number; // CSS gradient angle: 135 = light from the top left
  lift?: number; // 0–1: the contact shadow grows as the piece lifts
  gx?: number; // where the box sits relative to the grid's origin (for the refracted grid); defaults to x/y
  gy?: number;
  grid?: {s: number; tx: number; ty: number}; // for glass outside the world camera: how that camera shows the grid
  glow?: number; // 0–1: light passing through the piece (the ripple in shot 7, an agent at work in shot 6): the sheen grows brighter and reaches further across, inside the piece only
  flat?: number; // 0–1: fades the rim, sheen, inner shadow and frost, and makes the tint opaque (the dive into the pill)
  children?: React.ReactNode;
  style?: React.CSSProperties;
  contentStyle?: React.CSSProperties;
};

const band = (b: number) =>
  [
    `linear-gradient(to right, #000 0, rgba(0,0,0,0) ${b}px)`,
    `linear-gradient(to left, #000 0, rgba(0,0,0,0) ${b}px)`,
    `linear-gradient(to bottom, #000 0, rgba(0,0,0,0) ${b}px)`,
    `linear-gradient(to top, #000 0, rgba(0,0,0,0) ${b}px)`,
  ].join(', ');

export const Glass: React.FC<GlassProps> = ({
  x, y, w, h, r, kind = 'card', opacity = 1, transform, light = 135, lift = 0, gx, gy, grid, glow = 0, flat = 0, children, style, contentStyle,
}) => {
  if (opacity <= 0.001) return null;
  const g = GLASS[kind];
  const ax = gx ?? x;
  const ay = gy ?? y;
  const b = Math.max(6, Math.min(18, 0.12 * Math.min(w, h)));
  const sx = 1 + (2 * g.bend) / w;
  const sy = 1 + (2 * g.bend) / h;
  const rad = (light * Math.PI) / 180;
  const fx = Math.sin(rad); // direction the light travels (towards the far side)
  const fy = -Math.cos(rad);
  const maroon = kind === 'maroon';
  const rimHi = maroon ? rgba(C.cream, 0.75) : `rgba(255,255,255,${0.95})`;
  const rimLo = maroon ? rgba(C.cream, 0.06) : 'rgba(255,255,255,0.06)';
  const shadow = [
    `0 ${8 + 18 * lift}px ${24 + 22 * lift}px rgba(0,0,0,${0.06 + 0.05 * lift})`,
    kind === 'slab' ? '0 14px 34px rgba(0,0,0,0.05)' : '',
    g.hair > 0 ? `0 0 0 0.5px rgba(12,10,9,${g.hair})` : '',
    `inset ${-1.2 * fx}px ${-1.2 * fy}px 1px rgba(12,10,9,${(maroon ? 0.25 : 0.05) * (1 - flat)})`,
    `inset ${-6 * fx}px ${-8 * fy}px 18px rgba(12,10,9,${(maroon ? 0.18 : 0.025) * (1 - flat)})`,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: r,
        opacity,
        transform,
        transformOrigin: '50% 50%',
        backdropFilter: flat >= 1 ? undefined : `blur(${g.frost * (1 - flat)}px) saturate(1.15)`,
        WebkitBackdropFilter: flat >= 1 ? undefined : `blur(${g.frost * (1 - flat)}px) saturate(1.15)`,
        background: flat > 0 && maroon ? rgba(C.maroon, 0.94 + 0.06 * flat) : g.tint,
        boxShadow: shadow,
        ...style,
      }}
    >
      {/* refraction: the grid bends in the edge band */}
      {!maroon ? (
        <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', maskImage: band(b), WebkitMaskImage: band(b)}}>
          <div style={{position: 'absolute', left: -ax, top: -ay, width: W, height: H, transformOrigin: `${ax + w / 2}px ${ay + h / 2}px`, transform: `scale(${sx}, ${sy})`}}>
            {grid ? (
              <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${grid.tx}px, ${grid.ty}px) scale(${grid.s})`}}>
                <div style={worldGridStyle(GRID.alpha * 1.7)} />
              </div>
            ) : (
              <div style={{...gridLayer(GRID.alpha * 1.7), left: 0, top: 0}} />
            )}
          </div>
        </div>
      ) : null}
      {/* sheen from the light */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          opacity: 1 - flat,
          background: maroon
            ? `linear-gradient(${light}deg, ${rgba(C.cream, 0.16)} 0%, ${rgba(C.cream, 0)} 45%)`
            : `linear-gradient(${light}deg, rgba(255,255,255,${0.34 + 0.4 * glow}) 0%, rgba(255,255,255,${0.16 * glow}) ${48 + 20 * glow}%, rgba(255,255,255,0) ${48 + 44 * glow}%)`,
        }}
      />
      {/* rim: lit edges bright, far edges faint */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          padding: g.rim + 0.5 * glow,
          opacity: 1 - flat,
          background: `linear-gradient(${light}deg, ${rimHi} 0%, ${maroon ? rgba(C.cream, 0.22) : 'rgba(255,255,255,0.4)'} 28%, ${rimLo} 58%, ${maroon ? rgba(C.cream, 0.2) : 'rgba(255,255,255,0.5)'} 100%)`,
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
        }}
      />
      <div style={{position: 'absolute', inset: 0, borderRadius: r, ...contentStyle}}>{children}</div>
    </div>
  );
};

/** Paper: the surface for things that are read (files, code, tests, chat). */
export const paperShadow = (lift = 0) =>
  `0 0 0 0.5px rgba(0,0,0,0.075), 0 4px 4px rgba(0,0,0,0.04), 0 ${8 + 16 * lift}px ${24 + 20 * lift}px rgba(0,0,0,${0.05 + 0.05 * lift})`;

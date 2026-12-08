// Liquid glass in CSS, built in code (no Apple assets), for the pieces of the system Diablo builds, on the cream page:
// - frost: a real backdrop blur (σ 12–14 behind text, 1.5 on the clear knowledge chamber)
// - refraction: in the outer ~12 % of the edge the glass shows a copy of the page (the curve, the tiles, the bull)
//   scaled about its centre, so a line under the edge bends by up to `bend` px; the copy has the page's cream under it,
//   so the band shows only the bent copy, as a lens rim does
// - one light from the top left: a 1.25 px white rim on the lit edges, a soft sheen, and a faint maroon inner shadow on
//   the far side
// - a whiter tint than the page, a 1 px maroon hairline, and maroon-tinted shadows (the page has no grey in it)
// Never put a filter on an ancestor of a Glass: the backdrop blur would stop seeing the page.
import React, {createContext, useContext, useId} from 'react';
import {C, GLASS, GlassKind, rgba} from './theme';
import {PageArt, pageParts} from './Page';
import type {Mode} from './camera';

/** What the glass bends: the page at this frame. Film provides it once, at the top. */
export const PageCtx = createContext<{f: number; mode: Mode}>({f: 0, mode: 'film'});
/** How the world camera shows the page to glass inside it (null: the glass is drawn in page space). */
export const CamCtx = createContext<{s: number; tx: number; ty: number} | null>(null);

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
  lift?: number; // 0–1: the shadow grows as the piece lifts
  glow?: number; // 0–1: light passing through the piece (the ripple, an agent at work): the sheen brightens and spreads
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

const SHADOW = '62,0,18'; // maroonDeep, as rgb

export const Glass: React.FC<GlassProps> = ({
  x, y, w, h, r, kind = 'card', opacity = 1, transform, light = 135, lift = 0, glow = 0, flat = 0, children, style, contentStyle,
}) => {
  const page = useContext(PageCtx);
  const cam = useContext(CamCtx);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  if (opacity <= 0.001) return null;
  const g = GLASS[kind];
  const maroon = kind === 'maroon';
  const b = Math.max(6, Math.min(18, 0.12 * Math.min(w, h)));
  const sx = 1 + (2 * g.bend) / w;
  const sy = 1 + (2 * g.bend) / h;
  const rad = (light * Math.PI) / 180;
  const fx = Math.sin(rad); // the direction the light travels (towards the far side)
  const fy = -Math.cos(rad);

  // the page under the glass: only the parts near it are copied into the edge
  const s = cam ? cam.s : 1;
  const tx = cam ? cam.tx : 0;
  const ty = cam ? cam.ty : 0;
  const m = 40;
  const parts = maroon ? null : pageParts({x: x * s + tx - m, y: y * s + ty - m, w: w * s + 2 * m, h: h * s + 2 * m});
  const bends = parts && (parts.tiles || parts.curve || parts.bull);

  const outer = [
    `0 ${6 + 18 * lift}px ${20 + 22 * lift}px rgba(${SHADOW},${(maroon ? 0.16 : 0.09) + 0.05 * lift})`,
    `0 1px 2px rgba(${SHADOW},0.06)`,
    kind === 'slab' ? `0 14px 34px rgba(${SHADOW},0.06)` : '',
    g.hair > 0 ? `0 0 0 1px ${rgba(C.maroon, g.hair * (1 - flat))}` : '',
  ];
  const inner = [
    `inset ${-1.2 * fx}px ${-1.2 * fy}px 1px ${maroon ? `rgba(20,0,6,${0.3 * (1 - flat)})` : rgba(C.maroon, 0.08 * (1 - flat))}`,
    `inset ${-6 * fx}px ${-8 * fy}px 18px ${maroon ? `rgba(20,0,6,${0.22 * (1 - flat)})` : rgba(C.maroon, 0.04 * (1 - flat))}`,
  ];
  const frost = g.frost * (1 - flat);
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
        backdropFilter: flat >= 1 ? undefined : `blur(${frost}px) saturate(1.1)`,
        WebkitBackdropFilter: flat >= 1 ? undefined : `blur(${frost}px) saturate(1.1)`,
        boxShadow: outer.filter(Boolean).join(', '),
        ...style,
      }}
    >
      {/* refraction: the page bends in the edge band */}
      {bends && parts ? (
        <div style={{position: 'absolute', inset: 0, borderRadius: r, overflow: 'hidden', maskImage: band(b), WebkitMaskImage: band(b)}}>
          <div style={{position: 'absolute', inset: 0, background: C.field}} />
          <div style={{position: 'absolute', left: -x, top: -y, width: 1920, height: 1080, transformOrigin: `${x + w / 2}px ${y + h / 2}px`, transform: `scale(${sx}, ${sy})`}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: cam ? `scale(${1 / s}) translate(${-tx}px, ${-ty}px)` : undefined}}>
              <PageArt f={page.f} mode={page.mode} uid={uid} parts={parts} />
            </div>
          </div>
        </div>
      ) : null}
      {/* tint and the far side's inner shadow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          background: maroon ? rgba(C.maroon, 0.95 + 0.05 * flat) : g.tint,
          boxShadow: inner.join(', '),
        }}
      />
      {/* sheen from the light */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          opacity: 1 - flat,
          background: maroon
            ? `linear-gradient(${light}deg, ${rgba(C.cream, 0.16)} 0%, ${rgba(C.cream, 0)} 45%)`
            : `linear-gradient(${light}deg, rgba(255,255,255,${0.42 + 0.4 * glow}) 0%, rgba(255,255,255,${0.16 * glow}) ${48 + 20 * glow}%, rgba(255,255,255,0) ${48 + 44 * glow}%)`,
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
          background: `linear-gradient(${light}deg, ${maroon ? rgba(C.cream, 0.75) : '#FFFFFF'} 0%, ${maroon ? rgba(C.cream, 0.22) : 'rgba(255,255,255,0.45)'} 28%, ${maroon ? rgba(C.cream, 0.06) : 'rgba(255,255,255,0.08)'} 58%, ${maroon ? rgba(C.cream, 0.2) : 'rgba(255,255,255,0.55)'} 100%)`,
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
        }}
      />
      <div style={{position: 'absolute', inset: 0, borderRadius: r, ...contentStyle}}>{children}</div>
    </div>
  );
};

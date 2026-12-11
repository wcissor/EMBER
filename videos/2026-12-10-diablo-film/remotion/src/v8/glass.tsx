// Liquid glass for v8, in CSS (no operating system's assets), adapted from the first version's Glass
// (2026-12-08-diablo-intro/remotion/src/diablo/Glass.tsx):
// - frost: a real backdrop blur of what is behind the pane (the soft light, the conversation)
// - one light from the top left: a bright rim on the lit edges, a soft sheen, a faint maroon inner shadow on the far side
// - a whiter tint than the page and warm (maroon-tinted) shadows: the page has no grey in it
// The first version also bent the page in the edge band; that needed the page as art, and v8's page is soft light, so
// the frost carries the glass.
// Never put a filter, or an opacity under 1, on an ancestor of a pane: its backdrop blur would stop seeing the page.
import React from 'react';
import {SANS} from './fonts8';

export type PaneProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  tint?: number; // the white in the glass, 0–1
  frost?: number; // backdrop blur, px
  lift?: number; // 0–1: the shadow grows as the pane lifts
  deep?: number; // 0–1: a window's long, soft shadow under the pane's own (the Mac draws one under each window)
  light?: number; // CSS gradient angle: 135 = light from the top left
  opacity?: number;
  transform?: string; // about the centre
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

const WARM = '85,1,25'; // maroon, as rgb: shadows and hairlines are warm

export const GlassPane: React.FC<PaneProps> = ({
  x, y, w, h, r, tint = 0.52, frost = 18, lift = 0, deep = 0, light = 135, opacity = 1, transform, children, style,
}) => {
  if (opacity <= 0.001) return null;
  const rad = (light * Math.PI) / 180;
  const fx = Math.sin(rad); // the direction the light travels, towards the far side
  const fy = -Math.cos(rad);
  const outer = [
    ...(deep > 0 ? [`0 ${(14 + 18 * deep).toFixed(1)}px ${(40 + 50 * deep).toFixed(1)}px rgba(40,8,18,${(0.1 + 0.1 * deep).toFixed(3)})`] : []),
    `0 ${4 + 22 * lift}px ${16 + 34 * lift}px rgba(${WARM},${(0.07 + 0.06 * lift).toFixed(3)})`,
    `0 1px 2px rgba(${WARM},0.06)`,
    `0 0 0 1px rgba(${WARM},0.07)`,
  ].join(', ');
  const inner = [
    `inset ${(-1.2 * fx).toFixed(2)}px ${(-1.2 * fy).toFixed(2)}px 1px rgba(${WARM},0.08)`,
    `inset ${(-6 * fx).toFixed(2)}px ${(-8 * fy).toFixed(2)}px 18px rgba(${WARM},0.035)`,
  ].join(', ');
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
        backdropFilter: `blur(${frost}px) saturate(1.15)`,
        WebkitBackdropFilter: `blur(${frost}px) saturate(1.15)`,
        boxShadow: outer,
        ...style,
      }}
    >
      {/* tint and the far side's inner shadow */}
      <div style={{position: 'absolute', inset: 0, borderRadius: r, background: `rgba(255,252,247,${tint})`, boxShadow: inner}} />
      {/* sheen from the light */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          background: `linear-gradient(${light}deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.1) 42%, rgba(255,255,255,0) 70%)`,
        }}
      />
      {/* rim: lit edges bright, far edges faint */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: r,
          padding: 1.25,
          background: `linear-gradient(${light}deg, #FFFFFF 0%, rgba(255,255,255,0.45) 28%, rgba(255,255,255,0.08) 58%, rgba(255,255,255,0.55) 100%)`,
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
        }}
      />
      <div style={{position: 'absolute', inset: 0, borderRadius: r}}>{children}</div>
    </div>
  );
};

/** The toolbar's height and the screen's inset. The windows are a browser on the Mac: the page runs to the window's
 *  edges under a glass toolbar. */
export const WIN = {title: 66, inset: 0, r: 30};

/** The window buttons at the top left, in the colours a Mac draws them (close, minimise, full screen). */
const LIGHTS = [
  {fill: '#FF5F57', rim: '#E0443E'},
  {fill: '#FEBC2E', rim: '#DEA123'},
  {fill: '#28C840', rim: '#1AAB29'},
];
const ICON = '#3A3A3C';
const CAP = {h: 44, w: 146};
/** The address field, centred in the toolbar. */
const FIELD = {w: 400, h: 44};

/** A capsule of toolbar controls: a lighter piece of glass inside the toolbar, as browsers on the Mac draw them since
 *  2025. Its icons are drawn here for the film (24 px boxes, a 1.9 px line), three to a capsule. */
const Capsule: React.FC<{x: number; icons: React.ReactNode[]}> = ({x, icons}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: WIN.title / 2 - CAP.h / 2,
      width: CAP.w,
      height: CAP.h,
      borderRadius: CAP.h / 2,
      background: 'rgba(255,255,255,0.62)',
      boxShadow: `0 1px 3px rgba(${WARM},0.08), 0 0 0 1px rgba(${WARM},0.05), inset 0 1px 0 rgba(255,255,255,0.9)`,
    }}
  >
    {icons.map((icon, i) => (
      <svg key={i} width={24} height={24} viewBox="0 0 24 24" style={{position: 'absolute', left: 13 + i * 46, top: CAP.h / 2 - 12}}>
        <g fill="none" stroke={ICON} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
          {icon}
        </g>
      </svg>
    ))}
  </div>
);

const SIDEBAR = (
  <>
    <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
    <path d="M9 4.5v15" />
  </>
);
const BACK = <path d="M14.5 5.5L8 12l6.5 6.5" />;
const FORWARD = <path d="M9.5 5.5L16 12l-6.5 6.5" opacity={0.3} />;
const SHARE = (
  <>
    <path d="M12 3.5v11M8 7.5l4-4 4 4" />
    <path d="M8 10.5H7a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />
  </>
);
const PLUS = <path d="M12 5v14M5 12h14" />;
const TABS = (
  <>
    <rect x="8" y="8" width="12" height="12" rx="2.5" />
    <path d="M4.5 15.5v-9a2 2 0 0 1 2-2h9" />
  </>
);
const RELOAD = (
  <>
    <path d="M18.5 12a6.5 6.5 0 1 1-1.9-4.6" />
    <path d="M18.6 4.6v3.6H15" />
  </>
);

/** A window for an app Diablo works in: a browser on the Mac, in the film's glass. The toolbar holds the window
 *  buttons, a capsule with the sidebar, back and forward, the page's address centred in its field (with reload), and a
 *  capsule with share, new tab and the tabs. The page fills the window under it. Nothing in it is a logo. */
export const GlassWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  address: string;
  lift?: number;
  opacity?: number;
  transform?: string;
  children?: React.ReactNode;
}> = ({x, y, w, h, address, lift = 0.6, opacity = 1, transform, children}) => {
  const fieldX = w / 2 - FIELD.w / 2;
  return (
    <GlassPane x={x} y={y} w={w} h={h} r={WIN.r} tint={0.5} frost={22} lift={lift} deep={lift} opacity={opacity} transform={transform}>
      {LIGHTS.map((l, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 34 + i * 30 - 10,
            top: WIN.title / 2 - 10,
            width: 20,
            height: 20,
            borderRadius: 10,
            background: l.fill,
            boxShadow: `inset 0 0 0 1px ${l.rim}`,
          }}
        />
      ))}
      <Capsule x={128} icons={[SIDEBAR, BACK, FORWARD]} />
      <div
        style={{
          position: 'absolute',
          left: fieldX,
          top: WIN.title / 2 - FIELD.h / 2,
          width: FIELD.w,
          height: FIELD.h,
          borderRadius: FIELD.h / 2,
          background: 'rgba(255,255,255,0.72)',
          boxShadow: `0 1px 3px rgba(${WARM},0.08), 0 0 0 1px rgba(${WARM},0.05), inset 0 1px 0 rgba(255,255,255,0.9)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: SANS,
          fontWeight: 400,
          fontSize: 24,
          color: '#2C2C2E',
          whiteSpace: 'nowrap',
        }}
      >
        {address}
        <svg width={24} height={24} viewBox="0 0 24 24" style={{position: 'absolute', right: 14, top: FIELD.h / 2 - 12}}>
          <g fill="none" stroke={ICON} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" opacity={0.75}>
            {RELOAD}
          </g>
        </svg>
      </div>
      <Capsule x={w - 24 - CAP.w} icons={[SHARE, PLUS, TABS]} />
      <div
        style={{
          position: 'absolute',
          left: WIN.inset,
          right: WIN.inset,
          top: WIN.title,
          bottom: WIN.inset,
          borderRadius: `0 0 ${WIN.r}px ${WIN.r}px`,
          overflow: 'hidden',
          background: '#FFFFFF',
          boxShadow: `inset 0 1px 0 rgba(${WARM},0.08)`,
        }}
      >
        {children}
      </div>
    </GlassPane>
  );
};

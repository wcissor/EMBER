// Liquid glass for v8, in CSS (no Apple assets), adapted from the first version's Glass
// (2026-12-08-diablo-intro/remotion/src/diablo/Glass.tsx):
// - frost: a real backdrop blur of what is behind the pane (the soft light, the conversation)
// - one light from the top left: a bright rim on the lit edges, a soft sheen, a faint maroon inner shadow on the far side
// - a whiter tint than the page and warm (maroon-tinted) shadows: the page has no grey in it
// The first version also bent the page in the edge band; that needed the page as art, and v8's page is soft light, so
// the frost carries the glass.
// Never put a filter, or an opacity under 1, on an ancestor of a pane: its backdrop blur would stop seeing the page.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';

export type PaneProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  tint?: number; // the white in the glass, 0–1
  frost?: number; // backdrop blur, px
  lift?: number; // 0–1: the shadow grows as the pane lifts
  light?: number; // CSS gradient angle: 135 = light from the top left
  opacity?: number;
  transform?: string; // about the centre
  children?: React.ReactNode;
  style?: React.CSSProperties;
};

const WARM = '85,1,25'; // maroon, as rgb: shadows and hairlines are warm

export const GlassPane: React.FC<PaneProps> = ({
  x, y, w, h, r, tint = 0.52, frost = 18, lift = 0, light = 135, opacity = 1, transform, children, style,
}) => {
  if (opacity <= 0.001) return null;
  const rad = (light * Math.PI) / 180;
  const fx = Math.sin(rad); // the direction the light travels, towards the far side
  const fy = -Math.cos(rad);
  const outer = [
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

/** The title strip's height and the inset of the screen inside a window. */
export const WIN = {title: 56, inset: 10, r: 30};

/** A glass window for an app Diablo works in: a title strip and the app's screen inset in it. In a browser (`app`
 *  unset) the strip holds three dots, the film's own (soft maroon tints, not any operating system's), and the page's
 *  address in a pill; for a desktop app it holds the app's title at the left and the three window buttons (minimise,
 *  maximise, close) at the right, drawn in the same soft tints. */
export const GlassWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  address?: string;
  app?: string;
  lift?: number;
  opacity?: number;
  transform?: string;
  children?: React.ReactNode;
}> = ({x, y, w, h, address = '', app, lift = 0.6, opacity = 1, transform, children}) => {
  const pillW = address.length * 24 * 0.6 + 44;
  const mono: React.CSSProperties = {fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, color: C.muted, whiteSpace: 'nowrap'};
  return (
    <GlassPane x={x} y={y} w={w} h={h} r={WIN.r} tint={0.46} frost={22} lift={lift} opacity={opacity} transform={transform}>
      {app ? (
        <>
          <div style={{position: 'absolute', left: 30, top: WIN.title / 2 - 15, lineHeight: '30px', ...mono}}>{app}</div>
          <svg width={150} height={24} viewBox="0 0 150 24" style={{position: 'absolute', right: 28, top: WIN.title / 2 - 12}}>
            <g fill="none" stroke={rgba(C.maroon, 0.42)} strokeWidth={1.8} strokeLinecap="round">
              <path d="M8 12h16" />
              <rect x="66" y="4" width="16" height="16" rx="2.5" />
              <path d="M128 4l16 16M144 4l-16 16" />
            </g>
          </svg>
        </>
      ) : (
        <>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 24 + i * 24,
                top: WIN.title / 2 - 7,
                width: 14,
                height: 14,
                borderRadius: 7,
                background: rgba(C.maroon, 0.16 - i * 0.03),
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              left: w / 2 - pillW / 2,
              top: WIN.title / 2 - 19,
              width: pillW,
              height: 38,
              borderRadius: 19,
              background: 'rgba(255,255,255,0.6)',
              boxShadow: `inset 0 0 0 1px rgba(${WARM},0.06)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              ...mono,
            }}
          >
            {address}
          </div>
        </>
      )}
      <div
        style={{
          position: 'absolute',
          left: WIN.inset,
          right: WIN.inset,
          top: WIN.title,
          bottom: WIN.inset,
          borderRadius: WIN.r - WIN.inset,
          overflow: 'hidden',
          background: '#FFFFFF',
          boxShadow: `0 0 0 1px rgba(${WARM},0.06)`,
        }}
      >
        {children}
      </div>
    </GlassPane>
  );
};

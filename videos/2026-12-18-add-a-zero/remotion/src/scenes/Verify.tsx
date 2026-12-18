// The real page: voluntrack.site/verify, captured on a phone-sized viewport (432×768 at 2.5×) while the example ID
// was typed one character per screenshot and Check was pressed. Shown in a window at 0.84 so its words sit inside
// the safe zone. The record card on top is our illustration (marked "Example record"), not the site's result page.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {E, lerp, prog} from '../anim';
import {C, STR} from '../config';
import {FONT} from '../fonts';
import {Eyebrow, Pill} from '../Statement';

export const WIN = {x: 86, y: 230, scale: 0.84, cropTop: 40, rows: 1250};
const winW = 1080 * WIN.scale;
const winH = WIN.rows * WIN.scale;
/** capture px → screen px */
export const capToScreen = (x: number, y: number) => [WIN.x + x * WIN.scale, WIN.y + (y - WIN.cropTop) * WIN.scale];

export type VerifyCues = {focus: number; type: number; hover: number; press: number; release: number; result: number; free: number};

const frameFile = (f: number, c: VerifyCues) => {
  if (f < c.focus) return 'v_000';
  if (f < c.type) return 'v_001';
  if (f < c.hover) return `v_${String(Math.min(26, 2 + (f - c.type))).padStart(3, '0')}`;
  if (f < c.press) return 'v_hover';
  if (f < c.release) return 'v_press';
  return 'v_hover';
};

// "checking is free." on the capture (measured with a DOM Range on the scrolled page, device px)
const FREE = [
  [655, 1104, 227, 65],
  [43, 1176, 162, 65],
];

export const VerifyWindow: React.FC<{f: number; c: VerifyCues}> = ({f, c}) => {
  const file = frameFile(f, c);
  return (
    <div
      style={{
        position: 'absolute',
        left: WIN.x,
        top: WIN.y,
        width: winW,
        height: winH,
        borderRadius: 36,
        overflow: 'hidden',
        boxShadow: '0 0 0 2px #1E2B50, 0 30px 90px rgba(0,0,0,0.5)',
        background: C.night,
      }}
    >
      <Img src={staticFile(`capture/${file}.png`)} style={{position: 'absolute', left: 0, top: -WIN.cropTop * WIN.scale, width: winW, height: 1920 * WIN.scale}} />
      {/* address: the page is voluntrack.site/verify */}
      <div
        style={{
          position: 'absolute',
          left: 24,
          top: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 20px 10px 16px',
          borderRadius: 999,
          background: 'rgba(26,39,71,0.92)',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 28,
          lineHeight: 1,
          color: C.soft,
        }}
      >
        <svg width={20} height={24} viewBox="0 0 20 24">
          <rect x={1} y={10} width={18} height={13} rx={3} fill={C.soft} />
          <path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke={C.soft} strokeWidth={2.6} />
        </svg>
        {STR.verify.url}
      </div>
      {/* "checking is free." gets one marker sweep on "Free." */}
      {FREE.map(([x, y, w, h], i) => {
        const t = prog(f, c.free + i * 5, 6, E.out);
        if (t <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: (x - 6) * WIN.scale,
              top: (y - WIN.cropTop + 4) * WIN.scale,
              width: (w + 12) * WIN.scale * t,
              height: (h - 6) * WIN.scale,
              borderRadius: 8,
              background: C.tint,
              mixBlendMode: 'multiply',
            }}
          />
        );
      })}
    </div>
  );
};

/** Illustration of what a school sees for a real ID: hours, roles and who confirmed them. */
export const RecordCard: React.FC<{f: number; at: number}> = ({f, at}) => {
  const t = prog(f, at, 12, E.expo);
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        top: lerp(1000, 866, t),
        width: 960,
        height: 226,
        borderRadius: 32,
        background: C.paper,
        boxShadow: '0 30px 80px rgba(11,21,48,0.35)',
        opacity: t,
      }}
    >
      <div style={{position: 'absolute', left: 40, top: 38, width: 64, height: 64, borderRadius: 32, background: C.accent}}>
        <svg width={64} height={64} viewBox="0 0 64 64">
          <path d="M19 33l9 9L46 23" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Eyebrow color={C.accent} style={{position: 'absolute', left: 128, top: 42}}>
        {STR.verify.found}
      </Eyebrow>
      <div style={{position: 'absolute', right: 36, top: 30}}>
        <Pill bg={C.paper2} color={C.inkSoft} size={28}>
          {STR.verify.example}
        </Pill>
      </div>
      <div style={{position: 'absolute', left: 128, top: 88, fontFamily: FONT, fontWeight: 800, fontSize: 54, lineHeight: 1, letterSpacing: '-0.02em', color: C.ink}}>{STR.verify.line}</div>
      <div style={{position: 'absolute', left: 128, top: 158, fontFamily: FONT, fontWeight: 600, fontSize: 32, lineHeight: 1, color: C.inkSoft}}>{STR.verify.orgs}</div>
    </div>
  );
};

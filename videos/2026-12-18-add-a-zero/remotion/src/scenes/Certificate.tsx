// The light sheet (the site's --sheet-bg with its dot grid) slides up over the planet, and the small certificate
// grows into the full one: 16 hours, 3 roles, and the ID printed at the bottom, which gets a marker on "ID".
import React from 'react';
import {E, clamp01, lerp, prog, smooth} from '../anim';
import {C, DEMO, DEMO_HOURS, STR} from '../config';
import {FONT} from '../fonts';
import {Digits, layoutNum} from '../Num';
import {Eyebrow, Pill} from '../Statement';
import {Logo} from '../Logo';
import {MINI} from './Planet';

export const SHEET_TOP = 236;
export const CERT = {x: 110, y: 500, w: 860, h: 730};

/** The sheet: #F3F7FC, a dot grid every 24 px (rgba(31,91,196,.22)), rounded top corners. */
export const Sheet: React.FC<{top: number}> = ({top}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top,
      width: 1080,
      height: 1920 - SHEET_TOP + 60,
      borderRadius: 40,
      background: C.sheet,
      backgroundImage: 'radial-gradient(rgba(31,91,196,0.22) 1.6px, transparent 1.8px)',
      backgroundSize: '36px 36px',
      backgroundPosition: '18px 18px',
      boxShadow: '0 -30px 80px rgba(0,8,20,0.45)',
    }}
  />
);

const PAD = 56;
const NUM_MINI = 84;
const NUM_FULL = 190;
/** Advance of "h" in Plus Jakarta Sans 700, per px of font size (593 / 1000). */
const H_ADV = 0.593;

/**
 * Certificate content in card coordinates. t = 0 is the planet's small certificate, t = 1 the full one.
 * The parts both share (logo, label, name, the 16 and its unit) travel to their slots, down first and
 * then left, so they never cross; the label grows into its full title and "h" into "hours"; what only
 * the full certificate has fades in last. `mark` 0..1 sweeps a marker under the ID.
 */
export const CertContent: React.FC<{t: number; mark: number}> = ({t, mark}) => {
  const ty = 1 - (1 - t) * (1 - t);
  const tx = smooth(0.3, 1, t);
  const fade = (a: number, b: number) => clamp01((t - a) / (b - a));
  const logoS = lerp(76, 64, t);
  const logoX = lerp(28, PAD, t);
  const logoY = lerp(27, PAD, t);
  const lx = lerp(124, PAD, tx);
  const nSize = lerp(NUM_MINI, NUM_FULL, t);
  const nW = (s: number) => layoutNum(String(DEMO_HOURS), s).width;
  const nX = lerp(MINI.w - 40 - 46 - nW(NUM_MINI), PAD - 6, tx);
  const nBase = lerp(92, 460, ty);
  const uX = nX + nW(nSize) + lerp(46 - H_ADV * 40, 16, tx);
  const titleRest = STR.cert.title.slice(STR.cert.mini.length);
  const unitRest = STR.cert.hoursUnit.slice(1);
  const idW = 676;
  const rest = fade(0.55, 1);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: logoX, top: logoY}}>
        <Logo size={logoS} bg={C.ink} />
      </div>
      <div style={{position: 'absolute', left: logoX + logoS + 16, top: logoY + logoS / 2 - 18, opacity: fade(0.45, 0.85), fontFamily: FONT, fontWeight: 800, fontSize: 36, lineHeight: 1, letterSpacing: '-0.02em', color: C.ink, whiteSpace: 'nowrap'}}>
        VolunTrack
      </div>
      <div style={{position: 'absolute', right: PAD, top: PAD + 14, opacity: fade(0.5, 0.9)}}>
        <Pill bg={C.paper2} color={C.inkSoft} size={28} style={{letterSpacing: '0.08em', textTransform: 'uppercase'}}>
          {STR.cert.example}
        </Pill>
      </div>
      <Eyebrow style={{position: 'absolute', left: lx, top: lerp(34, 168, ty), whiteSpace: 'nowrap'}}>
        {STR.cert.mini}
        <span style={{opacity: fade(0.35, 0.75)}}>{titleRest}</span>
      </Eyebrow>
      <div style={{position: 'absolute', left: lx, top: lerp(74, 214, ty), fontFamily: FONT, fontWeight: 700, fontSize: lerp(32, 56, t), lineHeight: 1, letterSpacing: `${lerp(0, -0.02, t)}em`, color: C.ink, whiteSpace: 'nowrap'}}>
        {DEMO.name}
      </div>
      <svg width={CERT.w} height={CERT.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <Digits text={String(DEMO_HOURS)} size={nSize} x={nX} y={nBase} fill={C.accent} />
        <text x={uX} y={nBase} fontFamily="Plus Jakarta Sans" fontWeight={700} fontSize={lerp(40, 54, t)} fill={C.ink}>
          {STR.cert.hoursUnit.slice(0, 1)}
          <tspan fillOpacity={fade(0.4, 0.8)}>{unitRest}</tspan>
        </text>
      </svg>
      <div style={{opacity: rest}}>
        <div style={{position: 'absolute', left: PAD, top: 486, fontFamily: FONT, fontWeight: 600, fontSize: 32, lineHeight: 1.2, color: C.inkSoft, whiteSpace: 'nowrap'}}>{STR.cert.summary}</div>
        <div style={{position: 'absolute', left: PAD, right: PAD, top: 572, height: 2, background: C.paper3}} />
        <Eyebrow style={{position: 'absolute', left: PAD, top: 610}}>{STR.cert.idLabel}</Eyebrow>
        <div style={{position: 'absolute', left: PAD - 10, top: 642, width: (idW + 20) * mark, height: 56, borderRadius: 10, background: C.tint}} />
        <div style={{position: 'absolute', left: PAD, top: 650, fontFamily: FONT, fontWeight: 700, fontSize: 40, lineHeight: 1, letterSpacing: '0.04em', color: C.ink, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
          {DEMO.id}
        </div>
      </div>
    </div>
  );
};

/** The card that grows from the planet's small certificate into the full one as the sheet rises. */
export const CertMorph: React.FC<{f: number; at: number; dur: number; mark: number; offsetY?: number}> = ({f, at, dur, mark, offsetY = 0}) => {
  const t = prog(f, at, dur, E.cam);
  const x = lerp(MINI.x, CERT.x, t), y = lerp(MINI.y, CERT.y, t) + offsetY;
  const w = lerp(MINI.w, CERT.w, t), h = lerp(MINI.h, CERT.h, t);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: lerp(28, 36, t),
        background: C.paper,
        boxShadow: `0 ${lerp(24, 30, t)}px ${lerp(60, 90, t)}px rgba(11,21,48,${lerp(0.55, 0.16, t)})`,
        overflow: 'hidden',
      }}
    >
      <CertContent t={t} mark={mark} />
    </div>
  );
};

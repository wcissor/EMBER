// The CV card. Hook: "Volunteer", hours 30, and a zero added on "zero" (300); the camera then dives through that
// zero's counter into the planet. Dare: the same CV now cites its certificate ID; a zero added on "zero" turns red
// against the record (16 h), shakes and falls off the card.
import React from 'react';
import {E, lerp, mixHex, prog} from '../anim';
import {C, DEMO, STR} from '../config';
import {FONT} from '../fonts';
import {Digits, glyph, layoutNum, zeroGeom} from '../Num';
import {Eyebrow} from '../Statement';

export const CVL = {
  card: {x: 120, y: 600, w: 840, h: 640, r: 36},
  x: 176,
  numSize: 240,
  numBase: 1140,
};

/** Centre of the counter of digit i of `text` on the card (screen px, before any camera move). */
export const counterAt = (text: string, i: number) => {
  const {items} = layoutNum(text, CVL.numSize);
  const z = zeroGeom(CVL.numSize);
  return {x: CVL.x + items[i].x + z.counter.cx, y: CVL.numBase + z.counter.cy};
};

const typed = (text: string, f: number, start: number, per: number) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((f - start) / per) + 1));
  return f < start ? '' : text.slice(0, n);
};

const Caret: React.FC<{x: number; y: number; h: number; f: number; solid?: boolean; color?: string}> = ({x, y, h, f, solid, color = C.accent}) => {
  const on = solid || Math.floor(f / 16) % 2 === 0;
  return <rect x={x} y={y} width={7} height={h} rx={2} fill={color} opacity={on ? 1 : 0} />;
};

export type CVState = {
  f: number;
  /** frames at which each character of "Volunteer" appears (start, per char) */
  roleType?: [number, number];
  digits: string; // digits already on the card before any typing
  typeDigits?: {text: string; at: number[]}; // digits typed after `digits`, each at its frame
  newZeroIndex?: number; // index (in the full number) of the zero that was added: drawn in the accent colour
  portal?: number; // 0..1: the paper inside that zero's counter fades (the camera dives through it)
  reject?: {at: number; dropAt: number}; // dare: turns red at `at`, shakes, falls from `dropAt`
  certLine?: boolean; // dare: the CV cites its certificate ID
  record?: {at: number}; // dare: "Checked: 16 h" chip
  caretFrom?: number; // the caret moves to the hours field at this frame
};

export const CVCard: React.FC<CVState> = ({f, roleType, digits, typeDigits, newZeroIndex, portal = 0, reject, certLine, record, caretFrom = -1e9}) => {
  const {card} = CVL;
  const role = roleType ? typed(STR.cv.role, f, roleType[0], roleType[1]) : STR.cv.role;
  const roleDone = !roleType || role.length === STR.cv.role.length;
  // the number as it stands at frame f
  let num = digits;
  if (typeDigits) typeDigits.text.split('').forEach((ch, k) => f >= typeDigits.at[k] && (num += ch));
  const {items, width} = layoutNum(num || '0', CVL.numSize);
  const lastTyped = typeDigits ? Math.max(...typeDigits.at.filter((a) => a <= f), -1e9) : -1e9;
  const capH = 0.745 * CVL.numSize;
  // the zero that was added: pop in, then (dare) red, shake, fall
  const zi = newZeroIndex ?? -1;
  const zAt = typeDigits && zi >= digits.length ? typeDigits.at[zi - digits.length] : 1e9;
  const pop = prog(f, zAt, 6, E.expo);
  let zFill: string = C.accent;
  let zdx = 0, zdy = 0, zrot = 0;
  if (reject) {
    zFill = mixHex(C.accent, C.red, prog(f, reject.at, 5, E.out));
    const sh = f >= reject.at + 2 && f < reject.dropAt ? Math.sin((f - reject.at - 2) * 2.1) * 9 * (1 - (f - reject.at - 2) / (reject.dropAt - reject.at)) : 0;
    zdx = sh;
    if (f >= reject.dropAt) {
      const t = f - reject.dropAt;
      zdy = 0.5 * 5.4 * t * t - 6 * t; // a small hop, then gravity
      zdx = 2.2 * t;
      zrot = 2.6 * t;
    }
  }
  const zGone = reject && f >= reject.dropAt + 24;
  // where the caret sits
  const inHours = f >= caretFrom;
  const caretH = capH * 1.02;
  const numW = num ? width : 0;
  const zg = zeroGeom(CVL.numSize);
  const counterPath = zi >= 0 && zi < num.length ? glyph('0').inner! : null;
  const zx = zi >= 0 && zi < num.length ? CVL.x + items[zi].x : 0;
  const shownNumW = reject && f >= reject.dropAt ? layoutNum(num.slice(0, zi), CVL.numSize).width : numW;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <defs>
          <filter id="cvShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="24" stdDeviation="28" floodColor="#000814" floodOpacity="0.55" />
          </filter>
        </defs>
        {/* paper; once the dive starts, the added zero's counter is cut out of it (the window into the planet) */}
        {portal > 0 && counterPath ? (
          <>
            <defs>
              <mask id="portalMask" maskUnits="userSpaceOnUse" x={-1e5} y={-1e5} width={2e5} height={2e5}>
                <rect x={-1e5} y={-1e5} width={2e5} height={2e5} fill="#fff" />
                <path d={counterPath} transform={`translate(${zx} ${CVL.numBase}) scale(${zg.s})`} fill="#000" />
              </mask>
            </defs>
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={card.r} fill={C.paper} filter="url(#cvShadow)" mask="url(#portalMask)" />
            <path d={counterPath} transform={`translate(${zx} ${CVL.numBase}) scale(${zg.s})`} fill={C.paper} opacity={1 - portal} />
          </>
        ) : (
          <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={card.r} fill={C.paper} filter="url(#cvShadow)" />
        )}
        {/* header: a placeholder photo and two lines (no real person) */}
        <circle cx={card.x + 56 + 36} cy={card.y + 56 + 36} r={36} fill="#E3E9F4" />
        <rect x={card.x + 56 + 96} y={card.y + 66} width={300} height={26} rx={13} fill="#DCE4F1" />
        <rect x={card.x + 56 + 96} y={card.y + 106} width={210} height={18} rx={9} fill="#E9EEF7" />
        <rect x={CVL.x} y={card.y + 156} width={card.w - 112} height={2} fill="#E6ECF6" />
        {/* the hours */}
        <Digits
          text={num}
          size={CVL.numSize}
          x={CVL.x}
          y={CVL.numBase}
          fill={C.ink}
          style={(i) => {
            if (i !== zi) return {};
            if (zGone) return {hidden: true};
            return {fill: zFill, scale: lerp(0.55, 1, pop), opacity: pop, dx: zdx, dy: zdy, rotate: zrot};
          }}
        />
        {inHours && roleDone ? (
          <Caret x={CVL.x + shownNumW + (num ? 14 : 0)} y={CVL.numBase - capH} h={caretH} f={f} solid={f - lastTyped < 10} />
        ) : null}
      </svg>
      {/* labels and typed text */}
      <Eyebrow style={{position: 'absolute', right: 1080 - (card.x + card.w - 56), top: card.y + 68}}>{STR.cv.eyebrow}</Eyebrow>
      <Eyebrow style={{position: 'absolute', left: CVL.x, top: card.y + 190}}>{STR.cv.section}</Eyebrow>
      <div style={{position: 'absolute', left: CVL.x, top: card.y + 232, fontFamily: FONT, fontWeight: 700, fontSize: 60, lineHeight: 1, letterSpacing: '-0.02em', color: C.ink, whiteSpace: 'nowrap'}}>
        {role}
        {!inHours ? <span style={{display: 'inline-block', width: 7, height: 58, marginLeft: 8, verticalAlign: -8, borderRadius: 2, background: C.accent, opacity: !roleDone || Math.floor(f / 16) % 2 === 0 ? 1 : 0}} /> : null}
      </div>
      <Eyebrow style={{position: 'absolute', left: CVL.x, top: card.y + 318}}>{STR.cv.hours}</Eyebrow>
      {certLine ? (
        <div style={{position: 'absolute', left: CVL.x, top: CVL.numBase + 28, fontFamily: FONT, fontWeight: 700, fontSize: 30, lineHeight: 1, letterSpacing: '0.04em', color: C.inkSoft, whiteSpace: 'nowrap'}}>
          {DEMO.id}
        </div>
      ) : null}
      {record ? <RecordChip f={f} at={record.at} right={1080 - (card.x + card.w - 56)} y={card.y + 300} /> : null}
    </div>
  );
};

/** "✓ Checked: 16 h": what the record says, next to the number on the dare CV. */
const RecordChip: React.FC<{f: number; at: number; right: number; y: number}> = ({f, at, right, y}) => {
  const t = prog(f, at, 8, E.expo);
  if (t <= 0) return null;
  const pulse = 1 + 0.06 * Math.sin(Math.PI * prog(f, at + 8, 10, E.linear));
  return (
    <div
      style={{
        position: 'absolute',
        right,
        top: y,
        transform: `translateY(${(1 - t) * 16}px) scale(${pulse})`,
        transformOrigin: 'right center',
        opacity: t,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 22px 14px 16px',
        borderRadius: 999,
        background: C.accent,
        color: C.white,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 32,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      <svg width={30} height={30} viewBox="0 0 30 30">
        <circle cx={15} cy={15} r={15} fill={C.white} />
        <path d="M8.5 15.5l4.2 4.2L21.5 10.5" fill="none" stroke={C.accent} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {STR.record}
    </div>
  );
};

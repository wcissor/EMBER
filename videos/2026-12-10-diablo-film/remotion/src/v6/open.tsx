// Scenes A–C (v4's opening, shortened). A: the bull comes into focus on maroon and the name types out from behind its
// right edge as it slides over. B (after the hard cut): on the deep field, the square (the infrastructure) lands and
// three flat discs (agents, tools, knowledge) grow out of it and circle it slowly enough to read. C: the camera flies
// through the square, which becomes the light page.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TL} from './config';
import {copy} from './copy';
import {C, DEEP_BG, FIELD_BG, FONT, TYPE, mix, rgba} from '../film/theme';
import {EASE, ease, lerp} from '../film/motion';
import {FULL, MarkFull} from '../film/Mark';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';

// ---- A: the opening field
const MARK_H = 176;
const MARK_WA = (MARK_H * FULL.w) / FULL.h;
const GAP_A = 30;
const WORD_W = serifW('Diablo', 124, 500, -0.02); // the name is the same in every language
const LOCK_LEFT = 540 - (MARK_WA + GAP_A + WORD_W) / 2;

export const OpenA: React.FC<{f: number}> = ({f}) => {
  if (f >= TL.cut) return null;
  const sharp = ease(f, -2, TL.markSharp + 2, EASE.settle);
  const slide = ease(f, TL.wordType[0] - 4, 22, EASE.camera);
  const markX = lerp(540, LOCK_LEFT + MARK_WA / 2, slide);
  // The name rides on the mark's right edge, so its letters come out beside the bull while it slides, never over it.
  const wordLeft = markX + MARK_WA / 2 + GAP_A;
  const push = 1 + 0.035 * (f / TL.cut);
  return (
    <AbsoluteFill style={{background: FIELD_BG}}>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 540px'}}>
        <div
          style={{
            position: 'absolute',
            left: markX - MARK_WA / 2,
            top: 540 - MARK_H / 2,
            opacity: 0.3 + 0.7 * sharp,
            filter: sharp < 1 ? `blur(${(1 - sharp) * 28}px)` : undefined,
            transform: `scale(${1.12 - 0.12 * sharp})`,
          }}
        >
          <MarkFull height={MARK_H} color={C.cream} />
        </div>
        <div style={{position: 'absolute', left: wordLeft, top: 540 - 70, height: 140, display: 'flex', alignItems: 'center'}}>
          {copy().word.split('').map((ch, i) => {
            const t = ease(f, TL.wordType[i], 5, EASE.enter);
            return (
              <span key={i} style={{...TYPE.word, color: C.cream, opacity: t, display: 'inline-block', transform: `translateY(${(1 - t) * 10}px)`}}>
                {ch}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SQUARE = 150;

// ---- C: the parts circle the square, then the camera flies through it.
const DISCS = [
  {key: 'agents', glyph: 'chat', fill: C.pink},
  {key: 'tools', glyph: 'calendarCheck', fill: C.ochre},
  {key: 'knowledge', glyph: 'file', fill: '#EADCC6'},
] as const;
// The orbit's front passes well below the square's label (its discs' tops stay under y 669, 28 px clear of it). It
// turns slowly (about 1.5° a frame at most, so its labels stay readable under the motion blur) to where the camera
// meets one disc at the upper left and two at the sides: they leave the frame by the top and the sides, never under
// the tag.
const ORBIT = {cx: 540, cy: 520, rx: 330, ry: 250};
const DISC = 188;

const Parts: React.FC<{f: number}> = ({f}) => {
  const out = ease(f, TL.fly, TL.page - TL.fly, EASE.accel); // the fly-through
  const s = Math.pow(13, out); // camera scale about the square
  const land = ease(f, TL.cut, 8, EASE.settle); // the square lands on the cut
  const born = ease(f, TL.orbit, 18, EASE.enter);
  const spin = 70 + 100 * ease(f, TL.orbit, TL.fly - TL.orbit + 6, EASE.drift) + 10 * ease(f, TL.fly - 6, 31, EASE.accel);
  const squareCol = mix(C.cream, C.page, ease(f, TL.fly + 6, 16, EASE.camera));
  const discs = DISCS.map((d, i) => {
    const th = ((spin + 90 + i * 120) * Math.PI) / 180;
    const z = (Math.sin(th) + 1) / 2; // 0 back … 1 front
    const x = ORBIT.cx + ORBIT.rx * Math.cos(th) * born;
    const y = ORBIT.cy + ORBIT.ry * Math.sin(th) * born - 18 * (1 - z);
    const sc = (0.84 + 0.22 * z) * born;
    return {name: copy().parts[d.key], glyph: d.glyph, fill: d.fill, x, y, z, sc};
  });
  const sq = SQUARE;
  // The label comes in once the first disc has grown down past it, and goes as the camera flies in. The connectors
  // pass behind it (a gap cut in them where it sits), so no line runs through its letters.
  const label = ease(f, TL.orbit + 10, 10, EASE.enter) * (1 - ease(f, TL.fly, 6, EASE.exit));
  return (
    <AbsoluteFill style={{transform: `translate(540px, 520px) scale(${s}) translate(-540px, -520px)`, transformOrigin: '0 0'}}>
      <svg width={1080} height={1080} style={{position: 'absolute', overflow: 'visible', opacity: born * (1 - out)}}>
        <defs>
          <mask id="c-label-gap" maskUnits="userSpaceOnUse" x={-1000} y={-1000} width={3080} height={3080}>
            <rect x={-1000} y={-1000} width={3080} height={3080} fill="white" />
            <rect x={380} y={604} width={320} height={52} rx={10} fill="black" opacity={label} />
          </mask>
        </defs>
        <g mask="url(#c-label-gap)">
          {discs.map((d, i) => (
            <line key={i} x1={540} y1={520} x2={d.x} y2={d.y} stroke={C.lineDark} strokeWidth={1.5 / Math.max(1, s * 0.6)} />
          ))}
        </g>
      </svg>
      {discs
        .filter((d) => d.z < 0.5)
        .map((d) => (
          <Disc key={d.name} d={d} fade={out} />
        ))}
      <div
        style={{
          position: 'absolute',
          left: 540 - sq / 2,
          top: 520 - sq / 2,
          width: sq,
          height: sq,
          borderRadius: 30,
          background: squareCol,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: land,
          transform: `scale(${0.8 + 0.2 * land})`,
          boxShadow: `0 30px 80px rgba(0,0,0,${0.35 * (1 - out)})`,
        }}
      >
        <Glyph name="server" size={64} color={C.maroon} stroke={1.6} style={{opacity: land * (1 - ease(f, TL.fly, 8, EASE.exit))}} />
      </div>
      <div style={{position: 'absolute', left: 340, width: 400, top: 520 + sq / 2 + 18, textAlign: 'center', ...TYPE.label, fontSize: 28, color: rgba(C.cream, 0.9), opacity: label}}>
        {copy().parts.infra}
      </div>
      {discs
        .filter((d) => d.z >= 0.5)
        .map((d) => (
          <Disc key={d.name} d={d} fade={out} />
        ))}
    </AbsoluteFill>
  );
};

const Disc: React.FC<{d: {name: string; glyph: string; fill: string; x: number; y: number; z: number; sc: number}; fade: number}> = ({d, fade}) => {
  const D = DISC;
  return (
    <div
      style={{
        position: 'absolute',
        left: d.x - D / 2,
        top: d.y - D / 2,
        width: D,
        height: D,
        borderRadius: D / 2,
        background: d.fill,
        transform: `scale(${d.sc})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        opacity: 1 - fade * 0.4,
        filter: `brightness(${0.82 + 0.18 * d.z})`,
      }}
    >
      <Glyph name={d.glyph} size={38} color={C.deep} stroke={1.8} />
      <div style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 28, lineHeight: 1, color: C.deep, whiteSpace: 'nowrap'}}>{d.name}</div>
    </div>
  );
};

export const OpenBC: React.FC<{f: number}> = ({f}) => {
  if (f < TL.cut || f >= TL.page + 1) return null;
  return (
    <AbsoluteFill style={{background: DEEP_BG}}>
      <Parts f={f} />
    </AbsoluteFill>
  );
};

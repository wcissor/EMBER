// Scenes A–C (v4's opening, unchanged in motion). A: the bull comes into focus on maroon and the name types out from
// behind its right edge as it slides over. B (after the hard cut): a cream pill grows into a code card on the deep
// field, tilts, and shrinks to a square. C: three flat discs (agents, tools, knowledge) circle the square (the
// infrastructure), then the camera flies through the square, which becomes the light page.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TL} from './config';
import {CODE, copy} from './copy';
import {C, DEEP_BG, FIELD_BG, FONT, TYPE, mix, rgba} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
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

// Code colouring: keywords and strings.
const codeSpans = (line: string) => {
  const out: {t: string; c: string}[] = [];
  const re = /("[^"]*")|(\b(?:export|const)\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({t: line.slice(last, m.index), c: C.maroon});
    out.push({t: m[0], c: m[1] ? '#8A6514' : C.rose});
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({t: line.slice(last), c: C.maroon});
  return out;
};

const CARD = {w: 790, h: 452, r: 28};
const SQUARE = 150;

/** The code card's geometry at frame f: it grows from a pill, tilts, and shrinks to the square. */
const cardGeom = (f: number) => {
  const grow = ease(f, TL.cardGrow - 3, 17, EASE.settle);
  const shrink = ease(f, TL.cardShrink, 15, EASE.step);
  const w0 = lerp(150, CARD.w, grow);
  const h0 = lerp(48, CARD.h, grow);
  return {
    w: lerp(w0, SQUARE, shrink),
    h: lerp(h0, SQUARE, shrink),
    r: lerp(lerp(24, CARD.r, grow), 30, shrink),
    rx: lerp(lerp(12, 5, ease(f, TL.cardGrow, 50, EASE.drift)), 0, shrink),
    ry: lerp(lerp(-18, -7, ease(f, TL.cardGrow, 50, EASE.drift)), 0, shrink),
    // the code fades out gently, mostly before the shape snaps smaller (the step easing winds up, then snaps near 138)
    content: Math.min(ease(f, TL.cardGrow + 6, 10, EASE.enter), 1 - ease(f, TL.cardShrink - 6, 10, EASE.camera)),
    blur: 7 * bump(f, TL.cardShrink + 4, 12),
    pop: ease(f, TL.cut - 1, 5, EASE.enter),
  };
};

const CodeCard: React.FC<{f: number}> = ({f}) => {
  const g = cardGeom(f);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, perspective: 1800, perspectiveOrigin: '540px 520px'}}>
      <div
        style={{
          position: 'absolute',
          left: 540 - g.w / 2,
          top: 520 - g.h / 2,
          width: g.w,
          height: g.h,
          borderRadius: g.r,
          background: mix(C.card, C.cream, 1 - g.content),
          transform: `rotateX(${g.rx}deg) rotateY(${g.ry}deg) scale(${0.7 + 0.3 * g.pop})`,
          opacity: g.pop,
          overflow: 'hidden',
          filter: g.blur > 0.05 ? `blur(${g.blur}px)` : undefined,
          boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.h, opacity: g.content}}>
          <div style={{position: 'absolute', left: 32, top: 26, display: 'flex', alignItems: 'center', gap: 12}}>
            <Glyph name="file" size={22} color={C.muted} stroke={1.8} />
            <div style={{...TYPE.label, fontSize: 24}}>{CODE.file}</div>
          </div>
          <div style={{position: 'absolute', left: 0, top: 70, width: CARD.w, height: 1.5, background: rgba(C.maroon, 0.08)}} />
          {CODE.lines.map((line, i) => {
            const t = ease(f, TL.codeLines[i], 8, EASE.enter);
            return (
              <div key={i} style={{position: 'absolute', left: 30, top: 92 + i * 47, display: 'flex', opacity: t, transform: `translateY(${(1 - t) * 8}px)`}}>
                <span style={{...TYPE.code, color: rgba(C.muted, 0.7), width: 44, textAlign: 'right', marginRight: 26}}>{i + 1}</span>
                <span style={TYPE.code}>
                  {codeSpans(line).map((s, j) => (
                    <span key={j} style={{color: s.c}}>
                      {s.t}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---- C: the parts circle the square, then the camera flies through it.
const DISCS = [
  {key: 'agents', glyph: 'chat', fill: C.pink},
  {key: 'tools', glyph: 'calendarCheck', fill: C.ochre},
  {key: 'knowledge', glyph: 'file', fill: '#EADCC6'},
] as const;
// The orbit's front passes below the square's label (its discs' tops stay under y 649), so the label is never hidden.
// The orbit turns 170° before the fly-through, so the camera meets one disc at the upper left and two at the sides:
// they leave the frame by the top and the sides, never under the tag.
const ORBIT = {cx: 540, cy: 520, rx: 330, ry: 230};
const DISC = 188;

const Parts: React.FC<{f: number}> = ({f}) => {
  const out = ease(f, TL.fly, 25, EASE.accel); // the fly-through
  const s = Math.pow(13, out); // camera scale about the square
  const born = ease(f, TL.orbit - 2, 18, EASE.enter);
  const spin = ease(f, TL.orbit, 56, EASE.camera) * 170 + 10 * ease(f, TL.fly - 6, 31, EASE.accel);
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
  const label = ease(f, TL.orbit + 6, 10, EASE.enter) * (1 - ease(f, TL.fly, 6, EASE.exit));
  return (
    <AbsoluteFill style={{transform: `translate(540px, 520px) scale(${s}) translate(-540px, -520px)`, transformOrigin: '0 0'}}>
      <svg width={1080} height={1080} style={{position: 'absolute', overflow: 'visible', opacity: born * (1 - out)}}>
        <defs>
          <mask id="c-label-gap" maskUnits="userSpaceOnUse" x={-1000} y={-1000} width={3080} height={3080}>
            <rect x={-1000} y={-1000} width={3080} height={3080} fill="white" />
            <rect x={400} y={604} width={280} height={52} rx={10} fill="black" opacity={label} />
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
        }}
      >
        <Glyph name="server" size={64} color={C.maroon} stroke={1.6} style={{opacity: born * (1 - ease(f, TL.fly, 8, EASE.exit))}} />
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
      {f < TL.orbit ? <CodeCard f={f} /> : <Parts f={f} />}
    </AbsoluteFill>
  );
};

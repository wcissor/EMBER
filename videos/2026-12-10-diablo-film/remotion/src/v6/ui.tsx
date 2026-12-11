// Shared pieces: the camera, boxes, chips, nodes, pills, the caret, the send button, the test dot, the truth tag and
// the step word (v4's pieces without the captions).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, CHIP, FONT, SHADOW, TYPE, mix, rgba} from '../film/theme';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';
import {STEPS} from './config';
import {copy} from './copy';

/** A camera: world point (x, y) at the frame's centre, scaled by s, turned by r degrees. */
export type Cam = {x: number; y: number; s: number; r?: number};
export const camTransform = (c: Cam) => `translate(540px, 540px) rotate(${c.r ?? 0}deg) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;
export const World: React.FC<{cam: Cam; children: React.ReactNode; style?: React.CSSProperties}> = ({cam, children, style}) => (
  <AbsoluteFill style={{transform: camTransform(cam), transformOrigin: '0 0', ...style}}>{children}</AbsoluteFill>
);
/** Ease between camera keys: [frame, cam][]; holds before the first and after the last. */
export const camAt = (f: number, keys: [number, Cam][], fn: (t: number) => number = EASE.camera): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, c1] = keys[i];
    if (f <= f1) {
      const [f0, c0] = keys[i - 1];
      const t = fn(clamp01((f - f0) / (f1 - f0)));
      return {x: lerp(c0.x, c1.x, t), y: lerp(c0.y, c1.y, t), s: c0.s * Math.pow(c1.s / c0.s, t), r: lerp(c0.r ?? 0, c1.r ?? 0, t)};
    }
  }
  return keys[keys.length - 1][1];
};

/** An absolutely placed box, centred on (x, y). */
export const Box: React.FC<{x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x,
  y,
  w,
  h,
  style,
  children,
}) => <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', ...style}}>{children}</div>;

/** A small mono label on a tint (the plan's chips). */
export const Chip: React.FC<{kind: string; label: string; style?: React.CSSProperties}> = ({kind, label, style}) => {
  const k = CHIP[kind];
  return (
    <div
      style={{
        ...TYPE.chip,
        color: k.fg,
        background: k.bg,
        border: k.border ? `1.5px solid ${k.border}` : 'none',
        borderRadius: 10,
        padding: k.border ? '7.5px 12.5px' : '9px 14px',
        display: 'inline-block',
        ...style,
      }}
    >
      {label}
    </div>
  );
};

/** A node: a card chip with a glyph and a name (the agents). `form` 0 → 1 brings the card and the glyph in around the
 *  name (the plan's first agent lifting out of its row starts as the row's name alone). */
export const nodeW = (name: string) => 56 + 34 + 14 + serifW(name, 30) + 34;
export const Node: React.FC<{x: number; y: number; name: string; glyph: string; h?: number; form?: number; style?: React.CSSProperties}> = ({
  x,
  y,
  name,
  glyph,
  h = 84,
  form = 1,
  style,
}) => {
  const w = nodeW(name);
  return (
    <Box x={x} y={y} w={w} h={h} style={{display: 'flex', alignItems: 'center', paddingLeft: 26, gap: 14, ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, borderRadius: 30, background: C.card, boxShadow: SHADOW, opacity: form}} />
      <div style={{position: 'relative', width: 40, height: 40, borderRadius: 12, background: '#F6DCDF', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: form}}>
        <Glyph name={glyph} size={24} color={C.maroon} stroke={1.9} />
      </div>
      <div style={{position: 'relative', ...TYPE.node}}>{name}</div>
    </Box>
  );
};

/** A maroon pill with a cream glyph and name (the tools). */
export const Pill: React.FC<{x: number; y: number; name: string; glyph?: string; h?: number; style?: React.CSSProperties}> = ({x, y, name, glyph, h = 80, style}) => {
  const w = (glyph ? 30 + 26 + 14 : 34) + serifW(name, 30) + 36;
  return (
    <Box x={x} y={y} w={w} h={h} style={{background: C.maroon, borderRadius: h / 2, display: 'flex', alignItems: 'center', paddingLeft: glyph ? 30 : 34, gap: 14, ...style}}>
      {glyph ? <Glyph name={glyph} size={26} color={C.cream} stroke={1.9} /> : null}
      <div style={{...TYPE.node, color: C.cream}}>{name}</div>
    </Box>
  );
};

/** The text caret: on for 15 frames, off for 15 (always on while `typing`). */
export const Caret: React.FC<{f: number; h: number; color?: string; typing?: boolean; style?: React.CSSProperties}> = ({f, h, color = C.maroon, typing, style}) => {
  const on = typing || Math.floor(f / 15) % 2 === 0;
  return <span style={{display: 'inline-block', width: Math.max(2, h * 0.06), height: h, background: color, opacity: on ? 1 : 0, verticalAlign: 'middle', ...style}} />;
};

/** The send button: a circle with an arrow; `on` 0 → 1 fills it maroon. */
export const SendButton: React.FC<{x: number; y: number; d?: number; on: number; press?: number; style?: React.CSSProperties}> = ({x, y, d = 68, on, press = 0, style}) => (
  <Box
    x={x}
    y={y}
    w={d}
    h={d}
    style={{
      borderRadius: d / 2,
      background: mix('#E6DCD6', C.maroon, on),
      transform: `scale(${1 - 0.1 * press})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...style,
    }}
  >
    <Glyph name="send" size={d * 0.44} color={mix('#FFFFFF', C.cream, on)} stroke={2.2} />
  </Box>
);

/** A test's dot on the line. Empty until its test runs: then an arc turns round it (`run`, `spin` in degrees); when
 *  it passes (`on` 0 → 1) it fills maroon and a cream tick draws itself, with a small pop (`pop`). */
export const TestDot: React.FC<{x: number; y: number; d?: number; run: number; on: number; spin: number; pop?: number}> = ({
  x,
  y,
  d = 34,
  run,
  on,
  spin,
  pop = 0,
}) => {
  const S = d + 24;
  const c = S / 2;
  const r = d / 2;
  const k = (d * 0.62) / 24; // the tick, drawn in the glyphs' 24-unit square
  return (
    <svg width={S} height={S} style={{position: 'absolute', left: x - c, top: y - c, overflow: 'visible', transform: `scale(${1 + 0.16 * pop})`}}>
      <circle cx={c} cy={c} r={r - 1} fill={rgba(C.maroon, on)} stroke={mix('#CDBDB9', C.maroon, Math.max(on, 0.6 * run))} strokeWidth={2} />
      {run > 0 && on < 1 ? (
        <circle
          cx={c}
          cy={c}
          r={r + 5}
          fill="none"
          stroke={C.maroon}
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0.3 0.7"
          transform={`rotate(${spin - 90} ${c} ${c})`}
          opacity={run * (1 - on)}
        />
      ) : null}
      {on > 0 ? (
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          transform={`translate(${c - 12 * k} ${c - 12 * k}) scale(${k})`}
          fill="none"
          stroke={C.cream}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={`${clamp01(on * 1.25 - 0.2)} 1`}
        />
      ) : null}
    </svg>
  );
};

/** A shape on screen whose ground differs from the rest of the frame while one ground gives way to the other: a
 * rounded rectangle (centre, half its width and height, corner radius; a circle when they are equal and r = half),
 * `ground` the field's share inside it (1 = field, 0 = page). */
export type FieldShape = {x: number; y: number; hw: number; hh: number; r: number; ground: number};
export const disc = (x: number, y: number, r: number, ground: number): FieldShape => ({x, y, hw: r, hh: r, r, ground});

/** Its children (laid out in frame coordinates), drawn only inside the shape. */
const InShape: React.FC<{s: FieldShape; children: React.ReactNode}> = ({s, children}) => (
  <div style={{position: 'absolute', left: s.x - s.hw, top: s.y - s.hh, width: 2 * s.hw, height: 2 * s.hh, borderRadius: s.r, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: s.hw - s.x, top: s.hh - s.y, width: 1080, height: 1080}}>{children}</div>
  </div>
);

/** The truth tag, top right: "Preview · Demo data" from `from`, gone by `out`. Its colour follows the ground. */
export const TruthTag: React.FC<{f: number; from: number; out: number; field: (f: number) => number; shape?: (f: number) => FieldShape | null}> = ({
  f,
  from,
  out,
  field,
  shape,
}) => {
  const a = Math.min(ease(f, from, 10, EASE.enter), 1 - ease(f, out, 8, EASE.exit));
  if (a <= 0) return null;
  const fd = field(f);
  const sh = shape?.(f) ?? null;
  const tag = (color: string) => (
    <div style={{position: 'absolute', right: 65, top: 65, ...TYPE.tag, color, opacity: a, textAlign: 'right'}}>{copy().truth}</div>
  );
  return (
    <>
      {tag(mix(C.muted, '#E9D3D6', fd))}
      {sh ? <InShape s={sh}>{tag(mix(C.muted, '#E9D3D6', sh.ground))}</InShape> : null}
    </>
  );
};

/** The step word, lower left: one word names what is happening (Describe, Plan, Build, Test, Go live, Learn,
 * Improve). It rises in out of a soft blur and leaves upwards; its colour follows the ground like the tag's. */
export const STEP_SIZE = 46;
export const StepWord: React.FC<{f: number; field: (f: number) => number; shape?: (f: number) => FieldShape | null}> = ({f, field, shape}) => {
  const s = STEPS.find((x) => f >= x.at && f < x.out + 8);
  if (!s) return null;
  const tIn = ease(f, s.at, 12, EASE.enter);
  const tOut = ease(f, s.out, 8, EASE.exit);
  const fd = field(f);
  const sh = shape?.(f) ?? null;
  const word = (color: string) => (
    <div
      style={{
        position: 'absolute',
        left: 65,
        top: 1080 - 65 - 56,
        height: 56,
        display: 'flex',
        alignItems: 'center',
        opacity: tIn * (1 - tOut),
        transform: `translateY(${(1 - tIn) * 18 - 12 * tOut}px)`,
        filter: tIn < 1 ? `blur(${(1 - tIn) * 4}px)` : undefined,
      }}
    >
      <span style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: STEP_SIZE, lineHeight: 1, letterSpacing: '-0.01em', color, whiteSpace: 'pre'}}>{copy().steps[s.key]}</span>
    </div>
  );
  return (
    <>
      {word(mix(C.maroon, C.cream, fd))}
      {sh ? <InShape s={sh}>{word(mix(C.maroon, C.cream, sh.ground))}</InShape> : null}
    </>
  );
};

/** The title-safe guide for stills: 6 % margins. */
export const SafeArea: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 65, top: 65, width: 950, height: 950, outline: '2px dashed rgba(0,160,255,0.6)'}} />
  </AbsoluteFill>
);

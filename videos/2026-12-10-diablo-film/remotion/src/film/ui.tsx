// Shared pieces: the captions, the truth tag, cards, chips, pills, the caret, typed text, the camera.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CAPTIONS, TEXT} from './config';
import {C, CHIP, FONT, SHADOW, TYPE, mix, rgba} from './theme';
import {EASE, clamp01, ease, lerp} from './motion';
import {Glyph} from './Glyph';
import {serifW} from './metrics';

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

/** A card: lighter than the page, soft warm shadow, no border. */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; bg?: string; shadow?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x,
  y,
  w,
  h,
  r = 26,
  bg = C.card,
  shadow = SHADOW,
  style,
  children,
}) => (
  <Box x={x} y={y} w={w} h={h} style={{background: bg, borderRadius: r, boxShadow: shadow, ...style}}>
    {children}
  </Box>
);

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
export const Node: React.FC<{x: number; y: number; name: string; glyph: string; h?: number; form?: number; style?: React.CSSProperties}> = ({
  x,
  y,
  name,
  glyph,
  h = 84,
  form = 1,
  style,
}) => {
  const w = 56 + 34 + 14 + serifW(name, 30) + 34;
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
export const nodeW = (name: string) => 56 + 34 + 14 + serifW(name, 30) + 34;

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
export const pillW = (name: string, glyph = true) => (glyph ? 30 + 26 + 14 : 34) + serifW(name, 30) + 36;

/** The text caret: on for 15 frames, off for 15 (always on while `typing`). */
export const Caret: React.FC<{f: number; h: number; color?: string; typing?: boolean; style?: React.CSSProperties}> = ({f, h, color = C.maroon, typing, style}) => {
  const on = typing || Math.floor(f / 15) % 2 === 0;
  return <span style={{display: 'inline-block', width: Math.max(2, h * 0.06), height: h, background: color, opacity: on ? 1 : 0, verticalAlign: 'middle', ...style}} />;
};

/** How many characters of a typing schedule are on screen at frame f. */
export const typed = (schedule: number[], f: number) => {
  let n = 0;
  while (n < schedule.length && schedule[n] <= f) n++;
  return n;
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

/** A switch: `on` 0 → 1 slides the knob and fills the track. */
export const Toggle: React.FC<{on: number; style?: React.CSSProperties}> = ({on, style}) => (
  <div style={{position: 'relative', width: 66, height: 38, borderRadius: 19, background: mix('#E3D9D2', C.maroon, on), ...style}}>
    <div style={{position: 'absolute', top: 4, left: 4 + 28 * on, width: 30, height: 30, borderRadius: 15, background: '#FFFFFF', boxShadow: '0 1px 3px rgba(40,0,10,0.25)'}} />
  </div>
);

/** A round check: an outline until `on`, then a filled maroon dot with a cream tick. */
export const Check: React.FC<{x: number; y: number; d?: number; on: number}> = ({x, y, d = 32, on}) => (
  <Box x={x} y={y} w={d} h={d} style={{borderRadius: d / 2, background: rgba(C.maroon, on), border: `2px solid ${mix('#CDBDB9', C.maroon, on)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <Glyph name="check" size={d * 0.62} color={C.cream} stroke={2.4} style={{opacity: on}} />
  </Box>
);

/** The captions: one line at a time, centred low in the frame; its words come in one after another, it leaves whole.
 *  `field(f)` 0 → 1 says how much of the caption's ground is a dark field (cream type) rather than the page. */
/** A shape on screen (a rounded square: centre, half its size, corner radius; a circle when r = half) whose ground
 * differs from the rest of the frame while one ground gives way to the other: `ground` is the field's share inside it
 * (1 = field, as WhatsApp's tile in the dive; 0 = page, as the page opening out of the chat). */
export type FieldShape = {x: number; y: number; half: number; r: number; ground: number};

/** Its children (laid out in frame coordinates), drawn only inside the shape. */
const InShape: React.FC<{s: FieldShape; children: React.ReactNode}> = ({s, children}) => (
  <div style={{position: 'absolute', left: s.x - s.half, top: s.y - s.half, width: 2 * s.half, height: 2 * s.half, borderRadius: s.r, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: s.half - s.x, top: s.half - s.y, width: 1080, height: 1080}}>{children}</div>
  </div>
);

/** The captions. Their colour follows the ground (`field`, 0 = page, 1 = field); where a `shape` with the other ground
 * has grown over them, they are drawn again inside it in that ground's colour. */
export const Captions: React.FC<{f: number; field: (f: number) => number; shape?: (f: number) => FieldShape | null}> = ({f, field, shape}) => {
  const cap = CAPTIONS.find((c) => f >= c.at - 1 && f < c.out + 8);
  if (!cap) return null;
  const words = cap.text.split(' ');
  const out = ease(f, cap.out, 7, EASE.exit);
  const fd = field(f);
  const sh = shape?.(f) ?? null;
  const line = (color: string) => (
    <div style={{position: 'absolute', left: 0, top: 966, width: 1080, height: 60, textAlign: 'center', opacity: 1 - out, transform: `translateY(${4 * out}px)`}}>
      {words.map((w, i) => {
        const t = ease(f, cap.at + i * 3, 9, EASE.enter);
        return (
          <span key={i} style={{...TYPE.caption, color, display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 14}px)`, filter: t < 1 ? `blur(${(1 - t) * 3}px)` : undefined}}>
            {w + (i < words.length - 1 ? ' ' : '')}
          </span>
        );
      })}
    </div>
  );
  return (
    <>
      {line(mix(C.maroon, C.cream, fd))}
      {sh ? <InShape s={sh}>{line(mix(C.maroon, C.cream, sh.ground))}</InShape> : null}
    </>
  );
};

/** The truth tag, top right: "Preview · Demo data" from `from`, gone by `out`. */
export const TruthTag: React.FC<{f: number; from: number; out: number; field: (f: number) => number; shape?: (f: number) => FieldShape | null}> = ({
  f,
  from,
  out,
  field,
  shape,
}) => {
  const a = Math.min(ease(f, from, 10, EASE.enter), 1 - ease(f, out, 8, EASE.exit));
  if (a <= 0) return null;
  // The whole tag from its first frame (no typing): readable at 28 px, 65 px inside the top and right edges.
  const text = `${TEXT.preview} · ${TEXT.demo}`;
  const fd = field(f);
  const sh = shape?.(f) ?? null;
  const tag = (color: string) => (
    <div style={{position: 'absolute', right: 65, top: 65, ...TYPE.tag, color, opacity: a, textAlign: 'right'}}>{text}</div>
  );
  return (
    <>
      {tag(mix(C.muted, '#E9D3D6', fd))}
      {sh ? <InShape s={sh}>{tag(mix(C.muted, '#E9D3D6', sh.ground))}</InShape> : null}
    </>
  );
};

/** The title-safe guide for stills: 6 % margins, and the caption band. */
export const SafeArea: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 65, top: 65, width: 950, height: 950, outline: '2px dashed rgba(0,160,255,0.6)'}} />
    <div style={{position: 'absolute', left: 65, top: 960, width: 950, height: 64, outline: '1px dashed rgba(0,200,120,0.7)'}} />
  </AbsoluteFill>
);

export const fontMono = FONT.mono;

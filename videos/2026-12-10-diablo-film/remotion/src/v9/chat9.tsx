// Diablo's own interface in v9, solid on the flat field as an app's is: the bar the person types in (white, its maroon
// send button at the right end; it never carries a logo), the person's bubbles (maroon, cream type) on the right,
// Diablo's (white, maroon type) on the left beside its tile, the typing dots, and the reminder's card. The tile is the
// bull on maroon: it opens the film, becomes the bar's button, and closes the film.
import React from 'react';
import {C, FONT, mix, rgba} from '../film/theme';
import {MarkFull} from '../film/Mark';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {G7} from '../v7/glyphs';
import {Caret} from '../v6/ui';
import {BUB} from './config';

const serif = (size: number, color: string = C.maroon, weight: 400 | 500 = 400): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1,
  color,
  whiteSpace: 'pre',
});

/** A soft shadow for solid interface on the field: warm, close and a little wide. */
export const SHADOW = (lift = 0.5) =>
  [
    `0 ${(10 + 16 * lift).toFixed(1)}px ${(30 + 36 * lift).toFixed(1)}px rgba(70,20,30,${(0.1 + 0.06 * lift).toFixed(3)})`,
    `0 ${(2 + 2 * lift).toFixed(1)}px ${(5 + 4 * lift).toFixed(1)}px rgba(70,20,30,0.08)`,
  ].join(', ');

// ---- The tile and the button: one maroon shape. As the tile it holds the bull; as the bar's button, the arrow.
export const Tile: React.FC<{
  cx: number;
  cy: number;
  d: number;
  r: number;
  /** The bull's opacity (0–1); its height is 0.66 of the tile's. */
  bull?: number;
  arrow?: number;
  press?: number;
  lift?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({cx, cy, d, r, bull = 0, arrow = 0, press = 0, lift = 0.4, opacity = 1, children}) => {
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - d / 2,
        top: cy - d / 2,
        width: d,
        height: d,
        borderRadius: r,
        background: C.maroon,
        boxShadow: SHADOW(lift),
        opacity,
        transform: press ? `scale(${(1 - 0.08 * press).toFixed(4)})` : undefined,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {bull > 0.001 ? <MarkFull height={d * 0.66} color={C.cream} style={{position: 'absolute', opacity: bull, left: (d - (d * 0.66 * 312) / 445) / 2, top: d * 0.17}} /> : null}
      {arrow > 0.001 ? <G7 name="arrow" size={d * 0.42} color={C.cream} stroke={2.3} style={{position: 'absolute', opacity: arrow, transform: 'rotate(-90deg)'}} /> : null}
      {children}
    </div>
  );
};

// ---- The bar
export type BarText = {text: string; caret: 'typing' | 'blink' | null; placeholder: number; textA: number};

/** The bar's body, from x to the button's right end; its text at `pad` from the left, `px` tall. The button is drawn
 *  on top of it (Tile). */
export const BarBody: React.FC<{f: number; x: number; cy: number; w: number; h: number; a: number; s: BarText; placeholder: string; pad: number; px: number; lift?: number}> = ({
  f,
  x,
  cy,
  w,
  h,
  a,
  s,
  placeholder,
  pad,
  px,
  lift = 0.5,
}) => {
  if (a <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: x, top: cy - h / 2, width: w, height: h, borderRadius: h / 2, background: '#FFFFFF', boxShadow: SHADOW(lift), opacity: a, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: pad, top: 0, height: h, display: 'flex', alignItems: 'center', opacity: s.textA}}>
        {s.caret === 'blink' ? <Caret f={f} h={px * 0.95} style={{marginRight: 12}} /> : null}
        {s.placeholder > 0.001 && !s.text ? <span style={{...serif(px, C.muted), opacity: s.placeholder}}>{placeholder}</span> : null}
        <span style={{...serif(px), letterSpacing: '-0.01em'}}>{s.text}</span>
        {s.caret === 'typing' ? <Caret f={f} h={px * 0.95} typing style={{marginLeft: 4}} /> : null}
      </div>
    </div>
  );
};

// ---- Bubbles
/** A bubble's width for its words. */
export const bubbleW = (text: string, px = BUB.px) => serifW(text, px, 400, -0.01) + 2 * BUB.padX;

/** The person's bubble: maroon with cream type, its lower right corner tighter (the side it comes from). Placed by its
 *  right edge and top; `k` scales it about its right end. `fill` 0 → 1 brings the maroon in under the words (as they
 *  leave the bar, maroon on white, and become the bubble, cream on maroon). */
export const PersonBubble: React.FC<{right: number; top: number; text: string; k?: number; a?: number; px?: number; fill?: number}> = ({
  right,
  top,
  text,
  k = 1,
  a = 1,
  px = BUB.px,
  fill = 1,
}) => {
  if (a <= 0.001) return null;
  const w = bubbleW(text, px);
  return (
    <div
      style={{
        position: 'absolute',
        left: right - w,
        top,
        width: w,
        height: BUB.h,
        borderRadius: `${BUB.r}px ${BUB.r}px ${BUB.foot}px ${BUB.r}px`,
        background: rgba(C.maroon, fill),
        boxShadow: fill > 0.5 ? SHADOW(0.4) : undefined,
        opacity: a,
        transform: `scale(${k.toFixed(4)})`,
        transformOrigin: '100% 50%',
        display: 'flex',
        alignItems: 'center',
        paddingLeft: BUB.padX,
        boxSizing: 'border-box',
      }}
    >
      <span style={{...serif(px, mix(C.maroon, C.cream, fill)), letterSpacing: '-0.01em'}}>{text}</span>
    </div>
  );
};

/** Three dots taking turns to rise: Diablo is answering. */
export const Dots: React.FC<{f: number; color?: string; d?: number; gap?: number}> = ({f, color = C.maroon, d = 14, gap = 12}) => (
  <div style={{display: 'flex', alignItems: 'center', gap}}>
    {[0, 1, 2].map((i) => {
      const ph = ((f - i * 4) % 18 + 18) % 18; // each dot rises for 9 frames of an 18-frame cycle
      const up = ph < 9 ? Math.sin((ph / 9) * Math.PI) : 0;
      return <div key={i} style={{width: d, height: d, borderRadius: d / 2, background: color, opacity: 0.35 + 0.65 * up, transform: `translateY(${(-7 * up).toFixed(2)}px)`}} />;
    })}
  </div>
);

export const DOTS_W = 3 * 14 + 2 * 12 + 2 * 34;
/** Diablo's avatar: its tile, small. */
export const AVATAR = 64;
export const AV_GAP = 16;

/** Diablo's bubble beside its tile: the dots, then (from `morph` 0 → 1) its words. Placed by the tile's left edge and
 *  the bubble's top. */
export const DiabloBubble: React.FC<{f: number; left: number; top: number; text: string; morph: number; a?: number; pop?: number; px?: number}> = ({
  f,
  left,
  top,
  text,
  morph,
  a = 1,
  pop = 1,
  px = BUB.px,
}) => {
  if (a <= 0.001) return null;
  const w = lerp(DOTS_W, bubbleW(text, px), ease(morph, 0, 1, EASE.camera));
  const s = lerp(0.6, 1, pop);
  return (
    <div style={{position: 'absolute', left, top, opacity: a}}>
      <Tile cx={AVATAR / 2} cy={BUB.h / 2} d={AVATAR} r={18} bull={1} lift={0.3} opacity={clamp01(pop * 1.5)} />
      <div
        style={{
          position: 'absolute',
          left: AVATAR + AV_GAP,
          top: 0,
          width: w,
          height: BUB.h,
          borderRadius: `${BUB.r}px ${BUB.r}px ${BUB.r}px ${BUB.foot}px`,
          background: '#FFFFFF',
          boxShadow: SHADOW(0.4),
          transform: `scale(${s.toFixed(4)})`,
          transformOrigin: '0% 100%',
          opacity: clamp01(pop * 1.5),
          overflow: 'hidden',
        }}
      >
        {morph < 0.5 ? (
          <div style={{position: 'absolute', left: 34, top: 0, height: BUB.h, display: 'flex', alignItems: 'center', opacity: 1 - clamp01(morph * 3)}}>
            <Dots f={f} />
          </div>
        ) : null}
        {morph > 0.3 ? (
          // the words come in whole as the bubble opens: the bubble's edge reveals them, they do not ghost in
          <div style={{position: 'absolute', left: BUB.padX, top: 0, height: BUB.h, display: 'flex', alignItems: 'center', opacity: clamp01((morph - 0.3) / 0.25)}}>
            <span style={{...serif(px), letterSpacing: '-0.01em'}}>{text}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---- The reminder Diablo sets up from the second ask, as its answer: a white card beside its tile
export const AGENT9 = {w: 700, h: 214, pad: 34, r: 40};

export const AgentCard9: React.FC<{
  f: number;
  left: number;
  top: number;
  name: string;
  glyph: string;
  lines: [string, string];
  ready: string;
  /** 0 → 1: the dots' bubble opens into the card. */
  morph: number;
  readyAt: number;
  a?: number;
  pop?: number;
}> = ({f, left, top, name, glyph, lines, ready, morph, readyAt, a = 1, pop = 1}) => {
  if (a <= 0.001) return null;
  const e = ease(morph, 0, 1, EASE.camera);
  const w = lerp(DOTS_W, AGENT9.w, e);
  const h = lerp(BUB.h, AGENT9.h, e);
  const r = lerp(BUB.r, AGENT9.r, e);
  const content = clamp01((morph - 0.45) / 0.55);
  const rd = ease(f, readyAt, 8, EASE.enter);
  const s = lerp(0.6, 1, pop);
  return (
    <div style={{position: 'absolute', left, top, opacity: a}}>
      <Tile cx={AVATAR / 2} cy={BUB.h / 2} d={AVATAR} r={18} bull={1} lift={0.3} opacity={clamp01(pop * 1.5)} />
      <div
        style={{
          position: 'absolute',
          left: AVATAR + AV_GAP,
          top: 0,
          width: w,
          height: h,
          borderRadius: `${r}px ${r}px ${r}px ${BUB.foot}px`,
          background: '#FFFFFF',
          boxShadow: SHADOW(0.5),
          transform: `scale(${s.toFixed(4)})`,
          transformOrigin: '0% 0%',
          opacity: clamp01(pop * 1.5),
          overflow: 'hidden',
        }}
      >
        {morph < 0.5 ? (
          <div style={{position: 'absolute', left: 34, top: 0, height: BUB.h, display: 'flex', alignItems: 'center', opacity: 1 - clamp01(morph * 3)}}>
            <Dots f={f} />
          </div>
        ) : null}
        {content > 0 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: AGENT9.w, height: AGENT9.h, opacity: content}}>
            <div style={{position: 'absolute', left: AGENT9.pad, top: 30, width: 64, height: 64, borderRadius: 19, background: rgba(C.maroon, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <G7 name={glyph} size={34} />
            </div>
            <div style={{position: 'absolute', left: AGENT9.pad + 64 + 22, top: 62 - 20, height: 40, display: 'flex', alignItems: 'center', ...serif(40, C.maroon, 500)}}>{name}</div>
            <div style={{position: 'absolute', right: AGENT9.pad, top: 62 - 18, height: 36, display: 'flex', alignItems: 'center', gap: 12, opacity: rd}}>
              <div style={{width: 36, height: 36, borderRadius: 18, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(0.5, 1, rd).toFixed(4)})`}}>
                <G7 name="check" size={24} color={C.cream} stroke={2.6} />
              </div>
              <span style={serif(32)}>{ready}</span>
            </div>
            {lines.map((line, i) => (
              <div key={i} style={{position: 'absolute', left: AGENT9.pad + 64 + 22, top: 120 + i * 48, height: 36, display: 'flex', alignItems: 'center', ...serif(32, C.muted)}}>
                {line}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

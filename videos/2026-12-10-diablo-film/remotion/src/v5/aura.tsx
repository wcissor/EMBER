// The world of the v5 film. Three grounds, each lit by a slow aura (soft light drifting behind the glass):
//   light  the warm cream page, pastel light: the open, the sentence, the build, the end
//   gold   warm honey: the tests
//   maroon the brand field with pink light: the system live on WhatsApp, and the change
// A new ground opens out of the old one as a soft-edged circle from the card in focus (the iris). Glass and type take
// their colours from a tone: 0 on the light grounds (white glass, maroon type), 1 on maroon (cream glass, cream type).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FIELD_BG, mix, rgba} from '../film/theme';
import {EASE, clamp01, ease, lerp, wave} from '../film/motion';
import {serifW} from '../film/metrics';

export type Ground = 'light' | 'gold' | 'maroon';

const HONEY = '#DDBB7A';

/** A soft light: a radial gradient that fades to nothing at its edge. */
const Light: React.FC<{x: number; y: number; r: number; color: string; a: number; blend?: React.CSSProperties['mixBlendMode']}> = ({x, y, r, color, a, blend}) => (
  <div
    style={{
      position: 'absolute',
      left: x - r,
      top: y - r,
      width: 2 * r,
      height: 2 * r,
      borderRadius: '50%',
      background: `radial-gradient(circle at 50% 50%, ${rgba(color, a)} 0%, ${rgba(color, a * 0.55)} 32%, ${rgba(color, a * 0.18)} 58%, ${rgba(color, 0)} 72%)`,
      mixBlendMode: blend,
    }}
  />
);

/** One ground with its aura. `lift` (0–1) brightens the lights for a moment; `focus` is where the main light rests. */
export const Field: React.FC<{f: number; ground: Ground; lift: number; focus: {x: number; y: number}}> = ({f, ground, lift, focus}) => {
  const k = 1 + 0.6 * lift;
  const fx = focus.x;
  const fy = focus.y;
  // the drifting positions are shared by every ground, so an iris opens onto the same light, recoloured
  const main = {x: fx + 220 * wave(f, 1080, 0.1), y: fy + 140 * wave(f, 1320, 0.35)};
  const small = {x: fx + 260 * wave(f, 690, 0.15), y: fy - 60 + 200 * wave(f, 540, 0.4)};
  const warm = {x: 1080 - fx + 170 * wave(f, 1440, 0.6) + 120, y: 1080 - fy + 120 * wave(f, 960, 0.2) + 160};
  const low = {x: 330 + 150 * wave(f, 1260, 0.8), y: 800 + 110 * wave(f, 1500, 0.45)};
  if (ground === 'light') {
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(120% 95% at 50% 44%, #FBF7EF 0%, ${C.page} 55%, #EDE2D2 100%)`}}>
        <Light x={low.x} y={low.y} r={700} color={C.ochre} a={0.2 * k} />
        <Light x={main.x} y={main.y} r={620} color={C.pink} a={0.3 * k} />
        <Light x={small.x} y={small.y} r={360} color={C.pink} a={0.16 * k} />
        <Light x={warm.x} y={warm.y} r={520} color={C.ochre} a={0.16 * k} />
        <Light x={fx} y={fy} r={420} color="#FFFFFF" a={0.55} />
        <AbsoluteFill style={{background: `radial-gradient(85% 85% at 50% 46%, ${rgba(C.rose, 0)} 58%, ${rgba(C.rose, 0.1)} 100%)`}} />
      </AbsoluteFill>
    );
  }
  if (ground === 'gold') {
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: `radial-gradient(120% 95% at 50% 44%, #E8CC92 0%, ${HONEY} 50%, #C99E57 100%)`}}>
        <Light x={low.x} y={low.y} r={700} color="#B07F2A" a={0.3} />
        <Light x={main.x} y={main.y} r={620} color="#FFF4DC" a={0.34 * k} blend="screen" />
        <Light x={small.x} y={small.y} r={360} color={C.pink} a={0.2 * k} />
        <Light x={warm.x} y={warm.y} r={520} color="#FFFFFF" a={0.12 * k} blend="screen" />
        <AbsoluteFill style={{background: `radial-gradient(85% 85% at 50% 46%, rgba(110,62,8,0) 55%, rgba(110,62,8,0.24) 100%)`}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C.maroon}}>
      <AbsoluteFill style={{background: FIELD_BG}} />
      <Light x={low.x} y={low.y} r={720} color={C.rose} a={0.55} />
      <Light x={main.x} y={main.y} r={600} color={C.pink} a={0.25 * k} blend="screen" />
      <Light x={small.x} y={small.y} r={340} color={C.pink} a={0.12 * k} blend="screen" />
      <Light x={warm.x} y={warm.y} r={520} color={C.ochre} a={0.14 * k} blend="screen" />
      <AbsoluteFill style={{background: `radial-gradient(85% 85% at 50% 46%, rgba(40,0,10,0) 55%, rgba(30,0,8,0.55) 100%)`}} />
    </AbsoluteFill>
  );
};

/** A change of ground: the new one blooms out of (x, y) from `at`, quickly past the card in focus, then slowly out to
 *  the corners, covering the frame in `dur`. `soft` is the width of its edge in px (wide: a bloom, not a disc). */
export type Iris = {at: number; dur: number; x: number; y: number; ground: Ground; soft?: number};
const softOf = (s: Iris) => s.soft ?? 160;
const progress = (f: number, s: Iris) => ease(f, s.at, s.dur, EASE.enter);
/** The edge's profile across its width (u: 0 outside → 1 inside): smooth at both ends, so no ring shows. */
const PROFILE = [0, 0.04, 0.16, 0.36, 0.6, 0.8, 0.93, 0.99, 1];

/** The iris's radius at frame f (its soft edge's middle); past the farthest corner once it has finished. */
export const irisR = (f: number, s: Iris) => {
  const far = Math.max(...[[0, 0], [1080, 0], [0, 1080], [1080, 1080]].map(([cx, cy]) => Math.hypot(cx - s.x, cy - s.y))) + softOf(s) / 2;
  return lerp(0, far + softOf(s) / 2, progress(f, s));
};

/** How far the ground of iris `s` covers the point (px, py): 0 → 1 across the soft edge. */
export const irisCover = (f: number, s: Iris, px: number, py: number) => {
  const r = irisR(f, s);
  if (r <= 0) return 0;
  const u = clamp01((r - Math.hypot(px - s.x, py - s.y)) / softOf(s) + 0.5);
  const k = u * (PROFILE.length - 1);
  const i = Math.min(PROFILE.length - 2, Math.floor(k));
  return lerp(PROFILE[i], PROFILE[i + 1], k - i);
};

/** The grounds: the first, then each iris over it, in order. */
export const Grounds: React.FC<{f: number; first: Ground; irises: Iris[]; lift: number; focus: {x: number; y: number}}> = ({f, first, irises, lift, focus}) => {
  // only the last ground that covers the whole frame and the irises after it are drawn
  let base = first;
  let from = 0;
  irises.forEach((s, i) => {
    if (progress(f, s) >= 1) {
      base = s.ground;
      from = i + 1;
    }
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Field f={f} ground={base} lift={lift} focus={focus} />
      {irises.slice(from).map((s, i) => {
        const r = irisR(f, s);
        if (r <= 0) return null;
        const w = softOf(s);
        // the mask follows PROFILE from the inside of the edge (r − w/2) to its outside (r + w/2)
        const stops = PROFILE.map((a, k) => {
          const at = r + w / 2 - (k / (PROFILE.length - 1)) * w;
          return `rgba(0, 0, 0, ${a}) ${Math.max(0, at).toFixed(1)}px`;
        })
          .reverse()
          .join(', ');
        const m = `radial-gradient(circle at ${s.x}px ${s.y}px, ${stops})`;
        return (
          <AbsoluteFill key={i} style={{maskImage: m, WebkitMaskImage: m}}>
            <Field f={f} ground={s.ground} lift={lift} focus={focus} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** 'rgb(r, g, b)' (what mix returns) as '#rrggbb', so it can take an alpha with rgba(). */
const toHex = (c: string) => {
  if (c[0] === '#') return c;
  const [r, g, b] = c.slice(c.indexOf('(') + 1, c.indexOf(')')).split(',').map((v) => Math.round(Number(v)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};
/** Any colour (hex or a mix) with an alpha. */
export const tint = (c: string, a: number) => rgba(toHex(c), a);

/** The colours of glass and type at a tone (0 light grounds: maroon on white; 1 maroon: cream on cream glass).
 *  Every colour is continuous in the tone, so a card can change grounds without a pop. */
export const skin = (tone: number) => {
  const ink = mix(C.maroon, C.cream, tone); // type and marks
  const solid = ink; // a filled button, a check's disc
  const onSolid = mix(C.cream, C.maroon, tone); // the mark on it
  return {
    text: ink,
    faint: (a: number) => tint(ink, a),
    label: mix(C.rose, C.pink, tone),
    line: tint(ink, lerp(0.12, 0.16, tone)),
    glyphBg: rgba(C.pink, lerp(0.4, 0.2, tone)),
    solid,
    onSolid,
    idleA: lerp(0.08, 0.16, tone), // a button not yet lit: the solid colour at this alpha
    idleFg: tint(ink, lerp(0.42, 0.7, tone)),
    track: tint(ink, lerp(0.14, 0.2, tone)),
  };
};

/** Glass: on the light grounds a white film with a warm shadow, on maroon a cream film with a thin edge and a highlight.
 *  `emph` (0–1) brightens its edge for a moment. No backdrop-filter: behind the glass there is only the aura, already
 *  soft, and a fading parent (opacity or filter) would change what a backdrop-filter samples. */
export const Glass: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
  tone?: number;
  emph?: number;
  opacity?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, r, tone = 1, emph = 0, opacity = 1, style, children}) => {
  const film = mix('#FFFCF7', C.cream, tone);
  const a0 = lerp(0.84, 0.15, tone);
  const a1 = lerp(0.74, 0.08, tone);
  const a2 = lerp(0.68, 0.06, tone);
  // the edge: white on the light grounds, cream on maroon, brighter with emphasis; on light, emphasis is a maroon ring
  const edge = tint(mix('#FFFFFF', C.cream, tone), lerp(0.95, 0.26 + 0.34 * emph, tone));
  const ringA = emph * (1 - tone);
  const ring = ringA > 0.001 ? `, 0 0 0 ${2 * ringA}px ${rgba(C.maroon, 0.22 * ringA)}` : '';
  const sh = [lerp(85, 20, tone), lerp(1, 0, tone), lerp(25, 5, tone)].map(Math.round).join(', ');
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: r,
        boxSizing: 'border-box',
        background: `linear-gradient(180deg, ${tint(film, a0)} 0%, ${tint(film, a1)} 45%, ${tint(film, a2)} 100%)`,
        border: `1.5px solid ${edge}`,
        boxShadow: `inset 0 1.5px 0 rgba(255, 255, 255, ${lerp(0.9, 0.14, tone)}), 0 ${lerp(18, 26, tone)}px ${lerp(48, 70, tone)}px rgba(${sh}, ${lerp(0.13, 0.34, tone)})${ring}`,
        opacity,
        overflow: 'hidden',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** An entrance that comes into focus: 0 → 1 over `dur` frames from `at` (opacity, blur, rise, scale). */
export const reveal = (f: number, at: number, dur = 18, rise = 18, blur = 10, scale = 0.97) => {
  const t = ease(f, at, dur, EASE.enter);
  return {
    t,
    style: {
      opacity: clamp01(t * 1.25),
      filter: t < 1 ? `blur(${(1 - t) * blur}px)` : undefined,
      transform: `translateY(${(1 - t) * rise}px) scale(${lerp(scale, 1, t)})`,
    } as React.CSSProperties,
  };
};

/** An exit that goes out of focus: 1 → 0 over `dur` frames from `at`. */
export const dissolve = (f: number, at: number, dur = 14, blur = 12, scale = 0.97) => {
  const t = ease(f, at, dur, EASE.camera);
  return {
    t: 1 - t,
    style: {
      opacity: 1 - t,
      filter: t > 0 ? `blur(${t * blur}px)` : undefined,
      transform: `scale(${lerp(1, scale, t)})`,
    } as React.CSSProperties,
  };
};

/** Lines of `text` in Newsreader 500 at `size` px wrapped to `maxW` (by words, measured with the font's widths). With
 *  `balance`, the narrowest width that keeps the same number of lines (no short last line left on its own). */
export const wrap = (text: string, size: number, maxW: number, balance = false) => {
  const words = text.split(' ');
  const greedy = (mw: number) => {
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? `${cur} ${w}` : w;
      if (cur && serifW(next, size) > mw) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  };
  const lines = greedy(maxW);
  if (!balance || lines.length < 2) return lines;
  let lo = 0;
  let hi = maxW;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (greedy(mid).length > lines.length) lo = mid;
    else hi = mid;
  }
  return greedy(hi);
};

/** The aura's lift: a soft swell on each of the film's moments [frame, strength]. */
export const liftAt = (f: number, moments: [number, number][]) => {
  let v = 0;
  for (const [t, a] of moments) {
    const x = f - t;
    if (x < -6 || x > 60) continue;
    const up = clamp01((x + 6) / 10);
    const down = Math.exp(-Math.max(0, x - 4) / 20);
    v = Math.max(v, a * up * down);
  }
  return v;
};

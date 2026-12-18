// Numbers drawn from the font's own digit outlines (glyphs.ts), so every figure, and the zero that travels through the
// film, has exact geometry: the zero's counter is the window the camera dives through, and the same outline falls off
// the CV, rolls in and closes the logo's ring.
import React from 'react';
import {FACES, type Glyph} from './glyphs';

export type Weight = '700' | '800';

export const face = (w: Weight = '800') => FACES[w];
export const glyph = (ch: string, w: Weight = '800'): Glyph => FACES[w].glyphs[ch];

/** x offsets (in px) of each digit for `text` at `size`, plus the total advance. */
export const layoutNum = (text: string, size: number, w: Weight = '800') => {
  const f = FACES[w];
  const s = size / f.upm;
  let x = 0;
  const items = [...text].map((ch) => {
    const g = f.glyphs[ch];
    const it = {ch, x, adv: g.adv * s};
    x += g.adv * s;
    return it;
  });
  return {items, width: x, s};
};

export type DigitStyle = {fill?: string; opacity?: number; dx?: number; dy?: number; scale?: number; rotate?: number; hidden?: boolean};

/** Digits with their baseline-left corner at (x, y). `style(i)` can move, tint or hide single digits. */
export const Digits: React.FC<{text: string; size: number; x: number; y: number; w?: Weight; fill: string; style?: (i: number) => DigitStyle}> = ({
  text, size, x, y, w = '800', fill, style,
}) => {
  const {items, s} = layoutNum(text, size, w);
  return (
    <g>
      {items.map((it, i) => {
        const st = style ? style(i) : {};
        if (st.hidden) return null;
        const g = glyph(it.ch, w);
        const [x0, y0, x1, y1] = g.box;
        const cx = ((x0 + x1) / 2) * s;
        const cy = ((y0 + y1) / 2) * s;
        const sc = st.scale ?? 1;
        const tf = `translate(${x + it.x + (st.dx ?? 0)} ${y + (st.dy ?? 0)}) translate(${cx} ${cy}) rotate(${st.rotate ?? 0}) scale(${sc}) translate(${-cx} ${-cy}) scale(${s})`;
        return <path key={i} d={g.d} transform={tf} fill={st.fill ?? fill} opacity={st.opacity ?? 1} />;
      })}
    </g>
  );
};

/** The zero's geometry (800 weight) in px for a given size: centre of its box, its counter's box. */
export const zeroGeom = (size: number) => {
  const g = glyph('0');
  const s = size / face().upm;
  const [x0, y0, x1, y1] = g.box;
  const [i0, j0, i1, j1] = g.innerBox!;
  return {
    s,
    cx: ((x0 + x1) / 2) * s, // from the digit's origin (baseline-left)
    cy: ((y0 + y1) / 2) * s,
    w: (x1 - x0) * s,
    h: (y1 - y0) * s,
    counter: {cx: ((i0 + i1) / 2) * s, cy: ((j0 + j1) / 2) * s, w: (i1 - i0) * s, h: (j1 - j0) * s},
    adv: g.adv * s,
  };
};

/** The zero as a free object, centred at (x, y): it can spin, squash into a circle and change colour. */
export const Zero: React.FC<{x: number; y: number; size: number; fill: string; rotate?: number; opacity?: number; sx?: number; sy?: number}> = ({
  x, y, size, fill, rotate = 0, opacity = 1, sx = 1, sy = 1,
}) => {
  const g = glyph('0');
  const z = zeroGeom(size);
  return (
    <path
      d={g.d}
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${sx} ${sy}) translate(${-z.cx} ${-z.cy}) scale(${z.s})`}
      fill={fill}
      opacity={opacity}
    />
  );
};

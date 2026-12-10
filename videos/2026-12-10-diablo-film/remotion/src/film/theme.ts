// Colour, type and surface tokens (reference/style.md explains them). The reference film's language in Diablo's
// colours: a warm light page with lighter cards (the same small step of lightness as the reference), one maroon for
// every line of text and every button, a maroon field for the short moments, a deep field for the opening scenes.
// Contrast (WCAG): maroon on the page 13.1:1, muted 7.2:1, the counter's ochre 5.5:1, cream on maroon 14.1:1.
import type React from 'react';

export const C = {
  page: '#F5EFE4', // the light page (the reference's off-white, in Diablo's cream)
  card: '#FFFCF7', // cards, bars, chips: a step lighter than the page
  tile: '#F9F4EB', // tiles inside a card
  maroon: '#550119', // every line of text, every button and line drawn, the field of the moments
  maroonLift: '#64061F', // the moment field's centre (its gentle depth)
  maroonDeep: '#3E0012', // the moment field's edges
  deep: '#28000A', // the opening scenes' field
  cream: '#FCF8EE', // the mark and type on maroon
  muted: '#664650', // secondary text, labels, numbers
  rose: '#7A394C', // code strings, the rule chip
  pink: '#E2A4A6', // the chart's area, a disc
  ochre: '#D1A249', // a disc, the marked point's ring
  ochreText: '#7D5A10', // the counter while it counts (5.5:1 on the page)
  line: '#CDBDB9', // connectors on the page
  lineDark: 'rgba(252,248,238,0.32)', // connectors on the deep field
};

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
/** A colour as [r, g, b]: '#rrggbb' or 'rgb(r, g, b)' (what mix returns, so mixes can nest). */
const rgbOf = (c: string): number[] => {
  if (c[0] === '#') {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return c.slice(c.indexOf('(') + 1, c.indexOf(')')).split(',').slice(0, 3).map(Number);
};
/** Mix two colours (t = 0 → a, 1 → b). */
export const mix = (a: string, b: string, t: number) => {
  const p = rgbOf(a);
  const q = rgbOf(b);
  const ch = (i: number) => Math.round(p[i] + (q[i] - p[i]) * t);
  return `rgb(${ch(0)}, ${ch(1)}, ${ch(2)})`;
};

export const FONT = {
  serif: '"Newsreader", Georgia, serif',
  mono: '"Geist Mono", ui-monospace, monospace',
};

export const TYPE: Record<string, React.CSSProperties> = {
  display: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 112, lineHeight: 1, color: C.maroon, letterSpacing: '-0.02em', whiteSpace: 'pre'},
  word: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 124, lineHeight: 1, letterSpacing: '-0.02em', whiteSpace: 'pre'},
  bar: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 33, lineHeight: '44px', color: C.maroon, whiteSpace: 'pre'},
  card: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: 1.15, color: C.maroon, whiteSpace: 'nowrap'},
  node: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 30, lineHeight: 1, color: C.maroon, whiteSpace: 'nowrap'},
  row: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 33, lineHeight: 1, color: C.maroon, whiteSpace: 'nowrap'},
  title: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 36, lineHeight: 1.1, color: C.maroon, whiteSpace: 'nowrap'},
  caption: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 40, lineHeight: 1.2, letterSpacing: '-0.005em', whiteSpace: 'pre'},
  // Mono labels at 24 px: Geist Mono's x-height at 24 px matches Newsreader's at 28 px, the smallest size anything the
  // viewer must read is set in (2.6 % of the frame).
  chip: {fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, whiteSpace: 'nowrap'},
  label: {fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.muted, whiteSpace: 'nowrap'},
  tag: {fontFamily: FONT.mono, fontWeight: 500, fontSize: 28, lineHeight: 1, whiteSpace: 'pre'},
  code: {fontFamily: FONT.mono, fontWeight: 400, fontSize: 23, lineHeight: '40px', color: C.maroon, whiteSpace: 'pre'},
};

/** The chips' type size (TYPE.chip), for widths computed with monoW. */
export const CHIP_PX = 24;

/** Geist Mono advances 0.6 em a character: a mono label's width without measuring. */
export const monoW = (text: string, size: number) => text.length * size * 0.6;

/** Cards lift off the page with a soft, warm shadow (no border), like the reference's white cards. */
export const SHADOW = '0 1px 2px rgba(85,1,25,0.05), 0 8px 24px rgba(85,1,25,0.07)';
/** SHADOW at strength k (0–1): a bar that shrinks behind its button takes its shadow with it. */
export const shadowK = (k: number) => `0 1px 2px rgba(85,1,25,${(0.05 * k).toFixed(3)}), 0 8px 24px rgba(85,1,25,${(0.07 * k).toFixed(3)})`;
export const SHADOW_LIFT = '0 2px 4px rgba(85,1,25,0.06), 0 18px 44px rgba(85,1,25,0.12)';

/** The plan's chips: tints from Diablo's palette (the reference's chips are small coloured labels). */
export const CHIP: Record<string, {bg: string; fg: string; border?: string}> = {
  agent: {bg: '#F6DCDF', fg: C.maroon},
  tool: {bg: '#F4E4BF', fg: '#5A410B'},
  knowledge: {bg: '#ECE4D8', fg: '#4A2F37'},
  infra: {bg: C.deep, fg: C.cream},
  rule: {bg: 'transparent', fg: C.rose, border: C.rose},
};

/** The moment field: maroon with a gentle depth (flat colour, no glow). */
export const FIELD_BG = `radial-gradient(120% 95% at 50% 44%, ${C.maroonLift} 0%, ${C.maroon} 46%, ${C.maroonDeep} 100%)`;
export const DEEP_BG = `radial-gradient(110% 90% at 50% 46%, #33000E 0%, ${C.deep} 60%, #1C0007 100%)`;

// Colour and type tokens (reference/tokens.json holds the same values).
// v3 takes its design language from the client's explainer film (measured from its frames, see reference/style.md):
// a cream page, one maroon for every line of text, Newsreader for what is read and Geist Mono for what labels it,
// textured half-square tiles, square cards with a pink hard shadow. Our own liquid glass stays, for the pieces of the
// system Diablo builds (the prompt bar, the agents, the knowledge chamber, the infrastructure, Go live).
import type React from 'react';

export const C = {
  field: '#FCF8EE', // the page
  paper: '#FCF8F0', // label boxes on the tiles
  maroon: '#550119', // every line of text, every line drawn, the end-card field (the logo's maroon is #55021A)
  maroonDeep: '#3E0012', // depth in the end-card field
  rose: '#7A394C', // secondary: strings in code, details
  pink: '#E2A4A6', // the cards' hard shadow, the tangle, the waves
  ochre: '#D1A249', // the halftone tile, the tangle, the waves
  deep: '#28000A', // the waves tile
  muted: '#664650', // section label, truth tag, line numbers: 7.7:1 on the page
  cream: '#FCF8EE', // the mark and type on maroon
};

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const FONT = {
  serif: '"Newsreader", Georgia, serif',
  mono: '"Geist Mono", ui-monospace, monospace',
};

/** Geist Mono advances 0.6 em a character: a label's width without measuring. */
export const monoW = (text: string, size: number) => text.length * size * 0.6;

export const TYPE: Record<string, React.CSSProperties> = {
  // the captions: Newsreader Medium 52, centred on x 1120, baseline 965 (the explainer's caption line)
  caption: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 52, lineHeight: 1.2, color: C.maroon, letterSpacing: '-0.005em'},
  hook: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 128, lineHeight: 1.1, color: C.maroon, letterSpacing: '-0.015em'},
  prompt: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 36, lineHeight: '46px', color: C.maroon},
  name: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 30, lineHeight: 1, color: C.maroon},
  body: {fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: 1.2, color: C.maroon},
  // labels: Geist Mono Medium, upper case
  label: {fontFamily: FONT.mono, fontWeight: 500, fontSize: 26, lineHeight: 1, color: C.maroon, textTransform: 'uppercase', whiteSpace: 'nowrap'},
  small: {fontFamily: FONT.mono, fontWeight: 500, fontSize: 20, lineHeight: 1, color: C.maroon, textTransform: 'uppercase', whiteSpace: 'nowrap'},
  code: {fontFamily: FONT.mono, fontWeight: 400, fontSize: 25, lineHeight: '38px', color: C.maroon},
};

// Glass on the cream page: tint whiter than the page, a maroon hairline, maroon-tinted shadows. It frosts and bends
// whatever is behind it: the curve, the tiles and the bull (Glass.tsx copies the page into its edge).
export type GlassKind = 'card' | 'clear' | 'slab' | 'maroon';
export const GLASS: Record<GlassKind, {tint: string; frost: number; rim: number; bend: number; hair: number}> = {
  card: {tint: 'rgba(255,255,255,0.46)', frost: 12, rim: 1.25, bend: 11, hair: 0.16},
  clear: {tint: 'rgba(255,255,255,0.14)', frost: 1.5, rim: 1.25, bend: 13, hair: 0.16},
  // the infrastructure layer sits lowest: more frost, more shadow
  slab: {tint: 'rgba(255,255,255,0.56)', frost: 14, rim: 1.25, bend: 9, hair: 0.18},
  maroon: {tint: 'rgba(85,1,25,0.95)', frost: 8, rim: 1.25, bend: 6, hair: 0},
};

/** The explainer's card: the page's cream, a 3 px maroon border, a pink hard shadow 10 px down and right. */
export const CARD: React.CSSProperties = {
  background: C.field,
  border: `3px solid ${C.maroon}`,
  boxShadow: `10px 10px 0 0 ${C.pink}`,
  boxSizing: 'border-box',
};
/** A chip: a 2 px maroon border round a mono label. */
export const CHIP_STYLE: React.CSSProperties = {
  background: C.field,
  border: `2px solid ${C.maroon}`,
  boxSizing: 'border-box',
};

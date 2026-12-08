// Colour and type tokens (reference/tokens.json holds the same values).
// No reference film was measured: these are the brief's starting values. Maroon and cream are sampled from the
// Diablo logo icon (median of its flat areas: background 85 2 26, mark 252 248 239).
import type React from 'react';

export const C = {
  canvas: '#F5F5F5',
  stone: '#F5F2EF', // the field
  surface: '#FFFFFF',
  ink: '#0C0A09',
  body: '#4E4E4E',
  muted: '#78726E', // code punctuation and line numbers only: 4.7:1 on paper (was #8A8480, 3.7:1)
  hairline: '#E7E5E4',
  maroon: '#55021A', // from the logo: the only accent (lines, key numbers, Go live, the end-card field)
  maroonDeep: '#350110', // the logo's maroon, darker, for depth in the end-card field
  cream: '#FCF8EF', // from the logo: the mark and type on maroon
  // atmosphere (warm): peach, rose, cream, with maroon as a deep tint
  peach: '#F6D3BF',
  rose: '#F0CACA',
  creamLight: '#FBF1E3',
};

export const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export const FONT = {
  display: '"Inter Display", "Inter", sans-serif',
  ui: '"Inter", sans-serif',
  mono: '"Geist Mono", ui-monospace, monospace',
};

export const TYPE: Record<string, React.CSSProperties> = {
  // Statements: Inter Display Light, tracking −2 %, sentence case with a full stop.
  statement: {fontFamily: FONT.display, fontWeight: 300, fontSize: 80, letterSpacing: '-0.02em', lineHeight: 1.12, color: C.ink},
  hook: {fontFamily: FONT.display, fontWeight: 300, fontSize: 96, letterSpacing: '-0.02em', lineHeight: 1.1, color: C.ink},
  prompt: {fontFamily: FONT.ui, fontWeight: 400, fontSize: 36, lineHeight: '46px', color: C.ink, letterSpacing: '-0.005em'},
  node: {fontFamily: FONT.ui, fontWeight: 500, fontSize: 32, lineHeight: 1, color: C.ink, letterSpacing: '-0.01em'},
  chip: {fontFamily: FONT.ui, fontWeight: 500, fontSize: 28, lineHeight: 1, color: C.ink, letterSpacing: '-0.005em'},
  label: {fontFamily: FONT.ui, fontWeight: 500, fontSize: 26, lineHeight: 1, color: C.body},
  ui: {fontFamily: FONT.ui, fontWeight: 400, fontSize: 28, lineHeight: 1.25, color: C.ink},
  small: {fontFamily: FONT.ui, fontWeight: 500, fontSize: 22, lineHeight: 1, color: C.body},
  mono: {fontFamily: FONT.mono, fontWeight: 400, fontSize: 25, lineHeight: '38px', color: C.ink},
};

// Glass (brief, section 7, adapted to CSS): real backdrop blur for frost, a refracted copy of the lab grid in the
// outer ~12 % of the edge (≤ 16 px), one light from the top left (1–1.5 px rim on the lit edges, a faint inner
// shadow on the far side), tint 6–12 % white or cream on maroon, contact shadow y 8 / blur 24 / 6 % black.
export type GlassKind = 'card' | 'clear' | 'slab' | 'maroon';
export const GLASS: Record<GlassKind, {tint: string; frost: number; shadow: string; rim: number; bend: number; hair: number}> = {
  card: {tint: 'rgba(255,255,255,0.12)', frost: 12, shadow: '0 8px 24px rgba(0,0,0,0.06)', rim: 1.25, bend: 10, hair: 0.075},
  clear: {tint: 'rgba(255,255,255,0.08)', frost: 2, shadow: '0 8px 24px rgba(0,0,0,0.05)', rim: 1.25, bend: 12, hair: 0.07},
  // the infrastructure layer sits lower: more shadow, more frost
  slab: {tint: 'rgba(255,255,255,0.16)', frost: 14, shadow: '0 14px 34px rgba(0,0,0,0.085)', rim: 1.25, bend: 8, hair: 0.08},
  maroon: {tint: 'rgba(85,2,26,0.94)', frost: 8, shadow: '0 10px 28px rgba(53,1,16,0.24)', rim: 1.25, bend: 6, hair: 0},
};

// Paper (UI cards that hold reading: files, code, tests, chat): surface, 0.5 px hairline at 7.5 % black.
export const PAPER: React.CSSProperties = {
  background: C.surface,
  boxShadow: '0 0 0 0.5px rgba(0,0,0,0.075), 0 4px 4px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.05)',
};

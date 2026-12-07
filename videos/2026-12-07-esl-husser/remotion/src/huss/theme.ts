// Colours and type (section 6). VolunTrack navy and blue are the site's CSS (--ink #0B1530, --accent #1F5BC4).
// Blue appears only on the counter pill (and inside the product's own interface). No outlines, shadows or glow on text.

export const VT = {
  navy: '#0B1530', // --ink: label text, end card
  blue: '#1F5BC4', // --accent: the counter pill only
  night: '#080D1C', // --night (the site's dark sections)
  night2: '#111A33',
  paper: '#FFFFFF',
  paper2: '#EEF2F9',
  paper3: '#DFE6F3',
  inkSoft: '#4A5675',
  onNightSoft: '#AEB8D6',
  accentBright: '#5B91F2',
  logoDisc: '#131D2D',
};

/** The room at night (drawn): a warm lamp and the laptop's cool glow. Silhouettes keep the series' look. */
export const C = {
  shadow: '#05070F', // silhouettes (the rig reads C.shadow and C.eye)
  eye: '#F5F7FF',
  wallTop: '#151C33',
  wallLow: '#0D1222',
  floor: '#0A0E1A',
  desk: '#1A1410',
  deskTop: '#2A2018',
  lamp: '#FFB45C',
  lampEdge: '#FF8A2B',
  lampCore: '#FFE2B8',
  screen: '#CFE0FF', // the laptop's glow on faces and hands
  screenEdge: '#7FA6FF',
  hall: '#FFC98A', // hallway light through the door
  sky: '#0B1430',
  skyLow: '#1B2550',
  cityAmber: '#FFB45C',
  rimWarm: '#FFB45C',
  rimCool: '#9FC0FF',
  tea: '#B4502A',
  glass: '#F2F0EA',
};

export const FONT = {
  sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  serif: "'Instrument Serif', Georgia, serif",
};

export const TYPE = {
  top: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 50, lineHeight: 1.18, letterSpacing: '-0.01em'},
  counter: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 30, lineHeight: 1, fontFeatureSettings: '"tnum" 1'},
  dialogue: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 54, lineHeight: 1.16, letterSpacing: '-0.01em'},
  bubbleFrom: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 28, lineHeight: 1.2},
  bubbleText: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 48, lineHeight: 1.15, letterSpacing: '-0.01em'},
  sticker: {fontFamily: FONT.serif, fontStyle: 'italic' as const, fontWeight: 400, fontSize: 64, lineHeight: 1},
  url: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 44, lineHeight: 1.2},
  cta: {fontFamily: FONT.sans, fontWeight: 600, fontSize: 50, lineHeight: 1.2, letterSpacing: '-0.01em'},
};

export const LABEL = {bg: '#FFFFFF', fg: VT.navy, radius: 22, padY: 16, padX: 28};

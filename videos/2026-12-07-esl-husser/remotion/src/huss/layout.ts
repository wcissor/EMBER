// Positions (1080×1920). Everything readable stays inside the Instagram box; faces keep a 60 px margin from text.
export const SAFE = {x0: 65, y0: 269, x1: 1015, y1: 1248};
export const TOP = {cx: 540, y: 300, maxW: 900}; // top label: y ≈ 300–380 (two lines for hook B)
export const COUNTER_GAP = 14; // the counter pill sits right under the top label
export const FACE_MARGIN = 60;

/** Dialogue label anchors: top-centre under the speaker's chin (per shot). */
export const DIALOGUE = {
  // mum beside him (chin ≈ y 853 standing): right-aligned so it clears his face by ≥ 60 px
  S3b: {right: 1010, y: 950},
  // under mum's chin in her close-up (chin y 996), held over his close-ups (chin ≤ 1000)
  S4: {cx: 540, y: 1056, maxW: 900},
};
export const STICKER = {cx: 300, cy: 830, tilt: 3}; // row 5, above-left of his head, away from mum
export const BUBBLE = {x: 560, y: 520, w: 450}; // row 12, above mum's phone, clear of both faces

/** The laptop screen in the POV (S1). The UI (ui.tsx) is laid out in screen px, as a browser zoomed in so it reads. */
export const SCREEN = {x: 70, y: 560, w: 940, h: 587.5};

/** The end card (row 13), top to bottom, inside the box: the logo; the site's QR code (https://voluntrack.site, qr.ts)
 *  with the URL under it as its caption; then the CTA, whose arrow points down to the comments. The QR tile is 25
 *  modules plus a 4-module quiet zone each side, 7 px a module (231 px), on whole pixels so its edges stay crisp. */
export const END = {
  logo: {cx: 540, cy: 560, r: 170}, // the logo spans about y 395–725
  qr: {left: 424, top: 778, module: 7, radius: 16}, // y 778–1009; 424 = 540 − 116
  url: {top: 1020}, // its letters start 22 px under the tile: a caption sits tight on what it labels
  cta: {top: 1107}, // 53 px under the URL's letters, the same gap as from the logo to the tile
};


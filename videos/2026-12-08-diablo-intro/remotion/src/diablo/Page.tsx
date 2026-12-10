// The page, in the explainer's design language: a cream field, one maroon curve across it, three textured
// half-square tiles down the left (2 × 2 cells of 116 px, one cell missing until it is earned), the bull standing on
// the curve, the section label top right and the truth tag. It stays still while the world camera moves the system
// over it (camera.ts); only the shot camera (the Go live punch, the dive) moves it. Glass copies it into its edge to
// bend it (Glass.tsx), so it is drawn by one component, PageArt, in both places. While the dive is still slow, the
// page clears for the Live pill (TL.clear…): the label deletes itself, the bull sinks into the curve, the tiles fold
// away cell by cell (each tile's label closes first, whole) and the curve fades; the truth tag (bottom right) stays
// where it is on the screen until the pill covers it.
//
// The tiles tell our story, not the explainer's: SYSTEM (a tangle that orders itself once the system is built, and
// takes a ✓ when it goes live), TESTS (a halftone that fills as the tests pass, then 40), VERSION (waves that flow,
// then 1 when live and 2 after the change). Textures are drawn in code from seeded noise; nothing is copied.
import React from 'react';
import {TEST_COUNT, TEXT, TL, testFrame} from './config';
import {C, FONT, TYPE, monoW} from './theme';
import {FULL, MarkFull} from './Mark';
import {EASE, bump, clamp01, crit, ease, lerp} from './motion';
import {type Mode, shotAt} from './camera';

// ---- the curve: a cubic fitted to the explainer's horizon (within 0.9 px of every measured point)
export const curveY = (x: number) => {
  const u = x / 1920;
  return 648.991 + u * (-384.546 + u * (389.738 - 6.034 * u));
};
const curvePath = (x0: number, x1: number, step = 16) => {
  let d = '';
  for (let x = x0; x <= x1 + 0.01; x += step) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${curveY(x).toFixed(2)}`;
  return d;
};
export const CURVE_D = curvePath(-160, 2080);
export const CURVE_W = 2.75;

// ---- seeded randomness
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** A smooth path through points (Catmull-Rom as cubic Béziers). */
const smooth = (pts: [number, number][]) => {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

// ---- the tiles
export const TILE = 232;
export const CELL = 116;
type Missing = 'br' | 'tr' | null;
export const TILES = [
  {id: 'system', x: 148, y: 66, missing: 'br' as Missing, label: TEXT.tiles.system, labelAt: 'top'},
  {id: 'tests', x: 144, y: 424, missing: null as Missing, label: TEXT.tiles.tests, labelAt: 'top'},
  {id: 'version', x: 140, y: 782, missing: 'tr' as Missing, label: TEXT.tiles.version, labelAt: 'bottom'},
] as const;
const LABEL_H = 42;
const lShape = (missing: Missing) =>
  missing === 'br'
    ? `M0 0H${TILE}V${CELL}H${CELL}V${TILE}H0Z`
    : missing === 'tr'
      ? `M0 0H${CELL}V${CELL}H${TILE}V${TILE}H0Z`
      : `M0 0H${TILE}V${TILE}H0Z`;

// Tangle: pink and ochre squiggles, 5 px, round caps (seeded random walks, smoothed).
const TANGLE = (() => {
  const r = rng(7);
  const out: {d: string; c: string}[] = [];
  for (let k = 0; k < 30; k++) {
    let x = r() * TILE;
    let y = r() * TILE;
    let a = r() * Math.PI * 2;
    const pts: [number, number][] = [[x, y]];
    const n = 4 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      a += (r() - 0.5) * 2.4;
      const step = 22 + r() * 26;
      x += Math.cos(a) * step;
      y += Math.sin(a) * step;
      pts.push([x, y]);
    }
    out.push({d: smooth(pts), c: r() < 0.55 ? C.pink : C.ochre});
  }
  return out;
})();

// Halftone: maroon dots on ochre, 8 × 8 on a 29 px pitch, growing right and down (r 3.5 → 13.5).
const DOTS = (() => {
  const out: {x: number; y: number; r: number; t: number}[] = [];
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      const u = col / 7;
      const v = row / 7;
      out.push({x: 14.5 + col * 29, y: 14.5 + row * 29, r: 3.5 + 10 * Math.pow(0.62 * u + 0.38 * v, 1.1), t: 0.6 * (0.5 * u + 0.5 * v)});
    }
  return out;
})();

// Waves: pink and ochre lines 22 px apart on the deep maroon, flowing. Both swells turn a whole number of times in
// 240 frames (once, and twice the other way), so the 8 s loop is seamless and the film's waves never jump.
const WAVES = (() => {
  const r = rng(23);
  return Array.from({length: 12}, (_, k) => ({y: 4 + k * 21, c: k % 2 ? C.ochre : C.pink, p1: r() * 6.28, p2: r() * 6.28, a1: 6 + r() * 5, a2: 1.5 + r() * 2}));
})();
const wavePath = (w: (typeof WAVES)[number], flow: number) => {
  let d = '';
  for (let x = -8; x <= TILE + 8; x += 8) {
    const y = w.y + w.a1 * Math.sin((x / 250) * 6.283 + w.p1 + flow) + w.a2 * Math.sin((x / 96) * 6.283 + w.p2 - 2 * flow);
    d += `${d ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return d;
};

/** A tile's label. `wipe` closes it as one piece, from the right (1 = whole, 0 = gone). */
const Label: React.FC<{text: string; x: number; y: number; wipe?: number}> = ({text, x, y, wipe = 1}) =>
  wipe <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        height: LABEL_H,
        padding: '0 11.5px',
        background: C.paper,
        ...TYPE.label,
        lineHeight: `${LABEL_H}px`,
        clipPath: wipe < 0.999 ? `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)` : undefined,
      }}
    >
      {text}
    </div>
  );

/** A cell that completes a tile: maroon, scaled in from its centre, holding a ✓ or a number. */
const Cell: React.FC<{x: number; y: number; p: number; children: React.ReactNode}> = ({x, y, p, children}) =>
  p <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: CELL,
        height: CELL,
        background: C.maroon,
        opacity: clamp01(p * 3),
        transform: `scale(${0.55 + 0.45 * p})`,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );

/** A number in a cell that changes by rising out of its line (the old one leaves upwards). */
const Digits: React.FC<{values: {at: number; text: string}[]; f: number}> = ({values, f}) => (
  <>
    {values.map((v, i) => {
      const a = i === 0 ? 1 : ease(f, v.at, 12, EASE.enter);
      const next = values[i + 1];
      const b = next ? ease(f, next.at, 8, EASE.exit) : 0;
      if (a <= 0.001 || b >= 0.999) return null;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.serif,
            fontWeight: 500,
            fontSize: 76,
            lineHeight: 1,
            color: C.cream,
            paddingBottom: 6,
            transform: `translateY(${(1 - a) * 100 - b * 100}%)`,
          }}
        >
          {v.text}
        </div>
      );
    })}
  </>
);

/** The state of the tiles at frame f. */
export const tileState = (f: number, mode: Mode) => {
  // the poster and the idle loop say "Build": the tiles as they stand once the system is built, not yet tested or live
  if (mode !== 'film') return {order: 1, check: 0, fill: 0, forty: 0, one: 0, version: [{at: -1, text: '1'}]};
  // tests: continuous progress through the 40 passes
  let passed = 0;
  for (let i = 0; i < TEST_COUNT; i++) passed += ease(f, testFrame(i), 6, EASE.enter);
  return {
    order: ease(f, TL.rest - 10, 18, EASE.camera), // the tangle orders itself once the system is complete
    check: crit(f, TL.lights + 2, 14), // live: the ✓ completes SYSTEM
    fill: passed / TEST_COUNT,
    forty: crit(f, TL.landed, 14),
    one: crit(f, TL.liveIn + 8, 14), // live: version 1 completes VERSION
    version: [
      {at: -1, text: '1'},
      {at: TL.version, text: '2'},
    ],
  };
};

/** The dive folds the tiles away cell by cell: each of a tile's four cells closes on its own centre (the left column
 *  first, then the right, nearer the pill), 2 frames apart, in 7 frames. 1 = open, 0 = closed. */
export const FOLD = {cells: [[0, 0], [0, 1], [1, 0], [1, 1]] as const, stagger: 2, dur: 7};
export const cellOpen = (f: number, mode: Mode, tile: number, k: number) =>
  mode === 'film' ? 1 - ease(f, TL.clearTiles[tile] + k * FOLD.stagger, FOLD.dur, EASE.exit) : 1;
/** The tile's clip while it folds (undefined while whole, null once gone). */
const foldClip = (f: number, mode: Mode, tile: number): string | undefined | null => {
  const open = FOLD.cells.map((_, k) => cellOpen(f, mode, tile, k));
  if (open.every((o) => o >= 0.9999)) return undefined;
  if (open.every((o) => o <= 0.002)) return null;
  const d = FOLD.cells
    .map(([c, r], k) => {
      const h = (CELL / 2) * open[k];
      const cx = CELL * c + CELL / 2;
      const cy = CELL * r + CELL / 2;
      return h < 0.1 ? '' : `M${(cx - h).toFixed(2)} ${(cy - h).toFixed(2)}H${(cx + h).toFixed(2)}V${(cy + h).toFixed(2)}H${(cx - h).toFixed(2)}Z`;
    })
    .join('');
  return `path('${d}')`;
};

const Tiles: React.FC<{f: number; mode: Mode; uid: string}> = ({f, mode, uid}) => {
  const s = tileState(f, mode);
  const [t1, t2, t3] = TILES;
  const flow = ((f % 240) / 240) * Math.PI * 2;
  const clip = [0, 1, 2].map((k) => foldClip(f, mode, k));
  // each label closes whole in the 6 frames before its tile starts to fold, so no label tears along the cells' seams
  const wipe = (k: number) => (mode === 'film' ? 1 - ease(f, TL.clearTiles[k] - 6, 6, EASE.exit) : 1);
  // the page is drawn again inside each glass (its refraction), so every copy names its clip paths apart
  const id = (k: string) => `tile-${k}-${uid}`;
  return (
    <>
      {/* SYSTEM: tangle → ordered lines (wiped in from the left) → ✓ */}
      {clip[0] === null ? null : (
        <div style={{position: 'absolute', left: t1.x, top: t1.y, width: TILE, height: TILE, clipPath: clip[0]}}>
          <svg width={TILE} height={TILE} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <defs>
              <clipPath id={id('l1')}>
                <path d={lShape('br')} />
              </clipPath>
              <clipPath id={id('wipe1')}>
                <rect x={0} y={0} width={TILE * s.order} height={TILE} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id('l1')})`}>
              <rect width={TILE} height={TILE} fill={C.maroon} />
              {s.order < 1
                ? TANGLE.map((t, i) => <path key={i} d={t.d} fill="none" stroke={t.c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />)
                : null}
              {s.order > 0 ? (
                <g clipPath={`url(#${id('wipe1')})`}>
                  <rect width={TILE} height={TILE} fill={C.maroon} />
                  {Array.from({length: 10}, (_, k) => (
                    <line key={k} x1={0} x2={TILE} y1={22 + k * 22} y2={22 + k * 22} stroke={C.ochre} strokeWidth={4} />
                  ))}
                  <line x1={46} x2={46} y1={0} y2={TILE} stroke={C.pink} strokeWidth={4} />
                </g>
              ) : null}
            </g>
          </svg>
          <Cell x={CELL} y={CELL} p={s.check}>
            <svg width={CELL} height={CELL} viewBox={`0 0 ${CELL} ${CELL}`} style={{display: 'block'}}>
              <path
                d="M35 60 L52 77 L82 40"
                fill="none"
                stroke={C.cream}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - (mode === 'film' ? ease(f, TL.lights + 6, 10, EASE.enter) : 1)}
              />
            </svg>
          </Cell>
        </div>
      )}
      <Label text={t1.label} x={t1.x + 16} y={t1.y + 16} wipe={wipe(0)} />

      {/* TESTS: halftone that fills as the tests pass → 40 */}
      {clip[1] === null ? null : (
        <div style={{position: 'absolute', left: t2.x, top: t2.y, width: TILE, height: TILE, clipPath: clip[1]}}>
          <svg width={TILE} height={TILE} style={{position: 'absolute', left: 0, top: 0}}>
            <rect width={TILE} height={TILE} fill={C.ochre} />
            {DOTS.map((d, i) => {
              const g = EASE.enter(clamp01((s.fill - d.t) / 0.4));
              return <circle key={i} cx={d.x} cy={d.y} r={lerp(1.8, d.r, g)} fill={C.maroon} />;
            })}
          </svg>
          <Cell x={CELL} y={0} p={s.forty}>
            <Digits f={f} values={[{at: -1, text: String(TEST_COUNT)}]} />
          </Cell>
        </div>
      )}
      <Label text={t2.label} x={t2.x + 16} y={t2.y + 16} wipe={wipe(1)} />

      {/* VERSION: flowing waves → 1 when live → 2 after the change */}
      {clip[2] === null ? null : (
        <div style={{position: 'absolute', left: t3.x, top: t3.y, width: TILE, height: TILE, clipPath: clip[2]}}>
          <svg width={TILE} height={TILE} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <clipPath id={id('l3')}>
                <path d={lShape('tr')} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${id('l3')})`}>
              <rect width={TILE} height={TILE} fill={C.deep} />
              {WAVES.map((w, i) => (
                <path key={i} d={wavePath(w, flow)} fill="none" stroke={w.c} strokeWidth={4.5} strokeLinecap="round" />
              ))}
            </g>
          </svg>
          <Cell x={CELL} y={0} p={s.one}>
            <Digits f={f} values={s.version} />
          </Cell>
        </div>
      )}
      <Label text={t3.label} x={t3.x + 16} y={t3.y + TILE - 16 - LABEL_H} wipe={wipe(2)} />
    </>
  );
};

// ---- the bull: the whole mark standing on the curve, its tail's tip on the line (as in the explainer: 205 px tall,
// tip at x 1615). It rises over the curve when Diablo starts to build, blinks now and then, and sinks back into the
// curve as the dive clears the page.
export const BULL = {tipX: 1615, height: 205};
const BULL_K = BULL.height / (FULL.tipY - -16.7);
export const bullBox = () => {
  const tipY = curveY(BULL.tipX) - 0.5;
  return {x: BULL.tipX - (FULL.tipX - FULL.x) * BULL_K, y: tipY - (FULL.tipY - FULL.y) * BULL_K, w: FULL.w * BULL_K, h: FULL.h * BULL_K};
};
/** How far the bull stands out of the curve (0 hidden under it, 1 standing on it). */
export const bullRise = (f: number, mode: Mode) =>
  mode === 'film' ? ease(f, TL.buildsIn, 18, EASE.enter) * (1 - ease(f, TL.clearBull, 10, EASE.exit)) : 1;
const BLINKS = [300, 688];
const Bull: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const rise = bullRise(f, mode);
  if (rise <= 0.001) return null;
  const b = bullBox();
  const blink = mode === 'film' ? Math.max(...BLINKS.map((t) => bump(f, t, 7))) : bump(f % 240, 150, 7);
  // only what is above the curve shows while it rises
  const xs = [b.x - 20, b.x + b.w * 0.25, b.x + b.w * 0.5, b.x + b.w * 0.75, b.x + b.w + 20];
  const clip = `polygon(${b.x - 20}px -200px, ${b.x + b.w + 20}px -200px, ${xs
    .slice()
    .reverse()
    .map((x) => `${x}px ${curveY(x) + 1.5}px`)
    .join(', ')})`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, clipPath: rise < 1 ? clip : undefined}}>
      <div style={{position: 'absolute', left: b.x, top: b.y, transform: `translateY(${(1 - rise) * (b.h + 20)}px)`}}>
        <MarkFull height={b.h} color={C.maroon} eye={C.field} blink={blink} />
      </div>
    </div>
  );
};

export type PageParts = {tiles: boolean; curve: boolean; bull: boolean};
const overlaps = (a: {x: number; y: number; w: number; h: number}, x0: number, y0: number, x1: number, y1: number) =>
  a.x < x1 && a.x + a.w > x0 && a.y < y1 && a.y + a.h > y0;
/** Which parts of the page lie under a box (page coordinates): a glass only copies those into its edge. */
export const pageParts = (box: {x: number; y: number; w: number; h: number}): PageParts => {
  const b = bullBox();
  let lo = Infinity;
  let hi = -Infinity;
  for (let x = Math.max(-160, box.x); x <= Math.min(2080, box.x + box.w) + 8; x += 8) {
    const y = curveY(Math.min(x, box.x + box.w));
    lo = Math.min(lo, y);
    hi = Math.max(hi, y);
  }
  return {
    tiles: overlaps(box, TILES[2].x, TILES[0].y, TILES[0].x + TILE, TILES[2].y + TILE),
    curve: lo - 4 < box.y + box.h && hi + 4 > box.y,
    bull: overlaps(box, b.x, b.y, b.x + b.w, b.y + b.h),
  };
};

/** The curve fades last as the dive clears the page, leaving the Live pill alone. */
const curveOpacity = (f: number, mode: Mode) => (mode === 'film' ? 1 - ease(f, TL.clearCurve, 10, EASE.exit) : 1);

/** The page's drawing: the tiles, the curve over them, the bull. Glass passes `parts` to copy only what lies under it,
 *  and a `uid` of its own. */
export const PageArt: React.FC<{f: number; mode: Mode; uid?: string; parts?: PageParts}> = ({
  f,
  mode,
  uid = 'page',
  parts = {tiles: true, curve: true, bull: true},
}) => (
  <>
    {parts.tiles ? <Tiles f={f} mode={mode} uid={uid} /> : null}
    {parts.curve && curveOpacity(f, mode) > 0.001 ? (
      <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={CURVE_D} fill="none" stroke={C.maroon} strokeWidth={CURVE_W} strokeOpacity={curveOpacity(f, mode)} />
      </svg>
    ) : null}
    {parts.bull ? <Bull f={f} mode={mode} /> : null}
  </>
);

// ---- the header: the section label types itself on top right (the old one is deleted a character a frame first);
// the truth tag sits bottom right, under the curve, its right edge on the label's.
export const SECTIONS = [
  {at: -100, text: TEXT.sections.describe},
  {at: TL.send, text: TEXT.sections.build},
  {at: TL.camLeft, text: TEXT.sections.test},
  {at: TL.goLiveIn, text: TEXT.sections.goLive},
  {at: TL.bar2In, text: TEXT.sections.change},
  {at: TL.clearLabel, text: ''}, // the dive: deleted, and nothing typed after it
];
/** What a typewriter shows at frame f: each change deletes the old text a character a frame, then types the new
 *  (an empty step only deletes, and its cursor goes with the last letter). */
export const typewriter = (steps: {at: number; text: string}[], f: number) => {
  let shown = '';
  let busy = false;
  const k = Math.floor(f);
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (k < s.at) break;
    const prev = i > 0 ? steps[i - 1].text : '';
    const del = Math.min(prev.length, k - s.at);
    if (del < prev.length) {
      shown = prev.slice(0, prev.length - del);
      busy = true;
      continue;
    }
    const n = k - s.at - prev.length + 1; // characters typed so far, unclamped
    shown = s.text.slice(0, Math.max(0, Math.min(s.text.length, n)));
    busy = s.text !== '' && n < s.text.length + 12; // the cursor blinks on for a moment after the last letter, then goes
  }
  return {shown, busy};
};
export const SECTION_RIGHT = 1798;
/** The truth tag: bottom right, under the curve (cap top 800), right-aligned on the section label's edge. Nothing the
 *  cameras move passes there, so it never steps aside while the product is on screen. "Preview" stands at that edge
 *  from the start; when the plan's demo values appear, "· Demo data" types on and moves it left, as the section label
 *  types. */
export const TAG_POS = {right: SECTION_RIGHT, y: 797};
const MonoLine: React.FC<{text: string; cursor: boolean; style: React.CSSProperties}> = ({text, cursor, style}) => (
  <div style={{position: 'absolute', ...TYPE.label, color: C.muted, ...style}}>
    {text}
    {/* outside the text's flow: a right-aligned line never shifts when its cursor blinks */}
    {cursor ? <span style={{position: 'absolute', left: '100%', top: 3.2, width: 13, height: 20, marginLeft: 3, background: C.muted, opacity: 0.75}} /> : null}
  </div>
);
export const Header: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  // whole frames only: every instant of a motion-blurred frame shows the same letters and the same cursor
  const n = Math.round(f);
  const sec = mode === 'film' ? typewriter(SECTIONS, n) : {shown: TEXT.sections.build, busy: false};
  // the tag: "Preview" from the start; "· Demo data" types on when the plan's demo values appear
  const more = ` · ${TEXT.demo}`;
  const typed = mode === 'film' ? Math.max(0, Math.min(more.length, n - TL.planIn + 1)) : more.length;
  const tagText = TEXT.preview + more.slice(0, typed);
  // in the dive the tag keeps its place on the screen (the shot camera's move is undone for it) until the Live pill's
  // maroon grows over it
  const s = mode === 'film' && f > TL.push ? shotAt(f, mode) : null;
  const pin = s ? `translate(${s.px}px, ${s.py}px) scale(${1 / s.z}) translate(${-s.ax}px, ${-s.ay}px)` : undefined;
  return (
    <>
      {sec.shown || sec.busy ? (
        <MonoLine text={sec.shown} cursor={sec.busy && Math.floor(n / 4) % 2 === 0} style={{right: 1920 - SECTION_RIGHT, top: 69.2, textAlign: 'right'}} />
      ) : null}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: pin, transformOrigin: '0 0'}}>
        <MonoLine text={tagText} cursor={false} style={{right: 1920 - TAG_POS.right, top: TAG_POS.y, textAlign: 'right'}} />
      </div>
    </>
  );
};
export const sectionWidth = (t: string) => monoW(t, 26);

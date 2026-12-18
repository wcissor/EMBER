// 2D layers drawn over the 3D frame: the POV title of the hook, the real verify page (screen captures of
// voluntrack.site/verify in Azerbaijani) opening out of the officer's phone with an example result, and the end card.
import React from 'react';
import {Easing, Img, interpolate, staticFile} from 'remotion';
import {FONT} from '../fonts';
import {LOGO, LOGO_DIAMONDS, LOGO_MONOGRAM, LOGO_POINTS} from './logoData';
import {QR} from './qrData';

/** The phone card: 780 wide at 1:1 (the capture is 1080 wide, shown at 0.7222), inside the safe zone. */
export const SCREEN = {x: 150, y: 270, w: 780, h: 980};
const CAP = SCREEN.w / 1080;

const ease = (f: number, a: number, d: number, e = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** VolunTrack's site tokens (site.css :root). */
export const VT = {
  night: '#080D1C',
  paper: '#FFFFFF',
  paper2: '#EEF2F9',
  ink: '#0B1530',
  inkSoft: '#4A5675',
  accent: '#1F5BC4',
};

const base: React.CSSProperties = {fontFamily: FONT, color: VT.ink, letterSpacing: '-0.01em'};

/** The emblem (traced from the brand's logo file): white points and ring with the serif VT monogram on navy. */
export const Logo: React.FC<{size: number; bg?: string}> = ({size, bg = VT.night}) => {
  const mid = (LOGO.ringIn + LOGO.ringOut) / 2;
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{display: 'block'}}>
      <circle r={100} fill={bg} />
      <path d={LOGO_POINTS} fill="#FFFFFF" />
      <circle r={mid} fill="none" stroke="#FFFFFF" strokeWidth={LOGO.ringOut - LOGO.ringIn} />
      <circle r={LOGO.ringIn} fill={bg} />
      {LOGO_DIAMONDS.map((d, i) => (
        <path key={i} d={d} fill="#FFFFFF" fillRule="evenodd" />
      ))}
      <path d={LOGO_MONOGRAM} fill="#FFFFFF" fillRule="evenodd" />
    </svg>
  );
};

// ───────────────────────────── POV title (hook) ─────────────────────────────
/** «POV: CV-nə bir sıfır artırmısan» on a white card at the top of the safe zone; "sıfır" in the accent blue, the
 *  colour of the cut-out zero. On screen from the first frame; leaves at `out`. */
export const PovTitle: React.FC<{f: number; out: number}> = ({f, out}) => {
  if (f > out + 6) return null;
  const a = ease(f, -4, 8);
  const o = 1 - ease(f, out, 6, Easing.bezier(0.55, 0, 1, 0.45));
  return (
    <div
      style={{
        ...base,
        position: 'absolute',
        left: 515,
        top: 286,
        transform: `translateX(-50%) scale(${0.96 + 0.04 * a})`,
        transformOrigin: '50% 0',
        opacity: o,
        padding: '18px 34px 20px',
        borderRadius: 30,
        background: '#FFFFFF',
        boxShadow: '0 8px 0 rgba(11,21,48,0.2)',
        fontSize: 60,
        fontWeight: 800,
        lineHeight: 1.12,
        letterSpacing: '-0.025em',
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      POV: CV-nə bir <span style={{color: VT.accent}}>sıfır</span>
      <br />
      artırmısan
    </div>
  );
};

// ───────────────────────────── the phone card ─────────────────────────────
/** Opens a screen out of the phone: from `from` (the phone's outline on the frame) to SCREEN, then holds. */
export const ScreenCard: React.FC<{f: number; open: number; from: {x: number; y: number; w: number; h: number}; children: React.ReactNode}> = ({f, open, from, children}) => {
  if (f < open) return null;
  const t = ease(f, open, 12);
  const x = from.x + (SCREEN.x - from.x) * t;
  const y = from.y + (SCREEN.y - from.y) * t;
  const w = from.w + (SCREEN.w - from.w) * t;
  const h = from.h + (SCREEN.h - from.h) * t;
  const s = w / SCREEN.w;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(11,21,48,0.45)', opacity: t}} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 46 * s + 6,
          overflow: 'hidden',
          background: VT.night,
          boxShadow: `0 ${30 * t}px ${80 * t}px rgba(11,21,48,${0.5 * t})`,
          outline: `${Math.max(2, 10 * s)}px solid #1A1D24`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: SCREEN.h, transform: `scale(${s}, ${h / SCREEN.h})`, transformOrigin: '0 0'}}>{children}</div>
      </div>
    </>
  );
};

type CheckT = {open: number; focus: number; type0: number; hover: number; press: number; result: number};

/** Where the ID field and the «Yoxla» button are on the capture (1080 × 1920 px). */
const FIELD = {x: 404, y: 866};
const BUTTON = {x: 913, y: 866};

const Tap: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at, x, y}) => {
  if (f < at || f > at + 9) return null;
  const t = (f - at) / 9;
  return (
    <div
      style={{
        position: 'absolute',
        left: x * CAP - 36,
        top: y * CAP - 36,
        width: 72,
        height: 72,
        borderRadius: 999,
        background: 'rgba(255,255,255,0.55)',
        border: '3px solid rgba(255,255,255,0.9)',
        transform: `scale(${0.6 + 0.6 * t})`,
        opacity: 1 - t,
      }}
    />
  );
};

/** The example result, drawn in the site's style as a sheet that slides up under the ID field and covers the rest of
 *  the page: labelled «NÜMUNƏ» (example). */
const SHEET_TOP = 690;
const Result: React.FC<{t: number}> = ({t}) => (
  <div
    style={{
      ...base,
      position: 'absolute',
      left: 0,
      top: SHEET_TOP + (1 - t) * (SCREEN.h - SHEET_TOP + 20),
      width: SCREEN.w,
      height: SCREEN.h - SHEET_TOP + 40,
      borderRadius: '34px 34px 0 0',
      background: '#FFFFFF',
      boxShadow: '0 -14px 44px rgba(8,13,28,0.38)',
    }}
  >
    <div style={{position: 'absolute', left: 48, top: 40, fontSize: 32, fontWeight: 700, color: VT.inkSoft}}>Təsdiqlənmiş saatlar</div>
    {/* the example label sits on the result's own row, as big as the eye needs to catch it next to the "30" */}
    <div
      style={{
        position: 'absolute',
        right: 44,
        top: 124,
        padding: '8px 24px 11px',
        borderRadius: 999,
        border: `4px solid ${VT.accent}`,
        color: VT.accent,
        fontSize: 44,
        fontWeight: 800,
        letterSpacing: '0.06em',
      }}
    >
      NÜMUNƏ
    </div>
    <div style={{position: 'absolute', left: 46, top: 96, fontSize: 128, lineHeight: '128px', fontWeight: 800, letterSpacing: '-0.04em'}}>
      <span style={{color: VT.accent}}>30</span>
      <span style={{fontSize: 64, letterSpacing: '-0.02em', marginLeft: 18}}>saat</span>
    </div>
  </div>
);

/** voluntrack.site/verify (az), captured: the page, the field in focus, the ID typed one character a frame, the
 *  button hovered and pressed; then the example result slides up. */
export const VerifyScreen: React.FC<{f: number; T: CheckT}> = ({f, T}) => {
  let file = 'v_000';
  if (f >= T.focus) file = 'v_001';
  if (f >= T.type0) file = `v_${String(2 + Math.min(24, f - T.type0)).padStart(3, '0')}`;
  if (f >= T.hover) file = 'v_hover';
  if (f >= T.press) file = 'v_press';
  return (
    <div style={{position: 'absolute', inset: 0, background: VT.night}}>
      <Img src={staticFile(`capture/${file}.png`)} style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: 1920 * CAP, display: 'block'}} />
      <Tap f={f} at={T.focus - 2} x={FIELD.x} y={FIELD.y} />
      <Tap f={f} at={T.press - 1} x={BUTTON.x} y={BUTTON.y} />
      {f >= T.result ? <Result t={ease(f, T.result, 9)} /> : null}
    </div>
  );
};

// ───────────────────────────── End card ─────────────────────────────
/** Centred on the safe zone (x 90–940, y 269–1248): logo, wordmark, the line, the site's QR code on a white tile with
 *  its 4-module quiet zone, the link, then the share ask. Whole pixels, so the 9 px QR modules sit on the pixel grid. */
const END = {cx: 515, logo: {y: 282, size: 176}, word: {y: 476}, line: {y: 572}, qr: {y: 660, module: 9}, url: {y: 975}, pill: {y: 1062}};
const QR_TILE = (QR.size + 8) * END.qr.module; // 297 px

export const SiteQR: React.FC<{module: number}> = ({module}) => (
  <svg width={(QR.size + 8) * module} height={(QR.size + 8) * module} viewBox={`-4 -4 ${QR.size + 8} ${QR.size + 8}`} shapeRendering="crispEdges" style={{display: 'block'}}>
    <rect x={-4} y={-4} width={QR.size + 8} height={QR.size + 8} rx={2.2} fill="#FFFFFF" />
    <path d={QR.path} fill={VT.ink} />
  </svg>
);

export const EndCard: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, 0, 12);
  const b = ease(f, 6, 12);
  const c = ease(f, 14, 12);
  const rise = (t: number) => `translateY(${Math.round((1 - t) * 20)}px)`;
  const row: React.CSSProperties = {position: 'absolute', left: 90, width: 850, textAlign: 'center'};
  return (
    <div style={{...base, position: 'absolute', inset: 0, background: VT.ink}}>
      <div style={{position: 'absolute', left: END.cx - END.logo.size / 2, top: END.logo.y, transform: `scale(${0.94 + 0.06 * a})`, opacity: a}}>
        <Logo size={END.logo.size} bg={VT.ink} />
      </div>
      <div style={{...row, top: END.word.y, fontSize: 84, lineHeight: '90px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.035em', opacity: a, transform: rise(a)}}>
        VolunTrack
      </div>
      <div style={{...row, top: END.line.y, fontSize: 48, lineHeight: '56px', fontWeight: 700, color: '#AEC8F5', opacity: b, transform: rise(b)}}>
        Saatlar yoxlanılır.
      </div>
      <div style={{position: 'absolute', left: Math.round(END.cx - QR_TILE / 2), top: END.qr.y, opacity: b, transform: rise(b)}}>
        <SiteQR module={END.qr.module} />
      </div>
      <div style={{...row, top: END.url.y, fontSize: 46, lineHeight: '46px', fontWeight: 700, color: '#FFFFFF', opacity: b, transform: rise(b)}}>
        voluntrack.site
      </div>
      <div style={{...row, top: END.pill.y, opacity: c, transform: rise(c)}}>
        <span style={{display: 'inline-block', padding: '18px 36px', borderRadius: 999, background: '#FFFFFF', color: VT.ink, fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em'}}>
          Sıfır artıran dostunu işarələ
        </span>
      </div>
    </div>
  );
};

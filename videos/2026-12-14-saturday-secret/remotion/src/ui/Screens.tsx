// The phone screens, drawn large over the 3D frame: a generic job board (no real company), the son's CV and the
// VolunTrack catalog (the site's own tokens and strings, demo roles of invented organisations, no counts).
// Each screen is 760 × 820 and opens out of the phone in the son's hand (zoom from the phone's screen rect).
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {FONT} from '../fonts';
import {LOGO, LOGO_DIAMONDS, LOGO_MONOGRAM, LOGO_POINTS} from './logoData';
import {QR} from './qrData';

export const SCREEN = {x: 160, y: 292, w: 760, h: 820};

const ease = (f: number, a: number, d: number, e = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** VolunTrack's site tokens (site.css :root) and categories. */
export const VT = {
  night: '#080D1C',
  paper: '#FFFFFF',
  paper2: '#EEF2F9',
  ink: '#0B1530',
  inkSoft: '#4A5675',
  accent: '#1F5BC4',
  onNightSoft: '#AEB8CE',
};
const CAT = {
  eco: {name: 'Environment', cat: '#147A3A', b: '#3DDC84'}, // the site's #15803D, a touch darker: 4.8:1 on the card
  edu: {name: 'Education', cat: '#966000', b: '#FFC53D'},
  sports: {name: 'Sports & Health', cat: '#0B7285', b: '#22D3EE'},
  events: {name: 'Events & Logistics', cat: '#C2410C', b: '#FF8A3D'},
};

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

/** The VolunTrack four-point star (the role mark). */
const Star: React.FC<{r: number; fill: string}> = ({r, fill}) => {
  const k = 0.33 * 0.7;
  return <path d={`M0 ${-r} L${r * k} ${-r * k} L${r} 0 L${r * k} ${r * k} L0 ${r} L${-r * k} ${r * k} L${-r} 0 L${-r * k} ${-r * k} Z`} fill={fill} />;
};

/** Opens a screen out of the phone: from `from` (the phone's screen rect on the frame) to SCREEN, then holds; closes
 *  back into the phone at `close`. */
export const ScreenCard: React.FC<{f: number; open: number; close: number; from: {x: number; y: number; w: number; h: number}; children: React.ReactNode; bg?: string}> = ({
  f, open, close, from, children, bg = '#FFFFFF',
}) => {
  if (f < open || f > close + 8) return null;
  const t = ease(f, open, 12) * (1 - ease(f, close, 8, Easing.bezier(0.55, 0, 1, 0.45)));
  const x = from.x + (SCREEN.x - from.x) * t;
  const y = from.y + (SCREEN.y - from.y) * t;
  const w = from.w + (SCREEN.w - from.w) * t;
  const h = from.h + (SCREEN.h - from.h) * t;
  const s = w / SCREEN.w;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(11,21,48,0.42)', opacity: t}} />
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 44 * s + 6,
          overflow: 'hidden',
          background: bg,
          boxShadow: `0 ${30 * t}px ${80 * t}px rgba(11,21,48,${0.45 * t})`,
          outline: `${Math.max(2, 10 * s)}px solid #1A1D24`,
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: SCREEN.h, transform: `scale(${s}, ${h / SCREEN.h})`, transformOrigin: '0 0'}}>
          {children}
        </div>
      </div>
    </>
  );
};

const base: React.CSSProperties = {fontFamily: FONT, color: VT.ink, letterSpacing: '-0.01em'};

// ───────────────────────────── Job board (generic) ─────────────────────────────
const JOBS = [
  {title: 'Shop assistant', where: 'Baku · Full-time'},
  {title: 'Café barista', where: 'Baku · Part-time'},
  {title: 'Office junior', where: 'Baku · Full-time'},
];

/** `ins[i]` = frame each ad lands, `stamp` = frame the red tags stamp in. */
export const JobsScreen: React.FC<{f: number; ins: number[]; stamp: number}> = ({f, ins, stamp}) => (
  <div style={{...base, position: 'absolute', inset: 0, background: '#F3F4F6'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: 150, background: '#FFFFFF', borderBottom: '2px solid #E3E5EA'}}>
      <div style={{position: 'absolute', left: 40, top: 30, fontSize: 40, fontWeight: 800}}>Jobs near you</div>
      <div style={{position: 'absolute', left: 40, top: 92, width: 680, height: 40, borderRadius: 20, background: '#F0F1F4', color: '#5B6275', fontSize: 24, fontWeight: 600, lineHeight: '40px', paddingLeft: 22, boxSizing: 'border-box'}}>
        Search: Baku
      </div>
    </div>
    {JOBS.map((j, i) => {
      const t = ease(f, ins[i], 9);
      const st = ease(f, stamp + i * 3, 7, Easing.bezier(0.3, 1.5, 0.5, 1));
      return (
        <div
          key={j.title}
          style={{
            position: 'absolute',
            left: 32,
            top: 182 + i * 206,
            width: 696,
            height: 186,
            borderRadius: 26,
            background: '#FFFFFF',
            boxShadow: '0 4px 14px rgba(20,24,40,0.08)',
            opacity: t,
            transform: `translateY(${(1 - t) * 40}px)`,
          }}
        >
          <div style={{position: 'absolute', left: 30, top: 24, fontSize: 38, fontWeight: 800}}>{j.title}</div>
          <div style={{position: 'absolute', left: 30, top: 76, fontSize: 28, fontWeight: 600, color: '#5B6275'}}>{j.where}</div>
          <div
            style={{
              position: 'absolute',
              left: 30,
              top: 122,
              padding: '6px 18px',
              borderRadius: 14,
              background: '#D63B3B',
              color: '#FFFFFF',
              fontSize: 28,
              fontWeight: 800,
              opacity: st,
              transform: `scale(${1.25 - 0.25 * st}) rotate(${-2 * (1 - st)}deg)`,
              transformOrigin: '0 50%',
            }}
          >
            Experience required
          </div>
        </div>
      );
    })}
  </div>
);

// ───────────────────────────── The son's CV ─────────────────────────────
/** `add` = frame the volunteering entry slides in (and the old "No experience yet" line is crossed out). */
export const CVScreen: React.FC<{f: number; add: number}> = ({f, add}) => {
  const t = ease(f, add, 12);
  const strike = ease(f, add - 6, 8);
  return (
    <div style={{...base, position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 48, top: 44, fontSize: 64, fontWeight: 800, letterSpacing: '-0.03em'}}>My CV</div>
      <div style={{position: 'absolute', left: 48, top: 136, width: 664, height: 4, background: VT.ink, borderRadius: 2}} />
      <div style={{position: 'absolute', left: 48, top: 172, fontSize: 28, fontWeight: 800, color: VT.inkSoft, letterSpacing: '0.12em'}}>EDUCATION</div>
      <div style={{position: 'absolute', left: 48, top: 216, fontSize: 34, fontWeight: 700}}>High school, Year 11</div>
      <div style={{position: 'absolute', left: 48, top: 300, fontSize: 28, fontWeight: 800, color: VT.inkSoft, letterSpacing: '0.12em'}}>EXPERIENCE</div>
      <div style={{position: 'absolute', left: 48, top: 344, fontSize: 34, fontWeight: 600, color: '#5B6275'}}>
        No experience yet
        <div style={{position: 'absolute', left: -6, top: 22, height: 4, width: 312 * strike, background: '#D63B3B', borderRadius: 2}} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 32,
          top: 412,
          width: 696,
          height: 210,
          borderRadius: 26,
          background: '#EEF7F1',
          boxShadow: `inset 0 0 0 3px ${CAT.eco.cat}`,
          opacity: t,
          transform: `translateY(${(1 - t) * 50}px) scale(${0.96 + 0.04 * t})`,
        }}
      >
        <svg width={64} height={64} style={{position: 'absolute', left: 28, top: 30}}>
          <circle cx={32} cy={32} r={32} fill={CAT.eco.cat} />
          <path d="M18 33 L28 43 L47 22" stroke="#FFFFFF" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{position: 'absolute', left: 112, top: 26, fontSize: 38, fontWeight: 800, lineHeight: 1.1}}>Beach clean-up volunteer</div>
        <div style={{position: 'absolute', left: 112, top: 78, fontSize: 30, fontWeight: 600, color: VT.inkSoft}}>Mavi Ləpə Initiative</div>
        <div style={{position: 'absolute', left: 112, top: 130, fontSize: 30, fontWeight: 800, color: CAT.eco.cat}}>Saturdays · 3 months</div>
      </div>
      <div style={{position: 'absolute', left: 48, top: 664, fontSize: 28, fontWeight: 800, color: VT.inkSoft, letterSpacing: '0.12em', opacity: ease(f, add + 10, 10)}}>SKILLS</div>
      <div style={{position: 'absolute', left: 48, top: 708, fontSize: 34, fontWeight: 700, opacity: ease(f, add + 14, 10)}}>Teamwork · Sorting and logging</div>
    </div>
  );
};

// ───────────────────────────── VolunTrack catalog (mobile) ─────────────────────────────
const ROLES = [
  {cat: 'eco' as const, title: 'Beach clean-up volunteer', org: 'Mavi Ləpə Initiative', meta: 'Environment · 14+ years · Offline'},
  {cat: 'edu' as const, title: 'Reading hour volunteer for schoolchildren', org: 'Sətir Youth Club', meta: 'Education · 15+ years · Offline'},
  {cat: 'sports' as const, title: 'Youth run water station', org: 'Səkkizinci Addım Sports Union', meta: 'Sports & Health · 16+ years · Offline'},
];

/** `rise` = frame the cards rise in; `scroll` (0…1) scrolls the list until all three cards are on screen. */
export const CatalogScreen: React.FC<{f: number; rise: number; scroll?: number}> = ({f, rise, scroll = 0}) => (
  <div style={{...base, position: 'absolute', inset: 0, background: VT.paper}}>
    <div style={{position: 'absolute', left: 0, top: -scroll * 300, width: SCREEN.w, height: 1300}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: 318, background: VT.night}}>
        <div style={{position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 16}}>
          <Logo size={64} />
          <div style={{fontSize: 34, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em'}}>VolunTrack</div>
        </div>
        <div style={{position: 'absolute', left: 36, top: 122, fontSize: 76, fontWeight: 800, lineHeight: 0.95, letterSpacing: '-0.035em', color: '#FFFFFF'}}>Open roles</div>
        <div style={{position: 'absolute', left: 36, top: 214, width: 660, fontSize: 26, lineHeight: 1.35, fontWeight: 500, color: VT.onNightSoft}}>
          Filter by your exact age, interests, and participation format.
        </div>
      </div>
      <div style={{position: 'absolute', left: 36, top: 346, display: 'flex', gap: 12}}>
        {['All', 'Environment', 'Education'].map((c, i) => (
          <div key={c} style={{padding: '8px 22px', borderRadius: 999, fontSize: 26, fontWeight: 700, background: i === 0 ? VT.accent : VT.paper2, color: i === 0 ? '#FFFFFF' : VT.ink}}>
            {c}
          </div>
        ))}
      </div>
      {ROLES.map((r, i) => {
        const c = CAT[r.cat];
        const t = ease(f, rise + i * 4, 10);
        return (
          <div
            key={r.title}
            style={{
              position: 'absolute',
              left: 32,
              top: 420 + i * 212,
              width: 696,
              height: 192,
              boxSizing: 'border-box',
              borderRadius: 28,
              background: VT.paper2,
              boxShadow: `inset 0 0 0 3px ${c.cat}`,
              opacity: t,
              transform: `translateY(${(1 - t) * 36}px)`,
            }}
          >
            <svg width={64} height={64} style={{position: 'absolute', left: 26, top: 28}}>
              <circle cx={32} cy={32} r={32} fill={c.cat} />
              <g transform="translate(32 32)">
                <Star r={17} fill="#FFFFFF" />
              </g>
            </svg>
            <div style={{position: 'absolute', left: 110, top: 22, width: 560, fontSize: 32, fontWeight: 800, lineHeight: 1.12, textDecoration: 'underline', textDecorationThickness: 3, textUnderlineOffset: 5}}>{r.title}</div>
            <div style={{position: 'absolute', left: 110, top: 104, fontSize: 26, fontWeight: 600}}>{r.org}</div>
            <div style={{position: 'absolute', left: 110, top: 142, fontSize: 24, fontWeight: 700, color: c.cat}}>{r.meta}</div>
          </div>
        );
      })}
    </div>
  </div>
);

// ───────────────────────────── End card ─────────────────────────────
/** End card stack, centred on the safe zone (x 90–940, y 269–1248): logo, wordmark, the site's QR code on a white
 * tile with its 4-module quiet zone, the link as its caption, then the share ask. Whole pixels everywhere, so the
 * QR modules (9 px each) land on the pixel grid once the entrance settles. */
const END = {cx: 515, logo: {y: 326, size: 200}, word: {y: 550}, qr: {y: 684, module: 9}, url: {y: 999}, pill: {y: 1093}};
const QR_TILE = (QR.size + 8) * END.qr.module; // 297 px

export const SiteQR: React.FC<{module: number}> = ({module}) => (
  <svg
    width={(QR.size + 8) * module}
    height={(QR.size + 8) * module}
    viewBox={`-4 -4 ${QR.size + 8} ${QR.size + 8}`}
    shapeRendering="crispEdges"
    style={{display: 'block'}}
  >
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
      <div
        style={{
          position: 'absolute',
          left: END.cx - END.logo.size / 2,
          top: END.logo.y,
          transform: `scale(${0.94 + 0.06 * a})`,
          opacity: a,
        }}
      >
        <Logo size={END.logo.size} bg={VT.ink} />
      </div>
      <div style={{...row, top: END.word.y, fontSize: 84, lineHeight: '90px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.035em', opacity: b, transform: rise(b)}}>
        VolunTrack
      </div>
      <div style={{position: 'absolute', left: Math.round(END.cx - QR_TILE / 2), top: END.qr.y, opacity: b, transform: rise(b)}}>
        <SiteQR module={END.qr.module} />
      </div>
      <div style={{...row, top: END.url.y, fontSize: 46, lineHeight: '46px', fontWeight: 700, color: '#AEC8F5', opacity: b, transform: rise(b)}}>
        voluntrack.site
      </div>
      <div style={{...row, top: END.pill.y, opacity: c, transform: rise(c)}}>
        <span style={{display: 'inline-block', padding: '18px 36px', borderRadius: 999, background: '#FFFFFF', color: VT.ink, fontSize: 52, fontWeight: 800}}>
          Send this to your mum
        </span>
      </div>
    </div>
  );
};

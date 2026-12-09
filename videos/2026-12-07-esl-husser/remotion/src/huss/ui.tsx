// The laptop screen: a drawn replica of voluntrack.site's role page and filter panel (in the render's language), laid out from the site's
// own HTML and CSS (saved 7 Dec 2026: opp page, catalog page, site.css). Demo data only: the four roles in config.ts
// belong to invented organisations. Nothing on screen is a count (the catalog's "N elan" and the filter badge are left
// out). The page is drawn as a browser zoomed in, so its text reads on a phone. Screen px = UI px (940 × 587.5).
import React from 'react';
import {FONT} from './theme';
import {CATS, LANG, ROLES, UI, cat, catName, type CatKey} from './config';
import {CHIP_CLICKS, SHOW_CLICK, APPLY_CLICKS} from './grid';
import {EASE, ease, lerp} from './motion';

/** The site's own tokens (site.css :root). */
export const P = {
  night: '#080D1C',
  night2: '#111A33',
  night3: '#1A2747',
  onNight: '#FFFFFF',
  onNightSoft: '#AEB8CE',
  paper: '#FFFFFF',
  paper2: '#EEF2F9',
  paper3: '#DFE6F3',
  ink: '#0B1530',
  inkSoft: '#4A5675',
  accent: '#1F5BC4',
  accentDeep: '#17479C',
  accentBright: '#5B91F2',
};
export const SW = 940;
export const SH = 587.5;

const base: React.CSSProperties = {fontFamily: FONT.sans, color: P.ink, letterSpacing: '-0.005em'};

/** The VolunTrack four-point star (the role mark and the emblem). */
const Star: React.FC<{r: number; fill: string; rot?: number}> = ({r, fill, rot = 0}) => {
  const k = 0.33;
  const d = `M0 ${-r} L${r * k * 0.7} ${-r * k * 0.7} L${r} 0 L${r * k * 0.7} ${r * k * 0.7} L0 ${r} L${-r * k * 0.7} ${r * k * 0.7} L${-r} 0 L${-r * k * 0.7} ${-r * k * 0.7} Z`;
  return <path d={d} fill={fill} transform={`rotate(${rot})`} />;
};

// ───────────────────────────── Role page ─────────────────────────────
/** Where «Müraciət et» sits on the role page (screen px, centre). */
export const APPLY_BTN = {x: 724, y: 430, w: 304, h: 52}; // aside 264 + pad 24 + facts 98 + gap 18 + half the button

const RolePage: React.FC<{i: number; press: boolean}> = ({i, press}) => {
  const role = ROLES[i % ROLES.length];
  const c = cat(role.cat);
  return (
    <div lang={LANG} style={{...base, position: 'absolute', inset: 0, background: P.paper}}>
      {/* page-head page-head--role on-night */}
      <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: 244, background: P.night, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 520, top: -190, width: 620, height: 620, borderRadius: '50%', background: `radial-gradient(closest-side, ${c.b}, rgba(0,0,0,0))`, opacity: 0.2}} />
        <svg width={220} height={220} style={{position: 'absolute', left: 680, top: 12}}>
          <circle cx={110} cy={110} r={92} fill={c.cat} />
          <g transform="translate(110 110)">
            <Star r={44} fill="#FFFFFF" rot={90} />
          </g>
        </svg>
        <div style={{position: 'absolute', left: 40, top: 26, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 12}}>
          <div style={{padding: '5px 15px', borderRadius: 999, background: c.b, color: P.night, fontSize: 15, fontWeight: 700}}>{catName(c)}</div>
          <div style={{fontSize: 37, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.03em', textTransform: 'uppercase', color: P.onNight, maxWidth: 600}}>
            {role.title}
          </div>
          <div style={{fontSize: 19, fontWeight: 500, color: P.onNightSoft}}>{role.org}</div>
          <div style={{fontSize: 16, fontWeight: 600, color: P.accentBright}}>{UI.back}</div>
        </div>
      </div>
      {/* detail__body */}
      <div style={{position: 'absolute', left: 40, top: 276, width: 470}}>
        <div style={{fontSize: 25, fontWeight: 800, letterSpacing: '-0.02em'}}>{UI.about}</div>
        <div style={{marginTop: 12, fontSize: 17.5, lineHeight: 1.55, color: P.inkSoft}}>{role.about}</div>
      </div>
      {/* detail__aside */}
      <div style={{position: 'absolute', left: 548, top: 264, width: 352, boxSizing: 'border-box', padding: 24, borderRadius: 26, background: P.paper2, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 14, columnGap: 16}}>
          {[
            [UI.deadline, UI.untilFilled],
            [UI.age, role.age],
            [UI.format, role.format],
            [UI.category, catName(c)],
          ].map(([dt, dd]) => (
            <div key={dt} style={{height: 42, overflow: 'hidden'}}>
              <div style={{fontSize: 13.5, lineHeight: '17px', fontWeight: 500, color: P.inkSoft}}>{dt}</div>
              <div style={{fontSize: 16.5, lineHeight: '21px', fontWeight: 700, marginTop: 3, whiteSpace: 'nowrap'}}>{dd}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            height: APPLY_BTN.h, borderRadius: 999, background: press ? P.accentDeep : P.accent, color: '#FFFFFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, fontWeight: 600,
            transform: `scale(${press ? 0.97 : 1})`,
          }}
        >
          {UI.apply}
        </div>
        <div style={{height: 46, borderRadius: 999, background: P.paper, color: P.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 600, marginTop: -8}}>
          {UI.share}
        </div>
      </div>
    </div>
  );
};

// ───────────────────────────── Catalog + filters ─────────────────────────────
const chipW = (label: string) => Math.round(32 + label.length * 8.3); // fixed widths, so the cursor targets match
const Chip: React.FC<{label: string; on: boolean; press?: boolean; id?: string}> = ({label, on, press, id}) => (
  <div
    data-chip={id}
    style={{
      height: 38, width: chipW(label), boxSizing: 'border-box', borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      background: on ? P.ink : P.paper2, color: on ? '#FFFFFF' : P.ink, fontSize: 15, fontWeight: 500,
      transform: `scale(${press ? 0.96 : 1})`,
    }}
  >
    {label}
  </div>
);

/** Chip centres in the filter panel (screen px), measured from the layout below (rows of 4 / 2 / 2 chips). */
const PANEL = {x: 170, y: 16, w: 600, h: 556, pad: 26};
const CHIP_ROWS = [
  ['all', 'social', 'edu', 'eco'],
  ['tech', 'arts'],
  ['sports', 'events'],
];
const CHIP_TOP = PANEL.y + 186; // first chip row (top)
const CHIP_H = 38;
const CHIP_GAP = 6;
const chipLabel = (k: string) => (k === 'all' ? UI.all : catName(CATS.find((c) => c.key === k)!));
export const CHIP_POS: Record<string, {x: number; y: number}> = (() => {
  const out: Record<string, {x: number; y: number}> = {};
  CHIP_ROWS.forEach((row, r) => {
    let x = PANEL.x + PANEL.pad;
    row.forEach((k) => {
      const w = chipW(chipLabel(k));
      out[k] = {x: x + w / 2, y: CHIP_TOP + r * (CHIP_H + CHIP_GAP) + CHIP_H / 2};
      x += w + CHIP_GAP;
    });
  });
  return out;
})();
export const SHOW_BTN = {x: PANEL.x + PANEL.w - PANEL.pad - 104, y: PANEL.y + PANEL.h - PANEL.pad - 25};

const RoleCard: React.FC<{i: number}> = ({i}) => {
  const role = ROLES[i];
  const c = cat(role.cat);
  return (
    <div style={{boxSizing: 'border-box', padding: 18, borderRadius: 22, background: P.paper2, boxShadow: `inset 0 0 0 2px ${c.cat}`, display: 'flex', gap: 14, height: 150}}>
      <svg width={44} height={44} style={{flex: 'none'}}>
        <circle cx={22} cy={22} r={22} fill={c.cat} />
        <g transform="translate(22 22)">
          <Star r={12} fill="#FFFFFF" rot={90} />
        </g>
      </svg>
      <div style={{minWidth: 0}}>
        <div style={{fontSize: 16.5, fontWeight: 700, lineHeight: 1.3, textDecoration: 'underline', textDecorationThickness: 2}}>{role.title}</div>
        <div style={{fontSize: 15, fontWeight: 500, marginTop: 2}}>{role.org}</div>
        <div style={{fontSize: 13.5, fontWeight: 500, marginTop: 6, color: c.cat}}>{`${catName(c)} · ${role.age} · ${role.format}`}</div>
        <div style={{fontSize: 13.5, fontWeight: 500, marginTop: 4, color: P.inkSoft}}>{`${UI.deadline} ${UI.untilFilled}`}</div>
      </div>
    </div>
  );
};

const Catalog: React.FC = () => (
  <div lang={LANG} style={{...base, position: 'absolute', inset: 0, background: P.paper}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: 226, background: P.night, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 40, top: 34, fontSize: 60, fontWeight: 800, lineHeight: 0.95, letterSpacing: '-0.03em', color: P.onNight}}>
        <div>{UI.pageTitle[0]}</div>
        <div>{UI.pageTitle[1]}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 168, width: 520, fontSize: 17, lineHeight: 1.35, color: P.onNightSoft}}>{UI.pageLead}</div>
    </div>
    {/* finder-bar: search + Filtrlər (the result count is not drawn) */}
    <div style={{position: 'absolute', left: 40, top: 248, width: 560, height: 46, borderRadius: 999, background: P.paper2}} />
    <div style={{position: 'absolute', left: 616, top: 248, height: 46, padding: '0 24px', borderRadius: 999, background: P.accent, color: '#FFFFFF', display: 'flex', alignItems: 'center', fontSize: 17, fontWeight: 600}}>
      {UI.filters}
    </div>
    <div style={{position: 'absolute', left: 40, top: 316, width: 860, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
      {ROLES.map((_, i) => (
        <RoleCard key={i} i={i} />
      ))}
    </div>
  </div>
);

const Filters: React.FC<{f: number}> = ({f}) => {
  const picked = (k: CatKey) => {
    const i = CATS.findIndex((c) => c.key === k);
    return f >= CHIP_CLICKS[i];
  };
  const anyPicked = f >= CHIP_CLICKS[0];
  const pressAt = (at: number) => f >= at && f < at + 2;
  const label: React.CSSProperties = {fontSize: 15, fontWeight: 500, marginBottom: 8};
  return (
    <div lang={LANG} style={{...base, position: 'absolute', left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, boxSizing: 'border-box', padding: PANEL.pad, borderRadius: 26, background: P.paper, boxShadow: '0 24px 64px -16px rgba(8,13,28,0.5)', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.08}}>{UI.filters}</div>
        <svg width={36} height={36}>
          <circle cx={18} cy={18} r={18} fill={P.paper2} />
          <path d="M12 12 L24 24 M24 12 L12 24" stroke={P.ink} strokeWidth={2.2} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{marginTop: 16}}>
        <div style={label}>{UI.howOld}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 84, height: 44, borderRadius: 999, background: P.paper2}} />
          <div style={{fontSize: 16, fontWeight: 500}}>{UI.years}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: PANEL.pad, top: CHIP_TOP - PANEL.y - 26}}>
        <div style={label}>{UI.category}</div>
      </div>
      {CHIP_ROWS.map((row, r) => (
        <div key={r} style={{position: 'absolute', left: PANEL.pad, top: CHIP_TOP - PANEL.y + r * (CHIP_H + CHIP_GAP), display: 'flex', gap: CHIP_GAP}}>
          {row.map((k) => {
            const i = CATS.findIndex((c) => c.key === k);
            const on = k === 'all' ? !anyPicked : picked(k as CatKey);
            return <Chip key={k} id={k} label={chipLabel(k)} on={on} press={k !== 'all' && pressAt(CHIP_CLICKS[i])} />;
          })}
        </div>
      ))}
      <div style={{position: 'absolute', left: PANEL.pad, top: CHIP_TOP - PANEL.y + 3 * (CHIP_H + CHIP_GAP) + 18}}>
        <div style={label}>{UI.format}</div>
        <div style={{display: 'flex', gap: CHIP_GAP}}>
          <Chip label={UI.all} on />
          <Chip label={UI.live} on={false} />
          <Chip label={UI.online} on={false} />
        </div>
        <div style={{...label, marginTop: 18}}>{UI.howApply}</div>
        <div style={{display: 'flex', gap: CHIP_GAP}}>
          <Chip label={UI.all} on />
          <Chip label={UI.onVT} on={false} />
          <Chip label={UI.onTheirs} on={false} />
        </div>
      </div>
      {/* modal__foot (sticky): the panel scrolls under it */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: `16px ${PANEL.pad}px ${PANEL.pad}px`, background: P.paper, display: 'flex', justifyContent: 'flex-end', gap: 10}}>
        <div style={{height: 50, padding: '0 24px', borderRadius: 999, background: P.paper2, display: 'flex', alignItems: 'center', fontSize: 17, fontWeight: 600}}>{UI.reset}</div>
        <div
          style={{
            height: 50, width: 208, boxSizing: 'border-box', borderRadius: 999, background: pressAt(SHOW_CLICK) ? P.accentDeep : P.accent, color: '#FFFFFF',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 600, transform: `scale(${pressAt(SHOW_CLICK) ? 0.97 : 1})`,
          }}
        >
          {UI.show}
        </div>
      </div>
    </div>
  );
};

// ───────────────────────────── Cursor ─────────────────────────────
type CursorKey = {at: number; x: number; y: number};

/** A standard arrow cursor (tip at 0,0), drawn because a screen capture has none. One-frame press. */
const Arrow: React.FC<{x: number; y: number; pressed: boolean}> = ({x, y, pressed}) => (
  <svg width={60} height={60} style={{position: 'absolute', left: x - 4, top: y - 4, overflow: 'visible'}}>
    <g transform={`translate(4 4) scale(${pressed ? 0.88 : 1.12})`}>
      <path d="M0 0 L0 23 L5.6 17.6 L9.4 26.4 L13.2 24.8 L9.5 16.2 L17 16.2 Z" fill="#FFFFFF" stroke="#0B0F1A" strokeWidth={1.5} strokeLinejoin="round" />
    </g>
  </svg>
);

/** Eases into each click over 0.2 s (or the gap, if shorter); a one-frame press on the click. */
export const cursorAt = (f: number, keys: CursorKey[]) => {
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const gap = k.at - keys[i - 1].at;
    const dur = Math.max(1.5, Math.min(6, gap - 1));
    const t = ease(f, k.at - dur, dur, EASE.out);
    x = lerp(x, k.x, t);
    y = lerp(y, k.y, t);
  }
  const pressed = keys.some((k) => f >= k.at && f < k.at + 1);
  return {x, y, pressed};
};

const APPLY_KEYS: CursorKey[] = APPLY_CLICKS.map((at) => ({at, x: APPLY_BTN.x + 18, y: APPLY_BTN.y + 6}));
const FILTER_KEYS: CursorKey[] = [
  ...CATS.map((c, i) => ({at: CHIP_CLICKS[i], x: CHIP_POS[c.key].x + 6, y: CHIP_POS[c.key].y + 4})),
  {at: SHOW_CLICK, x: SHOW_BTN.x + 20, y: SHOW_BTN.y + 4},
];
export const cursorFor = (f: number, mode: 'roles' | 'filters') => cursorAt(f, mode === 'roles' ? APPLY_KEYS : FILTER_KEYS);

/** After each apply click the next demo role opens (the page swaps 5 frames after the press). */
export const roleIndexAt = (f: number) => APPLY_CLICKS.filter((c) => f >= c + 5).length;

// ───────────────────────────── The screen ─────────────────────────────
export const Screen: React.FC<{f: number; mode: 'roles' | 'filters'}> = ({f, mode}) => {
  const cur = cursorFor(f, mode);
  if (mode === 'roles') {
    const press = APPLY_CLICKS.some((c) => f >= c && f < c + 4);
    return (
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: P.paper}}>
        <RolePage i={roleIndexAt(f)} press={press} />
        <Arrow x={cur.x} y={cur.y} pressed={cur.pressed} />
      </div>
    );
  }
  // the filter panel is open over the catalog; «Nəticələri göstər» closes it
  const close = ease(f, SHOW_CLICK + 2, 2, EASE.out);
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: P.paper}}>
      <Catalog />
      <div style={{position: 'absolute', inset: 0, background: 'rgba(8,13,28,0.55)', opacity: 1 - close}} />
      <div style={{position: 'absolute', inset: 0, opacity: 1 - close, transform: `scale(${1 - 0.03 * close})`, transformOrigin: '470px 294px'}}>
        <Filters f={f} />
      </div>
      <Arrow x={cur.x} y={cur.y} pressed={cur.pressed} />
    </div>
  );
};

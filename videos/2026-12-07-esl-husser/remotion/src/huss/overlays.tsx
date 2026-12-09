// Labels (section 6–7): white, navy text, 22 px radius, 16×28 px padding; the counter pill is the one blue thing.
// No outlines, shadows or glow on any text.
import React from 'react';
import {LABEL, TYPE, VT} from './theme';
import {LANG} from './config';
import {END, TOP, COUNTER_GAP} from './layout';
import {QR} from './qr';
import {EASE, ease, labelIn, pop, T} from './motion';

const labelBox: React.CSSProperties = {
  background: LABEL.bg,
  color: LABEL.fg,
  borderRadius: LABEL.radius,
  padding: `${LABEL.padY}px ${LABEL.padX}px`,
  boxSizing: 'border-box',
};

/** The top label and the counter pill under it (one block, centred at TOP). `from` = the outgoing text for a crossfade. */
export const TopBlock: React.FC<{
  text: string | null;
  from?: string | null;
  swapT?: number; // 0..1 crossfade from `from` to `text`
  enter?: {opacity: number; scale: number};
  counter: string | null;
}> = ({text, from, swapT = 1, enter = {opacity: 1, scale: 1}, counter}) => {
  if (!text && !counter) return null;
  return (
    <div style={{position: 'absolute', left: TOP.cx - TOP.maxW / 2, top: TOP.y, width: TOP.maxW, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: COUNTER_GAP}}>
      {text && (
        <div lang={LANG} style={{...labelBox, ...TYPE.top, maxWidth: TOP.maxW, textAlign: 'center', textWrap: 'balance', opacity: enter.opacity, transform: `scale(${enter.scale})`, display: 'grid'} as React.CSSProperties}>
          {from && swapT < 1 ? (
            <>
              <span style={{gridArea: '1 / 1', textAlign: 'left', opacity: 1 - swapT}}>{from}</span>
              <span style={{gridArea: '1 / 1', textAlign: 'left', opacity: swapT}}>{text}</span>
            </>
          ) : (
            <span style={{gridArea: '1 / 1'}}>{text}</span>
          )}
        </div>
      )}
      {counter && (
        <div style={{...TYPE.counter, background: VT.blue, color: '#FFFFFF', borderRadius: 999, padding: '11px 22px', minWidth: 188, textAlign: 'center', boxSizing: 'border-box', opacity: enter.opacity, transform: `scale(${enter.scale})`}}>
          {counter}
        </div>
      )}
    </div>
  );
};

/** A dialogue label under the speaker's chin: ≤ 2 lines, 54 px. Crossfades in place when the line changes. */
export const DialogueLabel: React.FC<{
  lines: string[];
  from?: string[] | null;
  swapT?: number;
  top: number;
  cx?: number;
  right?: number; // align the right edge here instead of centring
  enter: {opacity: number; scale: number};
  maxW?: number;
}> = ({lines, from, swapT = 1, top, cx = 540, right, enter, maxW = 900}) => {
  const pos: React.CSSProperties = right !== undefined
    ? {right: 1080 - right, top, transformOrigin: 'right top'}
    : {left: cx - maxW / 2, width: maxW, top, display: 'flex', justifyContent: 'center', transformOrigin: 'center top'};
  const block = (ls: string[]) => ls.map((l, i) => <div key={i}>{l}</div>);
  return (
    <div style={{position: 'absolute', ...pos, opacity: enter.opacity, transform: `scale(${enter.scale})`}}>
      <div lang={LANG} style={{...labelBox, ...TYPE.dialogue, textAlign: 'center', display: 'grid'}}>
        {from && swapT < 1 ? (
          <>
            <div style={{gridArea: '1 / 1', opacity: 1 - swapT}}>{block(from)}</div>
            <div style={{gridArea: '1 / 1', opacity: swapT}}>{block(lines)}</div>
          </>
        ) : (
          <div style={{gridArea: '1 / 1'}}>{block(lines)}</div>
        )}
      </div>
    </div>
  );
};

/** The «huss» sticker: Instrument Serif Italic 64 px on a white card, tilted. Pops in 0.18 s (rule break, motion.ts). */
export const Sticker: React.FC<{f: number; at: number; until: number; cx: number; cy: number; tilt: number; text: string}> = ({f, at, until, cx, cy, tilt, text}) => {
  if (f < at || f >= until) return null;
  const s = pop(f, at, until);
  return (
    <div style={{position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${s.scale})`, opacity: s.opacity}}>
      <div style={{background: '#FFFFFF', color: VT.navy, borderRadius: 18, padding: '12px 30px 18px', ...TYPE.sticker}}>{text}</div>
    </div>
  );
};

/** The message bubble: a plain white label with a small tail (never a messaging app's look). */
export const Bubble: React.FC<{f: number; at: number; until: number; x: number; y: number; w: number; from: string; text: string}> = ({f, at, until, x, y, w, from, text}) => {
  if (f < at || f >= until) return null;
  const s = pop(f, at, until + 99);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s.scale})`, transformOrigin: '30% 100%', opacity: s.opacity}}>
      <div lang={LANG} style={{...labelBox, borderRadius: 28, padding: '20px 30px 24px'}}>
        <div style={{...TYPE.bubbleFrom, opacity: 0.6}}>{from}</div>
        <div style={{...TYPE.bubbleText, marginTop: 6, textWrap: 'balance'} as React.CSSProperties}>{text}</div>
      </div>
      <svg width={40} height={26} style={{position: 'absolute', left: 120, top: '100%', marginTop: -1}}>
        <path d="M0 0 L40 0 L8 26 Z" fill="#FFFFFF" />
      </svg>
    </div>
  );
};

/** End card text: the site's QR code with its URL under it as a caption, then the CTA 0.15 s later; the arrow drops into
 *  place (the soft tap lands with it). The QR tile settles at scale 1 on whole pixels (END.qr), so its modules are crisp. */
export const EndText: React.FC<{f: number; urlAt: number; ctaAt: number; url: string; cta: string; arrowLand: number}> = ({f, urlAt, ctaAt, url, cta, arrowLand}) => {
  const u = labelIn(f, urlAt);
  const c = labelIn(f, ctaAt);
  const arrow = cta.endsWith('↓') ? '↓' : '';
  const body = arrow ? cta.slice(0, -1) : cta; // keeps the space before the arrow: the text stays char for char
  const drop = 1 - ease(f, arrowLand - 7, 7, EASE.ui);
  const units = QR.size + 8; // the modules and a 4-module quiet zone each side
  const px = units * END.qr.module;
  const row = {position: 'absolute' as const, left: 65, width: 950, display: 'flex', justifyContent: 'center', color: '#FFFFFF'};
  return (
    <>
      <div style={{position: 'absolute', left: END.qr.left, top: END.qr.top, width: px, height: px, opacity: u.opacity, transform: `scale(${u.scale})`}}>
        <svg width={px} height={px} viewBox={`-4 -4 ${units} ${units}`} shapeRendering="crispEdges" style={{display: 'block'}}>
          <rect x={-4} y={-4} width={units} height={units} rx={END.qr.radius / END.qr.module} fill="#FFFFFF" shapeRendering="geometricPrecision" />
          <path d={QR.path} fill={VT.navy} />
        </svg>
      </div>
      <div style={{...row, top: END.url.top}}>
        <div style={{...TYPE.url, opacity: u.opacity, transform: `scale(${u.scale})`}}>{url}</div>
      </div>
      <div style={{...row, top: END.cta.top}}>
        <div lang={LANG} style={{...TYPE.cta, opacity: c.opacity, transform: `scale(${c.scale})`, whiteSpace: 'nowrap'}}>
          {body}
          {arrow && (
            <span style={{display: 'inline-block', transform: `translateY(${-16 * drop}px)`}}>{arrow}</span>
          )}
        </div>
      </div>
    </>
  );
};

export {T};

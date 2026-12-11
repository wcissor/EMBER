// The app: one bar at the foot of the frame and one thread above it. Everything in the film except the field moment
// and the lockup happens here.
// A: the ask types large and drops into the bar, which finishes it. B: the words rise into the thread; the agent's
//    pill opens into its card, which checks the price every morning. C: Friday lands under the line.
// E: (after the field) the booking runs step by step and becomes the ticket. F: the second ask; the code card streams
//    and its tests pass. G: the card becomes the app; Sam pays. H: three errands typed on the beat, done on the beat.
// I: the camera pulls back to the whole day in one thread, then dives back into the empty bar: your turn.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AGENT, APP, BAR, BTN, BUB, CHART, CODE, COL, TASK, TEXT_LEFT, TL, TRACE, VIEW_BOTTOM, Y, typedN} from './config';
import {Copy, copy, perLang} from './copy';
import {C, FONT, SHADOW, TYPE, mix, rgba, shadowK} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Box, Cam, Caret, SendButton, TestDot, World, camAt} from '../v6/ui';
import {MarkFull} from '../film/Mark';
import {G7} from './glyphs';

// ---- Type: the bar, the bubbles and the rows share one setting, so the words keep their shape as they move.
const TRACK = -0.02;
const ui = (size: number, color: string = C.maroon): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontWeight: 500,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: `${TRACK}em`,
  color,
  whiteSpace: 'pre',
});
const uiW = (text: string, size: number) => serifW(text, size, 500, TRACK);
const BAR_PX = 33;
const PINK = '#F6DCDF';

// ---- Scroll and camera
const S_TRACE = 300; // the whole chart stays above the booking
const S_CODE = 922; // the second ask clears the top edge's fade
export const taskTop = (i: number) => Y.tasks + i * (TASK.h + TASK.gap);
const S_TASK = [0, 1, 2].map((i) => taskTop(i) + TASK.h - VIEW_BOTTOM);

/** The thread's scroll: the world y at the top of the screen (the camera at scale 1). The jump to the booking happens
 *  under the field; the rest scrolls the way a chat does as answers arrive. */
export const scrollAt = (f: number) => {
  if (f < TL.tap) return 0;
  let s = lerp(S_TRACE, S_CODE, ease(f, TL.lift2 + 4, 20, EASE.camera));
  // each errand's row comes up out from behind the bar at once (fast, then settling), as a chat does on send
  for (let i = 0; i < 3; i++) s = lerp(s, S_TASK[i], ease(f, TL.sends[i], 14, EASE.enter));
  return s;
};
const END_SCROLL = S_TASK[2];
/** Where the bar sits in the world once the camera leaves scale 1 (the foot of the last screen). */
export const BAR_WORLD_Y = END_SCROLL + BAR.y;
const OVERVIEW: Cam = {x: 540, y: (Y.bub1 + BAR_WORLD_Y + BAR.h / 2) / 2, s: 0.47};
const DIVE_N = 20;

export const camThread = (f: number): Cam => {
  const base: Cam = {x: 540, y: scrollAt(f) + 540, s: 1};
  if (f < TL.pull) return base;
  return camAt(f, [
    [TL.pull, base],
    [TL.pull + 22, OVERVIEW],
    [TL.dive, OVERVIEW],
    [TL.dive + DIVE_N, {x: 540, y: BAR_WORLD_Y, s: 1}],
  ]);
};

/** How much of the thread is on view while the camera dives back into the bar (it clears as it goes). */
const threadA = (f: number) => 1 - ease(f, TL.dive, 12, EASE.exit);

/** Before the message: the whole app leans in, slowly and then faster, on the price that came in under the line. */
const PUSH = 0.05;
const pushAt = (f: number) => (f >= TL.found && f < TL.ping ? 1 + PUSH * ease(f, TL.found + 8, TL.ping - TL.found - 8, EASE.accel) : 1);
const pushOrigin = perLang((T) => ({x: COL.l + CHART.x1, y: Y.agent + CHART.yBot - ((T.agent.prices[4] - T.agent.range[0]) / (T.agent.range[1] - T.agent.range[0])) * (CHART.yBot - CHART.yTop)}));

/** The app's top edge: what scrolls past it fades out under it, the way a chat's header does. */
const TOP_FADE = 110;
const TopFade: React.FC<{a: number}> = ({a}) =>
  a > 0 ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TOP_FADE, background: `linear-gradient(${C.page} 0%, ${rgba(C.page, 0.9)} 40%, ${rgba(C.page, 0)} 100%)`, opacity: a}} />
  ) : null;

/** Where a piece is drawn: in the thread, or (while its words fly up out of the bar) above the bar. */
type Layer = 'base' | 'flight';

// ---- Bubbles: the person's words in the thread, right-aligned, one line.
const bubbleW = (text: string) => uiW(text, BUB.font) + 2 * BUB.padX;

/** Words flying from the bar into the thread: from the bar's text (screen, 33 px) to `to` (world, `size` px, left edge
 *  of the text and its centre line), over 14 frames from `from`. Drawn in the world, at scale 1. */
const flight = (f: number, from: number, to: {x: number; y: number}, size: number, n = 14, fn = EASE.camera) => {
  const t = ease(f, from, n, fn);
  const scroll = scrollAt(f);
  return {t, x: lerp(TEXT_LEFT, to.x, t), y: lerp(BAR.y + scroll, to.y, t), k: lerp(BAR_PX / size, 1, t)};
};

/** The words leave the bar, become a bubble on the way and land in the thread. In flight they are drawn above the bar
 *  (they start inside it); once landed they belong to the thread. */
const Bubble: React.FC<{f: number; text: string; top: number; from: number; layer: Layer}> = ({f, text, top, from, layer}) => {
  if (f < from) return null;
  const w = bubbleW(text);
  const x = COL.r - w;
  const p = flight(f, from, {x: x + BUB.padX, y: top + BUB.h / 2}, BUB.font);
  if ((layer === 'flight') !== p.t < 1) return null;
  const bg = ease(f, from + 1, 8, EASE.enter);
  return (
    <div style={{position: 'absolute', left: p.x - BUB.padX * p.k, top: p.y - (BUB.h / 2) * p.k, width: w, height: BUB.h, transform: `scale(${p.k})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', inset: 0, background: '#EEE3D6', borderRadius: `${BUB.r}px ${BUB.r}px 8px ${BUB.r}px`, opacity: bg}} />
      <div style={{position: 'absolute', left: BUB.padX, top: BUB.h / 2 - BUB.font / 2, height: BUB.font, display: 'flex', alignItems: 'center'}}>
        <span style={ui(BUB.font)}>{text}</span>
      </div>
    </div>
  );
};

// ---- A: the ask types large
const BIG = 112;
const BIG_Y = 470;
const DROP_N = 12;
const bigLeft = perLang((T) => 540 - serifW(T.ask1.big, BIG, 500, -0.02) / 2);

const BigAsk: React.FC<{f: number}> = ({f}) => {
  const fr = Math.round(f);
  if (fr >= TL.drop + DROP_N) return null;
  const T = copy();
  const n = typedN(T.ask1.big.length, TL.bigType, f);
  const drop = ease(f, TL.drop, DROP_N, EASE.camera);
  const k = lerp(1, BAR_PX / BIG, drop);
  const left = lerp(bigLeft(), TEXT_LEFT, drop);
  const midY = lerp(BIG_Y, BAR.y, drop);
  return (
    <div style={{position: 'absolute', left, top: midY - BIG / 2, height: BIG, display: 'flex', alignItems: 'center', transform: `scale(${k})`, transformOrigin: '0 50%'}}>
      <span style={{...TYPE.display, letterSpacing: '-0.02em'}}>{T.ask1.big.slice(0, n)}</span>
      {fr < TL.drop ? <Caret f={f} h={96} typing={n < T.ask1.big.length} style={{marginLeft: 6}} /> : null}
    </div>
  );
};

// ---- The bar
type BarText = {text: string; caret: 'typing' | 'blink' | null; ready: number; press: number; placeholder: number};
const barText = (f: number, T: Copy): BarText => {
  const fr = Math.round(f);
  const none: BarText = {text: '', caret: null, ready: 0, press: 0, placeholder: 0};
  if (fr < TL.drop + DROP_N) return none;
  if (fr < TL.lift) {
    const rest = T.ask1.full.length - T.ask1.big.length;
    const text = T.ask1.full.slice(0, T.ask1.big.length + typedN(rest, TL.rest, f));
    return {text, caret: fr < TL.ready ? 'typing' : null, ready: ease(f, TL.ready, 4, EASE.enter), press: 0, placeholder: 0};
  }
  if (fr >= TL.type2[0] && fr < TL.lift2) {
    const text = T.ask2.slice(0, typedN(T.ask2.length, TL.type2, f));
    return {text, caret: fr < TL.ready2 ? 'typing' : null, ready: ease(f, TL.ready2, 4, EASE.enter), press: 0, placeholder: 0};
  }
  for (let i = 0; i < 3; i++) {
    const span = TL.errands[i];
    if (fr >= span[0] && fr < TL.sends[i]) {
      const e = T.errands[i].text;
      const n = typedN(e.length, span, f);
      return {text: e.slice(0, n), caret: n < e.length ? 'typing' : null, ready: ease(f, span[1], 2, EASE.enter), press: 0, placeholder: 0};
    }
  }
  if (fr >= TL.placeholder) return {text: '', caret: fr < TL.press ? 'blink' : null, ready: 0, press: 0, placeholder: ease(f, TL.placeholder, 8, EASE.enter)};
  return none;
};
/** The send button's press: on each send. */
const pressAt = (f: number) => Math.max(bump(f, TL.send, 6), bump(f, TL.send2, 6), ...TL.sends.map((s) => bump(f, s, 6)), bump(f, TL.press, 6));
/** It stays maroon a moment after each send, then empties with the bar. */
const sentGlow = (f: number) => Math.max(...[TL.send, TL.send2, ...TL.sends].map((s) => (f >= s && f < s + 10 ? 1 - ease(f, s + 2, 8, EASE.linear) : 0)));

/** The bar, centred on (540, cy). From the press at the end it gathers into its button, which grows to the centre. */
const Composer: React.FC<{f: number; cy: number; a?: number}> = ({f, cy, a = 1}) => {
  const T = copy();
  const s = barText(f, T);
  const barIn = ease(f, 0, 10, EASE.enter);
  const collapse = ease(f, TL.press, TL.grow - TL.press, EASE.accel); // into its button, before it grows
  const grow = ease(f, TL.grow, 11, EASE.camera);
  const dy = cy - BAR.y;
  const on = Math.max(s.ready, sentGlow(f), ease(f, TL.press + 2, 5, EASE.linear));
  if (f >= TL.grow) {
    const gx = lerp(BTN.x, 540, grow);
    const gy = lerp(BTN.y + dy, 540, grow);
    const gd = lerp(BTN.d, 300, grow);
    return (
      <Box x={gx} y={gy} w={gd} h={gd} style={{borderRadius: gd / 2, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <G7 name="arrow" size={gd * 0.42} color={C.cream} stroke={2.2} style={{transform: 'rotate(-90deg)', opacity: 1 - ease(f, TL.grow, 6, EASE.exit)}} />
      </Box>
    );
  }
  const w = lerp(BAR.w, BTN.d, collapse);
  const h = lerp(BAR.h, BTN.d, collapse);
  const x = lerp(BAR.x, BTN.x, collapse);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a * barIn, transform: `translateY(${(1 - barIn) * 16}px)`}}>
      <Box x={x} y={cy} w={w} h={h} style={{background: C.card, borderRadius: lerp(BAR.r, BTN.d / 2, collapse), boxShadow: shadowK(1 - collapse), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: TEXT_LEFT - (x - w / 2), top: h / 2 - BAR_PX / 2, height: BAR_PX, display: 'flex', alignItems: 'center', opacity: 1 - collapse}}>
          {s.caret === 'blink' ? <Caret f={f - TL.blinkFrom} h={36} style={{marginRight: 14}} /> : null}
          {s.placeholder > 0 ? <span style={{...ui(BAR_PX, rgba(C.muted, 0.85)), opacity: s.placeholder}}>{T.placeholder}</span> : null}
          <span style={ui(BAR_PX)}>{s.text}</span>
          {s.caret === 'typing' ? <Caret f={f} h={36} typing style={{marginLeft: 3}} /> : null}
        </div>
      </Box>
      <SendButton x={BTN.x} y={cy} d={BTN.d} on={on} press={pressAt(f)} />
    </div>
  );
};

// ---- B, C: the agent card
const PILL = {w: 96, h: 52};
const xOf = (i: number) => CHART.x0 + (i * (CHART.x1 - CHART.x0)) / 4;
const yOf = (v: number, T: Copy) => CHART.yBot - ((v - T.agent.range[0]) / (T.agent.range[1] - T.agent.range[0])) * (CHART.yBot - CHART.yTop);
/** Days landed by frame f (whole frames), and how far the newest one has settled. */
const landed = (f: number) => TL.days.filter((d) => Math.round(f) >= d).length;

/** A small pulsing dot (the agent at work). `p` 0 → 1 moves it from the pill's centre to the card's corner. */
const LiveDot: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const ph = ((f - TL.think) % 30) / 30;
  return (
    <>
      <Box x={x} y={y} w={14} h={14} style={{borderRadius: 7, background: C.maroon}} />
      <Box x={x} y={y} w={14} h={14} style={{borderRadius: 7, border: `2px solid ${C.maroon}`, transform: `scale(${1 + 1.3 * ph})`, opacity: 0.45 * (1 - ph)}} />
    </>
  );
};

const AgentCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.think) return null;
  const T = copy();
  const pillIn = ease(f, TL.think, 6, EASE.enter);
  const u = ease(f, TL.unfold, 16, EASE.settle);
  const w = lerp(PILL.w, COL.w, u);
  const h = lerp(PILL.h, AGENT.h, u);
  // what the card holds shows as it opens (the card clips it), so it never stands open and empty
  const head = ease(f, TL.unfold + 2, 8, EASE.enter);
  const chart = ease(f, TL.unfold + 4, 9, EASE.enter);
  const k = landed(f);
  const found = ease(f, TL.found, 8, EASE.enter);
  const P = T.agent.prices.map((v, i) => ({x: xOf(i), y: yOf(v, T)}));
  // the newest point drops from yesterday's price to today's as its segment draws
  const seg = k >= 2 ? ease(f, TL.days[k - 1], 6, EASE.enter) : 1;
  const pts = P.slice(0, k).map((p, i) => (i === k - 1 && k >= 2 ? {x: lerp(P[i - 1].x, p.x, seg), y: lerp(P[i - 1].y, p.y, seg)} : p));
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const yT = yOf(T.agent.target, T);
  // the check before each landing: a ring turns at tomorrow's place, at today's price
  const next = k < 5 ? k : -1;
  const checking = next >= 1 && f >= TL.days[next] - 9 ? 1 : 0;
  const cur = pts[k - 1];
  const dotX = lerp(PILL.w / 2, COL.w - 48, u);
  const dotY = lerp(PILL.h / 2, 58, u);
  return (
    <div style={{position: 'absolute', left: COL.l, top: Y.agent, width: COL.w, height: AGENT.h}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: h,
          borderRadius: lerp(PILL.h / 2, AGENT.r, u),
          background: C.card,
          boxShadow: SHADOW,
          opacity: pillIn,
          transform: `scale(${0.85 + 0.15 * pillIn})`,
          transformOrigin: '0 0',
          overflow: 'hidden',
        }}
      >
        {/* header */}
        <div style={{position: 'absolute', left: 32, top: 30, opacity: head, transform: `translateY(${(1 - head) * 10}px)`, display: 'flex', alignItems: 'center', gap: 20}}>
          <div style={{width: 60, height: 60, borderRadius: 16, background: PINK, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <G7 name="plane" size={30} />
          </div>
          <div>
            <div style={{...ui(34), height: 38, display: 'flex', alignItems: 'center'}}>{T.agent.title}</div>
            <div style={{...TYPE.label, marginTop: 8}}>{T.agent.sub}</div>
          </div>
        </div>
        {/* chart */}
        <div style={{position: 'absolute', inset: 0, opacity: chart}}>
          <svg width={COL.w} height={AGENT.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <rect x={CHART.x0 - 24} y={yT} width={CHART.x1 - CHART.x0 + 48} height={CHART.yBot + 12 - yT} fill={rgba(C.maroon, 0.05 * found)} />
            <line x1={CHART.x0 - 24} x2={CHART.x1 + 24} y1={yT} y2={yT} stroke={mix(C.line, C.maroon, 0.35 * found)} strokeWidth={2} strokeDasharray="7 8" />
            {k >= 1 ? <path d={path} fill="none" stroke={C.maroon} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {pts.slice(0, -1).map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={6} fill={C.card} stroke={C.maroon} strokeWidth={2.5} />
            ))}
            {cur ? <circle cx={cur.x} cy={cur.y} r={k === 5 ? 9 + 2 * bump(f, TL.found, 10) : 8} fill={C.maroon} /> : null}
            {k === 5 ? (
              <circle cx={cur.x} cy={cur.y} r={10 + 34 * ease(f, TL.found, 18, EASE.enter)} fill="none" stroke={C.maroon} strokeWidth={2} opacity={1 - ease(f, TL.found, 18, EASE.linear)} />
            ) : null}
          </svg>
          {checking ? <TestDot x={xOf(next)} y={P[next - 1].y} d={18} run={1} on={0} spin={(f - TL.days[next] + 9) * 40} /> : null}
          {/* the target's label, at the line's left end */}
          <div style={{position: 'absolute', left: CHART.x0 - 24, top: yT - 36, ...ui(26, C.muted)}}>{T.agent.money(T.agent.target)}</div>
          {/* today's price, to the right of today's point (nothing is drawn there until tomorrow's check) */}
          {cur ? (
            <div style={{position: 'absolute', left: cur.x + 22, top: cur.y - 25, height: 50, display: 'flex', alignItems: 'center'}}>
              <span style={ui(40 * (1 + 0.15 * found))}>{T.agent.money(T.agent.prices[k - 1])}</span>
            </div>
          ) : null}
          {T.agent.days.map((d, i) => (
            <div key={i} style={{position: 'absolute', left: xOf(i) - 60, width: 120, top: CHART.days - 12, textAlign: 'center', ...TYPE.label, color: i === k - 1 ? C.maroon : C.muted}}>
              {d}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: pillIn}}>
        <LiveDot f={f} x={dotX} y={dotY} />
      </div>
    </div>
  );
};

// ---- E: the booking: the steps, then the ticket
const TRACE_ROWS = [64, 145, 226];
const traceStart = [TL.tap, TL.ticks[0], TL.ticks[1]];

const TraceCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.tap - 6) return null;
  const T = copy();
  const cardIn = ease(f, TL.tap - 6, 9, EASE.settle); // in place before the page opens through the button
  const trace = 1 - ease(f, TL.ticket, 6, EASE.exit);
  const ticket = ease(f, TL.ticket + 4, 10, EASE.enter);
  const badgeW = 22 + 26 + 10 + uiW(T.ticket.badge, 28) + 24;
  return (
    <div style={{position: 'absolute', left: COL.l, top: Y.trace, width: COL.w, height: TRACE.h, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 14}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: TRACE.r, background: C.card, boxShadow: SHADOW}} />
      {trace > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: trace}}>
          <svg width={COL.w} height={TRACE.h} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M64 ${TRACE_ROWS[0] + 19} L64 ${TRACE_ROWS[2] - 19}`} stroke={C.line} strokeWidth={2.5} strokeLinecap="round" />
          </svg>
          {T.trace.map((t, i) => {
            const on = ease(f, TL.ticks[i], 7, EASE.enter);
            const run = ease(f, traceStart[i], 3, EASE.linear);
            return (
              <React.Fragment key={i}>
                <TestDot x={64} y={TRACE_ROWS[i]} d={30} run={run} on={on} spin={Math.max(0, f - traceStart[i]) * 30} pop={bump(f, TL.ticks[i], 9)} />
                <div
                  style={{
                    position: 'absolute',
                    left: 104,
                    top: TRACE_ROWS[i] - 17,
                    height: 34,
                    display: 'flex',
                    alignItems: 'center',
                    ...ui(32, mix(C.muted, C.maroon, Math.max(on, 0.35 * run))),
                    opacity: 0.4 + 0.6 * Math.max(run, on),
                  }}
                >
                  {t}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
      {ticket > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: ticket, transform: `translateY(${(1 - ticket) * 10}px)`}}>
          <div style={{position: 'absolute', left: 48, top: 100 - 42, height: 84, display: 'flex', alignItems: 'center', gap: 34}}>
            <span style={ui(84)}>{T.ticket.from}</span>
            <G7 name="plane" size={46} stroke={2} style={{transform: 'rotate(45deg)'}} />
            <span style={ui(84)}>{T.ticket.to}</span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: COL.w - 48 - badgeW,
              top: 100 - 28,
              width: badgeW,
              height: 56,
              borderRadius: 28,
              background: C.maroon,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transform: `scale(${0.8 + 0.2 * ease(f, TL.ticket + 10, 8, EASE.settle)})`,
              opacity: ease(f, TL.ticket + 10, 4, EASE.linear),
            }}
          >
            <G7 name="check" size={26} color={C.cream} stroke={2.4} />
            <span style={ui(28, C.cream)}>{T.ticket.badge}</span>
          </div>
          <svg width={COL.w} height={TRACE.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <line x1={34} x2={COL.w - 34} y1={186} y2={186} stroke={C.line} strokeWidth={2} strokeDasharray="2 9" strokeLinecap="round" />
          </svg>
          <div style={{position: 'absolute', left: 48, top: 240 - 18, height: 36, display: 'flex', alignItems: 'center', gap: 52}}>
            <span style={ui(34)}>{T.ticket.when}</span>
            <span style={ui(34, C.muted)}>{T.ticket.seat}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ---- F, G: the code card, then the app
const CODE_LINE0 = 116;
const CODE_PITCH = 40;
const KEYWORDS = /\b(export|default|function|const|return)\b/g;
/** A line of code as coloured runs: strings rose, keywords muted, the rest maroon. */
const runs = (line: string) => {
  const marks: {from: number; to: number; color: string}[] = [];
  for (const m of line.matchAll(/"[^"]*"/g)) marks.push({from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, color: C.rose});
  for (const m of line.matchAll(KEYWORDS)) marks.push({from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, color: C.muted});
  const color = (i: number) => marks.find((m) => i >= m.from && i < m.to)?.color ?? C.maroon;
  const out: {text: string; color: string}[] = [];
  for (let i = 0; i < line.length; i++) {
    const c = color(i);
    if (out.length && out[out.length - 1].color === c) out[out.length - 1].text += line[i];
    else out.push({text: line[i], color: c});
  }
  return out;
};
const lineSpan = (i: number, n: number): [number, number] => {
  const a = TL.lines[0] + (i * (TL.lines[1] - TL.lines[0])) / n;
  return [a, a + 5];
};

const CodeLine: React.FC<{f: number; line: string; i: number; n: number}> = ({f, line, i, n}) => {
  const shown = typedN(line.length, lineSpan(i, n), f);
  if (shown <= 0) return null;
  let left = shown;
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        top: CODE_LINE0 + i * CODE_PITCH - 20,
        height: 40,
        display: 'flex',
        alignItems: 'center',
        fontFamily: FONT.mono,
        fontWeight: 400,
        fontSize: 24,
        whiteSpace: 'pre',
      }}
    >
      {runs(line).map((r, k) => {
        const t = r.text.slice(0, Math.max(0, left));
        left -= r.text.length;
        return t ? (
          <span key={k} style={{color: r.color}}>
            {t}
          </span>
        ) : null;
      })}
    </div>
  );
};

const AVATAR = ['#F6DCDF', '#F4E4BF', '#E3E6D3'];

const AppContent: React.FC<{f: number; T: Copy}> = ({f, T}) => (
  <>
    <div style={{position: 'absolute', left: 48, top: 44, ...ui(52), height: 56, display: 'flex', alignItems: 'center'}}>{T.app.title}</div>
    <div style={{position: 'absolute', left: 48, top: 110, ...TYPE.label}}>{T.app.month}</div>
    <div style={{position: 'absolute', right: 48, top: 44, ...ui(52), height: 56, display: 'flex', alignItems: 'center'}}>{T.app.total}</div>
    <div style={{position: 'absolute', left: 48, right: 48, top: 164, height: 2, background: rgba(C.line, 0.7)}} />
    {T.app.rows.map((r, i) => {
      const a = ease(f, TL.rows[i], 10, EASE.enter);
      const y = 222 + i * 92;
      const paid = i < 2 ? 1 : ease(f, TL.paid, 7, EASE.enter);
      return (
        <div key={i} style={{position: 'absolute', inset: 0, opacity: a, transform: `translateY(${(1 - a) * 12}px)`}}>
          <Box x={78} y={y} w={60} h={60} style={{borderRadius: 30, background: AVATAR[i], display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={ui(28)}>{r.name.slice(0, 1)}</span>
          </Box>
          <div style={{position: 'absolute', left: 128, top: y - 18, height: 36, display: 'flex', alignItems: 'center', ...ui(34)}}>{r.name}</div>
          <div style={{position: 'absolute', right: 112, top: y - 18, height: 36, display: 'flex', alignItems: 'center', ...ui(34, mix(C.muted, C.maroon, paid))}}>{r.amount}</div>
          <TestDot x={APP.w - 72} y={y} d={34} run={i === 2 ? ease(f, TL.paid - 10, 3, EASE.linear) : 0} on={paid} spin={Math.max(0, f - TL.paid + 10) * 30} pop={i === 2 ? bump(f, TL.paid, 9) : 0} />
        </div>
      );
    })}
  </>
);

const CodeApp: React.FC<{f: number; dim: number}> = ({f, dim}) => {
  if (f < TL.code) return null;
  const T = copy();
  const pillIn = ease(f, TL.code, 6, EASE.enter);
  const u = ease(f, TL.code + 4, 14, EASE.settle);
  const m = ease(f, TL.app, 14, EASE.camera); // the code card → the app
  const codeA = Math.min(ease(f, TL.code + 6, 7, EASE.enter), 1 - ease(f, TL.app - 2, 7, EASE.exit));
  const appA = ease(f, TL.app + 2, 9, EASE.enter); // the app comes in as the code goes, so the card is never empty
  const cx = COL.x;
  const cy = Y.code + CODE.h / 2;
  let w = lerp(PILL.w, COL.w, u);
  let h = lerp(PILL.h, CODE.h, u);
  w = lerp(w, APP.w, m);
  h = lerp(h, APP.h, m);
  // until it has opened the pill sits at the card's top-left corner; it opens from there
  const left = u < 1 ? COL.l : lerp(COL.l, cx - APP.w / 2, m);
  const top = u < 1 ? Y.code : lerp(Y.code, cy - APP.h / 2, m);
  const pop = 1 + 0.025 * bump(f, TL.app + 6, 12);
  const n = T.code.lines.length;
  const testOn = ease(f, TL.tests, 7, EASE.enter);
  return (
    <div style={{position: 'absolute', left, top, width: w, height: h, opacity: pillIn * dim, transform: `scale(${pop})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: lerp(lerp(PILL.h / 2, CODE.r, u), APP.r, m), background: C.card, boxShadow: SHADOW, overflow: 'hidden'}}>
        {codeA > 0 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: COL.w, height: CODE.h, opacity: codeA}}>
            <div style={{position: 'absolute', left: 40, top: 26, height: 32, display: 'flex', alignItems: 'center', gap: 12}}>
              <G7 name="file" size={26} color={C.muted} />
              <span style={{...TYPE.label}}>{T.code.file}</span>
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 76, height: 1.5, background: rgba(C.line, 0.7)}} />
            {T.code.lines.map((l, i) => (
              <CodeLine key={i} f={f} line={l} i={i} n={n} />
            ))}
            <div style={{position: 'absolute', inset: 0, opacity: ease(f, TL.testRun, 6, EASE.enter)}}>
              <TestDot x={54} y={478} d={28} run={ease(f, TL.testRun, 3, EASE.linear)} on={testOn} spin={Math.max(0, f - TL.testRun) * 30} pop={bump(f, TL.tests, 9)} />
              <div style={{position: 'absolute', left: 86, top: 478 - 12, ...TYPE.label, color: mix(C.muted, C.maroon, testOn)}}>{T.code.tests}</div>
            </div>
          </div>
        ) : null}
        {appA > 0 ? (
          <div style={{position: 'absolute', left: (w - APP.w) / 2, top: (h - APP.h) / 2, width: APP.w, height: APP.h, opacity: appA}}>
            <AppContent f={f} T={T} />
          </div>
        ) : null}
      </div>
      {u < 1 ? (
        <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - u}}>
          <LiveDot f={f} x={PILL.w / 2} y={PILL.h / 2} />
        </div>
      ) : null}
    </div>
  );
};

// ---- H: the errands
const TASK_TEXT_X = 92;
/** An errand: its words fly up out of the bar (drawn above it while they fly) into a row that opens under them. */
const ErrandRow: React.FC<{f: number; i: number; layer: Layer}> = ({f, i, layer}) => {
  const from = TL.sends[i];
  if (f < from) return null;
  const T = copy();
  const e = T.errands[i];
  const top = taskTop(i);
  // a short hop, so it snaps: the words are out of the bar's line within three frames, before the next are typed
  const p = flight(f, from, {x: COL.l + TASK_TEXT_X, y: top + TASK.h / 2}, 30, 12, EASE.snap);
  const words = (
    <div style={{position: 'absolute', left: p.x, top: p.y - 15, height: 30, display: 'flex', alignItems: 'center', transform: `scale(${p.k})`, transformOrigin: '0 50%'}}>
      <span style={ui(30)}>{e.text}</span>
    </div>
  );
  if (layer === 'flight') return p.t < 1 ? words : null;
  const card = ease(f, from + 1, 8, EASE.enter); // the row opens under the words as they leave the bar
  const icon = ease(f, from + 6, 8, EASE.settle);
  const run = ease(f, from + 10, 3, EASE.linear);
  const on = ease(f, TL.done[i], 7, EASE.enter);
  const res = ease(f, TL.done[i] + 2, 8, EASE.enter);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: COL.l,
          top,
          width: COL.w,
          height: TASK.h,
          borderRadius: TASK.r,
          background: C.card,
          boxShadow: SHADOW,
          opacity: card,
          transform: `scale(${0.97 + 0.03 * card})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 20,
            top: (TASK.h - 54) / 2,
            width: 54,
            height: 54,
            borderRadius: 15,
            background: PINK,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: icon,
            transform: `scale(${0.6 + 0.4 * icon})`,
          }}
        >
          <G7 name={e.glyph} size={28} />
        </div>
        <TestDot x={COL.w - 46} y={TASK.h / 2} d={30} run={run} on={on} spin={Math.max(0, f - from - 10) * 30} pop={bump(f, TL.done[i], 9)} />
        <div style={{position: 'absolute', right: 86, top: TASK.h / 2 - 16, height: 32, display: 'flex', alignItems: 'center', ...ui(30), opacity: res, transform: `translateX(${(1 - res) * 10}px)`}}>
          {e.result}
        </div>
      </div>
      {p.t < 1 ? null : words}
    </>
  );
};

// ---- The whole layer
/** The app as a rectangle the page opens through (scene D's iris), or the whole frame. */
export type Clip = {x: number; y: number; hw: number; hh: number; r: number};

export const AppLayer: React.FC<{f: number; clip?: Clip}> = ({f, clip}) => {
  if (f >= TL.bull) return null;
  const T = copy();
  const cam = camThread(f);
  const a = threadA(f);
  const back = ease(f, TL.pull, 16, EASE.camera); // what was dimmed comes back for the overview
  const appDim = lerp(1 - 0.55 * ease(f, TL.sends[0], 12, EASE.camera), 1, back);
  const inWorld = f >= TL.pull && f < TL.dive + DIVE_N;
  const clipPath = clip ? `inset(${clip.y - clip.hh}px ${1080 - clip.x - clip.hw}px ${1080 - clip.y - clip.hh}px ${clip.x - clip.hw}px round ${clip.r}px)` : undefined;
  const k = pushAt(f);
  const o = pushOrigin();
  // bottom to top: the thread, its top edge, the bar, the words in flight out of the bar, the first ask (large)
  return (
    <AbsoluteFill style={{background: C.page, clipPath, WebkitClipPath: clipPath, transform: k !== 1 ? `scale(${k})` : undefined, transformOrigin: `${o.x}px ${o.y}px`}}>
      <World cam={cam}>
        <div style={{position: 'absolute', inset: 0, opacity: a}}>
          <Bubble f={f} text={T.ask1.full} top={Y.bub1} from={TL.lift} layer="base" />
          <AgentCard f={f} />
          <TraceCard f={f} />
          <Bubble f={f} text={T.ask2} top={Y.bub2} from={TL.lift2} layer="base" />
          <CodeApp f={f} dim={appDim} />
          {[0, 1, 2].map((i) => (
            <ErrandRow key={i} f={f} i={i} layer="base" />
          ))}
        </div>
        {inWorld ? <Composer f={f} cy={BAR_WORLD_Y} /> : null}
      </World>
      <TopFade a={1 - ease(f, TL.pull, 10, EASE.linear)} />
      {!inWorld ? <Composer f={f} cy={f >= TL.dive + DIVE_N ? 540 : BAR.y} /> : null}
      <World cam={cam}>
        <Bubble f={f} text={T.ask1.full} top={Y.bub1} from={TL.lift} layer="flight" />
        <Bubble f={f} text={T.ask2} top={Y.bub2} from={TL.lift2} layer="flight" />
        {[0, 1, 2].map((i) => (
          <ErrandRow key={i} f={f} i={i} layer="flight" />
        ))}
      </World>
      <BigAsk f={f} />
    </AbsoluteFill>
  );
};

/** The mark, for the notification's icon (kept here so the field scene shares the bar's look). */
export const AppIcon: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.28, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <MarkFull height={size * 0.78} color={C.maroon} eye={C.cream} />
  </div>
);

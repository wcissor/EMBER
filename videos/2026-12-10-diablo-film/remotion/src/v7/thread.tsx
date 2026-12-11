// The app: one bar at the foot of the frame and one thread above it. Everything in the film except the field moment
// and the lockup happens here.
// A: the ask types large and drops into the bar, which finishes it. B: the words rise into the thread; Diablo's pill
//    opens into the team card and three agents join it on the beat. C: the night: the clock turns an hour at a time
//    while the team's counts tick; morning, and the app leans in.
// E: (after the field) the team carries out the refund, a step each. F: the second ask; a new agent is built in three
//    plain lines. G: that evening Mom types and answers. H: the camera pulls back to the whole day in one thread, the
//    new agent joins the team, and the camera moves in on the team. I: the camera dives back into the empty bar: your
//    turn.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AGENT, BAR, BTN, BUB, COL, COUNTS, COUNTS_EVENING, CLOCK, DIVE_N, DIVE_TO, OVERVIEW, PILL, STEPS, S_AGENT, S_EVE, S_STEPS, TEAM, TEAM_VIEW, TEXT_LEFT, TL, Y, lineSpan, teamH, teamRowY, typedN} from './config';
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
const mono = (size: number, color: string = C.maroon): React.CSSProperties => ({fontFamily: FONT.mono, fontWeight: 500, fontSize: size, lineHeight: 1, color, whiteSpace: 'pre'});
export const uiW = (text: string, size: number) => serifW(text, size, 500, TRACK);
export const BAR_PX = 33;
const ROW_PX = 33;
const PINK = '#F6DCDF';

// ---- Scroll and camera (the stops are in config.ts)
/** The thread's scroll: the world y at the top of the screen (the camera at scale 1). The jump to the refund happens
 *  under the field; the rest scrolls the way a chat does as answers arrive. The second ask scrolls the thread from its
 *  send: its place starts behind the bar, and is above it by the time its words have lifted out. */
export const scrollAt = (f: number) => {
  if (f < TL.tap) return 0;
  const s = lerp(S_STEPS, S_AGENT, ease(f, TL.send2, 16, EASE.camera));
  return lerp(s, S_EVE, ease(f, TL.evening, 20, EASE.camera));
};
/** The team card grows a row when the new agent joins it; everything below it moves down with it. */
export const shiftAt = (f: number) => TEAM.row * ease(f, TL.dock + 6, 12, EASE.settle);
/** Where the bar sits in the world once the camera leaves scale 1 (the foot of the evening's screen). */
export const barWorldY = (f: number) => S_EVE + BAR.y + shiftAt(f);

export const camThread = (f: number): Cam => {
  const base: Cam = {x: 540, y: scrollAt(f) + 540, s: 1};
  if (f < TL.pull) return base;
  return camAt(f, [
    [TL.pull, base],
    [TL.pull + 22, OVERVIEW],
    [TL.focus, OVERVIEW],
    [TL.focus + 24, TEAM_VIEW],
    [TL.dive, TEAM_VIEW],
    [TL.dive + DIVE_N, DIVE_TO],
  ]);
};

/** How much of the thread is on view while the camera dives back into the bar (it clears as it goes). */
export const threadA = (f: number) => 1 - ease(f, TL.dive, 12, EASE.exit);

/** Through the night the whole app leans in, slowly, then faster from the morning into the message. */
const pushAt = (f: number) =>
  f >= TL.rows[2] && f < TL.ping ? 1 + 0.025 * ease(f, TL.rows[2], TL.morning - TL.rows[2], EASE.linear) + 0.05 * ease(f, TL.morning + 2, TL.ping - TL.morning - 2, EASE.accel) : 1;
const PUSH_O = {x: COL.r - 80, y: TEAM.top + 150};

/** The app's top edge: what scrolls past it fades out under it, the way a chat's header does. */
const TOP_FADE = 120;
const TopFade: React.FC<{a: number}> = ({a}) =>
  a > 0 ? (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: TOP_FADE, background: `linear-gradient(${C.page} 0%, ${C.page} 45%, ${rgba(C.page, 0)} 100%)`, opacity: a}} />
  ) : null;

/** Where a piece is drawn: in the thread, or (while its words fly up out of the bar) above the bar. */
type Layer = 'base' | 'flight';

// ---- Bubbles: the person's words in the thread, right-aligned, one line.
export const bubbleW = (text: string) => uiW(text, BUB.font) + 2 * BUB.padX;

/** Words flying from the bar into the thread: from the bar's text (screen, 33 px) to `to` (world, `size` px, left edge
 *  of the text and its centre line), over 14 frames from `from`. Drawn in the world, at scale 1. The first ask sweeps up
 *  to the top of the empty thread; the second lifts out of the bar first, then glides across to its place (which the
 *  thread is scrolling up), so it never slides along inside the bar. */
export const flight = (f: number, from: number, to: {x: number; y: number}, size: number) => {
  const t = ease(f, from, 14, EASE.camera);
  const rise = from === TL.lift2 ? ease(f, from, 14, EASE.settle) : t;
  const scroll = scrollAt(f);
  return {t, x: lerp(TEXT_LEFT, to.x, t), y: lerp(BAR.y + scroll, to.y, rise), k: lerp(BAR_PX / size, 1, t)};
};

/** The words leave the bar, become a bubble on the way and land in the thread. In flight they are drawn above the bar
 *  (they start inside it); once landed they belong to the thread. */
const Bubble: React.FC<{f: number; text: string; top: number; from: number; layer: Layer}> = ({f, text, top, from, layer}) => {
  // drawn from the instant the bar's text goes (by whole frames, as the bar decides), at the bar until the move starts
  if (Math.round(f) < from) return null;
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
export const BIG = 112;
export const BIG_Y = 470;
export const DROP_N = 12;
export const bigLeft = perLang((T) => 540 - serifW(T.ask1.big, BIG, 500, -0.02) / 2);

const BigAsk: React.FC<{f: number}> = ({f}) => {
  const fr = Math.round(f);
  if (fr >= TL.drop + DROP_N) return null;
  const T = copy();
  const n = T.ask1.pre + typedN(T.ask1.big.length - T.ask1.pre, TL.bigType, f);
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
type BarText = {text: string; caret: 'typing' | 'blink' | null; ready: number; placeholder: number};
const barText = (f: number, T: Copy): BarText => {
  const fr = Math.round(f);
  const none: BarText = {text: '', caret: null, ready: 0, placeholder: 0};
  if (fr < TL.drop + DROP_N) return none;
  if (fr < TL.lift) {
    const rest = T.ask1.full.length - T.ask1.big.length;
    const text = T.ask1.full.slice(0, T.ask1.big.length + typedN(rest, TL.rest, f));
    return {text, caret: fr < TL.ready ? 'typing' : null, ready: ease(f, TL.ready, 4, EASE.enter), placeholder: 0};
  }
  if (fr >= TL.type2[0] && fr < TL.lift2) {
    const text = T.ask2.slice(0, typedN(T.ask2.length, TL.type2, f));
    return {text, caret: fr < TL.ready2 ? 'typing' : null, ready: ease(f, TL.ready2, 4, EASE.enter), placeholder: 0};
  }
  if (fr >= TL.placeholder) return {text: '', caret: fr < TL.press ? 'blink' : null, ready: 0, placeholder: ease(f, TL.placeholder, 8, EASE.enter)};
  return none;
};
/** The send button's press: on each send. */
const pressAt = (f: number) => Math.max(bump(f, TL.send, 6), bump(f, TL.send2, 6), bump(f, TL.press, 6));
/** It stays maroon a moment after each send, then empties with the bar. */
const sentGlow = (f: number) => Math.max(...[TL.send, TL.send2].map((s) => (f >= s && f < s + 10 ? 1 - ease(f, s + 2, 8, EASE.linear) : 0)));

/** The bar, centred on (540, cy). From the press at the end it gathers into its button, which grows to the centre. */
const Composer: React.FC<{f: number; cy: number; a?: number}> = ({f, cy, a = 1}) => {
  const T = copy();
  const s = barText(f, T);
  const barIn = ease(f, 0, 10, EASE.enter);
  const collapse = ease(f, TL.press, TL.grow - TL.press, EASE.accel); // into its button, before it grows
  const grow = ease(f, TL.grow, 11, EASE.camera);
  const textOut = ease(f, TL.press - 2, 4, EASE.linear); // the placeholder goes before the bar gathers (none of it is cut)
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
        <div style={{position: 'absolute', left: TEXT_LEFT - (x - w / 2), top: h / 2 - BAR_PX / 2, height: BAR_PX, display: 'flex', alignItems: 'center', opacity: 1 - textOut}}>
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

// ---- Pieces the cards share

/** A small pulsing dot: an agent at work. */
const LiveDot: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const ph = (((f % 30) + 30) % 30) / 30;
  return (
    <>
      <Box x={x} y={y} w={14} h={14} style={{borderRadius: 7, background: C.maroon}} />
      <Box x={x} y={y} w={14} h={14} style={{borderRadius: 7, border: `2px solid ${C.maroon}`, transform: `scale(${1 + 1.3 * ph})`, opacity: 0.45 * (1 - ph)}} />
    </>
  );
};

/** An agent's tile: its glyph on pink. */
const Tile: React.FC<{x: number; y: number; d: number; glyph: string; style?: React.CSSProperties}> = ({x, y, d, glyph, style}) => (
  <Box x={x} y={y} w={d} h={d} style={{borderRadius: d * 0.27, background: PINK, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
    <G7 name={glyph} size={d * 0.5} />
  </Box>
);

/** A value that rolls to each new one as it changes (the old one rises out, the new one rises in). It changes on whole
 *  frames only, so the motion blur never averages two values into one image. */
const Roll: React.FC<{f: number; first: string; events: [number, string][]; size: number; color: string; align: 'left' | 'right'; w: number}> = ({
  f,
  first,
  events,
  size,
  color,
  align,
  w,
}) => {
  const fr = Math.round(f);
  const k = events.filter((e) => fr >= e[0]).length;
  const cur = k ? events[k - 1][1] : first;
  const prev = k > 1 ? events[k - 2][1] : first;
  const p = k ? ease(f, events[k - 1][0], 6, EASE.enter) : 1;
  const d = size * 0.7;
  const at = (dy: number, a: number, text: string) => (
    <div style={{position: 'absolute', [align]: 0, top: 0, height: size, display: 'flex', alignItems: 'center', transform: `translateY(${dy}px)`, opacity: a, ...mono(size, color)}}>{text}</div>
  );
  return (
    <div style={{position: 'relative', width: w, height: size}}>
      {p < 1 ? at(-d * p, 1 - p, prev) : null}
      {at(d * (1 - p), p, cur)}
    </div>
  );
};

// ---- B, C: the team card
const CLOCK_PX = 30;
const COUNT_PX = 30;
const hh = (h: number) => String(h).padStart(2, '0');
const HOUR_EVENTS: [number, string][] = [...TL.hours.map((t, i): [number, string] => [t, hh(CLOCK.hours[i + 1])]), [TL.evening, hh(CLOCK.evening.hour)]];
const MINUTE_EVENTS: [number, string][] = [[TL.evening, `:${hh(CLOCK.evening.minutes)}`]];
const countEvents = (i: number): [number, string][] => [...COUNTS[i].map(([t, v]): [number, string] => [t, String(v)]), [TL.evening, String(COUNTS_EVENING[i])]];

/** The clock in the team card's corner: the moon and the time through the night, the sun from the morning, the moon
 *  again in the evening (the card is off screen when it moves on). */
const Clock: React.FC<{f: number}> = ({f}) => {
  const sun = ease(f, TL.morning, 10, EASE.enter) * (1 - ease(f, TL.evening, 10, EASE.enter));
  const cw = CLOCK_PX * 0.6;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
      <div style={{position: 'relative', width: 30, height: 30}}>
        <G7 name="moon" size={30} color={C.muted} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - sun, transform: `rotate(${-40 * sun}deg)`}} />
        {sun > 0 ? <G7 name="sun" size={30} style={{position: 'absolute', left: 0, top: 0, opacity: sun, transform: `rotate(${60 * (1 - sun)}deg) scale(${0.7 + 0.3 * sun})`}} /> : null}
      </div>
      <div style={{display: 'flex', alignItems: 'center', height: CLOCK_PX}}>
        <Roll f={f} first={hh(CLOCK.hours[0])} events={HOUR_EVENTS} size={CLOCK_PX} color={C.maroon} align="right" w={2 * cw} />
        <Roll f={f} first={`:${hh(CLOCK.minutes)}`} events={MINUTE_EVENTS} size={CLOCK_PX} color={C.maroon} align="left" w={3 * cw} />
      </div>
    </div>
  );
};

/** One of the team's rows: the agent's tile and name, and what it has done (rolling up through the night). */
const TeamRow: React.FC<{f: number; y: number; name: string; glyph: string; events: [number, string][]; first: string; arrive?: number}> = ({f, y, name, glyph, events, first, arrive = 1}) => {
  const fr = Math.round(f);
  const last = events.filter((e) => fr >= e[0]).pop();
  const blip = last ? 1 - ease(f, last[0], 12, EASE.linear) : 0;
  const busy = last ? 1 : 0;
  return (
    <>
      <Tile x={58} y={y} d={52} glyph={glyph} style={{transform: `scale(${(0.6 + 0.4 * arrive) * (1 + 0.06 * (last ? bump(f, last[0], 8) : 0))})`}} />
      {blip > 0 ? <Box x={58 + 24} y={y - 24} w={12} h={12} style={{borderRadius: 6, background: C.maroon, border: `2px solid ${C.card}`, opacity: blip}} /> : null}
      <div style={{position: 'absolute', left: 108, top: y - ROW_PX / 2, height: ROW_PX, display: 'flex', alignItems: 'center', ...ui(ROW_PX)}}>{name}</div>
      <div style={{position: 'absolute', right: 40, top: y - COUNT_PX / 2}}>
        <Roll f={f} first={first} events={events} size={COUNT_PX} color={busy ? C.maroon : C.muted} align="right" w={120} />
      </div>
    </>
  );
};

const TeamCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.think) return null;
  const T = copy();
  const pillIn = ease(f, TL.think, 6, EASE.enter);
  const u = ease(f, TL.unfold, 16, EASE.settle);
  // the card opens to its header, then grows a row as each agent joins (and one more at the end)
  const joined = TL.rows.reduce((n, r) => n + ease(f, r - 2, 10, EASE.settle), 0) + shiftAt(f) / TEAM.row;
  const w = lerp(PILL.w, COL.w, u);
  const h = lerp(PILL.h, teamH(joined), u);
  const head = ease(f, TL.unfold + 2, 8, EASE.enter);
  return (
    <div style={{position: 'absolute', left: COL.l, top: TEAM.top, width: COL.w, height: teamH(4)}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: h,
          borderRadius: lerp(PILL.h / 2, TEAM.r, u),
          background: C.card,
          boxShadow: SHADOW,
          opacity: pillIn,
          transform: `scale(${0.85 + 0.15 * pillIn})`,
          transformOrigin: '0 0',
          overflow: 'hidden',
        }}
      >
        {/* header: the team, and the time */}
        <div style={{position: 'absolute', inset: 0, opacity: head, transform: `translateY(${(1 - head) * 10}px)`}}>
          <Tile x={62} y={60} d={60} glyph="team" />
          <div style={{position: 'absolute', left: 112, top: 60 - 19, height: 38, display: 'flex', alignItems: 'center', ...ui(34)}}>{T.team.title}</div>
          <div style={{position: 'absolute', right: 40, top: 60 - 15, height: 30, display: 'flex', alignItems: 'center'}}>
            <Clock f={f} />
          </div>
          <div style={{position: 'absolute', left: 32, right: 32, top: TEAM.head - 4, height: 1.5, background: rgba(C.line, 0.7)}} />
        </div>
        {T.team.agents.map((a, i) => {
          const rowIn = ease(f, TL.rows[i], 10, EASE.enter);
          if (rowIn <= 0) return null;
          const tile = ease(f, TL.rows[i] + 2, 8, EASE.settle);
          return (
            <div key={i} style={{position: 'absolute', inset: 0, opacity: rowIn, transform: `translateY(${(1 - rowIn) * 14}px)`}}>
              <TeamRow f={f} y={teamRowY(i)} name={a.name} glyph={a.glyph} events={countEvents(i)} first="0" arrive={tile} />
            </div>
          );
        })}
      </div>
      {f < TL.unfold + 3 ? (
        <div style={{position: 'absolute', left: 0, top: 0, opacity: pillIn * (1 - ease(f, TL.unfold, 3, EASE.linear))}}>
          <LiveDot f={f - TL.think} x={PILL.w / 2} y={PILL.h / 2} />
        </div>
      ) : null}
    </div>
  );
};

// ---- E: the refund, step by step, each by the agent whose tile it carries
const stepStart = [TL.tap, TL.ticks[0], TL.ticks[1]];

const StepsCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.tap - 6) return null;
  const T = copy();
  const cardIn = ease(f, TL.tap - 6, 9, EASE.settle); // in place before the page opens through the button
  return (
    <div style={{position: 'absolute', left: COL.l, top: Y.steps + shiftAt(f), width: COL.w, height: STEPS.h, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 14}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: STEPS.r, background: C.card, boxShadow: SHADOW}} />
      {T.steps.map((s, i) => {
        const on = ease(f, TL.ticks[i], 7, EASE.enter);
        const run = ease(f, stepStart[i], 3, EASE.linear);
        const lit = Math.max(run, on);
        const y = STEPS.rows[i];
        // its words say what was done, so they show when it is: until then, a bar where they will be
        const sw = uiW(s.text, 32) * 0.7;
        return (
          <React.Fragment key={i}>
            <Tile x={58} y={y} d={52} glyph={s.glyph} style={{opacity: 0.4 + 0.6 * lit}} />
            {on < 1 ? <div style={{position: 'absolute', left: 108, top: y - 8, width: sw, height: 16, borderRadius: 8, background: rgba(C.line, 0.35 + 0.25 * run), opacity: 1 - on}} /> : null}
            {on > 0 ? (
              <div style={{position: 'absolute', left: 108, top: y - 17, height: 34, display: 'flex', alignItems: 'center', ...ui(32), opacity: on, transform: `translateY(${(1 - on) * 6}px)`}}>
                {s.text}
              </div>
            ) : null}
            <TestDot x={COL.w - 52} y={y} d={30} run={run} on={on} spin={Math.max(0, f - stepStart[i]) * 30} pop={bump(f, TL.ticks[i], 9)} />
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---- F: the new agent, built in three plain lines
const LINE_Y = [160, 202, 244];
const LINE_PX = 26;
const FOOT_Y = 318;

const AgentLine: React.FC<{f: number; i: number; text: string}> = ({f, i, text}) => {
  const span = lineSpan(i);
  const n = typedN(text.length, span, f);
  if (n <= 0) return null;
  const typing = n < text.length;
  return (
    <>
      <Box x={48} y={LINE_Y[i]} w={8} h={8} style={{borderRadius: 4, background: C.rose}} />
      <div style={{position: 'absolute', left: 68, top: LINE_Y[i] - 18, height: 36, display: 'flex', alignItems: 'center'}}>
        <span style={mono(LINE_PX)}>{text.slice(0, n)}</span>
        {typing ? <Caret f={f} h={30} typing style={{marginLeft: 2}} /> : null}
      </div>
    </>
  );
};

const AgentCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.build) return null;
  const T = copy();
  const pillIn = ease(f, TL.build, 6, EASE.enter);
  const u = ease(f, TL.build + 4, 14, EASE.settle);
  const w = lerp(PILL.w, COL.w, u);
  const h = lerp(PILL.h, AGENT.h, u);
  const head = ease(f, TL.build + 6, 8, EASE.enter);
  const run = ease(f, TL.lines[2] + 8, 3, EASE.linear);
  const on = ease(f, TL.built, 7, EASE.enter);
  const dotX = lerp(PILL.w / 2, COL.w - 48, u);
  const dotY = lerp(PILL.h / 2, 60, u);
  return (
    <div style={{position: 'absolute', left: COL.l, top: Y.agent + shiftAt(f), width: COL.w, height: AGENT.h}}>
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
        <div style={{position: 'absolute', inset: 0, opacity: head, transform: `translateY(${(1 - head) * 10}px)`}}>
          <Tile x={62} y={60} d={60} glyph={T.agent.glyph} />
          <div style={{position: 'absolute', left: 112, top: 60 - 19, height: 38, display: 'flex', alignItems: 'center', ...ui(34)}}>{T.agent.name}</div>
          <div style={{position: 'absolute', left: 32, right: 32, top: 118, height: 1.5, background: rgba(C.line, 0.7)}} />
        </div>
        {T.agent.lines.map((l, i) => (
          <AgentLine key={i} f={f} i={i} text={l} />
        ))}
        {run > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: run}}>
            <div style={{position: 'absolute', left: 32, right: 32, top: FOOT_Y - 38, height: 1.5, background: rgba(C.line, 0.7)}} />
            <TestDot x={56} y={FOOT_Y} d={30} run={run} on={on} spin={Math.max(0, f - TL.lines[2] - 8) * 30} pop={bump(f, TL.built, 9)} />
            <div style={{position: 'absolute', left: 92, top: FOOT_Y - 16, height: 32, display: 'flex', alignItems: 'center', ...ui(30, mix(C.muted, C.maroon, on))}}>{T.agent.ready}</div>
          </div>
        ) : null}
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: pillIn}}>
        <LiveDot f={f - TL.build} x={dotX} y={dotY} />
      </div>
    </div>
  );
};

// ---- G: that evening
const DIV_PX = 28;

/** The thread's time divider: a hairline either side of the moon and the hour. */
const Divider: React.FC<{f: number}> = ({f}) => {
  if (f < TL.divider) return null;
  const T = copy();
  const a = ease(f, TL.divider, 10, EASE.enter);
  const line = ease(f, TL.divider + 2, 14, EASE.camera);
  const gw = 28 + 12 + T.evening.length * DIV_PX * 0.6;
  const side = (COL.w - gw) / 2 - 28;
  return (
    <div style={{position: 'absolute', left: COL.l, top: Y.divider + shiftAt(f) - 20, width: COL.w, height: 40, opacity: a}}>
      <div style={{position: 'absolute', right: COL.w / 2 + gw / 2 + 24, top: 19, width: side * line, height: 1.5, background: rgba(C.line, 0.8)}} />
      <div style={{position: 'absolute', left: COL.w / 2 + gw / 2 + 24, top: 19, width: side * line, height: 1.5, background: rgba(C.line, 0.8)}} />
      <div style={{position: 'absolute', left: (COL.w - gw) / 2, top: 0, height: 40, display: 'flex', alignItems: 'center', gap: 12}}>
        <G7 name="moon" size={28} color={C.muted} />
        <span style={mono(DIV_PX, C.muted)}>{T.evening}</span>
      </div>
    </div>
  );
};

/** Mom's answer, as it comes in: her name, a bubble that types (three dots) and then opens into her words. */
export const DOTS_W = 112;
const MomReply: React.FC<{f: number}> = ({f}) => {
  if (f < TL.typing) return null;
  const T = copy();
  const dy = shiftAt(f);
  const inA = ease(f, TL.typing, 9, EASE.enter);
  const open = ease(f, TL.reply, 12, EASE.settle);
  const w = lerp(DOTS_W, uiW(T.mom.reply, BUB.font) + 2 * BUB.padX, open);
  const dotsA = 1 - ease(f, TL.reply, 5, EASE.linear);
  const textA = ease(f, TL.reply + 3, 9, EASE.enter);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inA, transform: `translateY(${(1 - inA) * 12}px)`}}>
      <div style={{position: 'absolute', left: COL.l + 10, top: Y.mom + dy, ...TYPE.label}}>{T.mom.name}</div>
      <div
        style={{
          position: 'absolute',
          left: COL.l,
          top: Y.momBubble + dy,
          width: w,
          height: BUB.h,
          borderRadius: `${BUB.r}px ${BUB.r}px ${BUB.r}px 8px`,
          background: C.card,
          boxShadow: SHADOW,
          overflow: 'hidden',
          transform: `scale(${1 + 0.03 * bump(f, TL.reply, 10)})`,
          transformOrigin: '0 100%',
        }}
      >
        {dotsA > 0
          ? [0, 1, 2].map((k) => {
              const ph = Math.max(0, Math.sin(((f - TL.typing) / 16 - k * 0.18) * Math.PI * 2));
              return <Box key={k} x={34 + k * 22} y={BUB.h / 2 - 6 * ph} w={12} h={12} style={{borderRadius: 6, background: rgba(C.maroon, 0.35 + 0.4 * ph), opacity: dotsA}} />;
            })
          : null}
        {textA > 0 ? (
          <div style={{position: 'absolute', left: BUB.padX, top: BUB.h / 2 - BUB.font / 2, height: BUB.font, display: 'flex', alignItems: 'center', opacity: textA}}>
            <span style={ui(BUB.font)}>{T.mom.reply}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ---- H: the new agent joins the team (a copy of its header flies up into the team card's new row)
/** It starts as an exact copy of the agent card's header (tile 60 at x 62, name 34 px at x 112, the live dot), drawn on
 *  top of it, so it lifts off without a seam; on the way it becomes a team row (tile 52 at x 58, name 33 px at x 108,
 *  no dot) and settles into the team card's new row. */
const DockRow: React.FC<{f: number}> = ({f}) => {
  if (f < TL.dock - 2) return null;
  const T = copy();
  const t = ease(f, TL.dock, 16, EASE.camera);
  // picked up toward the reader (so its name reads in the pulled-back view), carried, set down in the new row
  const lift = Math.min(ease(f, TL.dock - 2, 7, EASE.enter), 1 - ease(f, TL.dock + 9, 8, EASE.camera));
  const y = lerp(Y.agent + 60, TEAM.top + teamRowY(3), t);
  const k = ease(f, TL.dock - 2, 5, EASE.linear) * (1 - ease(f, TL.dock + 12, 8, EASE.linear)); // its shadow, while carried
  const dot = 1 - ease(f, TL.dock - 1, 6, EASE.linear);
  const count = ease(f, TL.count, 8, EASE.enter);
  const fresh = f >= TL.dock + 16 ? 1 - ease(f, TL.count + 10, 24, EASE.linear) : 0; // new in the team: pink while the camera moves in
  const named = t < 1; // the header's 34 px name, scaled down to the row's 33 px; the row's own size once it lands
  return (
    <div style={{position: 'absolute', left: COL.l, top: y - 38, width: COL.w, height: 76, transform: `scale(${1 + 0.22 * lift})`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 24,
          background: mix(C.card, PINK, 0.45 * fresh),
          boxShadow: `0 2px 4px rgba(85,1,25,${(0.06 * k).toFixed(3)}), 0 18px 44px rgba(85,1,25,${(0.12 * k).toFixed(3)})`,
        }}
      />
      <Tile x={lerp(62, 58, t)} y={38} d={lerp(60, 52, t)} glyph={T.agent.glyph} />
      <div
        style={{
          position: 'absolute',
          left: lerp(112, 108, t),
          top: 38 - 19,
          height: 38,
          display: 'flex',
          alignItems: 'center',
          ...ui(named ? 34 : ROW_PX),
          transform: named ? `scale(${lerp(1, ROW_PX / 34, t)})` : undefined,
          transformOrigin: '0 50%',
        }}
      >
        {T.agent.name}
      </div>
      {dot > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: dot}}>
          <LiveDot f={f - TL.build} x={COL.w - 48} y={38} />
        </div>
      ) : null}
      <div style={{position: 'absolute', right: 40, top: 38 - COUNT_PX / 2, height: COUNT_PX, display: 'flex', alignItems: 'center', opacity: count, transform: `translateY(${(1 - count) * 10}px)`, ...mono(COUNT_PX)}}>1</div>
    </div>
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
  const inWorld = f >= TL.pull && f < TL.dive + DIVE_N;
  const clipPath = clip ? `inset(${clip.y - clip.hh}px ${1080 - clip.x - clip.hw}px ${1080 - clip.y - clip.hh}px ${clip.x - clip.hw}px round ${clip.r}px)` : undefined;
  const k = pushAt(f);
  // bottom to top: the thread, its top edge, the bar, the words in flight out of the bar, the first ask (large)
  return (
    <AbsoluteFill style={{background: C.page, clipPath, WebkitClipPath: clipPath, transform: k !== 1 ? `scale(${k})` : undefined, transformOrigin: `${PUSH_O.x}px ${PUSH_O.y}px`}}>
      <World cam={cam}>
        <div style={{position: 'absolute', inset: 0, opacity: a}}>
          <Bubble f={f} text={T.ask1.full} top={Y.bub1} from={TL.lift} layer="base" />
          <TeamCard f={f} />
          <StepsCard f={f} />
          <Bubble f={f} text={T.ask2} top={Y.bub2 + shiftAt(f)} from={TL.lift2} layer="base" />
          <AgentCard f={f} />
          <Divider f={f} />
          <MomReply f={f} />
          <DockRow f={f} />
        </div>
        {inWorld ? <Composer f={f} cy={barWorldY(f)} /> : null}
      </World>
      <TopFade a={1 - ease(f, TL.pull, 10, EASE.linear)} />
      {!inWorld ? <Composer f={f} cy={f >= TL.dive + DIVE_N ? 540 : BAR.y} /> : null}
      <World cam={cam}>
        <Bubble f={f} text={T.ask1.full} top={Y.bub1} from={TL.lift} layer="flight" />
        <Bubble f={f} text={T.ask2} top={Y.bub2} from={TL.lift2} layer="flight" />
      </World>
      <BigAsk f={f} />
    </AbsoluteFill>
  );
};

/** The mark, for the message's icon (kept here so the field scene shares the app's look). */
export const AppIcon: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.28, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <MarkFull height={size * 0.78} color={C.maroon} eye={C.cream} />
  </div>
);

// The v8 film's conversation: the one place the person talks to Diablo. The first ask types large and drops into the
// glass bar; each ask rises out of the bar into a glass bubble at the top right; the night's clock; the agent the
// second ask makes, which folds into its chip; the person's tap on the morning card; and at the end the bar gathering
// into its button, which grows into the bull.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {EASE, bump, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Copy, perLang} from '../v7/copy';
import {G7} from '../v7/glyphs';
import {Caret} from '../v6/ui';
import {GlassPane} from './glass';
import {AgentChip, CHIP, chipW} from './chip';
import {AGENT, BAR, BUB, CHIP_AT, CLOCK, CLOCK_CHIP, INTRO_AT, SEND, TL, typedN} from './config';

const serif = (size: number, color: string = C.maroon, weight = 400): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1,
  color,
  whiteSpace: 'pre',
});

// ---- A: the ask types large
export const BIG = 104;
export const BIG_Y = 470;
export const DROP_N = 12;
export const bigLeft = perLang((T) => 540 - serifW(T.ask1.big, BIG, 400, -0.02) / 2);

/** The ask's first words, typed large in the middle once the opening's name has lifted away (its caret shows first);
 *  they drop into the bar, where the rest types. Their tracking eases to the bar's own as they shrink, so they land as
 *  the bar's text. */
export const BigAsk: React.FC<{f: number; T: Copy}> = ({f, T}) => {
  const fr = Math.round(f);
  if (fr < INTRO_AT.caret || fr >= TL.drop + DROP_N) return null;
  const n = typedN(T.ask1.big.length, TL.bigType, f);
  const drop = ease(f, TL.drop, DROP_N, EASE.camera);
  const k = lerp(1, BAR.px / BIG, drop);
  const left = lerp(bigLeft(), BAR.x + BAR.pad, drop);
  const midY = lerp(BIG_Y, BAR.y + BAR.h / 2, drop);
  return (
    <div style={{position: 'absolute', left, top: midY - BIG / 2, height: BIG, display: 'flex', alignItems: 'center', transform: `scale(${k.toFixed(4)})`, transformOrigin: '0 50%'}}>
      <span style={{...serif(BIG), letterSpacing: `${lerp(-0.02, 0, drop).toFixed(4)}em`}}>{T.ask1.big.slice(0, n)}</span>
      {fr < TL.drop ? <Caret f={f} h={88} typing={n < T.ask1.big.length} style={{marginLeft: 6}} /> : null}
    </div>
  );
};

// ---- The bar
type BarState = {text: string; caret: 'typing' | 'blink' | null; ready: number; ph: number};
const barState = (f: number, T: Copy): BarState => {
  const fr = Math.round(f);
  if (fr < TL.drop + DROP_N) return {text: '', caret: null, ready: 0, ph: 0};
  if (fr < TL.lift) {
    const rest = T.ask1.full.length - T.ask1.big.length;
    const text = T.ask1.full.slice(0, T.ask1.big.length + typedN(rest, TL.rest, f));
    return {text, caret: fr < TL.ready ? 'typing' : null, ready: ease(f, TL.ready, 4, EASE.enter), ph: 0};
  }
  if (fr >= TL.type2[0] && fr < TL.lift2) {
    const text = T.ask2.slice(0, typedN(T.ask2.length, TL.type2, f));
    return {text, caret: fr < TL.ready2 ? 'typing' : null, ready: ease(f, TL.ready2, 4, EASE.enter), ph: 0};
  }
  // empty: the placeholder comes back after each send; from TL.placeholder the caret blinks: the person's turn
  const after = fr >= TL.lift2 ? TL.lift2 : TL.lift;
  return {text: '', caret: fr >= TL.placeholder && fr < TL.press ? 'blink' : null, ready: 0, ph: ease(f, after + 8, 8, EASE.enter)};
};

/** The bar comes up as the opening's name lifts away, steps away while the morning card and the phone have the frame,
 *  and comes back for the second ask. */
export const barA = (f: number) =>
  ease(f, INTRO_AT.bar, 14, EASE.enter) - ease(f, TL.cardIn, 12, EASE.exit) + ease(f, TL.type2[0] - 16, 12, EASE.enter);

/** The send button: pale until there is something to send, maroon while it is ready and a moment after the send. */
const sendOn = (f: number, ready: number) =>
  Math.max(ready, ...[TL.send, TL.send2].map((s) => (f >= s && f < s + 10 ? 1 - ease(f, s + 2, 8, EASE.linear) : 0)), ease(f, TL.press, 4, EASE.linear));

export const Bar: React.FC<{f: number; T: Copy}> = ({f, T}) => {
  const a = Math.min(1, barA(f));
  if (a <= 0.001 && f < TL.press) return null;
  const s = barState(f, T);
  const press = Math.max(bump(f, TL.send, 6), bump(f, TL.send2, 6));
  const on = sendOn(f, s.ready);
  const dy = (1 - a) * 40;
  if (f >= TL.grow) {
    // the button grows to the middle of the frame (the cut to the bull lands on the next bar)
    const g = ease(f, TL.grow, 11, EASE.camera);
    const d = lerp(SEND.d, 300, g);
    return (
      <div
        style={{
          position: 'absolute',
          left: lerp(SEND.x, 540, g) - d / 2,
          top: lerp(SEND.y, 540, g) - d / 2,
          width: d,
          height: d,
          borderRadius: d / 2,
          background: C.maroon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <G7 name="arrow" size={d * 0.42} color={C.cream} stroke={2.2} style={{transform: 'rotate(-90deg)', opacity: 1 - ease(f, TL.grow, 6, EASE.exit)}} />
      </div>
    );
  }
  // from the press the bar gathers into its button: it narrows to the right and its glass goes
  const collapse = ease(f, TL.press, TL.grow - TL.press, EASE.accel);
  const w = lerp(BAR.w, SEND.d, collapse);
  const x = BAR.x + BAR.w - w - lerp(0, 12, collapse);
  const textOut = ease(f, TL.press - 3, 4, EASE.linear);
  return (
    <>
      <GlassPane x={x} y={BAR.y + dy + lerp(0, (BAR.h - SEND.d) / 2, collapse)} w={w} h={lerp(BAR.h, SEND.d, collapse)} r={lerp(BAR.h / 2, SEND.d / 2, collapse)} tint={0.6} frost={16} lift={0.15} opacity={a * (1 - collapse)}>
        <div style={{position: 'absolute', left: BAR.pad, top: 0, height: BAR.h, display: 'flex', alignItems: 'center', opacity: 1 - textOut}}>
          {s.caret === 'blink' ? <Caret f={f - TL.placeholder} h={36} style={{marginRight: 10}} /> : null}
          {s.ph > 0 && !s.text ? <span style={{...serif(BAR.px, rgba(C.muted, 0.85)), opacity: s.ph}}>{T.placeholder}</span> : null}
          <span style={serif(BAR.px)}>{s.text}</span>
          {s.caret === 'typing' ? <Caret f={f} h={36} typing style={{marginLeft: 3}} /> : null}
        </div>
      </GlassPane>
      <div
        style={{
          position: 'absolute',
          left: SEND.x - SEND.d / 2,
          top: SEND.y + dy - SEND.d / 2,
          width: SEND.d,
          height: SEND.d,
          borderRadius: SEND.d / 2,
          background: rgba(C.maroon, lerp(0.14, 1, on)),
          opacity: f >= TL.press ? 1 : a,
          transform: `scale(${(1 - 0.08 * press).toFixed(4)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <G7 name="arrow" size={26} color={on > 0.5 ? C.cream : rgba(C.maroon, 0.6)} stroke={2.4} style={{transform: 'rotate(-90deg)'}} />
      </div>
    </>
  );
};

// ---- The person's bubbles
/** A bubble's width and where its centre lands. */
export const bubbleRect = (text: string) => {
  const w = serifW(text, BUB.font, 400) + 2 * BUB.padX;
  return {x: BUB.right - w, y: BUB.top, w, h: BUB.h, cx: BUB.right - w / 2, cy: BUB.top + BUB.h / 2};
};

/** The words rise out of the bar into a glass bubble at the top right (14 frames from `from`) and go at `out`. */
export const Bubble: React.FC<{f: number; text: string; from: number; out: number}> = ({f, text, from, out}) => {
  if (Math.round(f) < from) return null;
  const b = bubbleRect(text);
  const t = ease(f, from, 14, EASE.camera);
  const k0 = BAR.px / BUB.font;
  const k = lerp(k0, 1, t);
  // at the start the bubble's words sit where the bar's were
  const cx = lerp(BAR.x + BAR.pad + (b.w / 2 - BUB.padX) * k0, b.cx, t);
  const cy = lerp(BAR.y + BAR.h / 2, b.cy, t);
  const o = ease(f, out, 10, EASE.exit);
  if (o >= 1) return null;
  const y = cy - b.h / 2 - 20 * o;
  return (
    <>
      <GlassPane x={cx - b.w / 2} y={y} w={b.w} h={b.h} r={b.h / 2} tint={0.62} frost={14} lift={0.1} opacity={ease(f, from + 1, 8, EASE.enter) * (1 - o)} transform={`scale(${k.toFixed(4)})`} />
      <div style={{position: 'absolute', left: cx - b.w / 2, top: y, width: b.w, height: b.h, transform: `scale(${k.toFixed(4)})`, transformOrigin: '50% 50%', opacity: 1 - o}}>
        <div style={{position: 'absolute', left: BUB.padX, top: 0, height: b.h, display: 'flex', alignItems: 'center'}}>
          <span style={serif(BUB.font)}>{text}</span>
        </div>
      </div>
    </>
  );
};

// ---- C: the night's clock
const MONO_PX = 34;
const CLOCK_W = 16 + 34 + 14 + 5 * MONO_PX * 0.6 + 24;

/** The clock at the top: the moon and the hour through the night, rolling on each step; the sun at 07:30. */
export const ClockChip: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.clockIn, 10, EASE.enter) * (1 - ease(f, TL.clockOut, 8, EASE.exit));
  if (a <= 0.001) return null;
  const i = TL.hours.filter((h) => Math.round(f) >= h).length;
  const roll = i > 0 ? ease(f, TL.hours[i - 1], 5, EASE.enter) : 1;
  const sun = ease(f, TL.sunrise, 8, EASE.enter);
  const x = 540 - CLOCK_W / 2;
  const digits = (s: string, dy: number, o: number) => (
    <div style={{position: 'absolute', left: 0, top: 0, height: CLOCK_CHIP.h, display: 'flex', alignItems: 'center', transform: `translateY(${dy.toFixed(2)}px)`, opacity: o}}>
      <span style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: MONO_PX, lineHeight: 1, color: C.maroon, whiteSpace: 'pre'}}>{s}</span>
    </div>
  );
  return (
    <GlassPane x={x} y={CLOCK_CHIP.top} w={CLOCK_W} h={CLOCK_CHIP.h} r={CLOCK_CHIP.h / 2} tint={0.62} frost={14} lift={0.1} opacity={a}>
      <div style={{position: 'absolute', left: 16, top: (CLOCK_CHIP.h - 34) / 2, width: 34, height: 34}}>
        <G7 name="moon" size={34} style={{position: 'absolute', inset: 0, opacity: 1 - sun}} />
        <G7 name="sun" size={34} style={{position: 'absolute', inset: 0, opacity: sun}} />
      </div>
      <div style={{position: 'absolute', left: 16 + 34 + 14, top: 0, width: 5 * MONO_PX * 0.6 + 4, height: CLOCK_CHIP.h, overflow: 'hidden'}}>
        {i > 0 && roll < 1 ? digits(CLOCK[i - 1], -30 * roll, 1 - roll) : null}
        {digits(CLOCK[i], 30 * (1 - roll), roll)}
      </div>
    </GlassPane>
  );
};

// ---- D: the person's tap
/** A soft ring where the person's finger lands. */
export const Touch: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  // a fingertip, as a phone's screen recording shows touches: a light disc with a dark hairline (it reads on the maroon
  // button and on the cream card alike) comes down just before the tap, rests through the button's press, and lifts off
  // into a ring while the buttons give way to the steps
  const t = f - TL.tap;
  if (t < -4 || t > 16) return null;
  const R = 25;
  const down = ease(t, -4, 4, EASE.enter);
  const up = ease(t, 4, 7, EASE.exit);
  const a = down * (1 - up);
  const s = lerp(1.3, 1, down) * lerp(1, 1.12, up);
  const k = ease(t, 2, 14, EASE.enter);
  const ringR = lerp(R, R + 30, k);
  const ringA = t < 2 ? 0 : 1 - k;
  return (
    <>
      {ringA > 0.001 ? (
        <div style={{position: 'absolute', left: x - ringR, top: y - ringR, width: 2 * ringR, height: 2 * ringR, borderRadius: ringR, boxSizing: 'border-box', border: `2px solid rgba(255,255,255,${(0.8 * ringA).toFixed(3)})`, boxShadow: `0 0 0 1px rgba(40,12,22,${(0.22 * ringA).toFixed(3)})`}} />
      ) : null}
      {a > 0.001 ? (
        <div style={{position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: R, boxSizing: 'border-box', background: `rgba(255,255,255,${(0.52 * a).toFixed(3)})`, border: `1.5px solid rgba(40,12,22,${(0.24 * a).toFixed(3)})`, boxShadow: `0 3px 10px rgba(40,12,22,${(0.2 * a).toFixed(3)})`, transform: `scale(${s.toFixed(4)})`}} />
      ) : null}
    </>
  );
};

// ---- F: the agent the second ask makes, folding into its chip
const AG_PAD = 26;

/** The chip's place at the top right. */
export const chipRect = (T: Copy) => {
  const w = chipW(T.agent.name);
  return {x: CHIP_AT.right - w, y: CHIP_AT.top, w, h: CHIP.h};
};

/** The agent's glass card under the second ask: its glyph, name and first two lines, and Ready. It folds into the
 *  chip (16 frames from TL.fold); from then on the chip stays, and its check comes once Mom's reminder is sent. */
export const AgentCard: React.FC<{f: number; T: Copy; chipDone: number; chipA: number}> = ({f, T, chipDone, chipA}) => {
  if (f < TL.agentIn) return null;
  const chip = chipRect(T);
  const fold = ease(f, TL.fold, 16, EASE.camera);
  if (fold >= 1) {
    return chipA > 0.001 ? <AgentChip x={chip.x} y={chip.y} name={T.agent.name} glyph={T.agent.glyph} when={T.evening} done={chipDone} opacity={chipA} /> : null;
  }
  const inA = ease(f, TL.agentIn, 14, EASE.enter);
  const card = {x: AGENT.right - AGENT.w, y: AGENT.top + 20 * (1 - inA), w: AGENT.w, h: AGENT.h};
  const x = lerp(card.x, chip.x, fold);
  const y = lerp(card.y, chip.y, fold);
  const w = lerp(card.w, chip.w, fold);
  const h = lerp(card.h, chip.h, fold);
  const cardIn = 1 - clamp01(fold / 0.4);
  const chipIn = clamp01((fold - 0.35) / 0.45);
  const ready = ease(f, TL.agentIn + 12, 8, EASE.enter);
  return (
    <GlassPane x={x} y={y} w={w} h={h} r={lerp(AGENT.r, CHIP.h / 2, fold)} tint={0.62} frost={16} lift={0.25} opacity={inA}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: lerp(AGENT.r, CHIP.h / 2, fold)}}>
        {cardIn > 0 ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: AGENT.w, height: AGENT.h, opacity: cardIn}}>
            <div style={{position: 'absolute', left: AG_PAD, top: 24, width: 56, height: 56, borderRadius: 17, background: rgba(C.maroon, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <G7 name={T.agent.glyph} size={30} />
            </div>
            <div style={{position: 'absolute', left: AG_PAD + 56 + 18, top: 52 - 16, height: 32, display: 'flex', alignItems: 'center', ...serif(32, C.maroon, 500)}}>{T.agent.name}</div>
            <div style={{position: 'absolute', right: AG_PAD, top: 52 - 15, height: 30, display: 'flex', alignItems: 'center', gap: 10, opacity: ready}}>
              <div style={{width: 30, height: 30, borderRadius: 15, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(0.6, 1, ready).toFixed(4)})`}}>
                <G7 name="check" size={20} color={C.cream} stroke={2.6} />
              </div>
              <span style={serif(26)}>{T.agent.ready}</span>
            </div>
            {[T.agent.lines[0], T.agent.lines[1]].map((line, i) => (
              <div key={i} style={{position: 'absolute', left: AG_PAD + 56 + 18, top: 98 + i * 44, height: 30, display: 'flex', alignItems: 'center', ...serif(28, C.muted)}}>
                {line}
              </div>
            ))}
          </div>
        ) : null}
        {chipIn > 0 ? (
          <div style={{position: 'absolute', left: 0, top: 0, opacity: chipIn}}>
            <AgentChipFace T={T} />
          </div>
        ) : null}
      </div>
    </GlassPane>
  );
};

/** The chip's contents without its glass (for the last half of the fold). */
const AgentChipFace: React.FC<{T: Copy}> = ({T}) => (
  <div style={{position: 'relative', width: chipW(T.agent.name), height: CHIP.h}}>
    <div style={{position: 'absolute', left: 12, top: 12, width: 40, height: 40, borderRadius: 20, background: rgba(C.maroon, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <G7 name={T.agent.glyph} size={22} />
    </div>
    <div style={{position: 'absolute', left: 68, top: 0, height: CHIP.h, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap'}}>
      <span style={serif(CHIP.font)}>{T.agent.name}</span>
      <span style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.muted}}>{T.evening}</span>
    </div>
    <div style={{position: 'absolute', right: 16, top: (CHIP.h - 30) / 2, width: 30, height: 30}}>
      <div style={{position: 'absolute', inset: 3, borderRadius: 12, border: `2px solid ${rgba(C.maroon, 0.16)}`}} />
    </div>
  </div>
);

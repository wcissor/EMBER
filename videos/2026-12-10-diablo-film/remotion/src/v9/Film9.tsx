// The v9 film (script/beats9.md), 1920 × 1080: the bull's tile becomes the bar, the first ask and Diablo's answer;
// the name; the shop's inbox through the night beside "It answers / while you sleep"; the morning card and its tap
// beside "It asks / before money moves", then its three steps on the phone; the second ask and the reminder's card,
// then WhatsApp at 20:00 beside "It remembers / Mom's pills"; the bar gathers into the bull and the lockup. `lang` sets
// the words. For motion blur it also renders as Diablo9MB (`mb`): each frame becomes as many instants inside a
// half-frame shutter as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, rgba} from '../film/theme';
import {Grain} from '../film/Grain';
import {MarkFull} from '../film/Mark';
import {EASE, bump, clamp01, crit, ease, lerp, wave} from '../film/motion';
import {serifW} from '../film/metrics';
import {Lang, setLang} from '../v7/copy';
import {G7} from '../v7/glyphs';
import {BrowserWindow, WIN} from '../v8/browser';
import {CursorState, DiabloCursor, Way, cursorAt} from '../v8/cursor';
import {SANS, ensureFonts8} from '../v8/fonts8';
import {CARD8, MorningCard, StepTimes} from '../v8/card8';
import {INBOX, Inbox, InboxClock, InboxState} from '../v8/apps/inbox';
import {BANK, Birbank} from '../v8/apps/birbank';
import {IGM, IgPhone} from '../v8/apps/igphone';
import {WOLT, Wolt} from '../v8/apps/wolt';
import {WA, WhatsApp} from '../v8/apps/whatsapp';
import {BAR, BUB, CARD, CLOCK, COL, DESK, FIELD, H, LOCK, PHONE9, SEND, ST, TL, Turn, W, typedN} from './config';
import {COPY8_9, COPY9, COPY_9} from './copy9';
import {Statement} from './statement';
import {AgentCard9, BarBody, BarText, DiabloBubble, PersonBubble, SHADOW, Tile, bubbleW} from './chat9';
import {CtaButton, DrawnMark, IntroPill, Tagline, Wordmark, lockupGeo} from './title9';
import {HANDSET_SIZE, Handset, onScreen} from './handset';
import {DiabloTouch} from './touch9';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';

export type Film9Props = {lang: Lang; mb?: boolean};

// ---- Motion blur: the film's time for each composition frame (as in v8; v9 has no hard cut)
const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES9 = instants;

export const filmTime9 = (j: number, mb: boolean) => {
  if (!mb) return {n: j, f: j};
  let lo = 0;
  let hi = MB_START.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (MB_START[mid] <= j) lo = mid;
    else hi = mid - 1;
  }
  const k = MB_SAMPLES[lo];
  if (k === 1) return {n: lo, f: lo};
  const u = (j - MB_START[lo] + 0.5) / k;
  return {n: lo, f: lo + (u - 0.5) * MB_SHUTTER};
};

// ---- The bar and its button through O, P and E
export const COL_R = COL.x + COL.w;
export const BTN_X = COL_R - SEND.inset - SEND.d / 2;
export const TEXT_X = COL.x + BAR.pad;
const TILE0 = {d: 150, r: 40};

type BarGeo = {x: number; cy: number; w: number; h: number; a: number; btn: {cx: number; cy: number; d: number; r: number; bull: number; arrow: number; a: number}};

/** Where the bar is: out of the tile in O (it steps down once the ask is sent), back for the second ask in P, alone
 *  in the middle in E; and how far it has gathered into its button. */
export const barGeo = (f: number): BarGeo | null => {
  const full = (cy: number, a: number, gather: number): BarGeo => {
    const left = lerp(COL.x, BTN_X - SEND.d / 2 - SEND.inset, gather);
    return {
      x: left,
      cy,
      w: COL_R - left,
      h: BAR.h,
      a: a * (1 - gather),
      btn: {cx: BTN_X, cy, d: SEND.d, r: SEND.d / 2, bull: 0, arrow: 1, a},
    };
  };
  if (f < TL.tile) {
    if (f < TL.tileIn) return null;
    if (f < TL.barGrow) {
      const s = lerp(0.6, 1, crit(f, TL.tileIn, 16));
      return {x: 960, cy: BAR.y0, w: 0, h: 0, a: 0, btn: {cx: 960, cy: BAR.y0, d: TILE0.d * s, r: TILE0.r * s, bull: 1, arrow: 0, a: ease(f, TL.tileIn, 6, EASE.linear)}};
    }
    const e = ease(f, TL.barGrow, 16, EASE.camera);
    const cy = lerp(BAR.y0, BAR.y1, ease(f, TL.lift1, 18, EASE.camera));
    if (f >= TL.outO) return full(cy, 1, ease(f, TL.outO, 12, EASE.accel));
    const cx = lerp(960, BTN_X, e);
    const d = lerp(TILE0.d, SEND.d, e);
    const left = lerp(960 - TILE0.d / 2, COL.x, e);
    const right = cx + d / 2 + lerp(0, SEND.inset, e);
    return {
      x: left,
      cy,
      w: right - left,
      h: lerp(TILE0.d, BAR.h, e),
      a: clamp01(e * 2.5),
      btn: {cx, cy, d, r: lerp(TILE0.r, SEND.d / 2, e), bull: 1 - clamp01(e / 0.45), arrow: clamp01((e - 0.35) / 0.45), a: 1},
    };
  }
  if (f >= TL.barP - 1 && f < TL.outP1 + 16) {
    const a = ease(f, TL.barP, 14, EASE.enter);
    const o = ease(f, TL.outP1, 12, EASE.exit);
    const g = full(BAR.y1 + 50 * (1 - a) + 40 * o, a * (1 - o), 0);
    return g;
  }
  if (f >= TL.barE - 1 && f < TL.tileE) {
    const a = ease(f, TL.barE, 14, EASE.enter);
    return full(BAR.y0 + 40 * (1 - a), a, ease(f, TL.gatherE, 12, EASE.accel));
  }
  return null;
};

/** What the bar says. */
const barText = (f: number, ask1: string, ask2: string): BarText => {
  const fr = Math.round(f);
  if (fr < TL.tile) {
    const gone = 1 - ease(f, TL.outO, 6, EASE.exit);
    if (fr < TL.type1[0]) return {text: '', caret: fr >= TL.barGrow + 12 ? 'blink' : null, placeholder: 0, textA: 1};
    if (fr < TL.lift1) return {text: ask1.slice(0, typedN(ask1.length, TL.type1, f)), caret: fr < TL.type1[1] ? 'typing' : null, placeholder: 0, textA: 1};
    return {text: '', caret: null, placeholder: ease(f, TL.lift1 + 12, 10, EASE.enter), textA: gone};
  }
  if (fr < TL.barE - 1) {
    if (fr < TL.type2[0]) return {text: '', caret: 'blink', placeholder: 1, textA: 1};
    if (fr < TL.lift2) return {text: ask2.slice(0, typedN(ask2.length, TL.type2, f)), caret: fr < TL.type2[1] ? 'typing' : null, placeholder: 0, textA: 1};
    return {text: '', caret: null, placeholder: ease(f, TL.lift2 + 12, 10, EASE.enter), textA: 1};
  }
  return {text: '', caret: fr < TL.gatherE ? 'blink' : null, placeholder: 1, textA: 1 - ease(f, TL.gatherE, 5, EASE.exit)};
};

/** The person's bubble, rising out of the bar from `lift` (the words keep their place and size as they leave), and
 *  going at `out`. */
const PersonFromBar: React.FC<{f: number; text: string; lift: number; barCy: number; out: number}> = ({f, text, lift, barCy, out}) => {
  if (f < lift) return null;
  const u = ease(f, lift, 16, EASE.camera);
  const k0 = BAR.px / BUB.px;
  const w = bubbleW(text);
  const right0 = TEXT_X + (w - BUB.padX) * k0;
  const o = ease(f, out, 10, EASE.exit);
  return (
    <PersonBubble
      right={lerp(right0, COL_R, u)}
      top={lerp(barCy - BUB.h / 2, BUB.person, u) - 30 * o}
      text={text}
      k={lerp(k0, 1, u)}
      fill={clamp01(u * 3)}
      a={1 - o}
    />
  );
};

// ---- T and E: the lockup
export const TITLE_CY = 450;
export const END_CY = 396;

// ---- N: the night's clock
const Clock9: React.FC<{f: number; x: number; cy: number}> = ({f, x, cy}) => {
  const a = ease(f, TL.clockIn, 10, EASE.enter) * (1 - ease(f, TL.outN, 10, EASE.exit));
  if (a <= 0.001) return null;
  const i = TL.hours.filter((h) => Math.round(f) >= h).length;
  const roll = i > 0 ? ease(f, TL.hours[i - 1], 5, EASE.enter) : 1;
  const sun = ease(f, TL.sunrise, 8, EASE.enter);
  const px = 56;
  const h = 96;
  const digitsW = 5 * px * 0.6 + 6;
  // The digits roll in a window as tall as they are, so the hour going and the hour coming never overlap.
  const win = 64;
  const digits = (s: string, dy: number, o: number) => (
    <div style={{position: 'absolute', left: 0, top: 0, height: win, display: 'flex', alignItems: 'center', transform: `translateY(${dy.toFixed(2)}px)`, opacity: o}}>
      <span style={{fontFamily: '"Geist Mono", monospace', fontWeight: 500, fontSize: px, lineHeight: 1, color: C.maroon, whiteSpace: 'pre'}}>{s}</span>
    </div>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: cy - h / 2 + 16 * (1 - ease(f, TL.clockIn, 10, EASE.enter)),
        width: 30 + 52 + 20 + digitsW + 36,
        height: h,
        borderRadius: h / 2,
        background: '#FFFFFF',
        boxShadow: SHADOW(0.4),
        opacity: a,
      }}
    >
      <div style={{position: 'absolute', left: 30, top: (h - 52) / 2, width: 52, height: 52}}>
        <G7 name="moon" size={52} style={{position: 'absolute', inset: 0, opacity: 1 - sun}} />
        <G7 name="sun" size={52} style={{position: 'absolute', inset: 0, opacity: sun}} />
      </div>
      <div style={{position: 'absolute', left: 30 + 52 + 20, top: (h - win) / 2, width: digitsW, height: win, overflow: 'hidden'}}>
        {i > 0 && roll < 1 ? digits(CLOCK[i - 1], -win * roll, 1 - 0.5 * roll) : null}
        {digits(CLOCK[i], win * (1 - roll), 0.5 + 0.5 * roll)}
      </div>
    </div>
  );
};

// ---- N: the inbox (as v8's)
const inboxAt = (f0: number): InboxState => {
  const f = Math.round(f0);
  let t: Turn | null = null;
  for (const x of TL.turns) if (f >= x.open) t = x;
  if (!t) return {sel: -1, selAt: 0, typed: 0, sent: false, sentAt: 0};
  return {sel: t.row, selAt: t.open, typed: clamp01((f - t.type[0]) / (t.type[1] - t.type[0])), sent: f >= t.sent, sentAt: t.sent};
};
const clockMin = (f: number) => {
  const t = CLOCK[TL.hours.filter((h) => Math.round(f) >= h).length];
  return Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
};
const ANSWERED: (number | undefined)[] = [];
for (const t of TL.turns) ANSWERED[t.row] = clockMin(t.sent);
const inboxClock = (f: number): InboxClock => ({now: clockMin(f), answered: ANSWERED});

/** A window rising into its place from below (`at`, 20 frames) and sinking away (`out`, 16 frames): the move the
 *  reference film's devices make. */
export const rise = (f: number, at: number, out: number, by = 340) => {
  const r = ease(f, at, 20, EASE.camera);
  const o = ease(f, out, 16, EASE.accel);
  // While it works, the camera drifts slowly on it (up 18 px across its time on screen), so it is never quite still.
  const d = -18 * (0.5 - 0.5 * Math.cos(Math.PI * clamp01((f - at) / Math.max(1, out - at))));
  return {dy: by * (1 - r) + 420 * o + d, drift: d, a: ease(f, at, 8, EASE.linear) * (1 - ease(f, out + 6, 10, EASE.linear))};
};

// ---- Diablo's cursor in the browser (N, P)
export const SX = DESK.x + WIN.inset;
export const SY = DESK.y + WIN.title;
const desk = (p: {x: number; y: number}) => ({x: SX + p.x, y: SY + p.y});
const row = (i: number) => ({x: SX + 236, y: SY + INBOX.rowY(i)});

export const WAYS_DESK: Way[] = [
  // N: it comes in over the conversation pane; for each message: open it, wait on Send while the answer types, click
  {at: TL.curIn, x: SX + 560, y: SY + 470},
  ...TL.turns.flatMap((t, i): Way[] => [
    {at: t.open, ...row(t.row), dur: i === 0 ? 10 : 9, click: true},
    {at: t.type[1] - 2, ...desk(INBOX.send), dur: Math.min(8, t.type[1] - 2 - t.open)},
    {at: t.sent, ...desk(INBOX.send), dur: 1, click: true},
  ]),
  // P: into the message bar, Send, then aside to watch Mom answer
  {at: TL.browserP + 16, x: SX + 640, y: SY + 330, dur: 1},
  {at: TL.wa.type[0] - 2, ...desk(WA.field), dur: 12, click: true},
  {at: TL.wa.type[1] - 2, ...desk(WA.send), dur: 8},
  {at: TL.wa.sentAt, ...desk(WA.send), dur: 1, click: true},
  // aside onto the chat list, so it never sits on the conversation while Mom answers
  {at: TL.wa.sentAt + 22, x: SX + 330, y: SY + 330, dur: 16},
];
export const SHOWN_DESK: [number, number][] = [
  [TL.curIn, TL.curOut],
  [TL.browserP + 16, TL.outP],
];

// ---- M: the morning card and the phone
const STEPS: StepTimes = TL.stepStart.map((start, i) => ({start, done: TL.stepDone[i]}));
const PH_W = HANDSET_SIZE.w * PHONE9.s;
export const PH_X = PHONE9.cx - PH_W / 2;
/** The phone's top edge: rising in, then the camera follows the work down the screen (the bank's form ends in its
 *  button near the screen's foot), then it sinks away. */
export const phoneY = (f: number) => {
  const r = ease(f, TL.phoneIn, 22, EASE.camera);
  const down = ease(f, TL.bank.tileAt + 4, 40, EASE.camera);
  const o = ease(f, TL.outM, 14, EASE.accel);
  return lerp(12, -96, down) + 900 * (1 - r) + 900 * o + 5 * wave(f, 150);
};
export const cardX = (f: number) => lerp(CARD.x0, CARD.x1, ease(f, TL.phoneIn, 22, EASE.camera));

/** Diablo's touch on the phone, in screen pixels. */
export const WAYS_PHONE: Way[] = [
  {at: TL.bankAt + 4, x: 250, y: 610},
  {at: TL.bank.tileAt, ...BANK.tile, dur: 11, click: true},
  {at: TL.bank.amountAt, ...BANK.amount, dur: 9, click: true},
  {at: TL.bank.noteAt, ...BANK.note, dur: 7, click: true},
  {at: TL.bank.nextAt, ...BANK.next, dur: 8, click: true},
  {at: TL.toIgm + 12, x: 240, y: 700, dur: 1},
  {at: TL.igm.fieldAt, ...IGM.field, dur: 12, click: true},
  {at: TL.igm.type[1] - 8, ...IGM.send, dur: 8},
  {at: TL.igm.sentAt, ...IGM.send, dur: 1, click: true},
  {at: TL.toWolt + 14, x: 250, y: 560, dur: 1},
  {at: TL.wolt.fromAt, ...WOLT.from, dur: 11, click: true},
  {at: TL.wolt.sizeAt, ...WOLT.size(0), dur: 8, click: true},
  {at: TL.wolt.sendAt, ...WOLT.send, dur: 7, click: true},
  {at: TL.wolt.sendAt + 9, x: WOLT.send.x + 100, y: WOLT.send.y + 14, dur: 7},
];
export const SHOWN_PHONE: [number, number][] = [
  [TL.bankAt + 4, TL.toIgm - 2],
  [TL.toIgm + 12, TL.toWolt - 2],
  [TL.toWolt + 14, TL.stepDone[2]],
];
const shownA = (f: number, spans: [number, number][]) => Math.max(...spans.map(([a, b]) => ease(f, a, 6, EASE.enter) * (1 - ease(f, b, 6, EASE.exit))));
const tagA = (f: number, spans: [number, number][]) => Math.max(...spans.map(([a, b]) => ease(f, a + 4, 8, EASE.enter) * (1 - ease(f, b, 6, EASE.exit))));

/** An app on the phone's screen as the phone switches: the one before shrinks back and fades, the next opens over it. */
export const appLook = (f: number, from: number, to: number) => {
  const inK = from < 0 ? 1 : ease(f, from, 10, EASE.camera);
  const outK = to === Infinity ? 0 : ease(f, to, 8, EASE.exit);
  return {a: Math.min(from < 0 ? 1 : clamp01(inK * 1.6), 1 - outK), s: lerp(1.06, 1, inK) * lerp(1, 0.9, outK)};
};

/** The person's fingertip on the refund: down, a press, and up into a ring (v8's, at the card's size). */
const Fingertip: React.FC<{f: number; at: number; x: number; y: number; R: number}> = ({f, at, x, y, R}) => {
  const t = f - at;
  if (t < -4 || t > 16) return null;
  const down = ease(t, -4, 4, EASE.enter);
  const up = ease(t, 4, 7, EASE.exit);
  const a = down * (1 - up);
  const s = lerp(1.3, 1, down) * lerp(1, 1.12, up);
  const k = ease(t, 2, 14, EASE.enter);
  const ringR = lerp(R, R + 36, k);
  const ringA = t < 2 ? 0 : 1 - k;
  return (
    <>
      {ringA > 0.001 ? (
        <div style={{position: 'absolute', left: x - ringR, top: y - ringR, width: 2 * ringR, height: 2 * ringR, borderRadius: ringR, boxSizing: 'border-box', border: `2.5px solid rgba(255,255,255,${(0.8 * ringA).toFixed(3)})`, boxShadow: `0 0 0 1px rgba(40,12,22,${(0.22 * ringA).toFixed(3)})`}} />
      ) : null}
      {a > 0.001 ? (
        <div style={{position: 'absolute', left: x - R, top: y - R, width: 2 * R, height: 2 * R, borderRadius: R, boxSizing: 'border-box', background: `rgba(255,255,255,${(0.52 * a).toFixed(3)})`, border: `1.5px solid rgba(40,12,22,${(0.24 * a).toFixed(3)})`, boxShadow: `0 3px 10px rgba(40,12,22,${(0.2 * a).toFixed(3)})`, transform: `scale(${s.toFixed(4)})`}} />
      ) : null}
    </>
  );
};

// ---- The field: flat; a cool shade through the night, a warm one at dawn
const Field: React.FC<{f: number}> = ({f}) => {
  const night = ease(f, TL.nightIn, 24, EASE.linear) * (1 - ease(f, TL.sunrise - 4, 24, EASE.linear));
  const dawn = ease(f, TL.sunrise - 6, 14, EASE.enter) * (1 - ease(f, TL.sunrise + 40, 40, EASE.linear));
  return (
    <>
      <AbsoluteFill style={{background: FIELD}} />
      {night > 0.001 ? <AbsoluteFill style={{background: `rgba(52,44,96,${(0.2 * night).toFixed(3)})`}} /> : null}
      {dawn > 0.001 ? <AbsoluteFill style={{background: `radial-gradient(circle at 12% 0%, rgba(255,214,170,${(0.45 * dawn).toFixed(3)}) 0%, rgba(255,214,170,0) 62%)`}} /> : null}
    </>
  );
};

export const Film9: React.FC<Film9Props> = ({lang, mb = false}) => {
  setLang(lang);
  ensureFonts8();
  const {n, f} = filmTime9(useCurrentFrame(), mb);
  const T = COPY_9[lang];
  const T8 = COPY8_9[lang];
  const T9 = COPY9[lang];

  // ---- O, P, E: the bar
  const bar = barGeo(f);
  const bt = barText(f, T.ask1.full, T.ask2);
  const press = Math.max(bump(f, TL.send1, 6), bump(f, TL.send2, 6));

  // ---- T: the lockup
  const LT = lockupGeo(T.word, TITLE_CY);
  const tOut = ease(f, TL.outT, 14, EASE.exit);
  const g = ease(f, TL.tile, 16, EASE.camera);
  const showTitle = f >= TL.tile && f < TL.outT + 16;

  // ---- E: the lockup
  const LE = lockupGeo(T.word, END_CY);
  const ge = ease(f, TL.tileE, 16, EASE.camera);
  const showEnd = f >= TL.tileE;

  // ---- N, P: the browser
  const bN = rise(f, TL.browserN, TL.outN);
  const bP = rise(f, TL.browserP, TL.outP);
  // the cursor works inside the window, so it drifts with it
  const cur0 = cursorAt(f, WAYS_DESK);
  const dd = f < TL.cardIn ? bN.drift : bP.drift;
  const cur = {...cur0, y: cur0.y + dd, rippleY: cur0.rippleY + dd};
  const curA = shownA(f, SHOWN_DESK);

  // ---- M: the card, the phone, Diablo's touch
  const cardIn = ease(f, TL.cardIn, 16, EASE.enter);
  const cardOut = ease(f, TL.outM, 14, EASE.exit);
  const cX = cardX(f);
  const cY = CARD.y + 40 * (1 - cardIn) + 30 * cardOut;
  const cardA = cardIn * (1 - cardOut);
  const actW = serifW(T.ping.act, 28, 400) + 56;
  const tapX = cardX(TL.tap) + CARD.s * (CARD8.w - 28 - actW / 2);
  const tapY = CARD.y + CARD.s * (226 + 30);
  const phY = phoneY(f);
  const phoneOn = f >= TL.phoneIn - 1 && f < TL.outM + 16;
  const tS = cursorAt(f, WAYS_PHONE);
  const at = (p: {x: number; y: number}) => onScreen(PH_X, phY, PHONE9.s, p);
  const tP = at(tS);
  const tR = at({x: tS.rippleX, y: tS.rippleY});
  const touch: CursorState = {...tS, x: tP.x, y: tP.y, rippleX: tR.x, rippleY: tR.y};
  const bankL = appLook(f, -1, TL.toIgm);
  const igmL = appLook(f, TL.toIgm + 2, TL.toWolt);
  const woltL = appLook(f, TL.toWolt + 2, Infinity);

  return (
    <AbsoluteFill style={{background: FIELD, overflow: 'hidden'}}>
      <Field f={f} />

      {/* ---- O and P: the conversation */}
      {f < TL.tile ? (
        <>
          <PersonFromBar f={f} text={T.ask1.full} lift={TL.lift1} barCy={BAR.y0} out={TL.outO} />
          {f >= TL.dots1 ? (
            <DiabloBubble
              f={f}
              left={COL.x}
              top={BUB.diablo - 30 * ease(f, TL.outO + 3, 10, EASE.exit)}
              text={T9.reply1}
              morph={ease(f, TL.reply1, 14, EASE.linear)}
              pop={crit(f, TL.dots1, 12)}
              a={1 - ease(f, TL.outO + 3, 10, EASE.exit)}
            />
          ) : null}
        </>
      ) : null}
      {f >= TL.lift2 && f < TL.outP1 + 16 ? (
        <>
          <PersonFromBar f={f} text={T.ask2} lift={TL.lift2} barCy={BAR.y1} out={TL.outP1} />
          {f >= TL.dots2 ? (
            <AgentCard9
              f={f}
              left={COL.x}
              top={BUB.diablo - 30 * ease(f, TL.outP1 + 3, 10, EASE.exit)}
              name={T.agent.name}
              glyph={T.agent.glyph}
              lines={[T.agent.lines[0], T.agent.lines[1]]}
              ready={T.agent.ready}
              morph={ease(f, TL.agentIn, 16, EASE.linear)}
              readyAt={TL.agentIn + 14}
              pop={crit(f, TL.dots2, 12)}
              a={1 - ease(f, TL.outP1 + 3, 10, EASE.exit)}
            />
          ) : null}
        </>
      ) : null}
      {bar ? (
        <>
          <BarBody f={f} x={bar.x} cy={bar.cy} w={bar.w} h={bar.h} a={bar.a} s={bt} placeholder={T.placeholder} pad={BAR.pad} px={BAR.px} />
          <Tile cx={bar.btn.cx} cy={bar.btn.cy} d={bar.btn.d} r={bar.btn.r} bull={bar.btn.bull} arrow={bar.btn.arrow} press={press} opacity={bar.btn.a} />
        </>
      ) : null}

      {/* ---- T: the name */}
      {showTitle ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - tOut, transform: `translateY(${(-30 * tOut).toFixed(2)}px)`}}>
          <Tile cx={lerp(BTN_X, LT.tileCx, g)} cy={lerp(BAR.y1, LT.tileCy, g)} d={lerp(SEND.d, LOCK.tile, g)} r={lerp(SEND.d / 2, LOCK.r, g)} arrow={1 - clamp01(g / 0.3)} lift={0.6}>
            {f >= TL.draw ? (
              <DrawnMark
                height={lerp(SEND.d, LOCK.tile, g) * 0.66}
                draw={ease(f, TL.draw, 26, EASE.linear)}
                fill={ease(f, TL.fill, 10, EASE.enter)}
                style={{position: 'absolute', left: (lerp(SEND.d, LOCK.tile, g) * (1 - (0.66 * 312) / 445)) / 2, top: lerp(SEND.d, LOCK.tile, g) * 0.17}}
              />
            ) : null}
          </Tile>
          <Wordmark x={LT.wordX} cy={TITLE_CY} text={T.word} p={ease(f, TL.word, 16, EASE.linear)} />
          <Tagline f={f} cy={TITLE_CY + LOCK.tile / 2 + 96} text={T.tagline} at={TL.tagline} out={TL.outT + 30} />
        </div>
      ) : null}
      <IntroPill cx={960} cy={TITLE_CY - LOCK.tile / 2 - 72} text={T8.introducing} p={ease(f, TL.pill, 12, EASE.enter)} out={ease(f, TL.outT, 10, EASE.exit)} />

      {/* ---- N: the statement, the night's clock, the inbox */}
      <Statement f={f} lines={T9.st.n} x={ST.leftX} yMid={430} at={TL.stN} out={TL.outN} px={ST.px} maxW={ST.leftW} />
      <Clock9 f={f} x={ST.leftX} cy={640} />
      {bN.a > 0.001 ? (
        <BrowserWindow x={DESK.x} y={DESK.y} w={DESK.w} h={DESK.h} address="instagram.com/direct/inbox" lift={0.7} opacity={bN.a} transform={`translateY(${bN.dy.toFixed(2)}px)`}>
          <Inbox f={f} st={inboxAt(f)} T={T8.inbox} clock={inboxClock(f)} />
        </BrowserWindow>
      ) : null}

      {/* ---- M: the morning card, the statement, the phone */}
      {cardA > 0.001 ? (
        <div style={{position: 'absolute', left: cX, top: cY, width: CARD8.w, height: CARD8.h1, transform: `scale(${CARD.s})`, transformOrigin: '0 0'}}>
          <MorningCard f={f} x={0} y={0} T={T} T8={T8.card} tapAt={TL.tap} steps={STEPS} opacity={cardA} lift={0.6} tint={1} />
        </div>
      ) : null}
      <Statement f={f} lines={T9.st.m} x={ST.rightX} yMid={540} at={TL.stM} out={TL.stMOut} px={ST.px} maxW={ST.rightW} />
      <Fingertip f={f} at={TL.tap} x={tapX} y={tapY} R={32} />
      {phoneOn ? (
        <Handset style={{left: PH_X, top: phY, transform: `scale(${PHONE9.s})`, transformOrigin: '0 0'}}>
          {bankL.a > 0.001 ? (
            <div style={{position: 'absolute', inset: 0, opacity: bankL.a, transform: `scale(${bankL.s.toFixed(4)})`}}>
              <Birbank f={f} st={TL.bank} T={T8.bank} />
            </div>
          ) : null}
          {f >= TL.toIgm && igmL.a > 0.001 ? (
            <div style={{position: 'absolute', inset: 0, opacity: igmL.a, transform: `scale(${igmL.s.toFixed(4)})`, background: '#FFFFFF'}}>
              <IgPhone f={f} st={TL.igm} T={T8.igm} />
            </div>
          ) : null}
          {f >= TL.toWolt && woltL.a > 0.001 ? (
            <div style={{position: 'absolute', inset: 0, opacity: woltL.a, transform: `scale(${woltL.s.toFixed(4)})`, background: '#FFFFFF'}}>
              <Wolt f={f} st={TL.wolt} T={T8.wolt} />
            </div>
          ) : null}
        </Handset>
      ) : null}
      <DiabloTouch s={touch} a={shownA(f, SHOWN_PHONE)} tag={tagA(f, SHOWN_PHONE)} />

      {/* ---- P: the statement and WhatsApp at 20:00 */}
      <Statement f={f} lines={T9.st.p} x={ST.leftX} yMid={470} at={TL.stP} out={TL.outP} px={ST.px} maxW={ST.leftW} />
      {bP.a > 0.001 ? (
        <BrowserWindow x={DESK.x} y={DESK.y} w={DESK.w} h={DESK.h} address="web.whatsapp.com" lift={0.7} opacity={bP.a} transform={`translateY(${bP.dy.toFixed(2)}px)`}>
          <WhatsApp f={f} st={TL.wa} T={T8.wa} mom={{name: T.mom.name, reply: T.mom.reply, pic: 'flower'}} />
        </BrowserWindow>
      ) : null}
      <DiabloCursor s={cur} a={curA} tag={tagA(f, SHOWN_DESK)} frameW={W} />

      {/* ---- E: the lockup */}
      {showEnd ? (
        <>
          <Tile cx={lerp(BTN_X, LE.tileCx, ge)} cy={lerp(BAR.y0, LE.tileCy, ge)} d={lerp(SEND.d, LOCK.tile, ge)} r={lerp(SEND.d / 2, LOCK.r, ge)} arrow={1 - clamp01(ge / 0.3)} lift={0.6}>
            {f >= TL.tileE + 6 ? (
              <MarkFull
                height={lerp(SEND.d, LOCK.tile, ge) * 0.66}
                color={C.cream}
                eye={C.maroon}
                blink={bump(f, 1436, 8)}
                style={{
                  position: 'absolute',
                  left: (lerp(SEND.d, LOCK.tile, ge) * (1 - (0.66 * 312) / 445)) / 2,
                  top: lerp(SEND.d, LOCK.tile, ge) * 0.17,
                  opacity: ease(f, TL.tileE + 6, 8, EASE.enter),
                  transform: `scale(${lerp(0.8, 1, ease(f, TL.tileE + 6, 12, EASE.enter)).toFixed(4)})`,
                }}
              />
            ) : null}
          </Tile>
          <Wordmark x={LE.wordX} cy={END_CY} text={T.word} p={ease(f, TL.wordE, 16, EASE.linear)} />
          <Tagline f={f} cy={END_CY + LOCK.tile / 2 + 92} text={T.tagline} at={TL.taglineE} out={100000} />
          <CtaButton cx={960} cy={END_CY + LOCK.tile / 2 + 230} text={T.cta} p={ease(f, TL.ctaE, 14, EASE.enter)} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: W,
              top: END_CY + LOCK.tile / 2 + 330,
              textAlign: 'center',
              fontFamily: '"Newsreader", Georgia, serif',
              fontSize: 34,
              lineHeight: 1,
              color: C.muted,
              opacity: ease(f, TL.plansE, 14, EASE.enter),
              transform: `translateY(${(12 * (1 - ease(f, TL.plansE, 14, EASE.enter))).toFixed(2)}px)`,
              whiteSpace: 'pre',
            }}
          >
            {T.plans}
          </div>
        </>
      ) : null}

      <Grain f={n} amount={0.025} w={W} h={H} />
    </AbsoluteFill>
  );
};

/** Styleframes use these (unused names keep the imports honest for tsc). */
export const _unused = {SANS, rgba};

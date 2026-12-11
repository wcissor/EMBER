// The v8 film (script/beats8.md): its name, the ask, the shop's inbox through the night, the morning card and its three steps
// done in the apps, the reminder for Mom at 20:00, the day pulled back around the one bar, and the mark. The app
// moments keep the styleframes' timings (Frame8, Phone8, Mom8), shifted to their place in config.ts. No captions, no
// voice. `lang` sets the words. For motion blur it also renders as Diablo8MB (`mb`): each frame becomes as many instants
// inside a half-frame shutter as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../film/theme';
import {Grain} from '../film/Grain';
import {EASE, clamp01, ease, lerp, wave} from '../film/motion';
import {serifW} from '../film/metrics';
import {Copy, Lang, copy, setLang} from '../v7/copy';
import {SafeArea} from '../v6/ui';
import {Backdrop} from './backdrop';
import {BrowserWindow, WIN} from './browser';
import {DiabloCursor, Way, cursorAt} from './cursor';
import {ensureFonts8} from './fonts8';
import {COPY8} from './copy8';
import {CARD8, MorningCard, NEVER, StepTimes, stepRect} from './card8';
import {PHONE, PHONE_WIN, PhoneWindow} from './phone';
import {chipCheck} from './chip';
import {AgentCard, Bar, BigAsk, Bubble, ClockChip, Touch, bubbleRect, chipRect} from './convo';
import {End8} from './end8';
import {Intro8} from './intro8';
import {BAR, CARD_AT, CARD_IN, CLOCK, DESK, INTRO, PHONE_AT, SEND, TL, Turn} from './config';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';
import {INBOX, Inbox, InboxClock, InboxState} from './apps/inbox';
import {BANK, Birbank} from './apps/birbank';
import {IGM, IgPhone} from './apps/igphone';
import {WOLT, Wolt} from './apps/wolt';
import {WA, WhatsApp} from './apps/whatsapp';

export type Film8Props = {lang: Lang; safe?: boolean; mb?: boolean};

// ---- Motion blur: the film's time for each composition frame (as in v7)
const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES8 = instants;

/** The frame that opens on a hard cut (onto the bull). Its shutter opens at the cut. */
const CUT_FRAMES = new Set<number>([TL.bull]);

export const filmTime8 = (j: number, mb: boolean) => {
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
  return {n: lo, f: CUT_FRAMES.has(lo) ? lo + u * 0.5 * MB_SHUTTER : lo + (u - 0.5) * MB_SHUTTER};
};

// ---- Where the windows are drawn
/** Moved by (dx, dy), scaled by s about the window's centre, at opacity a; lift sets its shadow. */
type Place = {dx: number; dy: number; s: number; a: number; lift: number};
const tf = (p: Place) => `translate(${p.dx.toFixed(2)}px, ${p.dy.toFixed(2)}px) scale(${p.s.toFixed(4)})`;

/** A window whose centre is (nx, ny) opening out of the point (ox, oy) from s0 of its size, over 18 frames from `at`;
 *  from `close` it goes back into the point over 12 frames. */
export const outOfPoint = (f: number, at: number, close: number, s0: number, nx: number, ny: number, ox: number, oy: number): Place => {
  const shut = (d: number, dur: number, fn: (t: number) => number) => (close === NEVER ? 0 : ease(f, close + d, dur, fn));
  const p = ease(f, at, 18, EASE.camera) - shut(0, 12, EASE.camera);
  const a = ease(f, at, 8, EASE.linear) * (1 - shut(4, 8, EASE.linear));
  return {dx: lerp(ox - nx, 0, p), dy: lerp(oy - ny, 0, p), s: lerp(s0, 1, p), a, lift: 0.4 + 0.4 * p};
};

// the windows' centres where they work
export const DESK_C = {x: DESK.x + DESK.w / 2, y: DESK.y + DESK.h / 2};
export const PHONE_C = {x: PHONE_AT.x + PHONE_WIN.w / 2, y: PHONE_AT.y + PHONE_WIN.h / 2};
export const CARD_C = {x: CARD_AT.x + CARD8.w / 2, y: CARD_AT.y + CARD8.h1 / 2};

// ---- H: the day, as every window it used, around the one bar. The camera starts on WhatsApp at its working size
// and pulls back until each window sits in its slot (centre and scale in the frame).
type Slot = {x: number; y: number; s: number};
export const SLOT = {
  inbox: {x: 290, y: 250, s: 0.36},
  bank: {x: 580, y: 250, s: 0.31},
  igm: {x: 740, y: 250, s: 0.31},
  wolt: {x: 900, y: 250, s: 0.31},
  card: {x: 300, y: 650, s: 0.62},
  wa: {x: 690, y: 650, s: 0.44},
};
const K0 = 1 / SLOT.wa.s;
export const PULL = 34;

export const overview = (f: number, slot: Slot, c: {x: number; y: number}, i: number): Place => {
  const e = ease(f, TL.pull, PULL, EASE.camera);
  const k = lerp(K0, 1, e);
  const fx = lerp(DESK_C.x, SLOT.wa.x, e);
  const fy = lerp(DESK_C.y, SLOT.wa.y, e);
  const out = ease(f, TL.out, 10, EASE.exit);
  const bob = 3 * e * wave(f, 120, i * 0.19);
  const a = (slot === SLOT.wa ? 1 : ease(f, TL.pull + 2, 16, EASE.enter)) * (1 - out);
  return {
    dx: fx + (slot.x - SLOT.wa.x) * k - c.x,
    dy: fy + (slot.y - SLOT.wa.y) * k + bob - c.y,
    s: slot.s * k * (1 - 0.05 * out),
    a,
    lift: lerp(0.8, 0.45, e),
  };
};

// ---- B and C: the inbox
export const inboxAt = (f0: number): InboxState => {
  const f = Math.round(f0); // on whole frames: inside one frame's shutter the field never has two heights
  let t: Turn | null = null;
  for (const x of TL.turns) if (f >= x.open) t = x;
  if (!t) return {sel: -1, selAt: 0, typed: 0, sent: false, sentAt: 0};
  return {sel: t.row, selAt: t.open, typed: clamp01((f - t.type[0]) / (t.type[1] - t.type[0])), sent: f >= t.sent, sentAt: t.sent};
};

/** The clock the list's ages count from (the clock chip's time, in minutes after midnight), and when each answered
 *  row was answered: through the night "now" turns into hours, as the list would show it. */
const clockMin = (f: number) => {
  const t = CLOCK[TL.hours.filter((h) => Math.round(f) >= h).length];
  return Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
};
const ANSWERED: (number | undefined)[] = [];
for (const t of TL.turns) ANSWERED[t.row] = clockMin(t.sent);
export const inboxClock = (f: number): InboxClock => ({now: clockMin(f), answered: ANSWERED});

/** Out of the ask's bubble (Frame8), stepping back at TL.igOut; in the day's overview from TL.pull. */
export const inboxPlace = (f: number, T: Copy): Place => {
  if (f >= TL.pull) return overview(f, SLOT.inbox, DESK_C, 0);
  const b = bubbleRect(T.ask1.full);
  const p = outOfPoint(f, TL.igOff + 8, NEVER, 0.3, DESK_C.x, DESK_C.y, b.cx, b.cy);
  const out = ease(f, TL.igOut, 16, EASE.exit);
  return {...p, s: p.s * (1 - 0.06 * out), a: p.a * (1 - out), lift: p.lift * (1 - out)};
};

// ---- D to F: the morning card
export const STEPS: StepTimes = TL.stepStart.map((start, i) => ({start, done: TL.stepDone[i]}));

/** It rises in at the middle, moves to the left to make room for the phone, and goes before the second ask. */
export const cardAt = (f: number) => {
  const m = ease(f, TL.cardMove, 18, EASE.camera);
  const inA = ease(f, TL.cardIn, 14, EASE.enter);
  const out = ease(f, TL.cardOut, 12, EASE.exit);
  return {x: lerp(CARD_IN.x, CARD_AT.x, m), y: lerp(CARD_IN.y, CARD_AT.y, m) + 28 * (1 - inA) + 16 * out, a: inA * (1 - out)};
};

// ---- E: the phone windows, each out of its step on the card (Phone8)
export const stepPoint = (i: number) => {
  const r = stepRect(CARD_AT.x, CARD_AT.y, i);
  return {x: r.x + r.w * 0.62, y: r.y + r.h / 2};
};
export const phonePlace = (f: number, i: number, at: number, close: number, slot: Slot): Place => {
  if (f >= TL.pull) return overview(f, slot, PHONE_C, i + 1);
  const o = stepPoint(i);
  return outOfPoint(f, at, close, 0.24, PHONE_C.x, PHONE_C.y, o.x, o.y);
};

// ---- G: WhatsApp, out of the agent's chip (Mom8)
export const waPlace = (f: number, T: Copy): Place => {
  if (f >= TL.pull) return overview(f, SLOT.wa, DESK_C, 5);
  const c = chipRect(T);
  return outOfPoint(f, TL.momOff + 8, NEVER, 0.3, DESK_C.x, DESK_C.y, c.x + c.w / 2, c.y + c.h / 2);
};

// ---- Diablo's cursor, through the whole film
const SX = DESK.x + WIN.inset;
const SY = DESK.y + WIN.title;
const desk = (p: {x: number; y: number}) => ({x: SX + p.x, y: SY + p.y});
const scr = (p: {x: number; y: number}) => ({x: PHONE_AT.x + PHONE.bezel + p.x, y: PHONE_AT.y + PHONE.bezel + p.y});
const row = (i: number) => ({x: SX + 236, y: SY + INBOX.rowY(i)});
const statusAt = (i: number) => ({x: CARD_AT.x + CARD8.w - 28 - 15 + 6, y: CARD_AT.y + CARD8.rows[i] + 6});
const outOf = (i: number) => {
  const r = stepRect(CARD_AT.x, CARD_AT.y, i);
  return {x: r.x + r.w - 70, y: r.y + r.h / 2};
};

export const waysFor = (T: Copy): Way[] => {
  const b = bubbleRect(T.ask1.full);
  const chip = chipRect(T);
  const send = desk(INBOX.send);
  return [
    // B, C: out of the bubble; for each message, open it, wait on Send while the answer types, click
    {at: TL.igOff + 22, x: b.x - 6, y: b.cy},
    ...TL.turns.flatMap((t, i): Way[] => [
      {at: t.open, ...row(t.row), dur: i === 0 ? 12 : 9, click: true},
      {at: t.type[1] - 2, ...send, dur: Math.min(8, t.type[1] - 2 - t.open)},
      {at: t.sent, ...send, dur: 1, click: true},
    ]),
    // E: out of each step, through its app, and back to the step's status as it is done
    {at: TL.bankOff + 9, ...outOf(0), dur: 1},
    {at: TL.bank.tileAt, ...scr(BANK.tile), dur: 11, click: true},
    {at: TL.bank.amountAt, ...scr(BANK.amount), dur: 9, click: true},
    {at: TL.bank.noteAt, ...scr(BANK.note), dur: 7, click: true},
    {at: TL.bank.nextAt, ...scr(BANK.next), dur: 8, click: true},
    {at: TL.stepDone[0], ...statusAt(0), dur: 12},
    {at: TL.igmOpen + 10, ...outOf(1), dur: 10},
    {at: TL.igm.fieldAt, ...scr(IGM.field), dur: 12, click: true},
    {at: TL.igm.type[1] - 8, ...scr(IGM.send), dur: 8},
    {at: TL.igm.sentAt, ...scr(IGM.send), dur: 1, click: true},
    {at: TL.stepDone[1], ...statusAt(1), dur: 12},
    {at: TL.woltOff + 18, ...outOf(2), dur: 10},
    {at: TL.wolt.fromAt, ...scr(WOLT.from), dur: 11, click: true},
    {at: TL.wolt.sizeAt, ...scr(WOLT.size(0)), dur: 8, click: true},
    {at: TL.wolt.sendAt, ...scr(WOLT.send), dur: 7, click: true},
    // off the button's middle, so its spinner shows
    {at: TL.wolt.sendAt + 9, x: scr(WOLT.send).x + 120, y: scr(WOLT.send).y + 14, dur: 7},
    {at: TL.stepDone[2], ...statusAt(2), dur: 12},
    // G: out of the chip, a click in the message bar, Send, then to rest on the chip's check
    {at: TL.momOff + 16, x: chip.x - 6, y: chip.y + chip.h / 2, dur: 1},
    {at: TL.momOff + 34, ...desk(WA.field), dur: 12, click: true},
    {at: TL.momOff + 46, ...desk(WA.send), dur: 8},
    {at: TL.wa.sentAt, ...desk(WA.send), dur: 1, click: true},
    {at: TL.momOff + 100, ...chipCheck(chip.x, chip.y, T.agent.name), dur: 16},
    // H: it waits by the bar, then moves onto its button and presses it: the bar gathers into the button
    {at: TL.waitAt, x: BAR.x + BAR.w - 110, y: BAR.y + 36, dur: 20},
    {at: TL.press - 1, x: SEND.x + 4, y: SEND.y + 6, dur: 10},
    {at: TL.press, x: SEND.x + 4, y: SEND.y + 6, dur: 1, click: true},
  ];
};

/** When the cursor is on screen: through the inbox, through the apps, through the evening. */
export const SHOWN: [number, number][] = [
  [TL.igOff + 20, TL.curOut],
  [TL.bankOff + 14, TL.curOut2],
  [TL.momOff + 20, TL.curOut3],
];

// ---- The light of the hour: over the page and under the glass, so the screens stay lit
const Light: React.FC<{f: number}> = ({f}) => {
  const night = ease(f, TL.nightIn, 24, EASE.linear) * (1 - ease(f, TL.sunrise - 4, 24, EASE.linear));
  const dawn = ease(f, TL.sunrise - 6, 14, EASE.enter) * (1 - ease(f, TL.cardIn + 30, 40, EASE.linear));
  const eve = ease(f, TL.eveningIn, 24, EASE.linear) * (1 - ease(f, TL.pull + 10, 30, EASE.linear));
  const n = (v: number) => v.toFixed(3);
  return (
    <>
      {night > 0.001 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 0%, rgba(150,168,230,${n(0.22 * night)}) 0%, rgba(150,168,230,0) 55%), rgba(36,22,50,${n(0.36 * night)})`,
          }}
        />
      ) : null}
      {dawn > 0.001 ? <AbsoluteFill style={{background: `radial-gradient(circle at 20% 6%, rgba(255,196,128,${n(0.42 * dawn)}) 0%, rgba(255,196,128,0) 60%)`}} /> : null}
      {eve > 0.001 ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 88% 10%, rgba(240,150,70,${n(0.32 * eve)}) 0%, rgba(240,150,70,0) 58%), rgba(214,120,50,${n(0.1 * eve)})`,
          }}
        />
      ) : null}
    </>
  );
};

export const Film8: React.FC<Film8Props> = ({lang, safe = false, mb = false}) => {
  setLang(lang);
  ensureFonts8();
  const {n, f} = filmTime8(useCurrentFrame(), mb);
  const T = copy();
  const T8 = COPY8[lang];

  if (f >= TL.bull) {
    return (
      <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
        <End8 f={f} />
        <Grain f={n} amount={0.03} />
        {safe ? <SafeArea /> : null}
      </AbsoluteFill>
    );
  }

  const ib = inboxPlace(f, T);
  const bank = phonePlace(f, 0, TL.bankOff + 4, TL.bankClose, SLOT.bank);
  const igm = phonePlace(f, 1, TL.igmOpen, TL.igmClose, SLOT.igm);
  const wolt = phonePlace(f, 2, TL.woltOff + 4, TL.woltClose, SLOT.wolt);
  const wa = waPlace(f, T);
  const live = cardAt(f);
  const cardView = f >= TL.pull ? overview(f, SLOT.card, CARD_C, 4) : null;
  const actW = serifW(T.ping.act, 28, 400) + 56;

  const cur = cursorAt(f, waysFor(T));
  const curA = Math.max(...SHOWN.map(([a, b]) => ease(f, a, 6, EASE.enter) * (1 - ease(f, b, 6, EASE.exit))));
  // G: resting on the chip's check, just over the browser, the tag would lie on its toolbar: it fades while the cursor
  // rests, and comes back as the cursor moves to the bar
  const rest = ease(f, TL.momOff + 102, 8, EASE.exit) * (1 - ease(f, TL.waitAt, 8, EASE.enter));
  const tagA = (1 - rest) * Math.max(...SHOWN.map(([a, b]) => ease(f, a + 4, 8, EASE.enter) * (1 - ease(f, b, 6, EASE.exit))));

  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <Backdrop f={f} />
      <Light f={f} />
      {/* O: the film's name, before the ask */}
      {f < INTRO ? <Intro8 f={f} lang={lang} /> : null}
      {/* the asks, risen out of the bar */}
      <Bubble f={f} text={T.ask1.full} from={TL.lift} out={TL.bubbleOut} />
      {f >= TL.lift2 ? <Bubble f={f} text={T.ask2} from={TL.lift2} out={TL.fold - 4} /> : null}
      <ClockChip f={f} />
      {/* B, C: the shop's inbox */}
      {ib.a > 0.001 ? (
        <BrowserWindow x={DESK.x} y={DESK.y} w={DESK.w} h={DESK.h} address="instagram.com/direct/inbox" lift={ib.lift} opacity={ib.a} transform={tf(ib)}>
          <Inbox f={f} st={inboxAt(f)} T={T8.inbox} clock={inboxClock(f)} />
        </BrowserWindow>
      ) : null}
      {/* D to F: the morning card; in H, in its slot */}
      {cardView ? (
        cardView.a > 0.001 ? (
          <div style={{position: 'absolute', inset: 0, transform: tf(cardView), transformOrigin: `${CARD_C.x}px ${CARD_C.y}px`}}>
            <MorningCard f={f} x={CARD_AT.x} y={CARD_AT.y} T={T} T8={T8.card} tapAt={TL.tap} steps={STEPS} opacity={cardView.a} lift={cardView.lift} />
          </div>
        ) : null
      ) : live.a > 0.001 ? (
        <MorningCard f={f} x={live.x} y={live.y} T={T} T8={T8.card} tapAt={TL.tap} steps={STEPS} opacity={live.a} />
      ) : null}
      {/* the conversation's bar (under the phones, so the last one closes over it as it comes back) */}
      <Bar f={f} T={T} />
      {/* E: the bank, the chat with the customer, the courier */}
      {bank.a > 0.001 ? (
        <PhoneWindow x={PHONE_AT.x} y={PHONE_AT.y} lift={bank.lift} opacity={bank.a} transform={tf(bank)}>
          <Birbank f={f} st={TL.bank} T={T8.bank} />
        </PhoneWindow>
      ) : null}
      {igm.a > 0.001 ? (
        <PhoneWindow x={PHONE_AT.x} y={PHONE_AT.y} lift={igm.lift} opacity={igm.a} transform={tf(igm)}>
          <IgPhone f={f} st={TL.igm} T={T8.igm} />
        </PhoneWindow>
      ) : null}
      {wolt.a > 0.001 ? (
        <PhoneWindow x={PHONE_AT.x} y={PHONE_AT.y} lift={wolt.lift} opacity={wolt.a} transform={tf(wolt)}>
          <Wolt f={f} st={TL.wolt} T={T8.wolt} />
        </PhoneWindow>
      ) : null}
      {/* F, G: the agent's card, folding into its chip */}
      <AgentCard f={f} T={T} chipDone={ease(f, TL.wa.sentAt + 2, 8, EASE.enter)} chipA={1 - ease(f, TL.pull, 10, EASE.exit)} />
      {/* G: Mom, in WhatsApp */}
      {wa.a > 0.001 ? (
        <BrowserWindow x={DESK.x} y={DESK.y} w={DESK.w} h={DESK.h} address="web.whatsapp.com" lift={wa.lift} opacity={wa.a} transform={tf(wa)}>
          <WhatsApp f={f} st={TL.wa} T={T8.wa} mom={{name: T.mom.name, reply: T.mom.reply, pic: 'flower'}} />
        </BrowserWindow>
      ) : null}
      {/* the first ask, typing large */}
      <BigAsk f={f} T={T} />
      {/* D: the person's tap on the refund */}
      <Touch f={f} x={CARD_IN.x + CARD8.w - 28 - actW / 2} y={CARD_IN.y + 226 + 30} />
      <DiabloCursor s={cur} a={curA} tag={tagA} />
      <Grain f={n} amount={0.03} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

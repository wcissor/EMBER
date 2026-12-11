// Styleframes for the phone apps of v8 (script/beats8.md, scene E): Diablo's morning card on the left with the step
// it is doing, and the app's phone-shaped glass window opening out of that step on the right. Diablo's cursor comes
// out of the step, works the app fast, and comes back to the card as the step is done.
// - Diablo8Bank-<lang>: the refund, in the bank app: Transfer, the amount, the comment, Continue, the receipt.
// - Diablo8Wolt-<lang>: the pickup, in the courier app: the customer's address, Small, Send, the tracking.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../film/theme';
import {Grain} from '../film/Grain';
import {EASE, ease, lerp} from '../film/motion';
import {Lang, copy, setLang} from '../v7/copy';
import {Backdrop} from './backdrop';
import {DiabloCursor, Way, cursorAt} from './cursor';
import {ensureFonts8} from './fonts8';
import {COPY8} from './copy8';
import {CARD8, MorningCard, NEVER, StepTimes, stepRect} from './card8';
import {PHONE, PHONE_WIN, PhoneWindow} from './phone';
import {BANK, Birbank, BankState} from './apps/birbank';
import {WOLT, Wolt, WoltState} from './apps/wolt';

export type Phone8Props = {lang: Lang};
export const PHONE8_DURATION = 120;

// the card on the left, the phone on the right
const CARD = {x: 40, y: Math.round((1080 - CARD8.h1) / 2)};
const WIN = {x: 584, y: 61};
const OPEN = 4; // the window opens out of the step over 18 frames
/** A point on the phone's screen, in the frame. */
const scr = (p: {x: number; y: number}) => ({x: WIN.x + PHONE.bezel + p.x, y: WIN.y + PHONE.bezel + p.y});

/** The scene around an app: the card, the window opening out of step `step`, the cursor along `ways`. */
const PhoneMoment: React.FC<{
  f: number;
  lang: Lang;
  step: number;
  steps: StepTimes;
  ways: Way[];
  children: React.ReactNode;
}> = ({f, lang, step, steps, ways, children}) => {
  const T = copy();
  const row = stepRect(CARD.x, CARD.y, step);
  const open = ease(f, OPEN, 18, EASE.camera);
  const wcx = WIN.x + PHONE_WIN.w / 2;
  const wcy = WIN.y + PHONE_WIN.h / 2;
  const s = lerp(0.24, 1, open);
  const dx = lerp(row.x + row.w * 0.62 - wcx, 0, open);
  const dy = lerp(row.y + row.h / 2 - wcy, 0, open);
  const winA = ease(f, OPEN, 8, EASE.linear);
  const cur = cursorAt(f, ways);
  const curA = ease(f, ways[0].at - 4, 6, EASE.enter);
  const tagA = ease(f, ways[0].at, 8, EASE.enter);
  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <Backdrop f={f} />
      <MorningCard f={f} x={CARD.x} y={CARD.y} T={T} T8={COPY8[lang].card} tapAt={-100} steps={steps} />
      <PhoneWindow
        x={WIN.x}
        y={WIN.y}
        lift={0.4 + 0.4 * open}
        opacity={winA}
        transform={`translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${s.toFixed(4)})`}
      >
        {children}
      </PhoneWindow>
      <DiabloCursor s={cur} a={curA} tag={tagA} />
      <Grain f={f} amount={0.03} />
    </AbsoluteFill>
  );
};

/** Where the cursor waits by a step's status on the card. */
const statusAt = (i: number) => ({x: CARD.x + CARD8.w - 28 - 15 + 6, y: CARD.y + CARD8.rows[i] + 6});
/** Where the cursor comes out of a step. */
const outOf = (i: number) => {
  const r = stepRect(CARD.x, CARD.y, i);
  return {x: r.x + r.w - 70, y: r.y + r.h / 2};
};

// ---- the refund in the bank app
const BANK_ST: BankState = {tileAt: 30, amountAt: 48, noteAt: 58, nextAt: 78, doneAt: 84};
const BANK_STEPS: StepTimes = [
  {start: -100, done: 100},
  {start: NEVER, done: NEVER},
  {start: NEVER, done: NEVER},
];
const BANK_WAYS: Way[] = [
  {at: 18, ...outOf(0)},
  {at: BANK_ST.tileAt, ...scr(BANK.tile), dur: 11, click: true},
  {at: BANK_ST.amountAt, ...scr(BANK.amount), dur: 9, click: true},
  {at: BANK_ST.noteAt, ...scr(BANK.note), dur: 7, click: true},
  {at: BANK_ST.nextAt, ...scr(BANK.next), dur: 8, click: true},
  {at: 100, ...statusAt(0), dur: 12},
];

export const Bank8: React.FC<Phone8Props> = ({lang}) => {
  setLang(lang);
  ensureFonts8();
  const f = useCurrentFrame();
  return (
    <PhoneMoment f={f} lang={lang} step={0} steps={BANK_STEPS} ways={BANK_WAYS}>
      <Birbank f={f} st={BANK_ST} T={COPY8[lang].bank} />
    </PhoneMoment>
  );
};

// ---- the pickup in the courier app
const WOLT_ST: WoltState = {fromAt: 30, sizeAt: 40, sendAt: 49, doneAt: 57};
const WOLT_STEPS: StepTimes = [
  {start: -100, done: -90},
  {start: -80, done: -70},
  {start: -60, done: 90},
];
const WOLT_WAYS: Way[] = [
  {at: 18, ...outOf(2)},
  {at: WOLT_ST.fromAt, ...scr(WOLT.from), dur: 11, click: true},
  {at: WOLT_ST.sizeAt, ...scr(WOLT.size(0)), dur: 8, click: true},
  {at: WOLT_ST.sendAt, ...scr(WOLT.send), dur: 7, click: true},
  {at: WOLT_ST.sendAt + 9, x: scr(WOLT.send).x + 120, y: scr(WOLT.send).y + 14, dur: 7}, // off the spinner, as in the film
  {at: 90, ...statusAt(2), dur: 12},
];

export const Wolt8: React.FC<Phone8Props> = ({lang}) => {
  setLang(lang);
  ensureFonts8();
  const f = useCurrentFrame();
  return (
    <PhoneMoment f={f} lang={lang} step={2} steps={WOLT_STEPS} ways={WOLT_WAYS}>
      <Wolt f={f} st={WOLT_ST} T={COPY8[lang].wolt} />
    </PhoneMoment>
  );
};

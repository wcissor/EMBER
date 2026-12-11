// A styleframe for v8 (script/beats8.md, scene B): the ask has just been sent, a glass window opens out of its bubble
// on the app Diablo works in, and Diablo's cursor comes out of the bubble and works through it fast: it opens a
// message, the reply types, it sends, and it moves on to the next. The app's screen is a plain placeholder until the
// owner's real recordings arrive. 150 frames (5 s).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, rgba} from '../film/theme';
import {Grain} from '../film/Grain';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {ensureFonts5} from '../v5/fonts';
import {Lang, copy, setLang} from '../v7/copy';
import {Backdrop} from './backdrop';
import {GlassPane, GlassWindow, WIN} from './glass';
import {DiabloCursor, Way, cursorAt} from './cursor';
import {SCR, ScreenSlot, ScreenState} from './screen';

export type Frame8Props = {lang: Lang};
export const FRAME8_DURATION = 150;

// the conversation: the sent ask at the top right, the bar at the bottom
const BUB = {font: 30, padX: 26, h: 64, right: 1000, top: 92};
const BAR = {x: 110, y: 924, w: 860, h: 80};
// the window Diablo works in
const W = {x: 70, y: 196, w: 940, h: 660};
const OPEN = 8; // the window opens out of the bubble, over 18 frames

// where the screen's points land in the frame
const SX = W.x + WIN.inset;
const SY = W.y + WIN.title;
const row = (i: number) => ({x: SX + 150, y: SY + SCR.rowY(i)});
const field = {x: SX + SCR.field.x + 210, y: SY + SCR.field.y + SCR.field.h / 2};
const send = {x: SX + SCR.send.x, y: SY + SCR.send.y};

const screenAt = (f: number): ScreenState => {
  const label = 'Placeholder: real Instagram inbox';
  const sel = f < 40 ? -1 : f < 88 ? 0 : f < 130 ? 1 : 2;
  let typed = 0;
  if (f >= 54 && f < 76) typed = clamp01((f - 54) / 16);
  if (f >= 101 && f < 118) typed = clamp01((f - 101) / 12);
  if (f >= 76 && f < 88) return {sel, typed: 0, sent: 1, sentAt: 76, label};
  if (f >= 118 && f < 130) return {sel, typed: 0, sent: 1, sentAt: 118, label};
  return {sel, typed, sent: 0, sentAt: 0, label};
};

export const Frame8: React.FC<Frame8Props> = ({lang}) => {
  setLang(lang);
  ensureFonts5();
  const f = useCurrentFrame();
  const T = copy();

  const ask = T.ask1.full;
  const bw = serifW(ask, BUB.font, 400) + 2 * BUB.padX;
  const bx = BUB.right - bw;
  const by = BUB.top;

  // the window grows out of the bubble: from its centre at a third of its size to its place
  const open = ease(f, OPEN, 18, EASE.camera);
  const wcx = W.x + W.w / 2;
  const wcy = W.y + W.h / 2;
  const s = lerp(0.3, 1, open);
  const dx = lerp(bx + bw / 2 - wcx, 0, open);
  const dy = lerp(by + BUB.h / 2 - wcy, 0, open);
  const winA = ease(f, OPEN, 8, EASE.linear);

  const ways: Way[] = [
    {at: 22, x: bx - 6, y: by + BUB.h / 2},
    {at: 40, ...row(0), dur: 10, click: true},
    {at: 52, ...field, dur: 8, click: true},
    {at: 76, ...send, dur: 7, click: true},
    {at: 88, ...row(1), dur: 9, click: true},
    {at: 99, ...field, dur: 8, click: true},
    {at: 118, ...send, dur: 6, click: true},
    {at: 130, ...row(2), dur: 9, click: true},
  ];
  const cur = cursorAt(f, ways);
  const curA = ease(f, 20, 6, EASE.enter);
  const tagA = ease(f, 24, 8, EASE.enter);

  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <Backdrop f={f} />
      {/* the sent ask */}
      <GlassPane x={bx} y={by} w={bw} h={BUB.h} r={BUB.h / 2} tint={0.62} frost={14} lift={0.1}>
        <div style={{position: 'absolute', left: BUB.padX, top: 0, height: BUB.h, display: 'flex', alignItems: 'center'}}>
          <span style={{fontFamily: FONT.serif, fontWeight: 400, fontSize: BUB.font, lineHeight: 1, color: C.maroon, whiteSpace: 'nowrap'}}>{ask}</span>
        </div>
      </GlassPane>
      {/* the bar, waiting */}
      <GlassPane x={BAR.x} y={BAR.y} w={BAR.w} h={BAR.h} r={BAR.h / 2} tint={0.6} frost={16} lift={0.15}>
        <div style={{position: 'absolute', left: 34, top: 0, height: BAR.h, display: 'flex', alignItems: 'center'}}>
          <span style={{fontFamily: FONT.serif, fontWeight: 400, fontSize: 32, lineHeight: 1, color: rgba(C.muted, 0.85), whiteSpace: 'nowrap'}}>{T.placeholder}</span>
        </div>
        <div style={{position: 'absolute', right: 12, top: (BAR.h - 56) / 2, width: 56, height: 56, borderRadius: 28, background: rgba(C.maroon, 0.9)}} />
      </GlassPane>
      {/* the window Diablo works in */}
      <GlassWindow
        x={W.x}
        y={W.y}
        w={W.w}
        h={W.h}
        address="instagram.com/direct/inbox"
        lift={0.4 + 0.4 * open}
        opacity={winA}
        transform={`translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${s.toFixed(4)})`}
      >
        <ScreenSlot f={f} st={screenAt(f)} />
      </GlassWindow>
      <DiabloCursor s={cur} a={curA} tag={tagA} />
      <Grain f={f} amount={0.03} />
    </AbsoluteFill>
  );
};

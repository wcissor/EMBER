// A styleframe for v8 (script/beats8.md, scene B): the ask has just been sent, a glass window opens out of its bubble
// on the shop's inbox, and Diablo's cursor comes out of the bubble and works through it fast, faster each time: it
// opens a conversation, the answer types, send, and on to the next, until the night's new messages are answered. The
// inbox is drawn for the film in the app's desktop layout (apps/inbox.tsx). 150 frames (5 s).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, rgba} from '../film/theme';
import {Grain} from '../film/Grain';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Lang, copy, setLang} from '../v7/copy';
import {Backdrop} from './backdrop';
import {DESK} from './config';
import {GlassPane} from './glass';
import {BrowserWindow, WIN} from './browser';
import {DiabloCursor, Way, cursorAt} from './cursor';
import {ensureFonts8} from './fonts8';
import {COPY8} from './copy8';
import {INBOX, Inbox, InboxState} from './apps/inbox';

export type Frame8Props = {lang: Lang};
export const FRAME8_DURATION = 150;

// the conversation: the sent ask at the top right, the bar at the bottom
const BUB = {font: 30, padX: 26, h: 64, right: 1000, top: 92};
const BAR = {x: 110, y: 924, w: 860, h: 80};
// the window Diablo works in
const W = DESK; // the window Diablo works in, as in the film
const OPEN = 8; // the window opens out of the bubble, over 18 frames

// where the screen's points land in the frame
const SX = W.x + WIN.inset;
const SY = W.y + WIN.title;
const row = (i: number) => ({x: SX + 236, y: SY + INBOX.rowY(i)});
const send = {x: SX + INBOX.send.x, y: SY + INBOX.send.y};

// the night's three new messages, answered one after another, each faster than the last: the frame the conversation
// opens (the field is ready at once), the frames the answer types, the frame Send is clicked
const TURNS = [
  {open: 40, type: [44, 62], sent: 66},
  {open: 78, type: [81, 93], sent: 98},
  {open: 108, type: [110, 118], sent: 121},
];

const inboxAt = (f0: number): InboxState => {
  const f = Math.round(f0); // on whole frames, as in the film
  let i = -1;
  TURNS.forEach((t, k) => {
    if (f >= t.open) i = k;
  });
  if (i < 0) return {sel: -1, selAt: 0, typed: 0, sent: false, sentAt: 0};
  const t = TURNS[i];
  return {sel: i, selAt: t.open, typed: clamp01((f - t.type[0]) / (t.type[1] - t.type[0])), sent: f >= t.sent, sentAt: t.sent};
};

export const Frame8: React.FC<Frame8Props> = ({lang}) => {
  setLang(lang);
  ensureFonts8();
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

  // out of the bubble; then for each message: open it, wait on the send button while the answer types, click
  const ways: Way[] = [
    {at: 22, x: bx - 6, y: by + BUB.h / 2},
    ...TURNS.flatMap((t, i): Way[] => [
      {at: t.open, ...row(i), dur: i === 0 ? 12 : 9, click: true},
      {at: t.type[1] - 2, ...send, dur: 8},
      {at: t.sent, ...send, dur: 1, click: true},
    ]),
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
      <BrowserWindow
        x={W.x}
        y={W.y}
        w={W.w}
        h={W.h}
        address="instagram.com/direct/inbox"
        lift={0.4 + 0.4 * open}
        opacity={winA}
        transform={`translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${s.toFixed(4)})`}
      >
        <Inbox f={f} st={inboxAt(f)} T={COPY8[lang].inbox} />
      </BrowserWindow>
      <DiabloCursor s={cur} a={curA} tag={tagA} />
      <Grain f={f} amount={0.03} />
    </AbsoluteFill>
  );
};

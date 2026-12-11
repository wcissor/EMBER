// A styleframe for v8 (script/beats8.md, scene G): 20:00. The agent the person made in the afternoon ("Mom's pills")
// sits at the top as a glass chip with its time; a glass window opens out of it on the owner's messaging app in the
// browser, with the chat with Mom open. Diablo's cursor comes out of the chip, types the reminder and sends it; its
// ticks turn blue, Mom is typing, and her answer comes. The chip's check fills when the reminder has gone. The app is
// drawn for the film in the app's desktop layout (apps/whatsapp.tsx). 150 frames (5 s).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, rgba} from '../film/theme';
import {Grain} from '../film/Grain';
import {EASE, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Lang, copy, setLang} from '../v7/copy';
import {G7} from '../v7/glyphs';
import {Backdrop} from './backdrop';
import {GlassPane, GlassWindow, WIN} from './glass';
import {DiabloCursor, Way, cursorAt} from './cursor';
import {ensureFonts8} from './fonts8';
import {COPY8} from './copy8';
import {WA, WaState, WhatsApp} from './apps/whatsapp';

export type Mom8Props = {lang: Lang};
export const MOM8_DURATION = 150;

// the agent's chip at the top right, the bar at the bottom, the window between (as in the Instagram styleframe)
const CHIP = {h: 64, right: 1000, top: 92, font: 30};
const BAR = {x: 110, y: 924, w: 860, h: 80};
const W = {x: 40, y: 182, w: 1000, h: 716};
const OPEN = 8; // the window opens out of the chip, over 18 frames
const SX = W.x + WIN.inset;
const SY = W.y + WIN.title;

/** The reminder types from 36 to 60 and is sent at 64; read at 80; Mom types from 88 and answers at 110. */
const ST: WaState = {type: [36, 60], sentAt: 64, readAt: 80, typing: [88, 108], replyAt: 110};

export const Mom8: React.FC<Mom8Props> = ({lang}) => {
  setLang(lang);
  ensureFonts8();
  const f = useCurrentFrame();
  const T = copy();
  const T8 = COPY8[lang].wa;

  // the chip: the agent's glyph, its name, its time, and a check once the reminder has gone
  const name = T.agent.name;
  const nameW = serifW(name, CHIP.font, 400);
  const cw = 14 + 40 + 14 + nameW + 18 + 5 * 24 * 0.6 + 16 + 30 + 16;
  const cx = CHIP.right - cw;
  const cy = CHIP.top;
  const done = ease(f, ST.sentAt + 2, 8, EASE.enter);

  // the window grows out of the chip: from its centre at a third of its size to its place
  const open = ease(f, OPEN, 18, EASE.camera);
  const s = lerp(0.3, 1, open);
  const dx = lerp(cx + cw / 2 - (W.x + W.w / 2), 0, open);
  const dy = lerp(cy + CHIP.h / 2 - (W.y + W.h / 2), 0, open);
  const winA = ease(f, OPEN, 8, EASE.linear);

  // out of the chip, a click in the message bar, then over to the send button to wait while the reminder types (as
  // in the Instagram styleframe), send; then back to rest on the chip's check
  const field = {x: SX + WA.field.x, y: SY + WA.field.y};
  const send = {x: SX + WA.send.x, y: SY + WA.send.y};
  const ways: Way[] = [
    {at: 22, x: cx - 6, y: cy + CHIP.h / 2},
    {at: 34, ...field, dur: 12, click: true},
    {at: 46, ...send, dur: 8},
    {at: ST.sentAt, ...send, dur: 1, click: true},
    {at: 100, x: cx + cw - 16 - 15 + 6, y: cy + CHIP.h / 2 + 6, dur: 16},
  ];
  const cur = cursorAt(f, ways);
  const curA = ease(f, 20, 6, EASE.enter);
  const tagA = ease(f, 24, 8, EASE.enter);

  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <Backdrop f={f} />
      {/* the agent's chip */}
      <GlassPane x={cx} y={cy} w={cw} h={CHIP.h} r={CHIP.h / 2} tint={0.62} frost={14} lift={0.1}>
        <div style={{position: 'absolute', left: 12, top: 12, width: 40, height: 40, borderRadius: 20, background: rgba(C.maroon, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <G7 name={T.agent.glyph} size={22} />
        </div>
        <div style={{position: 'absolute', left: 68, top: 0, height: CHIP.h, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: FONT.serif, fontWeight: 400, fontSize: CHIP.font, lineHeight: 1, color: C.maroon}}>{name}</span>
          <span style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.muted}}>{T.evening}</span>
        </div>
        <div style={{position: 'absolute', right: 16, top: (CHIP.h - 30) / 2, width: 30, height: 30}}>
          <div style={{position: 'absolute', inset: 3, borderRadius: 12, border: `2px solid ${rgba(C.maroon, 0.16)}`, opacity: 1 - done}} />
          {done > 0 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 15,
                background: C.maroon,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${lerp(0.5, 1, done).toFixed(4)})`,
                opacity: done,
              }}
            >
              <G7 name="check" size={20} color={C.cream} stroke={2.6} />
            </div>
          ) : null}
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
        address="web.whatsapp.com"
        lift={0.4 + 0.4 * open}
        opacity={winA}
        transform={`translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${s.toFixed(4)})`}
      >
        <WhatsApp f={f} st={ST} T={T8} mom={{name: T.mom.name, reply: T.mom.reply, pic: 'flower'}} />
      </GlassWindow>
      <DiabloCursor s={cur} a={curA} tag={tagA} />
      <Grain f={f} amount={0.03} />
    </AbsoluteFill>
  );
};

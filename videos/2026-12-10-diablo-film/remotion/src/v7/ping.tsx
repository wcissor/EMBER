// Scene D: it messages first. A hard cut on the bar to the maroon field (the world outside the app, as in v6): the
// notification drops in, says what it found and asks; one tap on "Book it", and the page opens out of the button,
// back into the thread, where the booking is already running.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TL} from './config';
import {copy, perLang} from './copy';
import {C, FIELD_BG, FONT, TYPE, rgba} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Box} from '../v6/ui';
import {AppIcon, Clip} from './thread';

const CARD = {x: 540, y: 480, w: 900, h: 296, r: 44};
const L = CARD.x - CARD.w / 2;
const T0 = CARD.y - CARD.h / 2;
const BTN_H = 64;
const BTN_Y = 232; // card space
const btnW = (s: string) => serifW(s, 30, 500, -0.02) + 64;

/** The two buttons, right-aligned in the card: [later] [book]. Screen rectangles. */
const buttons = perLang((T) => {
  const bw = btnW(T.ping.book);
  const lw = btnW(T.ping.later);
  const right = L + CARD.w - 36;
  const book = {x: right - bw / 2, y: T0 + BTN_Y, w: bw};
  const later = {x: right - bw - 16 - lw / 2, y: T0 + BTN_Y, w: lw};
  return {book, later};
});

/** The card's slow push toward the reader while it waits for the answer. */
const pushAt = (f: number) => 1 + 0.025 * ease(f, TL.ping, TL.tap - TL.ping, EASE.linear);
/** The tap on "Book it" presses it in a little. */
const pressAt = (f: number) => bump(f, TL.tap, 8);

/** The page opening out of "Book it": from the button as it is on screen when the page starts to open (pushed with
 *  the card, pressed in) to past the frame's edges, fast at first like an app opening, then settling. */
export const irisClip = (f: number): Clip => {
  const {book} = buttons();
  const k = pushAt(TL.iris);
  const s = k * (1 - 0.08 * pressAt(TL.iris));
  const x0 = CARD.x + (book.x - CARD.x) * k;
  const y0 = CARD.y + (book.y - CARD.y) * k;
  const e = ease(f, TL.iris, TL.page - TL.iris, EASE.enter);
  return {x: lerp(x0, 540, e), y: lerp(y0, 540, e), hw: lerp((book.w / 2) * s, 600, e), hh: lerp((BTN_H / 2) * s, 600, e), r: lerp((BTN_H / 2) * s, 60, e)};
};

const txt = (size: number, color: string): React.CSSProperties => ({fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: 1, letterSpacing: '-0.02em', color, whiteSpace: 'pre'});

export const Ping: React.FC<{f: number}> = ({f}) => {
  if (f < TL.ping || f >= TL.page) return null;
  const T = copy();
  const B = buttons();
  const drop = ease(f, TL.ping, 14, EASE.settle);
  const a = ease(f, TL.ping, 5, EASE.linear);
  const press = pressAt(f);
  const ring = ease(f, TL.tap, 12, EASE.enter);
  const push = pushAt(f);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: C.maroon}} />
      <AbsoluteFill style={{background: FIELD_BG, opacity: ease(f, TL.ping + 1, 12, EASE.linear)}} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${CARD.x}px ${CARD.y}px`}}>
        <div style={{position: 'absolute', left: L, top: T0 - 90 * (1 - drop), width: CARD.w, height: CARD.h, opacity: a}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: CARD.r, background: rgba(C.cream, 0.1), border: `1.5px solid ${rgba(C.cream, 0.3)}`}} />
          <div style={{position: 'absolute', left: 36, top: 34}}>
            <AppIcon size={64} />
          </div>
          <div style={{position: 'absolute', left: 120, top: 49, height: 34, display: 'flex', alignItems: 'center', ...txt(32, C.cream)}}>{T.ping.app}</div>
          <div style={{position: 'absolute', right: 40, top: 54, ...TYPE.tag, fontSize: 24, color: C.pink}}>{T.ping.when}</div>
          <div style={{position: 'absolute', left: 36, top: 126, height: 52, display: 'flex', alignItems: 'center', ...txt(48, C.cream)}}>{T.ping.text}</div>
        </div>
        {/* the buttons, in screen space (the page opens out of "Book it") */}
        <div style={{position: 'absolute', inset: 0, opacity: a, transform: `translateY(${-90 * (1 - drop)}px)`}}>
          <Box x={B.later.x} y={B.later.y} w={B.later.w} h={BTN_H} style={{borderRadius: BTN_H / 2, border: `1.5px solid ${rgba(C.cream, 0.45)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={txt(30, C.cream)}>{T.ping.later}</span>
          </Box>
          <Box x={B.book.x} y={B.book.y} w={B.book.w} h={BTN_H} style={{borderRadius: BTN_H / 2, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.08 * press})`}}>
            <span style={txt(30, C.maroon)}>{T.ping.book}</span>
          </Box>
          {f >= TL.tap ? <Box x={B.book.x} y={B.book.y} w={B.book.w} h={BTN_H} style={{borderRadius: BTN_H / 2, border: `2px solid ${C.cream}`, transform: `scale(${1 + 0.45 * ring})`, opacity: 0.6 * (1 - ring)}} /> : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

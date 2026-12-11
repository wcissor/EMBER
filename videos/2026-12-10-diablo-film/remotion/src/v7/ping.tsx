// Scene D: it messages first. A hard cut on the bar to the maroon field (the world outside the app, as in v6): the
// message drops in at 07:30 with the night's news and the one thing that needs the person; one tap on the refund, and
// the page opens out of the button, back into the thread, where the team is already carrying it out.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TL} from './config';
import {copy, perLang} from './copy';
import {C, FIELD_BG, FONT, TYPE, rgba} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Box} from '../v6/ui';
import {AppIcon, Clip} from './thread';

const CARD = {x: 540, y: 480, w: 900, h: 364, r: 44};
const L = CARD.x - CARD.w / 2;
const T0 = CARD.y - CARD.h / 2;
const MSG_PX = 48;
const MSG_Y = [152, 212]; // card space, each line's centre
const BTN_H = 64;
const BTN_Y = 296; // card space
const btnW = (s: string) => serifW(s, 30, 500, -0.02) + 64;

/** The two buttons, right-aligned in the card: [later] [act]. Screen rectangles. */
const buttons = perLang((T) => {
  const aw = btnW(T.ping.act);
  const lw = btnW(T.ping.later);
  const right = L + CARD.w - 36;
  const act = {x: right - aw / 2, y: T0 + BTN_Y, w: aw};
  const later = {x: right - aw - 16 - lw / 2, y: T0 + BTN_Y, w: lw};
  return {act, later};
});

/** The card's slow push toward the reader while it waits for the answer. */
const pushAt = (f: number) => 1 + 0.025 * ease(f, TL.ping, TL.tap - TL.ping, EASE.linear);
/** The card drops in from above as the field opens. */
const dropY = (f: number) => -90 * (1 - ease(f, TL.ping, 14, EASE.settle));
/** The card's screen rectangle (dropping in, leaning toward the reader): what the motion-blur floors follow
 *  (scripts/cues7.mjs). */
export const cardRect = (f: number) => {
  const push = pushAt(f);
  const sx = (x: number) => CARD.x + (x - CARD.x) * push;
  const sy = (y: number) => CARD.y + (y - CARD.y) * push;
  const top = T0 + dropY(f);
  return {l: sx(L), t: sy(top), r: sx(L + CARD.w), b: sy(top + CARD.h)};
};
/** The tap on the button presses it in a little. */
const pressAt = (f: number) => bump(f, TL.tap, 8);

/** The page opening out of the button: from the button as it is on screen when the page starts to open (pushed with
 *  the card, pressed in) to past the frame's edges, fast at first like an app opening, then settling. */
export const irisClip = (f: number): Clip => {
  const {act} = buttons();
  const k = pushAt(TL.iris);
  const s = k * (1 - 0.08 * pressAt(TL.iris));
  const x0 = CARD.x + (act.x - CARD.x) * k;
  const y0 = CARD.y + (act.y - CARD.y) * k;
  const e = ease(f, TL.iris, TL.page - TL.iris, EASE.enter);
  return {x: lerp(x0, 540, e), y: lerp(y0, 540, e), hw: lerp((act.w / 2) * s, 600, e), hh: lerp((BTN_H / 2) * s, 600, e), r: lerp((BTN_H / 2) * s, 60, e)};
};

const txt = (size: number, color: string): React.CSSProperties => ({fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: 1, letterSpacing: '-0.02em', color, whiteSpace: 'pre'});

export const Ping: React.FC<{f: number}> = ({f}) => {
  if (f < TL.ping || f >= TL.page) return null;
  const T = copy();
  const B = buttons();
  const a = ease(f, TL.ping, 5, EASE.linear);
  const press = pressAt(f);
  const ring = ease(f, TL.tap, 12, EASE.enter);
  const push = pushAt(f);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: C.maroon}} />
      <AbsoluteFill style={{background: FIELD_BG, opacity: ease(f, TL.ping + 1, 12, EASE.linear)}} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${CARD.x}px ${CARD.y}px`}}>
        <div style={{position: 'absolute', left: L, top: T0 + dropY(f), width: CARD.w, height: CARD.h, opacity: a}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: CARD.r, background: rgba(C.cream, 0.1), border: `1.5px solid ${rgba(C.cream, 0.3)}`}} />
          <div style={{position: 'absolute', left: 36, top: 34}}>
            <AppIcon size={64} />
          </div>
          <div style={{position: 'absolute', left: 120, top: 49, height: 34, display: 'flex', alignItems: 'center', ...txt(32, C.cream)}}>{T.ping.app}</div>
          <div style={{position: 'absolute', right: 40, top: 54, ...TYPE.tag, fontSize: 24, color: C.pink}}>{T.ping.when}</div>
          {T.ping.lines.map((line, i) => (
            <div key={i} style={{position: 'absolute', left: 36, top: MSG_Y[i] - 26, height: 52, display: 'flex', alignItems: 'center', ...txt(MSG_PX, C.cream)}}>
              {line}
            </div>
          ))}
        </div>
        {/* the buttons, in screen space (the page opens out of the second) */}
        <div style={{position: 'absolute', inset: 0, opacity: a, transform: `translateY(${dropY(f)}px)`}}>
          <Box x={B.later.x} y={B.later.y} w={B.later.w} h={BTN_H} style={{borderRadius: BTN_H / 2, border: `1.5px solid ${rgba(C.cream, 0.45)}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <span style={txt(30, C.cream)}>{T.ping.later}</span>
          </Box>
          <Box x={B.act.x} y={B.act.y} w={B.act.w} h={BTN_H} style={{borderRadius: BTN_H / 2, background: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.08 * press})`}}>
            <span style={txt(30, C.maroon)}>{T.ping.act}</span>
          </Box>
          {f >= TL.tap ? <Box x={B.act.x} y={B.act.y} w={B.act.w} h={BTN_H} style={{borderRadius: BTN_H / 2, border: `2px solid ${C.cream}`, transform: `scale(${1 + 0.45 * ring})`, opacity: 0.6 * (1 - ring)}} /> : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

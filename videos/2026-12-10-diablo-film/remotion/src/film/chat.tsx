// Scene K: the system is live. The dive lands on the maroon field; the patient's question from scene G arrives as a
// pill and becomes the first message of a WhatsApp conversation while a glass phone card grows around it. The replies
// arrive and the conversation steps up the way a real chat does. Its content fades out (714–721) before the card
// collapses into a white circle (scene L's first topic, from 720) as the field gives way to the page, so the morph
// draws one shape, never the messages over it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHAT, TL} from './config';
import {C, FIELD_BG, FONT, rgba} from './theme';
import {EASE, ease, lerp} from './motion';
import {Box, FieldShape} from './ui';
import {Glyph} from './Glyph';
import {serifW} from './metrics';
import {TOPIC_LAYOUT} from './geom';

export const PHONE = {x: 540, y: 500, w: 560, h: 760, r: 52};
const B = {font: 26, line: 34, padX: 22, padY: 15, gap: 12, inset: 26};
const INPUT = {h: 60, bottom: 24};
const STACK_BOTTOM = PHONE.h - INPUT.bottom - INPUT.h - 26; // card-local y of the newest message's bottom edge
const PILL_K = 1.3; // the arriving pill is the first message drawn 1.3 times larger
const PATIENT_BG = '#F3D5D7';
const LEFT = PHONE.x - PHONE.w / 2;
const TOP = PHONE.y - PHONE.h / 2;

const MSG = CHAT.messages.map((m) => {
  const lines = m.text.split('\n');
  const w = Math.max(...lines.map((l) => serifW(l, B.font))) + 2 * B.padX;
  const h = lines.length * B.line + 2 * B.padY;
  return {...m, lines, w, h};
});

/** How far each message has arrived (0 → 1); the first is the pill's landing. */
const arrived = (f: number, i: number) => (i === 0 ? ease(f, TL.phone, 15, EASE.settle) : ease(f, TL.messages[i], 12, EASE.settle));

/** A message's centre in card space at frame f: the newest sits on the stack's bottom, older ones step up. */
const slot = (f: number, i: number) => {
  let bottom = STACK_BOTTOM;
  for (let j = i + 1; j < MSG.length; j++) bottom -= (MSG[j].h + B.gap) * arrived(f, j);
  const m = MSG[i];
  const x = m.from === 'patient' ? PHONE.w - B.inset - m.w / 2 : B.inset + m.w / 2;
  return {x, y: bottom - m.h / 2};
};

const Bubble: React.FC<{i: number; x: number; y: number; scale?: number; round?: number; style?: React.CSSProperties}> = ({i, x, y, scale = 1, round = 0, style}) => {
  const m = MSG[i];
  const patient = m.from === 'patient';
  const r = lerp(22, m.h / 2, round);
  const tail = lerp(6, m.h / 2, round);
  return (
    <Box
      x={x}
      y={y}
      w={m.w}
      h={m.h}
      style={{
        background: patient ? PATIENT_BG : C.cream,
        borderRadius: patient ? `${r}px ${r}px ${tail}px ${r}px` : `${r}px ${r}px ${r}px ${tail}px`,
        padding: `${B.padY}px ${B.padX}px`,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      {m.lines.map((l, k) => (
        <div key={k} style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: B.font, lineHeight: `${B.line}px`, color: C.maroon, whiteSpace: 'pre'}}>
          {l}
        </div>
      ))}
    </Box>
  );
};

/** The page opening out of the first topic's circle (radius; 0 before it opens). */
const pageIris = (f: number) => (f < TL.blob + 8 ? 0 : lerp(TOPIC_LAYOUT[0].d / 2 - 1, 1060, ease(f, TL.blob + 8, 12, EASE.camera)));

/** The page's opening as a shape for the captions and the truth tag: page colours inside it until it has covered the
 * whole frame (its radius passes the farthest corner, 875 px from the first topic's centre, by about 736.5; fieldAt in
 * Film.tsx turns to the page at 738). */
export const pageDisc = (f: number): FieldShape | null => {
  if (f < TL.blob + 8 || f >= TL.blob + 18) return null;
  const r = pageIris(f);
  return {x: TOPIC_LAYOUT[0].x, y: TOPIC_LAYOUT[0].y, half: r, r, ground: 0};
};

export const SceneK: React.FC<{f: number}> = ({f}) => {
  if (f < TL.field || f >= TL.blob + 21) return null;
  const depth = ease(f, TL.field + 1, 12, EASE.linear);
  // the pill
  const pillIn = ease(f, TL.chatPill, 10, EASE.enter);
  const t0 = arrived(f, 0);
  // the card: from the pill's rectangle to the phone, then (blob) into the first topic's circle
  const blob = ease(f, TL.blob - 2, 12, EASE.camera);
  const clear = ease(f, TL.blob - 6, 7, EASE.camera); // the conversation fades before the card changes shape
  const content = Math.min(ease(f, TL.phone + 7, 10, EASE.enter), 1 - clear);
  const push = lerp(1 + 0.03 * ease(f, TL.phone, 75, EASE.linear), 1, blob);
  const pill = {w: MSG[0].w * PILL_K, h: MSG[0].h * PILL_K};
  const topic = TOPIC_LAYOUT[0];
  let cw = lerp(pill.w, PHONE.w, t0);
  let ch = lerp(pill.h, PHONE.h, t0);
  let cx = 540;
  let cy = lerp(470, PHONE.y, t0);
  let cr = lerp(pill.h / 2, PHONE.r, t0);
  cw = lerp(cw, topic.d, blob);
  ch = lerp(ch, topic.d, blob);
  cx = lerp(cx, topic.x, blob);
  cy = lerp(cy, topic.y, blob);
  cr = lerp(cr, topic.d / 2, blob);
  const glass = ease(f, TL.phone, 4, EASE.linear);
  // the white disc that fills the circle, and the page opening out from the circle's edge (no crossfade)
  const disc = ease(f, TL.blob + 6, 8, EASE.settle);
  const iris = pageIris(f);
  const fieldMask = iris > 0 ? `radial-gradient(circle at ${topic.x}px ${topic.y}px, transparent ${iris}px, black ${iris + 1.5}px)` : undefined;
  // the first message: from the pill (centre of the frame) to its slot in the card
  const s0 = slot(f, 0);
  const b0x = lerp(540, LEFT + s0.x, t0);
  const b0y = lerp(470, TOP + s0.y, t0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{maskImage: fieldMask, WebkitMaskImage: fieldMask}}>
        <AbsoluteFill style={{background: C.maroon}} />
        <AbsoluteFill style={{background: FIELD_BG, opacity: depth}} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${PHONE.x}px ${PHONE.y}px`}}>
        {/* the glass card */}
        <Box
          x={cx}
          y={cy}
          w={cw}
          h={ch}
          style={{
            borderRadius: cr,
            background: rgba(C.cream, 0.09),
            border: `1.5px solid ${rgba(C.cream, 0.3)}`,
            opacity: glass,
          }}
        />
        {disc > 0 ? <Box x={cx} y={cy} w={topic.d * disc} h={topic.d * disc} style={{borderRadius: topic.d, background: C.card}} /> : null}
        {/* the card's header, messages and input, in card space */}
        <div style={{position: 'absolute', left: LEFT, top: TOP, width: PHONE.w, height: PHONE.h, opacity: content, filter: clear > 0 && clear < 1 ? `blur(${3 * clear}px)` : undefined}}>
          <div style={{position: 'absolute', left: B.inset, top: 32, width: 52, height: 52, borderRadius: 26, background: rgba(C.cream, 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Glyph name="chat" size={26} color={C.cream} stroke={1.8} />
          </div>
          <div style={{position: 'absolute', left: B.inset + 68, top: 30, fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: '32px', color: C.cream, whiteSpace: 'pre'}}>{CHAT.title}</div>
          <div style={{position: 'absolute', left: B.inset + 68, top: 66, fontFamily: FONT.mono, fontWeight: 500, fontSize: 22, lineHeight: '24px', color: C.pink, whiteSpace: 'pre'}}>{CHAT.channel}</div>
          <div style={{position: 'absolute', left: B.inset, right: B.inset, top: 112, height: 1.5, background: rgba(C.cream, 0.16)}} />
          <div
            style={{
              position: 'absolute',
              left: B.inset,
              right: B.inset,
              bottom: INPUT.bottom,
              height: INPUT.h,
              borderRadius: INPUT.h / 2,
              border: `1.5px solid ${rgba(C.cream, 0.3)}`,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 18px',
            }}
          >
            <Glyph name="plus" size={24} color={rgba(C.cream, 0.6)} stroke={1.8} />
            <Glyph name="send" size={24} color={rgba(C.cream, 0.6)} stroke={1.8} />
          </div>
          {/* A new message rises from the input bar with the conversation, a gap below the one before it (never over
              it), the way a chat scrolls; the list is clipped at the input bar's top edge. */}
          <div style={{position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, clipPath: `inset(114px 0 ${INPUT.bottom + INPUT.h}px 0)`}}>
            {MSG.map((m, i) => {
              if (i === 0) return null;
              const a = arrived(f, i);
              if (a <= 0) return null;
              const s = slot(f, i);
              return <Bubble key={i} i={i} x={s.x} y={s.y + (1 - a) * (m.h + B.gap)} style={{opacity: ease(f, TL.messages[i], 4, EASE.linear)}} />;
            })}
          </div>
        </div>
        {/* the first message, which arrived as the pill */}
        <div style={{opacity: pillIn * (1 - clear), filter: pillIn < 1 ? `blur(${(1 - pillIn) * 6}px)` : clear > 0 && clear < 1 ? `blur(${3 * clear}px)` : undefined}}>
          <Bubble i={0} x={b0x} y={b0y} scale={lerp(PILL_K, 1, t0) * (0.9 + 0.1 * pillIn)} round={1 - t0} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

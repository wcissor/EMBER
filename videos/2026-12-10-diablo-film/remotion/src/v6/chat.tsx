// Scenes K and O: WhatsApp on the maroon field (v4's chat, the design the film is built round).
// K: the dive lands on the field; the patient's question arrives as a pill and becomes the first message while a glass
// card grows round it; the replies arrive and the conversation steps up the way a real chat does. Its content fades
// before the card collapses into a white circle (scene L's first topic) as the page opens out of it.
// O: after the change, the same chat answers the question it could not before: "Are you open on Saturday?"
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PHONE, TL, TOPIC_LAYOUT} from './config';
import {Msg, copy, perLang} from './copy';
import {C, FIELD_BG, FONT, rgba} from '../film/theme';
import {EASE, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Glyph} from '../film/Glyph';
import {Box, FieldShape, disc} from './ui';

const B = {font: 26, line: 34, padX: 22, padY: 15, gap: 12, inset: 26};
const INPUT = {h: 60, bottom: 24};
const STACK_BOTTOM = PHONE.h - INPUT.bottom - INPUT.h - 26; // card-local y of the newest message's bottom edge
const PILL_K = 1.3; // the arriving pill is the first message drawn 1.3 times larger
const PATIENT_BG = '#F3D5D7';
const LEFT = PHONE.x - PHONE.w / 2;
const TOP = PHONE.y - PHONE.h / 2;

type Laid = Msg & {lines: string[]; w: number; h: number};
const lay = (msgs: Msg[]): Laid[] =>
  msgs.map((m) => {
    const lines = m.text.split('\n');
    const w = Math.max(...lines.map((l) => serifW(l, B.font))) + 2 * B.padX;
    const h = lines.length * B.line + 2 * B.padY;
    return {...m, lines, w, h};
  });
const chatK = perLang((T) => lay(T.chat.messages));
const chatO = perLang((T) => lay(T.saturday));

/** How far each message has arrived (0 → 1); the first is the pill's landing as the card grows. */
const arrivedAt = (f: number, i: number, phone: number, at: number[]) => (i === 0 ? ease(f, phone, 15, EASE.settle) : ease(f, at[i], 12, EASE.settle));

/** A message's centre in card space at frame f: the newest sits on the stack's bottom, older ones step up. */
const slotAt = (f: number, i: number, M: Laid[], phone: number, at: number[]) => {
  let bottom = STACK_BOTTOM;
  for (let j = i + 1; j < M.length; j++) bottom -= (M[j].h + B.gap) * arrivedAt(f, j, phone, at);
  const m = M[i];
  const x = m.from === 'patient' ? PHONE.w - B.inset - m.w / 2 : B.inset + m.w / 2;
  return {x, y: bottom - m.h / 2};
};

const Bubble: React.FC<{m: Laid; x: number; y: number; scale?: number; round?: number; style?: React.CSSProperties}> = ({m, x, y, scale = 1, round = 0, style}) => {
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

/** The card's header, its messages and its input, in card space. */
const CardContent: React.FC<{f: number; M: Laid[]; phone: number; at: number[]; content: number; clear: number}> = ({f, M, phone, at, content, clear}) => {
  const T = copy();
  return (
    <div style={{position: 'absolute', left: LEFT, top: TOP, width: PHONE.w, height: PHONE.h, opacity: content, filter: clear > 0 && clear < 1 ? `blur(${3 * clear}px)` : undefined}}>
      <div style={{position: 'absolute', left: B.inset, top: 32, width: 52, height: 52, borderRadius: 26, background: rgba(C.cream, 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Glyph name="chat" size={26} color={C.cream} stroke={1.8} />
      </div>
      <div style={{position: 'absolute', left: B.inset + 68, top: 30, fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: '32px', color: C.cream, whiteSpace: 'pre'}}>{T.chat.title}</div>
      <div style={{position: 'absolute', left: B.inset + 68, top: 66, fontFamily: FONT.mono, fontWeight: 500, fontSize: 22, lineHeight: '24px', color: C.pink, whiteSpace: 'pre'}}>{T.chat.channel}</div>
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
      {/* A new message rises from the input bar with the conversation (never over the one before it); the list is
          clipped at the input bar's top edge. */}
      <div style={{position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.h, clipPath: `inset(114px 0 ${INPUT.bottom + INPUT.h}px 0)`}}>
        {M.map((m, i) => {
          if (i === 0) return null;
          const a = arrivedAt(f, i, phone, at);
          if (a <= 0) return null;
          const s = slotAt(f, i, M, phone, at);
          return <Bubble key={i} m={m} x={s.x} y={s.y + (1 - a) * (m.h + B.gap)} style={{opacity: ease(f, at[i], 4, EASE.linear)}} />;
        })}
      </div>
    </div>
  );
};

/** The field: maroon, its gentle depth fading in from the frame after `from`. */
const Field: React.FC<{f: number; from: number; mask?: string}> = ({f, from, mask}) => (
  <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask}}>
    <AbsoluteFill style={{background: C.maroon}} />
    <AbsoluteFill style={{background: FIELD_BG, opacity: ease(f, from + 1, 12, EASE.linear)}} />
  </AbsoluteFill>
);

// ---- K
/** The page opening out of the first topic's circle (radius; 0 before it opens). */
const pageIris = (f: number) => (f < TL.blob + 8 ? 0 : lerp(TOPIC_LAYOUT[0].d / 2 - 1, 1060, ease(f, TL.blob + 8, 12, EASE.camera)));

/** The page's opening as a shape for the tag and the step word (page colours inside it until it covers the frame). */
export const pageDisc = (f: number): FieldShape | null => {
  if (f < TL.blob + 8 || f >= TL.blob + 18) return null;
  return disc(TOPIC_LAYOUT[0].x, TOPIC_LAYOUT[0].y, pageIris(f), 0);
};

export const SceneK: React.FC<{f: number}> = ({f}) => {
  if (f < TL.field || f >= TL.blob + 21) return null;
  const M = chatK();
  const at = TL.messages;
  const pillIn = ease(f, TL.chatPill, 10, EASE.enter);
  const t0 = arrivedAt(f, 0, TL.phone, at);
  const blob = ease(f, TL.blob - 2, 12, EASE.camera);
  const clear = ease(f, TL.blob - 6, 7, EASE.camera); // the conversation fades before the card changes shape
  const content = Math.min(ease(f, TL.phone + 7, 10, EASE.enter), 1 - clear);
  const push = lerp(1 + 0.03 * ease(f, TL.phone, 75, EASE.linear), 1, blob);
  const pill = {w: M[0].w * PILL_K, h: M[0].h * PILL_K};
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
  const whiteDisc = ease(f, TL.blob + 6, 8, EASE.settle);
  const iris = pageIris(f);
  const fieldMask = iris > 0 ? `radial-gradient(circle at ${topic.x}px ${topic.y}px, transparent ${iris}px, black ${iris + 1.5}px)` : undefined;
  const s0 = slotAt(f, 0, M, TL.phone, at);
  const b0x = lerp(540, LEFT + s0.x, t0);
  const b0y = lerp(470, TOP + s0.y, t0);
  return (
    <AbsoluteFill>
      <Field f={f} from={TL.field} mask={fieldMask} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${PHONE.x}px ${PHONE.y}px`}}>
        <Box x={cx} y={cy} w={cw} h={ch} style={{borderRadius: cr, background: rgba(C.cream, 0.09), border: `1.5px solid ${rgba(C.cream, 0.3)}`, opacity: glass}} />
        {whiteDisc > 0 ? <Box x={cx} y={cy} w={topic.d * whiteDisc} h={topic.d * whiteDisc} style={{borderRadius: topic.d, background: C.card}} /> : null}
        <CardContent f={f} M={M} phone={TL.phone} at={at} content={content} clear={clear} />
        <div style={{opacity: pillIn * (1 - clear), filter: pillIn < 1 ? `blur(${(1 - pillIn) * 6}px)` : clear > 0 && clear < 1 ? `blur(${3 * clear}px)` : undefined}}>
          <Bubble m={M[0]} x={b0x} y={b0y} scale={lerp(PILL_K, 1, t0) * (0.9 + 0.1 * pillIn)} round={1 - t0} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- O
/** Scene O's slow push about the card's centre (scene P starts its morph from the pushed card). */
export const pushO = (f: number) => 1 + 0.03 * ease(f, TL.phone2, TL.bar3 - TL.phone2, EASE.linear);

export const SceneO: React.FC<{f: number}> = ({f}) => {
  if (f < TL.field2 || f >= TL.bar3) return null;
  const M = chatO();
  const at = [TL.phone2, TL.reply2];
  const pillIn = ease(f, TL.pill2, 10, EASE.enter);
  const t0 = arrivedAt(f, 0, TL.phone2, at);
  const clear = ease(f, TL.bar3 - 8, 7, EASE.camera);
  const content = Math.min(ease(f, TL.phone2 + 7, 10, EASE.enter), 1 - clear);
  const push = pushO(f);
  const pill = {w: M[0].w * PILL_K, h: M[0].h * PILL_K};
  const cw = lerp(pill.w, PHONE.w, t0);
  const ch = lerp(pill.h, PHONE.h, t0);
  const cy = lerp(470, PHONE.y, t0);
  const cr = lerp(pill.h / 2, PHONE.r, t0);
  const glass = ease(f, TL.phone2, 4, EASE.linear);
  const s0 = slotAt(f, 0, M, TL.phone2, at);
  const b0x = lerp(540, LEFT + s0.x, t0);
  const b0y = lerp(470, TOP + s0.y, t0);
  return (
    <AbsoluteFill>
      <Field f={f} from={TL.field2} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: `${PHONE.x}px ${PHONE.y}px`}}>
        <Box x={540} y={cy} w={cw} h={ch} style={{borderRadius: cr, background: rgba(C.cream, 0.09), border: `1.5px solid ${rgba(C.cream, 0.3)}`, opacity: glass}} />
        <CardContent f={f} M={M} phone={TL.phone2} at={at} content={content} clear={clear} />
        <div style={{opacity: pillIn * (1 - clear), filter: pillIn < 1 ? `blur(${(1 - pillIn) * 6}px)` : clear > 0 && clear < 1 ? `blur(${3 * clear}px)` : undefined}}>
          <Bubble m={M[0]} x={b0x} y={b0y} scale={lerp(PILL_K, 1, t0) * (0.9 + 0.1 * pillIn)} round={1 - t0} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

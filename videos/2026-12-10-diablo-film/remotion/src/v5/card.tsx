// One glass card carries the middle of the film. First the tests: four cases, each turning until it passes, then a
// check (no numbers, no counters). Then the card grows into the phone (the design of the earlier chat scene): the
// patient asks, the agent answers, the last reply is spoken. Then the phone steps up while the change is typed below
// it, dims while it is tested, and shows the change working: the next patient asks about Saturday.
// The tests stand on the gold ground (white glass, maroon type); the card turns to cream glass as the maroon opens
// behind it for the chat.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {EASE, bump, clamp01, crit, ease, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';
import {Glass, dissolve, reveal, skin} from './aura';
import {CheckMark, Spinner} from './ring';
import type {Timeline} from './timing';
import type {Copy, Msg} from './copy';

const TEST = {y: 520, w: 600, h: 470, r: 44};
const PHONE = {y: 520, w: 560, h: 700, r: 52};
export const PHONE_UP = {y: 398, w: 560, h: 600, r: 52};
const ROW = {first: 140, step: 86, ring: 44, text: 32};
const B = {font: 28, line: 36, padX: 22, padY: 14, gap: 12, inset: 26};
const INPUT = {h: 60, bottom: 24};
const HEAD = 112;
const PATIENT_BG = '#F3D5D7';

type Bub = Msg & {lines: string[]; w: number; h: number};
const bubbles = (msgs: Msg[]): Bub[] =>
  msgs.map((m) => {
    const lines = m.text.split('\n');
    return {...m, lines, w: Math.max(...lines.map((l) => serifW(l, B.font))) + 2 * B.padX, h: lines.length * B.line + 2 * B.padY};
  });

const Bubble: React.FC<{m: Bub; x: number; y: number; style?: React.CSSProperties}> = ({m, x, y, style}) => {
  const patient = m.from === 'patient';
  return (
    <div
      style={{
        position: 'absolute',
        left: x - m.w / 2,
        top: y - m.h / 2,
        width: m.w,
        height: m.h,
        boxSizing: 'border-box',
        padding: `${B.padY}px ${B.padX}px`,
        background: patient ? PATIENT_BG : C.cream,
        borderRadius: patient ? '22px 22px 6px 22px' : '22px 22px 22px 6px',
        ...style,
      }}
    >
      {m.lines.map((l, k) => (
        <div key={k} style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: B.font, lineHeight: `${B.line}px`, color: C.maroon, whiteSpace: 'pre'}}>
          {l}
        </div>
      ))}
    </div>
  );
};

/** One test: its name and a ring that turns until the case passes, then fills with a check. */
const TestRow: React.FC<{f: number; i: number; name: string; at: number; check: number}> = ({f, i, name, at, check}) => {
  const r = reveal(f, at, 16, 14, 6, 1);
  if (r.t <= 0) return null;
  const sk = skin(0);
  const pop = crit(f, check, 12);
  const y = ROW.first + i * ROW.step;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: TEST.w, height: TEST.h, ...r.style}}>
      <div style={{position: 'absolute', left: 40, top: y - ROW.ring / 2, width: ROW.ring, height: ROW.ring}}>
        <Spinner f={f} d={ROW.ring} color={sk.text} track={sk.track} stroke={2.5} phase={i * 70} opacity={1 - clamp01(pop * 3)} />
        {pop > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: ROW.ring,
              height: ROW.ring,
              borderRadius: ROW.ring / 2,
              background: sk.solid,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: clamp01(pop * 2.5),
              transform: `scale(${lerp(0.55, 1, pop)})`,
            }}
          >
            <CheckMark t={ease(f, check + 3, 10, EASE.enter)} size={28} color={sk.onSolid} stroke={2.6} />
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 108,
          top: y - 20,
          fontFamily: FONT.serif,
          fontWeight: 500,
          fontSize: ROW.text,
          lineHeight: '40px',
          color: sk.text,
          opacity: lerp(0.72, 1, pop),
          whiteSpace: 'pre',
        }}
      >
        {name}
      </div>
    </div>
  );
};

/** `tone`: 0 while the card stands on the gold (white glass), 1 once the maroon has opened behind it (cream glass). */
export const Card: React.FC<{f: number; T: Timeline; c: Copy; tone: number}> = ({f, T, c, tone}) => {
  const enter = reveal(f, T.testsIn, 20, 28, 12, 0.95);
  const out = dissolve(f, T.endIn - 6, 16, 14, 0.96);
  if (enter.t <= 0 || out.t <= 0.001) return null;
  // the card's shape: the tests, the phone, the phone stepped up
  const m1 = ease(f, T.chatIn, 24, EASE.camera);
  const m2 = ease(f, T.changeIn - 8, 26, EASE.camera); // the phone makes room before the bar rises
  const y = lerp(lerp(TEST.y, PHONE.y, m1), PHONE_UP.y, m2);
  const w = lerp(TEST.w, PHONE.w, m1);
  const h = lerp(lerp(TEST.h, PHONE.h, m1), PHONE_UP.h, m2);
  const r = lerp(TEST.r, PHONE.r, m1);
  const passed = bump(f, T.allPassed - 4, 36);
  const sk = skin(0);
  const left = 540 - w / 2;
  const top = y - h / 2;

  // the tests fade as the card grows into the phone; the chat comes in once it has
  const testsOp = 1 - ease(f, T.chatIn - 4, 8, EASE.linear);
  const chatOp = ease(f, T.chatIn + 8, 12, EASE.linear);
  // while the change is typed and tested, the conversation steps back
  const dim = 0.4 * (ease(f, T.changeIn + 4, 14, EASE.camera) - ease(f, T.changeChecked - 2, 14, EASE.camera));

  const msgs = bubbles([...c.chat.messages, ...c.chat.after]);
  const times = [...T.msgs, ...T.after];
  const arrived = (i: number) => ease(f, times[i], 12, EASE.settle);
  const stackBottom = h - INPUT.bottom - INPUT.h - 22;
  const slot = (i: number) => {
    let bottom = stackBottom;
    for (let j = i + 1; j < msgs.length; j++) bottom -= (msgs[j].h + B.gap) * arrived(j);
    const m = msgs[i];
    return {x: m.from === 'patient' ? w - B.inset - m.w / 2 : B.inset + m.w / 2, y: bottom - m.h / 2};
  };

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `540px ${y}px`, ...out.style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `540px ${TEST.y}px`, ...enter.style}}>
        <Glass x={540} y={y} w={w} h={h} r={r} tone={tone} emph={passed} />
        {/* the tests */}
        {testsOp > 0.001 ? (
          <div style={{position: 'absolute', left, top, width: TEST.w, height: TEST.h, opacity: testsOp}}>
            <div style={{position: 'absolute', left: 40, top: 38, fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: '28px', color: sk.label, whiteSpace: 'pre'}}>
              {c.testsLabel}
            </div>
            <div style={{position: 'absolute', left: 40, right: 40, top: 92, height: 1.5, background: sk.line}} />
            {c.tests.map((name, i) => (
              <TestRow key={i} f={f} i={i} name={name} at={T.testsIn + 12 + i * 5} check={T.checks[i]} />
            ))}
          </div>
        ) : null}
        {/* the chat */}
        {chatOp > 0.001 ? (
          <div style={{position: 'absolute', left, top, width: w, height: h, opacity: chatOp * (1 - dim)}}>
            <div style={{position: 'absolute', left: B.inset, top: 30, width: 52, height: 52, borderRadius: 26, background: rgba(C.cream, 0.14), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Glyph name="chat" size={26} color={C.cream} stroke={1.8} />
            </div>
            <div style={{position: 'absolute', left: B.inset + 68, top: 26, fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: '34px', color: C.cream, whiteSpace: 'pre'}}>
              {c.chat.title}
            </div>
            <div style={{position: 'absolute', left: B.inset + 68, top: 62, fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: '26px', color: C.pink, whiteSpace: 'pre'}}>
              {c.chat.channel}
            </div>
            <div style={{position: 'absolute', left: B.inset, right: B.inset, top: HEAD, height: 1.5, background: rgba(C.cream, 0.16)}} />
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
            {/* a new message rises from the input with the conversation; the list is clipped under the header */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: w,
                height: h,
                clipPath: `inset(${HEAD + 2}px 0 ${INPUT.bottom + INPUT.h + 4}px 0)`,
                maskImage: `linear-gradient(180deg, transparent ${HEAD + 2}px, #000 ${HEAD + 46}px)`,
                WebkitMaskImage: `linear-gradient(180deg, transparent ${HEAD + 2}px, #000 ${HEAD + 46}px)`,
              }}
            >
              {msgs.map((m, i) => {
                const a = arrived(i);
                if (a <= 0) return null;
                const s = slot(i);
                return <Bubble key={i} m={m} x={s.x} y={s.y + (1 - a) * (m.h + B.gap)} style={{opacity: ease(f, times[i], 4, EASE.linear)}} />;
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

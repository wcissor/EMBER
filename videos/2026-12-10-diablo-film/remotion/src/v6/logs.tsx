// Scenes L and M: what the conversations show, and the change it leads to.
// L: this week's topics as circles whose areas follow how often each came up (names only, no counts); Saturday visits
// is marked with a ring and held while the others step back, then they leave and the marked circle's fill fades. M:
// its ring becomes the chip of an insight card; "Change it" opens the prompt bar (the card becomes the bar, the button
// its send button); one sentence; send; the bar collapses into its button.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BAR, BTN, SAT, TL, TOPIC_LAYOUT, typedN} from './config';
import {copy, perLang} from './copy';
import {C, CHIP_PX, FONT, TYPE, mix, monoW, rgba, shadowK} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Box, Caret, SendButton} from './ui';

// ---- L: the topics
const SIZE = [54, 40, 32, 28, 28]; // every name at 28 px or more
const SHRINK_AT = [0, 2, 4, 0, 6]; // the others leave one after another

const TopicText: React.FC<{i: number; color: string; a: number}> = ({i, color, a}) => {
  const lines = copy().topics[i];
  const size = SIZE[i];
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
      {lines.map((l) => (
        <div key={l} style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, color, whiteSpace: 'pre'}}>
          {l}
        </div>
      ))}
    </div>
  );
};

export const SceneL: React.FC<{f: number}> = ({f}) => {
  if (f < 735 || f >= TL.shrink + 16) return null;
  return (
    <AbsoluteFill>
      {TOPIC_LAYOUT.map((p, i) => {
        if (i === SAT) return null; // drawn by the marked circle
        const pop = i === 0 ? 1 : ease(f, TL.topics[i], 12, EASE.settle);
        const seen = i === 0 || f >= TL.topics[i] ? 1 : 0;
        const out = ease(f, TL.shrink + SHRINK_AT[i], 9, EASE.exit);
        const text = Math.min(ease(f, TL.topics[i] + (i === 0 ? 0 : 3), 8, EASE.enter), 1 - ease(f, TL.shrink + SHRINK_AT[i], 4, EASE.exit));
        const dim = 1 - 0.65 * ease(f, TL.dim, 8, EASE.camera); // the others step back while the mark holds
        const white = i === 0;
        if (seen * (1 - out) <= 0) return null;
        return (
          <Box
            key={i}
            x={p.x}
            y={p.y}
            w={p.d}
            h={p.d}
            style={{
              borderRadius: p.d / 2,
              background: white ? C.card : C.maroon,
              boxShadow: white ? `0 1px 2px rgba(85,1,25,${0.05 * ease(f, 735, 8, EASE.linear)}), 0 8px 24px rgba(85,1,25,${0.07 * ease(f, 735, 8, EASE.linear)})` : undefined,
              transform: `scale(${pop * (1 - out)})`,
              opacity: dim,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TopicText i={i} color={white ? C.maroon : C.cream} a={text} />
          </Box>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- M: the insight card, which becomes the prompt bar
export const CARD_M = {x: 540, y: 470, w: 900, h: 196, r: 28};
const CM_L = CARD_M.x - CARD_M.w / 2;
const CM_T = CARD_M.y - CARD_M.h / 2;
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
const INSIGHT_TINT = '#F4E4BF';
const INSIGHT_INK = '#5A410B';
const geomM = perLang((T) => {
  const chip = {w: monoW(T.insight.chip, CHIP_PX) + 32, h: 48};
  const btn = {w: serifW(T.insight.button, 28) + 60, h: 60};
  return {
    chip,
    chipPos: {x: CM_L + 44 + chip.w / 2, y: CM_T + 40 + chip.h / 2},
    btn,
    btnPos: {x: CM_L + CARD_M.w - 40 - btn.w / 2, y: CM_T + 34 + btn.h / 2},
  };
});

/** The marked topic: its circle, the ochre ring round it, and (from TL.card) the chip they become. */
export const Marked: React.FC<{f: number}> = ({f}) => {
  if (f < TL.topics[SAT] || f >= TL.dot) return null;
  const T = copy();
  const G = geomM();
  const P = TOPIC_LAYOUT[SAT];
  const pop = ease(f, TL.topics[SAT], 12, EASE.settle);
  const ring = ease(f, TL.ring, 12, EASE.camera);
  // The circle and its name stay whole while the ring holds, and fade before the ring changes shape: nothing is
  // left inside the capsule as it becomes the chip.
  const fillOut = ease(f, TL.shrink - 2, 6, EASE.exit);
  const text = Math.min(ease(f, TL.topics[SAT] + 3, 8, EASE.enter), 1 - fillOut);
  const toChip = ease(f, TL.card - 4, 16, EASE.settle);
  const exit = ease(f, TL.press + 4, 6, EASE.exit);
  // A small lift as it is marked; the ring stays inside the 10 px gap to its neighbours.
  const markBump = 1 + 0.02 * bump(f, TL.ring, 12);
  const x = lerp(P.x, G.chipPos.x, toChip);
  const y = lerp(P.y, G.chipPos.y, toChip);
  const d = P.d * pop * markBump;
  const rr = (P.d / 2 + 5) * markBump;
  const w = lerp(2 * rr, G.chip.w, toChip);
  const h = lerp(2 * rr, G.chip.h, toChip);
  const fill = ease(f, TL.card + 3, 8, EASE.linear);
  const circ = 2 * Math.PI * rr;
  return (
    <AbsoluteFill style={{opacity: 1 - exit}}>
      <Box
        x={x}
        y={y}
        w={d}
        h={d}
        style={{
          borderRadius: d / 2,
          background: C.maroon,
          opacity: 1 - fillOut,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {text > 0 ? <TopicText i={SAT} color={C.cream} a={text} /> : null}
      </Box>
      {toChip <= 0 ? (
        <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <circle cx={x} cy={y} r={rr} fill="none" stroke={C.ochre} strokeWidth={3} strokeDasharray={`${circ * ring} ${circ}`} transform={`rotate(-90 ${x} ${y})`} />
        </svg>
      ) : (
        <Box
          x={x}
          y={y}
          w={w}
          h={h}
          style={{
            borderRadius: lerp(rr, 12, toChip),
            border: `${lerp(3, 1.5, toChip)}px solid ${C.ochre}`,
            background: rgba(INSIGHT_TINT, fill),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <span style={{...TYPE.chip, color: INSIGHT_INK, opacity: ease(f, TL.card + 9, 8, EASE.enter)}}>{T.insight.chip}</span>
        </Box>
      )}
    </AbsoluteFill>
  );
};

export const SceneM: React.FC<{f: number}> = ({f}) => {
  if (f < TL.card || f >= TL.dot) return null;
  const T = copy();
  const G = geomM();
  const grow = ease(f, TL.card + 2, 16, EASE.settle);
  const toBar = ease(f, TL.bar, 12, EASE.settle);
  const collapse = ease(f, TL.collapse2, 6, EASE.accel);
  const contentOut = ease(f, TL.press + 4, 6, EASE.exit);
  // card → bar → button
  let w = lerp(G.chip.w, CARD_M.w, grow);
  let h = lerp(G.chip.h, CARD_M.h, grow);
  let x = lerp(G.chipPos.x, CARD_M.x, grow);
  let y = lerp(G.chipPos.y, CARD_M.y, grow);
  let r = lerp(12, CARD_M.r, grow);
  w = lerp(w, BAR.w, toBar);
  h = lerp(h, BAR.h, toBar);
  x = lerp(x, BAR.x, toBar);
  y = lerp(y, BAR.y, toBar);
  r = lerp(r, BAR.r, toBar);
  w = lerp(w, BTN.d, collapse);
  h = lerp(h, BTN.d, collapse);
  x = lerp(x, BTN.x, collapse);
  r = lerp(r, BTN.d / 2, collapse);
  // "Change it" → the send button
  const btnIn = ease(f, TL.card + 12, 12, EASE.settle);
  const toSend = ease(f, TL.bar, 12, EASE.settle);
  const bw = lerp(G.btn.w, BTN.d, toSend);
  const bh = lerp(G.btn.h, BTN.d, toSend);
  const bx = lerp(G.btnPos.x, BTN.x, toSend);
  const by = lerp(G.btnPos.y, BTN.y, toSend);
  const on = 1 - ease(f, TL.bar + 2, 6, EASE.linear) + ease(f, TL.ready2, 4, EASE.enter);
  const press = bump(f, TL.press, 6) + bump(f, TL.send2, 6);
  const n = typedN(T.change.length, TL.change, f);
  const typing = f < TL.ready2;
  const textA = ease(f, TL.change[0] - 2, 3, EASE.linear) * (1 - ease(f, TL.collapse2, 4, EASE.exit));
  const title = ease(f, TL.card + 8, 12, EASE.enter);
  return (
    <AbsoluteFill>
      <Box
        x={x}
        y={y}
        w={w}
        h={h}
        style={{
          background: C.card,
          borderRadius: r,
          boxShadow: shadowK(1 - collapse),
          opacity: f >= TL.card + 2 ? 1 : 0,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: CM_L - (x - w / 2) + 44, top: CM_T - (y - h / 2) + 110, opacity: 1 - contentOut}}>
          <div style={{...TYPE.title, fontSize: 40, opacity: title, transform: `translateY(${(1 - title) * 12}px)`}}>{T.insight.title}</div>
        </div>
        <div style={{position: 'absolute', left: TEXT_LEFT - (x - w / 2), top: BAR.y - 22 - (y - h / 2), opacity: textA, ...TYPE.bar}}>
          {T.change.slice(0, n)}
          {f >= TL.change[0] - 2 ? <Caret f={f} h={34} typing={typing} /> : null}
        </div>
      </Box>
      <Box
        x={bx}
        y={by}
        w={bw}
        h={bh}
        style={{
          borderRadius: bh / 2,
          background: mix('#E6DCD6', C.maroon, Math.min(1, on)),
          opacity: btnIn,
          transform: `scale(${(0.8 + 0.2 * btnIn) * (1 - 0.08 * press)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <span style={{...TYPE.node, fontSize: 28, color: C.cream, opacity: 1 - ease(f, TL.press + 1, 3, EASE.linear), whiteSpace: 'nowrap'}}>{T.insight.button}</span>
        {toSend > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: ease(f, TL.bar + 4, 6, EASE.enter)}}>
            <SendButton x={bw / 2} y={bh / 2} d={Math.min(bw, bh)} on={Math.min(1, on)} style={{background: 'transparent'}} />
          </div>
        ) : null}
      </Box>
    </AbsoluteFill>
  );
};

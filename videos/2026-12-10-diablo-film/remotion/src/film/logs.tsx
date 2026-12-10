// Scenes L–N: what the logs show, and the change it leads to.
// L: this week's topics as circles whose areas follow their counts; Saturday visits is marked. M: that topic week by
// week; the marked circle has become the last point, and the line arrives at it. N: the point becomes the chip of an
// insight card; "Change it" opens the prompt bar (the card becomes the bar, the button its send button); one sentence;
// send; the bar collapses into its button.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHART, INSIGHT, TEXT, TL, TOPICS} from './config';
import {C, CHIP_PX, FONT, TYPE, mix, monoW, rgba, shadowK} from './theme';
import {EASE, bump, ease, lerp} from './motion';
import {Box, Caret, SendButton, typed} from './ui';
import {serifW} from './metrics';
import {CHART_GEOM, TOPIC_LAYOUT, chartY} from './geom';
import {BAR, BTN} from './prompt';

// ---- L: the topics
// Every name at 28 px or more and every count at 24 px (TOPIC_D0 makes the smallest circle large enough for that).
const LABEL: {lines: string[]; size: number; count: number}[] = [
  {lines: ['Bookings'], size: 54, count: 26},
  {lines: ['Prices'], size: 40, count: 24},
  {lines: ['Opening', 'hours'], size: 32, count: 24},
  {lines: ['Saturday', 'visits'], size: 28, count: 24},
  {lines: ['Hand-offs'], size: 28, count: 24},
];
const SAT = 3; // Saturday visits
const SHRINK_AT = [0, 2, 4, 0, 6]; // the others leave one after another

const TopicText: React.FC<{i: number; color: string; countColor: string; a: number}> = ({i, color, countColor, a}) => {
  const L = LABEL[i];
  const item = TOPICS.items[i];
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
      {L.lines.map((l) => (
        <div key={l} style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: L.size, lineHeight: `${Math.round(L.size * 1.08)}px`, color, whiteSpace: 'pre'}}>
          {l}
        </div>
      ))}
      <div style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: L.count, lineHeight: `${L.count + 2}px`, marginTop: i === 0 ? 10 : 4, color: countColor, whiteSpace: 'pre'}}>
        {i === 0 ? `${item.n} this week` : String(item.n)}
      </div>
    </div>
  );
};

export const SceneL: React.FC<{f: number}> = ({f}) => {
  if (f < 735 || f >= 800) return null;
  return (
    <AbsoluteFill>
      {TOPIC_LAYOUT.map((p, i) => {
        if (i === SAT) return null; // drawn by the marked point
        const pop = i === 0 ? 1 : ease(f, TL.topics[i], 12, EASE.settle);
        const seen = i === 0 || f >= TL.topics[i] ? 1 : 0;
        const out = ease(f, TL.shrink + SHRINK_AT[i], 9, EASE.exit);
        const text = Math.min(ease(f, TL.topics[i] + (i === 0 ? 0 : 4), 10, EASE.enter), 1 - ease(f, TL.shrink + SHRINK_AT[i], 4, EASE.exit));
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
              opacity: seen, // solid all the way: a maroon disc fading over the page reads pink
              transform: `scale(${pop * (1 - out)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TopicText i={i} color={white ? C.maroon : C.cream} countColor={white ? C.muted : C.pink} a={text} />
          </Box>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- M: the chart
const PTS = CHART.weeks.map((v, i) => ({x: CHART_GEOM.xs[i], y: chartY(v), v}));
const WEEKS = ['3 weeks ago', '2 weeks ago', 'Last week', 'This week'];
const MARK = PTS[PTS.length - 1];

/** A monotone cubic through the points (Fritsch–Carlson): no bump the data doesn't have. */
const monotonePath = (p: {x: number; y: number}[]) => {
  const n = p.length;
  const d = p.slice(1).map((q, i) => (q.y - p[i].y) / (q.x - p[i].x));
  const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  let path = `M${p[0].x} ${p[0].y}`;
  for (let i = 0; i < n - 1; i++) {
    const h = (p[i + 1].x - p[i].x) / 3;
    path += ` C${p[i].x + h} ${p[i].y + m[i] * h} ${p[i + 1].x - h} ${p[i + 1].y - m[i + 1] * h} ${p[i + 1].x} ${p[i + 1].y}`;
  }
  return path;
};
const CURVE = monotonePath(PTS);
const AREA = `${CURVE} L${MARK.x} ${CHART_GEOM.base} L${PTS[0].x} ${CHART_GEOM.base} Z`;

/** The chart's slow push, shared with the marked point so it stays on the line. */
const pushM = (f: number) => 1 + 0.03 * ease(f, 795, 75, EASE.linear);
const PUSH_O = {x: 540, y: 520};
const pushed = (f: number, x: number, y: number) => {
  const s = pushM(f);
  return {x: PUSH_O.x + (x - PUSH_O.x) * s, y: PUSH_O.y + (y - PUSH_O.y) * s, s};
};

export const SceneM: React.FC<{f: number}> = ({f}) => {
  if (f < 790 || f >= 882) return null;
  const out = ease(f, TL.card, 9, EASE.exit);
  const draw = ease(f, TL.line, 20, EASE.camera);
  const head = lerp(PTS[0].x, MARK.x, draw);
  const base = ease(f, 795, 10, EASE.camera);
  const title = ease(f, TL.chartTitle, 12, EASE.enter);
  const mark = ease(f, TL.markPoint, 12, EASE.settle);
  const drop = ease(f, TL.markPoint + 2, 12, EASE.camera);
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${16 * out}px)`, filter: out > 0 ? `blur(${6 * out}px)` : undefined}}>
      <AbsoluteFill style={{transform: `scale(${pushM(f)})`, transformOrigin: `${PUSH_O.x}px ${PUSH_O.y}px`}}>
        <div style={{position: 'absolute', left: 96, top: 112, ...TYPE.title, fontSize: 42, opacity: title, transform: `translateY(${(1 - title) * 14}px)`}}>{CHART.title}</div>
        <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="chart-head">
              <rect x={0} y={0} width={head} height={1080} />
            </clipPath>
          </defs>
          <line x1={150} y1={CHART_GEOM.base} x2={150 + 780 * base} y2={CHART_GEOM.base} stroke={C.line} strokeWidth={2} />
          <path d={AREA} fill={rgba(C.pink, 0.45)} clipPath="url(#chart-head)" />
          <path d={CURVE} fill="none" stroke={C.maroon} strokeWidth={3.5} strokeLinecap="round" pathLength={1} strokeDasharray={`${draw} 1`} />
          <line x1={MARK.x} y1={MARK.y + 22} x2={MARK.x} y2={MARK.y + 22 + (CHART_GEOM.base - MARK.y - 22) * drop} stroke={C.ochreText} strokeWidth={2} strokeDasharray="5 7" />
          {PTS.slice(0, -1).map((p, i) => {
            const t = ease(f, TL.line + (20 * (p.x - PTS[0].x)) / (MARK.x - PTS[0].x) - 1, 7, EASE.settle);
            return <circle key={i} cx={p.x} cy={p.y} r={8 * t} fill={C.maroon} />;
          })}
        </svg>
        {PTS.map((p, i) => {
          const last = i === PTS.length - 1;
          const t = last ? mark : ease(f, TL.line + (20 * (p.x - PTS[0].x)) / (MARK.x - PTS[0].x), 9, EASE.enter);
          const size = last ? 48 : 30;
          return (
            <div key={i} style={{position: 'absolute', left: p.x - 60, width: 120, top: p.y - (last ? 46 : 34) - size, height: size, textAlign: 'center', fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: `${size}px`, color: C.maroon, opacity: t, transform: `translateY(${(1 - t) * 10}px)`}}>
              {p.v}
            </div>
          );
        })}
        {WEEKS.map((w, i) => {
          const t = ease(f, 797 + 2 * i, 10, EASE.enter);
          return (
            <div key={w} style={{position: 'absolute', left: PTS[i].x - 100, width: 200, top: CHART_GEOM.base + 26, textAlign: 'center', ...TYPE.label, color: i === PTS.length - 1 ? C.maroon : C.muted, opacity: t, transform: `translateY(${(1 - t) * 8}px)`}}>
              {w}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- N: the insight card, which becomes the prompt bar
export const CARD_N = {x: 540, y: 470, w: 900, h: 250, r: 28};
const CN_L = CARD_N.x - CARD_N.w / 2;
const CN_T = CARD_N.y - CARD_N.h / 2;
const CHIP_N = {w: monoW(INSIGHT.chip, CHIP_PX) + 32, h: 48};
const CHIP_POS = {x: CN_L + 44 + CHIP_N.w / 2, y: CN_T + 40 + CHIP_N.h / 2};
const BTN_N = {w: serifW(INSIGHT.button, 28) + 60, h: 60};
const BTN_POS = {x: CN_L + CARD_N.w - 40 - BTN_N.w / 2, y: CN_T + 32 + BTN_N.h / 2};
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
const INSIGHT_TINT = '#F4E4BF';
const INSIGHT_INK = '#5A410B';

/** The marked point, from scene L's circle to scene M's last point to scene N's chip. */
export const Marked: React.FC<{f: number}> = ({f}) => {
  if (f < TL.topics[SAT] || f >= 905) return null;
  const P = TOPIC_LAYOUT[SAT];
  const pop = ease(f, TL.topics[SAT], 12, EASE.settle);
  const seen = f >= TL.topics[SAT] ? 1 : 0;
  const ring = ease(f, TL.ring, 12, EASE.camera);
  const toPoint = ease(f, TL.shrink, 18, EASE.camera);
  const text = Math.min(ease(f, TL.topics[SAT] + 4, 10, EASE.enter), 1 - ease(f, TL.shrink, 4, EASE.exit));
  const toChip = ease(f, TL.card, 14, EASE.settle);
  const exit = ease(f, TL.press + 4, 6, EASE.exit);
  // circle → point (on the pushed chart) → chip
  const pt = pushed(Math.min(f, TL.card), MARK.x, MARK.y);
  let x = lerp(P.x, pt.x, toPoint);
  let y = lerp(P.y, pt.y, toPoint);
  const d = lerp(P.d * pop, 18 * pt.s, toPoint);
  const markBump = 1 + 0.25 * bump(f, TL.markPoint, 10);
  const rr = lerp(P.d / 2 + 11, 17 * pt.s, toPoint) * markBump;
  x = lerp(x, CHIP_POS.x, toChip);
  y = lerp(y, CHIP_POS.y, toChip);
  const w = lerp(2 * rr, CHIP_N.w, toChip);
  const h = lerp(2 * rr, CHIP_N.h, toChip);
  const fill = ease(f, TL.card + 3, 8, EASE.linear);
  const circ = 2 * Math.PI * rr;
  return (
    <AbsoluteFill style={{opacity: 1 - exit}}>
      {/* the topic's circle, then the point */}
      <Box
        x={x}
        y={y}
        w={d}
        h={d}
        style={{
          borderRadius: d / 2,
          background: C.maroon,
          opacity: seen * (1 - toChip),
          transform: `scale(${1 - toChip})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {text > 0 ? <TopicText i={SAT} color={C.cream} countColor={C.pink} a={text} /> : null}
      </Box>
      {/* the ochre ring, which becomes the chip's outline */}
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
          <span style={{...TYPE.chip, color: INSIGHT_INK, opacity: ease(f, TL.card + 9, 8, EASE.enter)}}>{INSIGHT.chip}</span>
        </Box>
      )}
    </AbsoluteFill>
  );
};

export const SceneN: React.FC<{f: number}> = ({f}) => {
  if (f < TL.card || f >= 960) return null;
  const grow = ease(f, TL.card + 2, 16, EASE.settle);
  const toBar = ease(f, TL.bar, 12, EASE.settle);
  const collapse = ease(f, TL.collapse2, 6, EASE.accel);
  const contentOut = ease(f, TL.press + 4, 6, EASE.exit);
  // card → bar → button
  let w = lerp(CHIP_N.w, CARD_N.w, grow);
  let h = lerp(CHIP_N.h, CARD_N.h, grow);
  let x = lerp(CHIP_POS.x, CARD_N.x, grow);
  let y = lerp(CHIP_POS.y, CARD_N.y, grow);
  let r = lerp(12, CARD_N.r, grow);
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
  const btnIn = ease(f, TL.card + 18, 12, EASE.settle);
  const toSend = ease(f, TL.bar, 12, EASE.settle);
  const bw = lerp(BTN_N.w, BTN.d, toSend);
  const bh = lerp(BTN_N.h, BTN.d, toSend);
  const bx = lerp(BTN_POS.x, BTN.x, toSend);
  const by = lerp(BTN_POS.y, BTN.y, toSend);
  const on = 1 - ease(f, TL.bar + 2, 6, EASE.linear) + ease(f, TL.ready2, 4, EASE.enter);
  const press = bump(f, TL.press, 6) + bump(f, TL.send2, 6);
  // the typed change
  const n = typed(TL.change, f);
  const typing = f < TL.ready2;
  const textA = ease(f, TL.change[0] - 2, 3, EASE.linear) * (1 - ease(f, TL.collapse2, 4, EASE.exit));
  const title = ease(f, TL.card + 12, 12, EASE.enter);
  const body = ease(f, TL.card + 16, 12, EASE.enter);
  return (
    <AbsoluteFill>
      <Box
        x={x}
        y={y}
        w={w}
        h={h}
        style={{
          background: C.card, // stays white: it shrinks behind the maroon button rather than blending into it
          borderRadius: r,
          boxShadow: shadowK(1 - collapse),
          opacity: f >= TL.card + 2 ? 1 : 0, // opaque from its first frame: it grows out of the chip, and the chart behind never shows through
          filter: collapse > 0 && collapse < 1 ? `blur(${4 * Math.sin(collapse * Math.PI)}px)` : undefined,
          overflow: 'hidden',
        }}
      >
        {/* card text (in card space) */}
        <div style={{position: 'absolute', left: CN_L - (x - w / 2) + 44, top: CN_T - (y - h / 2) + 104, opacity: 1 - contentOut}}>
          <div style={{...TYPE.title, fontSize: 38, opacity: title, transform: `translateY(${(1 - title) * 12}px)`}}>{INSIGHT.title}</div>
          <div style={{...TYPE.card, fontSize: 28, color: C.muted, marginTop: 16, opacity: body, transform: `translateY(${(1 - body) * 12}px)`}}>{INSIGHT.body}</div>
        </div>
        {/* the change, typed in the bar */}
        <div style={{position: 'absolute', left: TEXT_LEFT - (x - w / 2), top: BAR.y - 22 - (y - h / 2), opacity: textA, ...TYPE.bar}}>
          {TEXT.change.slice(0, n)}
          {f >= TL.change[0] - 2 ? <Caret f={f} h={34} typing={typing} /> : null}
        </div>
      </Box>
      {/* "Change it", which becomes the send button; it stays to the end of the scene, where scene O's node takes over */}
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
        <span style={{...TYPE.node, fontSize: 28, color: C.cream, opacity: 1 - ease(f, TL.bar, 5, EASE.exit), whiteSpace: 'nowrap'}}>{INSIGHT.button}</span>
        {toSend > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: ease(f, TL.bar + 4, 6, EASE.enter) * (1 - ease(f, TL.collapse2 + 1, 5, EASE.exit))}}>
            <SendButton x={bw / 2} y={bh / 2} d={Math.min(bw, bh)} on={Math.min(1, on)} style={{background: 'transparent'}} />
          </div>
        ) : null}
      </Box>
    </AbsoluteFill>
  );
};

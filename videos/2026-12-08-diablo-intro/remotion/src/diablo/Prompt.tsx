// Shots 1–3: the glass prompt bar forms, the sentence is typed and sent, the bar lifts into the sentence chip
// (the root of the system), and the plan streams into a glass card whose rows become the canvas's row labels.
// All of it lives in the world, under the world camera.
import React from 'react';
import {PHRASES, PLAN_ROWS, ROW_LABELS, TEXT, TL} from './config';
import {BAR, CHIP, LABEL_X, LABEL_Y, PHRASE_SPANS, PLAN, UNDERLINE_Y} from './layout';
import {C, FONT, TYPE} from './theme';
import {Glass} from './Glass';
import {Glyph} from './Glyph';
import {Caret} from './ui';
import {D, EASE, bump, clamp01, crit, ease, lerp} from './motion';
import {DEPTH, Mode, dimAt, rowOffset} from './state';

const count = (frames: number[], f: number) => {
  let n = 0;
  while (n < frames.length && frames[n] <= f) n++;
  return n;
};

/** When phrase i is underlined: just before its line drops to the agent it becomes. */
export const underlineAt = (i: number) => TL.agents[i] - 12;

/** The typed prompt (shots 1–2) that lifts into the sentence chip (shot 3 onwards). */
export const Sentence: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const form = film ? ease(f, TL.barIn - 3, 14) : 1; // the bar forms: already moving on frame 0
  const m = film ? crit(f, TL.chip, 16) : 1; // bar → chip
  const two = film ? crit(f, TL.newline, 8) : 1;
  const n1 = film ? count(TL.line1, f) : TEXT.prompt[0].length;
  const n2 = film ? count(TL.line2, f) : TEXT.prompt[1].length;
  const typing = film && f >= TL.line1[0] && f <= TL.typedEnd + 1;
  const press = film ? Math.max(0, 1 - Math.abs(f - (TL.send - 2)) / 4) : 0;
  const off = rowOffset(f, mode, DEPTH.chip);

  // geometry: bar (m = 0) → chip (m = 1)
  const barH = lerp(BAR.h1, BAR.h2, two);
  const x = lerp(BAR.x, CHIP.x, m) + off.x * m;
  const y = lerp(BAR.y, CHIP.y, m) + off.y * m;
  const w = lerp(BAR.w, CHIP.w, m);
  const h = lerp(barH, CHIP.h, m);
  const r = lerp(BAR.r, CHIP.r, m);
  const size = lerp(BAR.size, CHIP.size, m);
  const lh = lerp(BAR.lh, CHIP.lh, m);
  const padL = lerp(BAR.padL, CHIP.padL, m);
  const padT = lerp(BAR.padT, CHIP.padT, m);
  const chrome = clamp01(1 - m * 5); // the send button leaves first, as the bar lifts
  const scale = (1.12 - 0.12 * form) * (1 - 0.02 * press);
  const opacity = clamp01(form * 1.6) * (m > 0.5 ? dimAt(f, mode) : 1);

  const caretOn = film && m < 0.05 && f >= TL.caretFrom;
  const line1 = TEXT.prompt[0].slice(0, n1);
  const line2 = TEXT.prompt[1].slice(0, n2);
  const onLine2 = n1 >= TEXT.prompt[0].length && f >= TL.newline;
  const active = n1 + n2 > 0;

  return (
    <Glass x={x} y={y} w={w} h={h} r={r} kind="card" opacity={opacity} transform={`scale(${scale})`}>
      {/* the text */}
      <div style={{position: 'absolute', left: padL, top: padT, fontFamily: FONT.ui, fontWeight: 400, fontSize: size, lineHeight: `${lh}px`, color: C.ink, letterSpacing: '-0.005em', whiteSpace: 'pre'}}>
        <div style={{height: lh}}>
          {line1}
          {caretOn && !onLine2 ? <Caret f={f} solid={typing} height={size * 1.05} /> : null}
        </div>
        <div style={{height: lh, position: 'relative'}}>
          {line2}
          {caretOn && onLine2 ? <Caret f={f} solid={typing} height={size * 1.05} /> : null}
        </div>
      </div>
      {/* phrase underlines: each grows from its centre, then its line drops to the agent it becomes (a T) */}
      {m > 0.98
        ? PHRASES.map((_, i) => {
            const u = film ? ease(f, underlineAt(i), 8) : 1;
            if (u <= 0) return null;
            const [a, b] = PHRASE_SPANS[i];
            const wNow = (b - a) * u;
            return (
              <div
                key={i}
                style={{position: 'absolute', left: CHIP.padL + (a + b) / 2 - wNow / 2, top: UNDERLINE_Y, width: wNow, height: 2, background: C.maroon}}
              />
            );
          })
        : null}
      {/* send button */}
      <div
        style={{
          position: 'absolute',
          right: 22,
          bottom: (BAR.h1 - BAR.send) / 2,
          width: BAR.send,
          height: BAR.send,
          borderRadius: BAR.send / 2,
          background: active ? C.ink : 'rgba(12,10,9,0.07)',
          opacity: chrome,
          transform: `scale(${1 - 0.1 * press})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name="send" size={28} color={active ? '#FFFFFF' : 'rgba(12,10,9,0.35)'} stroke={2.2} />
      </div>
    </Glass>
  );
};

/** One line of text that rises out of its own line (`a` 0 → 1) and leaves upwards (`b` 0 → 1). */
const Line: React.FC<{a: number; b?: number; style: React.CSSProperties; children: React.ReactNode}> = ({a, b = 0, style, children}) => (
  <div style={{position: 'absolute', whiteSpace: 'nowrap', ...style}}>
    <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.12em 0.05em 0.25em', margin: '-0.12em -0.05em -0.25em'}}>
      <span style={{display: 'inline-block', transform: `translateY(${(1 - a) * 115 - b * 115}%)`}}>{children}</span>
    </span>
  </div>
);

/** Shot 3: the plan streams in; shot 4: its titles fly out to become the row labels of the canvas. */
export const Plan: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const card = film ? ease(f, TL.planIn, D.enter) : 0;
  const pulse = film ? bump(f, TL.planPulse, 10) : 0;
  const cardOut = film ? ease(f, TL.unfold, 8, EASE.exit) : 1;
  const cardOpacity = clamp01(card * 1.6) * (1 - cardOut);
  const dim = dimAt(f, mode);
  const off = rowOffset(f, mode, DEPTH.labels);

  return (
    <>
      {cardOpacity > 0.001 ? (
        <Glass
          x={PLAN.x}
          y={PLAN.y}
          w={PLAN.w}
          h={PLAN.h}
          r={28}
          kind="card"
          opacity={cardOpacity}
          glow={pulse}
          lift={1 - card}
          transform={`translateY(${(1 - card) * 28}px) scale(${(0.96 + 0.04 * card) * (1 + 0.012 * pulse) * (1 + 0.05 * cardOut)})`}
        >
          <Line a={card} style={{left: 36, top: 30, ...TYPE.ui, fontWeight: 600, fontSize: 30, lineHeight: 1}}>
            {TEXT.planTitle}
          </Line>
          <div style={{position: 'absolute', left: 36, top: 82, width: (PLAN.w - 72) * card, height: 1, background: 'rgba(12,10,9,0.08)'}} />
        </Glass>
      ) : null}
      {PLAN_ROWS.map((row, i) => {
        const isLabel = i < ROW_LABELS.length;
        if (!film && !isLabel) return null;
        const rin = film ? ease(f + 1, TL.planRows[i], 10) : 1;
        if (rin <= 0) return null;
        const icon = film ? crit(f, TL.planRows[i] + 3, 10) : 1;
        const rowTop = PLAN.y + PLAN.rowY + i * PLAN.rowH;
        // the details leave upwards just before the card goes; titles 0–3 fly to the label column, and "40 tests" leaves
        // first, so no title flies over it
        const detailOut = film ? ease(f, TL.unfold - 3 + (isLabel ? i : -3), 8, EASE.exit) : 1;
        const fly = isLabel ? (film ? crit(f, TL.unfold + i * 2, 20) : 1) : 0;
        const tx = lerp(PLAN.x + PLAN.titleX, LABEL_X, fly) + off.x * fly;
        const ty = isLabel ? lerp(rowTop + (PLAN.rowH - 30) / 2, LABEL_Y[i] - 13, fly) + off.y * fly : rowTop + (PLAN.rowH - 30) / 2;
        const size = lerp(30, 26, fly);
        const titleOut = isLabel ? 0 : detailOut;
        const color = fly > 0.5 ? C.body : C.ink;
        return (
          <React.Fragment key={i}>
            {detailOut < 0.999 ? (
              <>
                <div
                  style={{
                    position: 'absolute',
                    left: PLAN.x + 36,
                    top: rowTop + (PLAN.rowH - 28) / 2,
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    background: 'rgba(12,10,9,0.06)',
                    opacity: icon * (1 - detailOut),
                    transform: `scale(${(0.6 + 0.4 * icon) * (1 - 0.4 * detailOut)})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Glyph name="check" size={18} stroke={2.2} />
                </div>
                <Line a={rin} b={detailOut} style={{left: PLAN.x + PLAN.detailX, top: rowTop + (PLAN.rowH - 26) / 2 - 1, ...TYPE.ui, fontSize: 26, lineHeight: 1, color: C.body}}>
                  {row.detail}
                </Line>
              </>
            ) : null}
            {titleOut < 0.999 ? (
              <Line
                a={rin}
                b={titleOut}
                style={{left: tx, top: ty, fontFamily: FONT.ui, fontWeight: 500, fontSize: size, lineHeight: 1, color, opacity: fly > 0.5 ? dim : 1}}
              >
                {isLabel ? (fly > 0.5 ? ROW_LABELS[i] : row.title) : row.title}
              </Line>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

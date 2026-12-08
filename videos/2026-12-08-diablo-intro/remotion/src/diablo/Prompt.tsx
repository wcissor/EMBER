// Shots 1–3: the glass prompt bar forms, the sentence is typed and sent, the bar lifts into the sentence chip
// (the root of the system), and the plan streams into a glass card whose rows become the canvas's row labels.
import React from 'react';
import {PHRASES, PLAN_ROWS, ROW_LABELS, TEXT, TL} from './config';
import {BAR, CHIP, GATHER, LABEL_X, LABEL_Y, PHRASE_SPANS, PLAN, UNDERLINE_Y} from './layout';
import {C, FONT, TYPE} from './theme';
import {Glass} from './Glass';
import {Glyph} from './Glyph';
import {Caret} from './ui';
import {MarkTile} from './Mark';
import {EASE, clamp01, crit, ease, lerp} from './motion';
import {DEPTH, Mode, camAt, dimAt, gatherAt, rowOffset} from './state';

const count = (frames: number[], f: number) => {
  let n = 0;
  while (n < frames.length && frames[n] <= f) n++;
  return n;
};

/** The typed prompt (shots 1–2) that lifts into the sentence chip (shot 3 onwards). */
export const Sentence: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const form = film ? crit(f, TL.barIn - 4, 22) : 1;
  const m = film ? crit(f, TL.chip, 26) : 1; // bar → chip
  const two = film ? crit(f, TL.newline, 8) : 1;
  const n1 = film ? count(TL.line1, f) : TEXT.prompt[0].length;
  const n2 = film ? count(TL.line2, f) : TEXT.prompt[1].length;
  const typing = film && f >= TL.line1[0] && f <= TL.typedEnd + 1;
  const press = film ? Math.max(0, 1 - Math.abs(f - (TL.send - 2)) / 4) : 0;
  const off = rowOffset(f, mode, DEPTH.chip);
  const g = gatherAt(f, mode, CHIP.x + CHIP.w / 2, CHIP.y + CHIP.h / 2);
  if (g >= 1) return null;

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
  const chrome = clamp01(1 - m * 5); // the mark and the send button leave first, as the bar lifts
  const scale = (1.25 - 0.25 * form) * (1 - 0.02 * press) * lerp(1, 0.12, g);
  const opacity = clamp01(form * 1.4) * (1 - clamp01((g - 0.15) / 0.5)) * (m > 0.5 ? dimAt(f, mode) : 1);
  const cam = camAt(f, mode);
  const tgx = (GATHER.x - cam.tx) / cam.s;
  const tgy = (GATHER.y - cam.ty) / cam.s;
  const gdx = g * (tgx - (x + w / 2));
  const gdy = g * (tgy - (y + h / 2));

  const caretOn = film && m < 0.05 && f >= TL.caretFrom;
  const line1 = TEXT.prompt[0].slice(0, n1);
  const line2 = TEXT.prompt[1].slice(0, n2);
  const onLine2 = n1 >= TEXT.prompt[0].length && f >= TL.newline;
  const active = n1 + n2 > 0;

  return (
    <Glass x={x} y={y} w={w} h={h} r={r} kind="card" opacity={opacity} transform={`translate(${gdx}px, ${gdy}px) scale(${scale})`}>
      {/* the mark, left */}
      <MarkTile size={44} style={{position: 'absolute', left: 26, top: 26, opacity: chrome}} />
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
      {/* phrase underlines: each phrase becomes an agent */}
      {m > 0.98
        ? PHRASES.map((_, i) => {
            const u = film ? ease(f, TL.agents[i] - 10, 10) : 1;
            if (u <= 0) return null;
            const [a, b] = PHRASE_SPANS[i];
            return (
              <div
                key={i}
                style={{position: 'absolute', left: CHIP.padL + a, top: UNDERLINE_Y, width: (b - a) * u, height: 2, borderRadius: 1, background: C.maroon}}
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

/** Shot 3: the plan streams in; shot 4: its titles fly out to become the row labels of the canvas. */
export const Plan: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const card = film ? crit(f, TL.planIn, 18) : 0;
  const unfold = film ? crit(f, TL.unfold, 22) : 1;
  const pulse = film ? Math.max(0, Math.sin(clamp01((f - TL.planPulse) / 10) * Math.PI)) : 0;
  const cardOpacity = card * (1 - ease(f, TL.unfold, 12, EASE.exit));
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
          transform={`translateY(${(1 - card) * 16}px) scale(${(0.97 + 0.03 * card) * (1 + 0.012 * pulse) * (1 + 0.05 * unfold)})`}
        >
          <div style={{position: 'absolute', left: 36, top: 30, ...TYPE.ui, fontWeight: 600, fontSize: 30, lineHeight: 1}}>{TEXT.planTitle}</div>
          <div style={{position: 'absolute', left: 36, right: 36, top: 82, height: 1, background: 'rgba(12,10,9,0.08)'}} />
        </Glass>
      ) : null}
      {PLAN_ROWS.map((row, i) => {
        const rin = film ? ease(f + 1, TL.planRows[i], 14) : 1;
        if (rin <= 0) return null;
        const icon = film ? crit(f, TL.planRows[i] + 3, 10) : 1;
        const rowTop = PLAN.y + PLAN.rowY + i * PLAN.rowH;
        const detailO = film ? rin * (1 - ease(f, TL.unfold, 8, EASE.exit)) : 0;
        const isLabel = i < ROW_LABELS.length;
        if (!film && !isLabel) return null;
        // titles 0–3 fly to the label column; "40 tests" leaves with the card
        const fly = isLabel ? (film ? crit(f, TL.unfold + i * 2, 24) : 1) : 0;
        const tx = lerp(PLAN.x + PLAN.titleX, LABEL_X, fly) + off.x * fly;
        const ty = isLabel ? lerp(rowTop + (PLAN.rowH - 30) / 2, LABEL_Y[i] - 13, fly) + off.y * fly : rowTop + (PLAN.rowH - 30) / 2;
        const size = lerp(30, 26, fly);
        const g = isLabel ? gatherAt(f, mode, tx, ty) : 0;
        const titleO = (isLabel ? rin : rin * (1 - ease(f, TL.unfold, 8, EASE.exit))) * (fly > 0.5 ? dim : 1) * (film ? 1 - ease(f, TL.gather, 10, EASE.exit) : 1) * (1 - g);
        const color = fly > 0.5 ? C.body : C.ink;
        return (
          <React.Fragment key={i}>
            {detailO > 0.001 ? (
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
                    opacity: icon * detailO,
                    transform: `scale(${0.6 + 0.4 * icon})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Glyph name="check" size={18} stroke={2.2} />
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: PLAN.x + PLAN.detailX,
                    top: rowTop + (PLAN.rowH - 26) / 2 - 1,
                    ...TYPE.ui,
                    fontSize: 26,
                    lineHeight: 1,
                    color: C.body,
                    opacity: detailO,
                    transform: `translateY(${(1 - rin) * 18}px)`,
                    filter: rin < 1 ? `blur(${(1 - rin) * 6}px)` : undefined,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {row.detail}
                </div>
              </>
            ) : null}
            {titleO > 0.001 ? (
              <div
                style={{
                  position: 'absolute',
                  left: tx,
                  top: ty,
                  fontFamily: FONT.ui,
                  fontWeight: 500,
                  fontSize: size,
                  lineHeight: 1,
                  color,
                  opacity: titleO,
                  transform: `translateY(${(1 - rin) * 18}px)`,
                  filter: rin < 1 ? `blur(${(1 - rin) * 6}px)` : undefined,
                  whiteSpace: 'nowrap',
                }}
              >
                {isLabel ? (fly > 0.5 ? ROW_LABELS[i] : row.title) : row.title}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

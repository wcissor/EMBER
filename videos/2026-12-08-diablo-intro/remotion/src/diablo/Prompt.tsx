// Shots 1–3: the hook over the glass prompt bar, the sentence typed and sent, the bar lifting into the sentence chip
// (the root of the system), and the plan streaming into a card whose rows become the system's row labels.
// All of it lives in the world, under the world camera.
import React from 'react';
import {PHRASES, PLAN_ROWS, ROW_LABELS, TEXT, TL} from './config';
import {BAR, CHIP, HOOK, LABEL_SIZE, LABEL_TOP, LABEL_X, PHRASE_SPANS, PLAN, UNDERLINE_Y} from './layout';
import {C, CARD, FONT, TYPE, rgba} from './theme';
import {Glass} from './Glass';
import {Glyph} from './Glyph';
import {Caret, Kinetic} from './ui';
import {D, EASE, bump, clamp01, crit, ease, lerp} from './motion';
import {DEPTH, FLIPS, Mode, dimAt, flipPhase, rowOffset} from './state';

const count = (frames: number[], f: number) => {
  let n = 0;
  while (n < frames.length && frames[n] <= f) n++;
  return n;
};

/** "One sentence.": settled before frame 0, so the still reads whole; leaves word by word before the send. */
export const Hook: React.FC<{f: number}> = ({f}) => (
  <Kinetic f={f} text={TEXT.hook} inAt={TL.hookIn} outAt={TL.hookOut} style={{position: 'absolute', left: HOOK.cx - 800, width: 1600, top: HOOK.top, textAlign: 'center', ...TYPE.hook}} />
);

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
      <div style={{position: 'absolute', left: padL, top: padT, ...TYPE.prompt, fontSize: size, lineHeight: `${lh}px`, whiteSpace: 'pre'}}>
        <div style={{height: lh}}>
          {line1}
          {caretOn && !onLine2 ? <Caret f={f} solid={typing} height={size * 1.05} /> : null}
        </div>
        <div style={{height: lh, position: 'relative'}}>
          {line2}
          {caretOn && onLine2 ? <Caret f={f} solid={typing} height={size * 1.05} /> : null}
        </div>
      </div>
      {/* phrase underlines: each grows from its centre, then its line drops to the agent it becomes */}
      {m > 0.98
        ? PHRASES.map((_, i) => {
            const u = film ? ease(f, underlineAt(i), 8) : 1;
            if (u <= 0) return null;
            const [a, b] = PHRASE_SPANS[i];
            const wNow = (b - a) * u;
            return <div key={i} style={{position: 'absolute', left: CHIP.padL + (a + b) / 2 - wNow / 2, top: UNDERLINE_Y, width: wNow, height: 2, background: C.maroon}} />;
          })
        : null}
      {/* send: a maroon button with a cream arrow once there is text */}
      <div
        style={{
          position: 'absolute',
          right: 20,
          bottom: (BAR.h1 - BAR.send) / 2,
          width: BAR.send,
          height: BAR.send,
          borderRadius: BAR.send / 2,
          background: active ? C.maroon : rgba(C.maroon, 0.1),
          opacity: chrome,
          transform: `scale(${1 - 0.1 * press})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name="send" size={28} color={active ? C.cream : rgba(C.maroon, 0.35)} stroke={2.2} />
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

// Baselines: with line height 1, Newsreader's baseline sits 0.735 em under the box top, Geist Mono's 0.855 em.
const SERIF_BASE = 0.735;
const MONO_BASE = 0.855;

/** Shot 3: the plan streams in; shot 4: its titles fly out to become the row labels of the system. */
export const Plan: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const card = film ? ease(f, TL.planIn, D.enter) : 0;
  const pulse = film ? bump(f, TL.planPulse, 10) : 0;
  const cardOut = film ? ease(f, TL.unfold - 2, 7, EASE.enter) : 1; // the frame goes fast as its titles lift off
  const cardOpacity = clamp01(card * 1.6) * (1 - cardOut);
  const dim = dimAt(f, mode);
  const off = rowOffset(f, mode, DEPTH.labels);
  const shadow = 10 * card * (1 - cardOut);

  return (
    <>
      {cardOpacity > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: PLAN.x,
            top: PLAN.y,
            width: PLAN.w,
            height: PLAN.h,
            ...CARD,
            boxShadow: `${shadow}px ${shadow}px 0 0 ${C.pink}`,
            opacity: cardOpacity,
            transform: `translateY(${(1 - card) * 24}px) scale(${(1 + 0.012 * pulse) * (1 + 0.04 * cardOut)})`,
          }}
        >
          <Line a={card} b={film ? ease(f, TL.unfold - 6, 8, EASE.exit) : 0} style={{left: PLAN.indexX - 3, top: PLAN.titleTop - 3, ...TYPE.label}}>
            {TEXT.planTitle}
          </Line>
        </div>
      ) : null}
      {PLAN_ROWS.map((row, i) => {
        const isLabel = i < ROW_LABELS.length;
        if (!film && !isLabel) return null;
        const rin = film ? ease(f + 1, TL.planRows[i], 10) : 1;
        if (rin <= 0) return null;
        const base = PLAN.y + PLAN.rowBase + i * PLAN.rowH; // the row's baseline
        // the details leave upwards just before the card goes; titles 0–3 fly to the label column, and "40 tests"
        // leaves first, so no title flies over it
        const detailOut = film ? ease(f, TL.unfold - 3 + (isLabel ? i : -3), 8, EASE.exit) : 1;
        const fly = isLabel ? (film ? crit(f, TL.unfold + i * 2, 20) : 1) : 0;
        const titleOut = isLabel ? 0 : detailOut;
        // the title flies from its row to the label's place, shrinking from Newsreader 30 to Geist Mono 20 caps; the
        // two faces cross-fade on the way, baseline on baseline
        const tx = lerp(PLAN.x + PLAN.titleX, LABEL_X, fly) + off.x * fly;
        const tb = isLabel ? lerp(base, LABEL_TOP[i] + MONO_BASE * LABEL_SIZE, fly) + off.y * fly : base;
        const size = lerp(30, LABEL_SIZE, fly);
        const mono = clamp01((fly - 0.35) / 0.3);
        // "Infrastructure" steps back while the Database slab is lifted for its code flip (the slab rises over its end)
        const under = i === 3 && film ? 1 - flipPhase(f, FLIPS[1].at, FLIPS[1].hold).lift : 1;
        return (
          <React.Fragment key={i}>
            {detailOut < 0.999 ? (
              <>
                <Line a={rin} b={detailOut} style={{left: PLAN.x + PLAN.indexX, top: base - MONO_BASE * 22, ...TYPE.label, fontSize: 22, color: C.muted}}>
                  {String(i + 1).padStart(2, '0')}
                </Line>
                <Line a={rin} b={detailOut} style={{left: PLAN.x + PLAN.detailX, top: base - SERIF_BASE * 24, fontFamily: FONT.serif, fontWeight: 400, fontSize: 24, lineHeight: 1, color: C.rose}}>
                  {row.detail}
                </Line>
              </>
            ) : null}
            {titleOut < 0.999 ? (
              <div style={{position: 'absolute', left: tx, top: tb, opacity: (fly > 0.5 ? dim : 1) * under}}>
                {mono < 1 ? (
                  <Line a={rin} b={titleOut} style={{left: 0, top: -SERIF_BASE * size, fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: 1, color: C.maroon, opacity: 1 - mono}}>
                    {row.title}
                  </Line>
                ) : null}
                {mono > 0 ? (
                  <div style={{position: 'absolute', left: 0, top: -MONO_BASE * size, ...TYPE.small, fontSize: size, opacity: mono}}>{ROW_LABELS[i]}</div>
                ) : null}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};

// Scenes D–F. D: the demo sentence types large on the page. E: it drops into the prompt bar, which finishes it; send;
// the bar collapses into its button. F: the button opens into Diablo's plan, headed by the whole sentence (so it stays
// readable through the plan), row by row; the card blurs away and the first agent lifts out of it (into scene G).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PLAN_ROWS, TEXT, TL, TREE} from './config';
import {C, CHIP_PX, SHADOW, TYPE, monoW, rgba, shadowK} from './theme';
import {EASE, bump, ease, lerp} from './motion';
import {Box, Caret, Chip, Node, SendButton, World, camAt, nodeW, typed} from './ui';
import {serifW} from './metrics';
import {BAR, BTN, G_CAM0, ROOT} from './geom';

export {BAR, BTN}; // defined in geom.ts, where the sound's cue export reads them too
const LINE1_Y = BAR.y - 22;
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
const BIG = 112;

// The camera pushes in slowly while the line types (the line at the frame's centre), then eases back as it lands in
// the bar (the reference's drift), ending unmoved: the bar settles at y 470 on screen, where scene F's plan opens
// from its button and where the bars of scenes N and U sit.
const camDE = (f: number) =>
  f <= TL.drop
    ? camAt(f, [[TL.page, {x: 540, y: 470, s: 1}], [TL.drop, {x: 540, y: 470, s: 1.06}]], EASE.linear)
    : camAt(f, [[TL.drop, {x: 540, y: 470, s: 1.06}], [TL.drop + 26, {x: 540, y: 540, s: 1}]], EASE.drift);

/** The sentence's characters on screen at f, across both lines (the headline part first). */
const sentenceAt = (f: number) => {
  const full = TEXT.sentence.join(' ');
  const n = TEXT.headline.length + typed(TL.rest, f);
  return full.slice(0, Math.min(full.length, n));
};

export const HeadlineBar: React.FC<{f: number}> = ({f}) => {
  if (f < TL.page || f >= TL.open + 2) return null;
  const cam = camDE(f);
  const drop = ease(f, TL.drop, 7, EASE.settle); // the large line into the bar
  const barIn = ease(f, TL.drop - 1, 9, EASE.settle);
  const collapse = ease(f, TL.collapse, 6, EASE.accel);
  // the large line
  const n = typed(TL.headline, f);
  const bigText = TEXT.headline.slice(0, n);
  const showBig = f < TL.drop + 7; // the large line lands at drop + 7, and the bar's own text takes over on that frame
  const k = lerp(1, 33 / BIG, drop);
  const bigLeft = 540 - serifW(bigText, BIG, 500, -0.02) / 2;
  const left = lerp(bigLeft, TEXT_LEFT, drop);
  const midY = lerp(470, LINE1_Y, drop);
  // the bar
  const bw = lerp(BAR.w, BTN.d, collapse);
  const bh = lerp(BAR.h, BTN.d, collapse);
  const bx = lerp(BAR.x, BTN.x, collapse);
  const ready = ease(f, TL.ready, 4, EASE.enter);
  const press = bump(f, TL.send, 6);
  const sentence = sentenceAt(f);
  const [l1, l2] = [sentence.slice(0, TEXT.sentence[0].length), sentence.slice(TEXT.sentence[0].length + 1)];
  const typingNow = f < TL.ready;
  // A cut, not a crossfade: the large line (display type, scaled) and the bar's text (bar type) cannot sit on each other
  // letter for letter, and half of each showed a double line.
  const textA = (f >= TL.drop + 7 ? 1 : 0) * (1 - ease(f, TL.collapse, 4, EASE.exit));
  return (
    <World cam={cam}>
      {f >= TL.drop - 1 ? (
        <>
          <Box
            x={bx}
            y={BAR.y}
            w={bw}
            h={bh}
            style={{
              background: C.card, // stays white: it shrinks behind the maroon button rather than blending into it
              borderRadius: lerp(BAR.r, BTN.d / 2, collapse),
              boxShadow: shadowK(1 - collapse),
              opacity: barIn,
              transform: `scale(${0.94 + 0.06 * barIn})`,
              overflow: 'hidden',
              filter: collapse > 0 && collapse < 1 ? `blur(${4 * Math.sin(collapse * Math.PI)}px)` : undefined,
            }}
          >
            <div style={{position: 'absolute', left: BAR.pad - (bx - bw / 2 - (BAR.x - BAR.w / 2)), top: BAR.h / 2 - 44 - (BAR.h - bh) / 2, opacity: textA}}>
              <div style={TYPE.bar}>
                {l1}
                {!l2 && typingNow ? <Caret f={f} h={34} typing /> : null}
              </div>
              <div style={TYPE.bar}>
                {l2}
                {l2 && typingNow ? <Caret f={f} h={34} typing /> : null}
              </div>
            </div>
          </Box>
          <SendButton x={BTN.x} y={BTN.y} d={BTN.d} on={ready} press={press} style={{opacity: barIn}} />
        </>
      ) : null}
      {showBig ? (
        <div
          style={{
            position: 'absolute',
            left,
            top: midY - BIG / 2,
            height: BIG,
            display: 'flex',
            alignItems: 'center',
            transform: `scale(${k})`,
            transformOrigin: '0 50%',
            filter: drop > 0 && drop < 1 ? `blur(${6 * Math.sin(drop * Math.PI)}px)` : undefined,
          }}
        >
          <span style={TYPE.display}>{bigText}</span>
          {f < TL.drop ? <Caret f={f} h={96} typing={n < TEXT.headline.length} style={{marginLeft: 6}} /> : null}
        </div>
      ) : null}
    </World>
  );
};

// ---- F: the plan, headed by the sentence it answers (two lines of 40 px and a rule, `head` in all)
export const PLAN = {x: 540, y: 486, w: 880, pad: 44, pitch: 64, head: 116};
const PLAN_H = 2 * PLAN.pad + PLAN.head + PLAN_ROWS.length * PLAN.pitch;
const rowY = (i: number) => PLAN.y - PLAN_H / 2 + PLAN.pad + PLAN.head + PLAN.pitch / 2 + i * PLAN.pitch;
const chipW = (label: string) => monoW(label, CHIP_PX) + 28;

/** The node starts at the row's type size (28 px in the row, 30 px in the node). */
const NODE_IN_ROW = 28 / 30;
/** Where the node starts: centred so that its name (80 px in from the node's left edge) lies on row 1's name. */
const ROW1 = (() => {
  const nameLeft = PLAN.x - PLAN.w / 2 + 84 + chipW('Agent') + 16;
  return {x: nameLeft + NODE_IN_ROW * (nodeW(TREE.root.name) / 2 - 80), y: rowY(0)};
})();

export const Plan: React.FC<{f: number}> = ({f}) => {
  if (f < TL.open || f >= 362) return null;
  const open = ease(f, TL.open, 14, EASE.settle);
  const btnOut = ease(f, TL.open, 7, EASE.exit); // the maroon button shrinks away as the card opens from it
  const w = lerp(BTN.d, PLAN.w, open);
  const h = lerp(BTN.d, PLAN_H, open);
  const x = lerp(BTN.x, PLAN.x, open);
  const y = lerp(BTN.y, PLAN.y, open);
  const head = ease(f, TL.open + 8, 7, EASE.enter); // the sentence is back at the top once the card has opened round it
  const away = ease(f, TL.lift, 12, EASE.camera);
  const lift = ease(f, TL.lift, 14, EASE.settle);
  // the node lifting out of row 1 towards scene G's root (drawn in screen space, landing where G's camera shows it)
  const target = {x: 540 + (ROOT.x - G_CAM0.x) * G_CAM0.s, y: 540 + (ROOT.y - G_CAM0.y) * G_CAM0.s};
  const nx = lerp(ROW1.x, target.x, lift);
  const ny = lerp(ROW1.y, target.y, lift);
  const ns = lerp(NODE_IN_ROW, G_CAM0.s, lift);
  return (
    <AbsoluteFill>
      <Box
        x={x}
        y={y}
        w={w}
        h={h}
        style={{
          background: C.card,
          borderRadius: lerp(BTN.d / 2, 26, open),
          boxShadow: SHADOW,
          overflow: 'hidden',
          opacity: 1 - away,
          filter: away > 0 ? `blur(${18 * away}px)` : undefined,
        }}
      >
        <div style={{position: 'absolute', left: (w - PLAN.w) / 2, top: (h - PLAN_H) / 2, width: PLAN.w, height: PLAN_H}}>
          <div style={{position: 'absolute', left: PLAN.pad, top: PLAN.pad - 8, opacity: head}}>
            {TEXT.sentence.map((line, i) => (
              <div key={i} style={{...TYPE.card, fontSize: 30, lineHeight: '40px', color: C.muted}}>
                {i === 0 ? <span style={{position: 'absolute', left: -13}}>“</span> : null}
                {line}
                {i === TEXT.sentence.length - 1 ? '”' : ''}
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 0, top: PLAN.pad + PLAN.head - 26, width: PLAN.w, height: 1.5, background: rgba(C.maroon, 0.08), opacity: head}} />
          {PLAN_ROWS.map((r, i) => {
            const t = ease(f, TL.rows[i], 9, EASE.enter);
            const yy = rowY(i) - (PLAN.y - PLAN_H / 2);
            const hideName = i === 0 && f >= TL.lift;
            return (
              <div key={i} style={{position: 'absolute', left: 40, top: yy - 22, height: 44, display: 'flex', alignItems: 'center', gap: 16, opacity: t, transform: `translateY(${(1 - t) * 12}px)`, filter: t < 1 ? `blur(${(1 - t) * 4}px)` : undefined}}>
                <div style={{...TYPE.label, fontSize: 22, width: 28, textAlign: 'right'}}>{i + 1}.</div>
                <Chip kind={r.chip} label={r.label} />
                <div style={{...TYPE.card, display: 'flex', gap: 10}}>
                  {r.name ? <span style={{color: C.maroon, opacity: hideName ? 0 : 1}}>{r.name}</span> : null}
                  <span style={{color: C.muted}}>{r.text}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Box>
      {btnOut < 1 ? <Box x={BTN.x} y={BTN.y} w={BTN.d} h={BTN.d} style={{borderRadius: BTN.d / 2, background: C.maroon, transform: `scale(${1 - btnOut})`}} /> : null}
      {f >= TL.lift && f < 360 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: '0 0', transform: `translate(${nx}px, ${ny}px) scale(${ns}) translate(${-nx}px, ${-ny}px)`}}>
          <Node x={nx} y={ny} name={TREE.root.name} glyph={TREE.root.glyph} form={ease(f, TL.lift, 5, EASE.enter)} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};


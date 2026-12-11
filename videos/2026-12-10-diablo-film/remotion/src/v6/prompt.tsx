// Scenes D–F. D: the demo sentence types large on the page, from a fixed left edge. E: it drops into the prompt bar,
// which finishes it; the whole sentence waits a second; send; the bar collapses into its button. F: the button opens
// into Diablo's plan: three agents and what they run on, row by row; the card fades and the first agent lifts out of
// it (into scene G).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BAR, BTN, G_CAM0, ROOT, TL, typedN} from './config';
import {copy, perLang} from './copy';
import {C, CHIP_PX, SHADOW, TYPE, monoW, rgba, shadowK} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Box, Caret, Chip, Node, SendButton, World, camAt, nodeW} from './ui';

const LINE1_Y = BAR.y - 22;
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
const BIG = 112;

// The camera pushes in slowly while the line types (the line at the frame's centre), then eases back as it lands in
// the bar, ending unmoved: the bar settles at y 470 on screen, where the plan opens from its button.
const camDE = (f: number) =>
  f <= TL.drop
    ? camAt(f, [[TL.page, {x: 540, y: 470, s: 1}], [TL.drop, {x: 540, y: 470, s: 1.06}]], EASE.linear)
    : camAt(f, [[TL.drop, {x: 540, y: 470, s: 1.06}], [TL.drop + 30, {x: 540, y: 540, s: 1}]], EASE.drift);

/** The sentence's characters on screen at f, across both lines (the large part first). */
const sentenceAt = (f: number) => {
  const T = copy();
  const full = T.sentence.join(' ');
  const rest = full.length - T.headline.length;
  return full.slice(0, T.headline.length + typedN(rest, TL.rest, f));
};

/** The large line's left edge: the whole large part laid out once and centred, so the letters type into a fixed
 *  place and nothing slides as they come. */
const bigLeft0 = perLang((T) => 540 - serifW(T.headline, BIG, 500, -0.02) / 2);
const DROP_N = 12;

export const HeadlineBar: React.FC<{f: number}> = ({f}) => {
  if (f < TL.page || f >= TL.open + 2) return null;
  const T = copy();
  const cam = camDE(f);
  const drop = ease(f, TL.drop, DROP_N, EASE.camera); // the large line into the bar
  const barIn = ease(f, TL.drop - 1, 10, EASE.settle);
  const collapse = ease(f, TL.collapse, 6, EASE.accel);
  const n = typedN(T.headline.length, TL.headline, f);
  const bigText = T.headline.slice(0, n);
  // The hand-overs happen on whole frames, so no frame of the motion blur shows both layers on top of each other.
  const fr = Math.round(f);
  const showBig = fr < TL.drop + DROP_N; // the large line lands at drop + 12, and the bar's own text takes over then
  const k = lerp(1, 33 / BIG, drop);
  const left = lerp(bigLeft0(), TEXT_LEFT, drop);
  const midY = lerp(470, LINE1_Y, drop);
  const bw = lerp(BAR.w, BTN.d, collapse);
  const bh = lerp(BAR.h, BTN.d, collapse);
  const bx = lerp(BAR.x, BTN.x, collapse);
  const ready = ease(f, TL.ready, 4, EASE.enter);
  const press = bump(f, TL.send, 6);
  const sentence = sentenceAt(f);
  const [l1, l2] = [sentence.slice(0, T.sentence[0].length), sentence.slice(T.sentence[0].length + 1)];
  const typingNow = f < TL.ready;
  // A cut, not a crossfade: the large line and the bar's text cannot sit on each other letter for letter.
  const textA = (fr >= TL.drop + DROP_N ? 1 : 0) * (1 - ease(f, TL.collapse, 4, EASE.exit));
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
              background: C.card,
              borderRadius: lerp(BAR.r, BTN.d / 2, collapse),
              boxShadow: shadowK(1 - collapse),
              opacity: barIn,
              transform: `scale(${0.94 + 0.06 * barIn})`,
              overflow: 'hidden',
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
          }}
        >
          <span style={TYPE.display}>{bigText}</span>
          {fr < TL.drop ? <Caret f={f} h={96} typing={n < T.headline.length} style={{marginLeft: 6}} /> : null}
        </div>
      ) : null}
    </World>
  );
};

// ---- F: the plan: four rows (the sentence was just held whole in the bar, so the card does not repeat it)
export const PLAN = {x: 540, y: 470, w: 880, pad: 40, pitch: 72, head: 0};
const ROWS = 4;
const PLAN_H = 2 * PLAN.pad + PLAN.head + ROWS * PLAN.pitch;
const rowY = (i: number) => PLAN.y - PLAN_H / 2 + PLAN.pad + PLAN.head + PLAN.pitch / 2 + i * PLAN.pitch;
const chipW = (label: string) => monoW(label, CHIP_PX) + 28;
/** The infrastructure row's chip, outlined: it should not outweigh the three agents above it. */
const INFRA_CHIP: React.CSSProperties = {background: 'transparent', color: C.maroon, border: `1.5px solid ${rgba(C.maroon, 0.4)}`, padding: '7.5px 12.5px'};

/** The node starts at the row's type size (28 px in the row, 30 px in the node). */
const NODE_IN_ROW = 28 / 30;
/** Where the node starts: centred so that its name (80 px in from the node's left edge) lies on row 1's name. */
const row1 = perLang((T) => {
  const nameLeft = PLAN.x - PLAN.w / 2 + 44 + chipW(T.plan[0].label) + 16;
  return {x: nameLeft + NODE_IN_ROW * (nodeW(T.tree.root) / 2 - 80), y: rowY(0)};
});

export const Plan: React.FC<{f: number}> = ({f}) => {
  if (f < TL.open || f >= 362) return null;
  const T = copy();
  const open = ease(f, TL.open, 14, EASE.settle);
  const btnOut = ease(f, TL.open, 7, EASE.exit); // the maroon button shrinks away as the card opens from it
  const w = lerp(BTN.d, PLAN.w, open);
  const h = lerp(BTN.d, PLAN_H, open);
  const x = lerp(BTN.x, PLAN.x, open);
  const y = lerp(BTN.y, PLAN.y, open);
  const away = ease(f, TL.lift - 3, 7, EASE.exit); // the card fades before the node rises clear of it
  const lift = ease(f, TL.lift, 14, EASE.settle);
  // the node lifting out of row 1 towards scene G's root (in screen space, landing where G's camera shows it)
  const target = {x: 540 + (ROOT.x - G_CAM0.x) * G_CAM0.s, y: 540 + (ROOT.y - G_CAM0.y) * G_CAM0.s};
  const R1 = row1();
  const nx = lerp(R1.x, target.x, lift);
  const ny = lerp(R1.y, target.y, lift);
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
        }}
      >
        <div style={{position: 'absolute', left: (w - PLAN.w) / 2, top: (h - PLAN_H) / 2, width: PLAN.w, height: PLAN_H}}>
          {T.plan.map((r, i) => {
            const t = ease(f, TL.rows[i], 9, EASE.enter);
            const yy = rowY(i) - (PLAN.y - PLAN_H / 2);
            const hideName = i === 0 && f >= TL.lift;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 44,
                  top: yy - 22,
                  height: 44,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: t,
                  transform: `translateY(${(1 - t) * 12}px)`,
                }}
              >
                <Chip kind={r.chip} label={r.label} style={r.chip === 'infra' ? INFRA_CHIP : undefined} />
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
          <Node x={nx} y={ny} name={T.tree.root} glyph="chat" form={ease(f, TL.lift, 5, EASE.enter)} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

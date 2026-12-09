// «Əsl husser» — the whole reel (19.13 s, 574 frames). Rows 1–2 carry the hook (A/B/C); from f77 every version is
// frame-identical, so the body renders once. Audio is muxed after the render (scripts/audio), so this has no sound.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HOOKS, LANG, LINES, TEXT, type Hook} from './config';
import {COUNTER, HITS, LINE_CUES, rowAt} from './grid';
import {VT} from './theme';
import {DIALOGUE, STICKER, BUBBLE, SCREEN} from './layout';
import {APPLY_BTN} from './ui';
import {EASE, ease, labelIn, lerp, T} from './motion';
import {ensureFonts} from './fonts';
import {Bubble, DialogueLabel, EndText, Sticker, TopBlock} from './overlays';
import {EndLogo, S1, S2, S3, S4, S5, S6} from './shots';

export type ReelHussProps = {hook: Hook};

/** The counter's value at frame f (null when hidden). Hard swaps, then the two rolls; lands on f431. The rolls round
 *  down, so the ease-out's tail cannot show 777 before its frame. */
export const counterAt = (f: number): number | null => {
  const vis = COUNTER.visible.some(([a, b]) => f >= a && f < b);
  if (!vis) return null;
  const {roll1, roll2} = COUNTER;
  if (f >= roll2.to) return roll2.b;
  if (f >= roll2.from) {
    const t = ease(f, roll2.from, roll2.to - roll2.from, EASE.out);
    return Math.min(roll2.b - 1, Math.floor(lerp(roll2.a, roll2.b, t)));
  }
  if (f >= roll1.from) {
    const t = ease(f, roll1.from, roll1.to - roll1.from, EASE.in);
    return Math.min(roll1.b - 1, Math.floor(lerp(roll1.a, roll1.b, t)));
  }
  let n = COUNTER.swaps[0].n;
  for (const s of COUNTER.swaps) if (f >= s.at) n = s.n;
  return n;
};

/** The top label's text at frame f. */
export const topTextAt = (f: number, hook: Hook): string | null => {
  if (f < 77) return HOOKS[hook];
  if (f < 219) return TEXT.topBody;
  if (f < 386) return null;
  if (f < 437) return TEXT.frenzy;
  if (f < 514) return TEXT.finale;
  return null;
};

const Shot: React.FC<{f: number}> = ({f}) => {
  const r = rowAt(f);
  switch (r.shot) {
    case 'S1':
      return <S1 f={f} mode="roles" />;
    case 'S1crop':
      return <S1 f={f} mode="roles" zoom={{s: 1.35, ox: SCREEN.x + APPLY_BTN.x, oy: SCREEN.y + APPLY_BTN.y}} />;
    case 'S2':
      return <S2 f={f} />;
    case 'S3a':
      return <S3 f={f} take="a" />;
    case 'S3b':
      return <S3 f={f} take="b" />;
    case 'S4':
      return <S4 f={f} mood={r.n === 6 ? 'worried' : 'serious'} />;
    case 'S5':
      return <S5 f={f} extra={false} from={r.from} to={r.to} />;
    case 'S5x':
      return <S5 f={f} extra from={r.from} to={r.to} />;
    case 'S2f':
      return <S2 f={f} frantic />;
    case 'S1f':
      return <S1 f={f} mode="filters" zoom={{s: 1.4, ox: SCREEN.x + 470, oy: SCREEN.y + 294}} />;
    case 'S6':
      return <S6 f={f} />;
    case 'END':
      return (
        <AbsoluteFill style={{background: VT.navy}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <EndLogo f={f} at={514} />
          </svg>
        </AbsoluteFill>
      );
  }
};

const Dialogue: React.FC<{f: number}> = ({f}) => {
  const tea = LINE_CUES.tea;
  const sleep = LINE_CUES.sleep;
  const nb = LINE_CUES.neighbour;
  if (f >= tea.start && f < 219) {
    return <DialogueLabel lines={LINES.tea.show} top={DIALOGUE.S3b.y} right={DIALOGUE.S3b.right} enter={labelIn(f, tea.start)} />;
  }
  if (f >= sleep.start && f < 386) {
    const swap = f >= nb.start ? ease(f + 1, nb.start, T.textSwap, EASE.ui) : 1; // f + 1: the new line shows on its own frame, like labelIn
    const lines = f >= nb.start ? LINES.neighbour.show : LINES.sleep.show;
    return (
      <DialogueLabel lines={lines} from={f >= nb.start ? LINES.sleep.show : null} swapT={swap} top={DIALOGUE.S4.y} cx={DIALOGUE.S4.cx} enter={labelIn(f, sleep.start)} />
    );
  }
  return null;
};

export const ReelHuss: React.FC<ReelHussProps> = ({hook}) => {
  ensureFonts();
  const f = useCurrentFrame();
  // the one whole-frame hit: a scale pump on the cut into the frenzy
  const pumpT = (f - 386) / T.pump;
  const pump = pumpT >= 0 && pumpT <= 1 ? 1 + 0.035 * Math.sin(Math.PI * pumpT) : 1;
  const text = topTextAt(f, hook);
  const n = counterAt(f);
  const enter = f >= 386 && f < 437 ? labelIn(f, 386) : {opacity: 1, scale: 1};
  const swapT = f >= 437 && f < 514 ? ease(f + 1, 437, T.textSwap, EASE.ui) : 1;
  return (
    <AbsoluteFill style={{background: '#000000', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${pump})`, transformOrigin: '540px 960px'}}>
        <Shot f={f} />
        <TopBlock text={text} from={f >= 437 ? TEXT.frenzy : null} swapT={swapT} enter={enter} counter={n === null ? null : TEXT.counter(n)} />
        <Dialogue f={f} />
        <Sticker f={f} at={HITS.reply[0]} until={219} cx={STICKER.cx} cy={STICKER.cy} tilt={STICKER.tilt} text={TEXT.sticker} />
        <Bubble f={f} at={HITS.both[0]} until={514} x={BUBBLE.x} y={BUBBLE.y} w={BUBBLE.w} from={TEXT.bubbleFrom} text={TEXT.bubbleText} />
        {f >= 514 && <EndText f={f} urlAt={514 + T.endStagger} ctaAt={514 + 2 * T.endStagger} url={TEXT.url} cta={TEXT.cta} arrowLand={ARROW_LANDS} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** The end card's arrow lands here (the soft tap in the foley). */
export const ARROW_LANDS = 532;

/** Cover: the row 9 extra close-up with «əsl husser» inside the central 1080×1440 (y 240–1680), plus the hook. */
export const HussCover: React.FC<ReelHussProps> = ({hook}) => {
  ensureFonts();
  const f = 380;
  return (
    <AbsoluteFill style={{background: '#000000', overflow: 'hidden'}}>
      <S5 f={f} extra from={355} to={386} />
      <TopBlock text={HOOKS[hook]} counter={null} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center'}}>
        <div lang={LANG} style={{background: '#FFFFFF', color: VT.navy, borderRadius: 26, padding: '22px 44px', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", fontWeight: 700, fontSize: 104, lineHeight: 1.05, letterSpacing: '-0.02em'}}>
          {TEXT.frenzy}
        </div>
      </div>
    </AbsoluteFill>
  );
};

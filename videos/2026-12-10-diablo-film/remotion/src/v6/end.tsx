// Scenes P–R, in screen space.
// P: your turn. Scene O's chat card (empty now) becomes the prompt bar and the page opens out of it: an empty bar, its
//    caret waiting under "What will you build?". On the beat the bar gathers into its button, which fills maroon as it
//    takes the bar in (nothing is sent from an empty bar), and the button grows to the centre of the frame. Q (a hard cut): the button is the bull, which settles into the lockup. R: the tagline
//    and the call to action (v4's ending).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BAR, BTN, PHONE, TL} from './config';
import {copy, perLang} from './copy';
import {C, FIELD_BG, FONT, TYPE, rgba, shadowK} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {FULL, MarkFull} from '../film/Mark';
import {serifW} from '../film/metrics';
import {Box, FieldShape, SendButton} from './ui';
import {pushO} from './chat';

// ---- P
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;
/** Scene O's card as it hands over: pushed about its centre. */
const K0 = pushO(TL.bar3);
/** A slow push about the bar from the handover to the press (at most 4 %: the button stays inside the safe area). */
const pushP = (f: number) => 1 + 0.04 * ease(f, TL.bar3, TL.press3 - TL.bar3, EASE.linear);
/** The page opening out of the bar like a card going full screen: from the bar's own shape to just past the frame's
 *  edges (the bar sits above the centre, so it grows further down than up), in 14 frames. */
const PAGE_END = {hw: 600, hh: 660};

/** The opening page as a shape for the tag (page colours inside it until it covers the frame). */
export const pageRect = (f: number): FieldShape | null => {
  if (f < TL.pageOpen || f >= TL.pageOpen + 14) return null;
  const e = ease(f, TL.pageOpen, 14, EASE.camera);
  const p = pushP(f);
  const hw = lerp((BAR.w / 2) * p, PAGE_END.hw, e);
  const hh = lerp((BAR.h / 2) * p, PAGE_END.hh, e);
  return {x: BAR.x, y: BAR.y, hw, hh, r: lerp(BAR.r * p, 72, e), ground: 0};
};

export const SceneP: React.FC<{f: number}> = ({f}) => {
  if (f < TL.bar3 || f >= TL.bull) return null;
  const T = copy();
  const m = ease(f, TL.bar3, 12, EASE.camera); // the card → the bar
  const white = ease(f, TL.bar3 + 7, 6, EASE.linear); // glass while it changes shape, white as it lands
  const page = pageRect(f);
  const opened = f >= TL.pageOpen + 14;
  const push = pushP(f);
  const collapse = ease(f, TL.press3, 6, EASE.accel);
  const grow = ease(f, TL.grow, 18, EASE.camera);
  const place = ease(f, TL.bar3 + 10, 10, EASE.enter) * (1 - ease(f, TL.press3, 4, EASE.exit));
  const btnIn = ease(f, TL.bar3 + 8, 10, EASE.settle); // once the bar's end has passed the button's place
  const on = ease(f, TL.press3 + 2, 5, EASE.linear); // fills as the bar gathers into it, not before
  // the card → the bar → the button
  let w = lerp(PHONE.w * K0, BAR.w, m);
  let h = lerp(PHONE.h * K0, BAR.h, m);
  let x = 540;
  const y = lerp(PHONE.y, BAR.y, m);
  let r = lerp(PHONE.r * K0, BAR.r, m);
  w = lerp(w, BTN.d, collapse);
  h = lerp(h, BTN.d, collapse);
  x = lerp(x, BTN.x, collapse);
  r = lerp(r, BTN.d / 2, collapse);
  // the caret: steady while the bar forms, then blinking (15 frames on, 15 off); gone at the press
  const blinkOn = f < TL.blinkFrom || Math.floor((f - TL.blinkFrom) / 15) % 2 === 0;
  const caretA = f >= TL.press3 ? 0 : ease(f, TL.bar3 + 8, 6, EASE.enter) * (blinkOn ? 1 : 0);
  // the button grown to the centre, in screen space
  const btn = {x: 540 + (BTN.x - 540) * push, y: 470 + (BTN.y - 470) * push, d: BTN.d * push};
  const gx = lerp(btn.x, 540, grow);
  const gy = lerp(btn.y, 540, grow);
  const gd = lerp(btn.d, 300, grow);
  return (
    <AbsoluteFill>
      {!opened ? (
        <AbsoluteFill>
          <AbsoluteFill style={{background: C.maroon}} />
          <AbsoluteFill style={{background: FIELD_BG}} />
          {page ? <Box x={page.x} y={page.y} w={2 * page.hw} h={2 * page.hh} style={{borderRadius: page.r, background: C.page}} /> : null}
        </AbsoluteFill>
      ) : null}
      {f < TL.grow ? (
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 470px'}}>
          {white < 1 ? (
            <Box x={x} y={y} w={w} h={h} style={{borderRadius: r, background: rgba(C.cream, 0.09), border: `1.5px solid ${rgba(C.cream, 0.3)}`, opacity: 1 - white}} />
          ) : null}
          <Box
            x={x}
            y={y}
            w={w}
            h={h}
            style={{
              borderRadius: r,
              background: C.card,
              opacity: white,
              boxShadow: shadowK(ease(f, TL.pageOpen + 4, 10, EASE.linear) * (1 - collapse)),
              overflow: 'hidden',
            }}
          >
            <div style={{position: 'absolute', left: TEXT_LEFT + 16 - (x - w / 2), top: h / 2 - 22, ...TYPE.bar, color: rgba(C.muted, 0.85), opacity: place}}>{T.placeholder}</div>
          </Box>
          <Box x={TEXT_LEFT} y={470} w={2.5} h={38} style={{background: C.maroon, opacity: caretA}} />
          <SendButton x={BTN.x} y={BTN.y} d={BTN.d} on={on} style={{opacity: btnIn, transform: `scale(${0.7 + 0.3 * btnIn})`}} />
        </AbsoluteFill>
      ) : (
        <Box x={gx} y={gy} w={gd} h={gd} style={{borderRadius: gd / 2, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Glyph name="send" size={gd * 0.44} color={C.cream} stroke={2.2} style={{opacity: 1 - ease(f, TL.grow, 6, EASE.exit)}} />
        </Box>
      )}
    </AbsoluteFill>
  );
};

// ---- Q and R: the lockup (v4's)
const MARK_H = 176;
const MARK_W = (MARK_H * FULL.w) / FULL.h;
const GAP = 30;
const LY = 413;
const BIG_H = 360;
const lockup = perLang((T) => {
  const wordW = serifW(T.word, 124, 500, -0.02);
  return {left: 540 - (MARK_W + GAP + wordW) / 2, ctaW: serifW(T.cta, 30) + 84};
});

export const SceneVW: React.FC<{f: number}> = ({f}) => {
  if (f < TL.bull) return null;
  const T = copy();
  const L = lockup();
  // A hard cut on the hit: the maroon button is the bull, a touch large, settling (no morph between the two shapes).
  const bullIn = ease(f, TL.bull, 10, EASE.settle);
  const lock = ease(f, TL.lockup, 18, EASE.camera);
  const h = lerp(BIG_H, MARK_H, lock);
  const cx = lerp(540, L.left + MARK_W / 2, lock);
  const cy = lerp(540, LY, lock);
  const word = ease(f, TL.wordmark, 14, EASE.enter);
  const tag = ease(f, TL.tagline - 4, 10, EASE.enter);
  const cta = ease(f, TL.cta, 12, EASE.settle);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: cx - (h * FULL.w) / FULL.h / 2, top: cy - h / 2, transform: `scale(${1.05 - 0.05 * bullIn})`}}>
        <MarkFull height={h} color={C.maroon} eye={C.page} blink={bump(f, TL.blink, 8)} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: L.left + MARK_W + GAP,
          top: LY - 70,
          height: 140,
          display: 'flex',
          alignItems: 'center',
          maskImage: `linear-gradient(to right, black ${lerp(-30, 100, word)}%, transparent ${lerp(0, 130, word)}%)`,
          WebkitMaskImage: `linear-gradient(to right, black ${lerp(-30, 100, word)}%, transparent ${lerp(0, 130, word)}%)`,
          transform: `translateX(${(1 - word) * -24}px)`,
        }}
      >
        <span style={{...TYPE.word, color: C.maroon}}>{T.word}</span>
      </div>
      {T.tagline.map((line, li) => (
        <div
          key={li}
          style={{
            position: 'absolute',
            left: 0,
            width: 1080,
            top: LY + 144 + 44 * li - 22,
            height: 44,
            textAlign: 'center',
            fontFamily: FONT.serif,
            fontWeight: 400,
            fontSize: 34,
            lineHeight: '44px',
            color: C.muted,
            whiteSpace: 'pre',
            opacity: tag,
            transform: `translateY(${(1 - tag) * 12}px)`,
          }}
        >
          {line}
        </div>
      ))}
      <Box
        x={540}
        y={LY + 304}
        w={L.ctaW}
        h={76}
        style={{
          borderRadius: 38,
          background: C.maroon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: ease(f, TL.cta, 5, EASE.linear),
          transform: `scale(${0.9 + 0.1 * cta})`,
        }}
      >
        <span style={{...TYPE.node, color: C.cream}}>{T.cta}</span>
      </Box>
    </AbsoluteFill>
  );
};

// Scenes R–W, in screen space.
// R: the files' circle turns maroon around a folder, the clinic's code under its own name; the camera pushes into it
//    until it is the field.
// S: on the field, each change is a sentence and each version is kept; the Live tag moves to the newest. The field
//    then irises into a disc (the sentence) and takes the list with it.
// T: a belt runs from the disc to a second circle (the system); they become two dots beside a pill with the promise.
// U: the pill becomes an empty prompt bar, its caret waiting; it gathers into its button. V: the button becomes the
//    bull, which settles into the lockup. W: the tagline and the call to action.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FILES, TEXT, TL, VERSIONS} from './config';
import {C, FIELD_BG, FONT, SHADOW, TYPE, mix, rgba, shadowK} from './theme';
import {EASE, bump, clamp01, ease, lerp} from './motion';
import {Box, FieldShape, SendButton} from './ui';
import {Glyph} from './Glyph';
import {FULL, MarkFull} from './Mark';
import {serifW} from './metrics';
import {Q_CIRCLE} from './ship';
import {BAR, BTN} from './prompt';

// ---- R
/** The push into the circle: its scale, smooth exponential growth that fills the frame by 1340. */
const pushR = (f: number) => {
  const t = clamp01((f - TL.push) / 20);
  return Math.pow(6.6, t * t);
};
/** The circle's scale: a slow drift from 1270, then the push. */
const circleK = (f: number) => (1 + 0.05 * ease(f, 1270, 50, EASE.linear)) * pushR(f);

/** The maroon circle while the push carries it over the truth tag, for the tag's colour (FieldShape in ui.tsx). */
export const pushDisc = (f: number): FieldShape | null => {
  if (f < TL.push || f >= TL.push + 19) return null; // by 1339 it covers the tag (its far corner is 672 px out)
  const r = (Q_CIRCLE / 2) * circleK(f);
  return {x: 540, y: 540, half: r, r, ground: 1};
};

export const SceneR: React.FC<{f: number}> = ({f}) => {
  if (f < 1270 || f >= TL.push + 21) return null;
  const iris = ease(f, TL.maroon, 10, EASE.settle);
  const k = circleK(f);
  const d = Q_CIRCLE * k;
  const out = ease(f, TL.push, 7, EASE.exit);
  const folder = ease(f, TL.folder, 12, EASE.settle);
  const name = ease(f, TL.folder + 5, 10, EASE.enter);
  const g = 108 * k; // the folder spans 17 of the glyph's 24 units: about 77 px across in a 252 px circle
  return (
    <AbsoluteFill>
      <Box x={540} y={540} w={d} h={d} style={{borderRadius: d / 2, background: C.card, boxShadow: SHADOW, opacity: 1 - ease(f, TL.maroon + 9, 2, EASE.linear)}} />
      <Box x={540} y={540} w={d * iris} h={d * iris} style={{borderRadius: d, background: C.maroon}} />
      {/* the folder, and under the circle the name the files card carried */}
      <div style={{position: 'absolute', left: 540 - g / 2, top: 540 - g / 2, width: g, height: g, opacity: folder * (1 - out), transform: `translateY(${(1 - folder) * 10}px) scale(${0.85 + 0.15 * folder})`}}>
        <Glyph name="folder" size={g} color={C.cream} stroke={1.5} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 540 + d / 2 + 28, textAlign: 'center', ...TYPE.chip, fontSize: 26, color: C.maroon, opacity: name * (1 - out), transform: `translateY(${(1 - name) * 10}px)`}}>
        {FILES.root}
      </div>
    </AbsoluteFill>
  );
};

// ---- S, and the iris that closes it into T's first disc
const S_CHIP = {x: 590, w: 720, h: 80, ys: [390, 490, 590]};
const S_LINE_X = 190;
const T_L = {x: 380, y: 470, r: 110};
/** The iris's radius: the field closes into the left disc over 18 frames from TL.iris. */
const irisR = (f: number) => lerp(930, T_L.r, ease(f, TL.iris, 18, EASE.camera));

/** The field while the iris closes it, for the tag's colour (FieldShape in ui.tsx); outside it the page is back. */
export const irisDisc = (f: number): FieldShape | null => {
  if (f < TL.iris || f >= TL.iris + 18) return null;
  const r = irisR(f);
  return {x: T_L.x, y: T_L.y, half: r, r, ground: 1};
};

export const SceneS: React.FC<{f: number}> = ({f}) => {
  if (f < TL.push + 20 || f >= TL.iris + 18) return null;
  const depth = ease(f, TL.push + 21, 12, EASE.linear);
  const flat = ease(f, TL.iris + 6, 12, EASE.linear); // the field's light goes flat as it closes into the disc
  const out = ease(f, TL.iris + 7, 8, EASE.linear); // the list fades as the iris's edge crosses it (1447-1455)
  const line = ease(f, TL.versions[0] - 6, 40, EASE.camera);
  const live = ease(f, TL.live3, 12, EASE.settle);
  const push = 1 + 0.03 * ease(f, TL.push + 20, 100, EASE.linear);
  const liveY = lerp(S_CHIP.ys[1], S_CHIP.ys[2], live);
  const liveA = ease(f, TL.versions[1] + 6, 8, EASE.enter);
  const right = S_CHIP.x + S_CHIP.w / 2 - 20;
  const clip = f >= TL.iris ? `circle(${irisR(f)}px at ${T_L.x}px ${T_L.y}px)` : undefined;
  return (
    <AbsoluteFill style={{background: C.maroon, clipPath: clip}}>
      <AbsoluteFill style={{background: FIELD_BG, opacity: depth * (1 - flat)}} />
      <AbsoluteFill style={{opacity: 1 - out, transform: `scale(${push})`, transformOrigin: '540px 490px'}}>
        <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <line x1={S_LINE_X} y1={S_CHIP.ys[0]} x2={S_LINE_X} y2={S_CHIP.ys[0] + (S_CHIP.ys[2] - S_CHIP.ys[0]) * line} stroke={rgba(C.cream, 0.3)} strokeWidth={2} />
          {S_CHIP.ys.map((y, i) => {
            const t = ease(f, TL.versions[i], 10, EASE.settle);
            const isLive = i === 1 ? 1 - live : i === 2 ? live : 0;
            return (
              <g key={i} opacity={t}>
                <circle cx={S_LINE_X} cy={y} r={8} fill={C.cream} />
                <circle cx={S_LINE_X} cy={y} r={15} fill="none" stroke={rgba(C.cream, 0.7 * isLive * liveA)} strokeWidth={2} />
                <line x1={S_LINE_X + 8} y1={y} x2={S_CHIP.x - S_CHIP.w / 2} y2={y} stroke={rgba(C.cream, 0.3)} strokeWidth={2} />
              </g>
            );
          })}
        </svg>
        {VERSIONS.map((v, i) => {
          const t = ease(f, TL.versions[i], 12, EASE.settle);
          const savedA = i === 0 ? 1 : i === 1 ? live : 0;
          return (
            <Box
              key={v.v}
              x={S_CHIP.x}
              y={S_CHIP.ys[i]}
              w={S_CHIP.w}
              h={S_CHIP.h}
              style={{
                borderRadius: 24,
                background: rgba(C.cream, 0.09),
                border: `1.5px solid ${rgba(C.cream, 0.28)}`,
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                paddingLeft: 26,
                opacity: t,
                transform: `translateX(${(1 - t) * 40}px)`,
                filter: t < 1 ? `blur(${(1 - t) * 5}px)` : undefined,
              }}
            >
              <span style={{...TYPE.chip, color: C.pink}}>{v.v}</span>
              <span style={{...TYPE.card, fontSize: 28, color: C.cream}}>{v.text}</span>
              <span style={{position: 'absolute', right: 26, ...TYPE.chip, color: rgba(C.cream, 0.66), opacity: savedA}}>Saved</span>
            </Box>
          );
        })}
        {/* the Live tag: on v2, then on v3 */}
        <div
          style={{
            position: 'absolute',
            right: 1080 - right,
            top: liveY - 21,
            height: 42,
            padding: '0 16px',
            borderRadius: 21,
            background: C.cream,
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            opacity: liveA,
            transform: `scale(${1 + 0.08 * bump(f, TL.live3 + 8, 8)})`,
          }}
        >
          <div style={{width: 9, height: 9, borderRadius: 4.5, background: C.maroon}} />
          <span style={{...TYPE.chip, color: C.maroon}}>Live</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---- T and U
const T_R = {x: 700, y: 470, r: 150};
const PROMISE_W = serifW(TEXT.promise, 33) + 96;
const PILL_T = {x: 540, y: 470, w: PROMISE_W, h: 96};
const DOT_L = {x: PILL_T.x - PILL_T.w / 2 - 44, y: 470};
const DOT_R = {x: PILL_T.x + PILL_T.w / 2 + 44, y: 470};
const TEXT_LEFT = BAR.x - BAR.w / 2 + BAR.pad;

/** The outer tangents of two circles (top and bottom), as [x1, y1, x2, y2]. */
const tangents = (a: {x: number; y: number; r: number}, b: {x: number; y: number; r: number}) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const ux = dx / d;
  const uy = dy / d;
  const c = (b.r - a.r) / d; // n · u
  const s = Math.sqrt(Math.max(0, 1 - c * c));
  return [1, -1].map((k) => {
    // n = c·u ± s·perp(u)
    const nx = c * ux - k * s * uy;
    const ny = c * uy + k * s * ux;
    return [a.x - a.r * nx, a.y - a.r * ny, b.x - b.r * nx, b.y - b.r * ny];
  });
};

export const SceneTU: React.FC<{f: number}> = ({f}) => {
  if (f < TL.iris || f >= TL.bull) return null;
  // the iris (drawn by scene S while it closes): the field becomes the left disc
  const R = irisR(f);
  // T → the promise
  const m = ease(f, TL.promise, 16, EASE.camera);
  const L = {x: lerp(T_L.x, DOT_L.x, m), y: 470, r: lerp(R, 11, m)};
  const Rc = {x: lerp(T_R.x, DOT_R.x, m), y: 470, r: lerp(T_R.r, 11, m)};
  const ring = ease(f, TL.belt, 12, EASE.camera);
  const belt = ease(f, TL.belt + 3, 10, EASE.enter) * (1 - ease(f, TL.promise, 6, EASE.exit));
  const labL = Math.min(ease(f, TL.belt + 3, 10, EASE.enter), 1 - ease(f, TL.promise, 4, EASE.exit));
  const labR = Math.min(ease(f, TL.belt + 11, 10, EASE.enter), 1 - ease(f, TL.promise, 4, EASE.exit));
  const pill = ease(f, TL.promise + 4, 14, EASE.settle);
  // the promise comes in as the pill opens and stays until the caret has reached the bar's start
  const words = ease(f, TL.promise + 6, 9, EASE.enter) * (1 - ease(f, TL.bar3 + 8, 6, EASE.exit));
  // U: the pill → the bar; the dots → the caret and the send button
  const u = ease(f, TL.bar3, 15, EASE.settle);
  const collapse = ease(f, TL.press3, 6, EASE.accel);
  const grow = ease(f, TL.grow, 18, EASE.camera);
  const place = ease(f, TL.bar3 + 13, 10, EASE.enter) * (1 - ease(f, TL.press3, 4, EASE.exit));
  // a slow push from the promise to the press; at most 8 % so the button stays inside the title-safe area
  const push = 1 + 0.08 * ease(f, TL.promise, TL.press3 - TL.promise, EASE.linear);
  const unpush = grow; // the button leaves the pushed space as it grows to the centre
  let bw = lerp(lerp(PILL_T.h, PILL_T.w, pill), BAR.w, u);
  let bh = lerp(PILL_T.h, BAR.h, u);
  let bx = 540;
  let br = lerp(PILL_T.h / 2, BAR.r, u);
  bw = lerp(bw, BTN.d, collapse);
  bh = lerp(bh, BTN.d, collapse);
  bx = lerp(bx, BTN.x, collapse);
  br = lerp(br, BTN.d / 2, collapse);
  // send button (from the right dot)
  const sx = lerp(Rc.x, BTN.x, u);
  const sd = lerp(2 * Rc.r, BTN.d, u);
  const on = ease(f, TL.press3, 4, EASE.linear);
  // caret (from the left dot)
  const cx = lerp(L.x, TEXT_LEFT, u);
  const cw = lerp(2 * L.r, 2.5, u);
  const chh = lerp(2 * L.r, 38, u);
  const blinkOn = f < TL.blinkFrom || Math.floor((f - TL.blinkFrom) / 15) % 2 === 0;
  // Gone at the press: its blink would otherwise bring it back at 1652, outside the bar as the bar gathers away from it.
  const caretA = f >= TL.press3 ? 0 : f >= TL.bar3 + 15 ? (blinkOn ? 1 : 0) : 1;
  // the grown button, in screen space
  const btnScreen = {x: 540 + (BTN.x - 540) * push, y: 470 + (BTN.y - 470) * push, d: BTN.d * push};
  const gx = lerp(btnScreen.x, 540, grow);
  const gy = lerp(btnScreen.y, 540, grow);
  const gd = lerp(btnScreen.d, 300, grow);
  return (
    <AbsoluteFill>
      {/* the closed disc (until the promise; then it is the moving dot below) */}
      {m <= 0 && f >= TL.iris + 18 ? <AbsoluteFill style={{background: C.maroon, clipPath: `circle(${L.r}px at ${L.x}px ${L.y}px)`}} /> : null}
      {unpush < 1 ? (
        <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 470px', opacity: f >= TL.grow ? 0 : 1}}>
          <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            {ring > 0 && u <= 0 ? (
              <circle cx={Rc.x} cy={Rc.y} r={Rc.r} fill="none" stroke={C.maroon} strokeWidth={2.5} pathLength={1} strokeDasharray={`${ring} 1`} transform={`rotate(180 ${Rc.x} ${Rc.y})`} />
            ) : null}
            {belt > 0
              ? tangents(L, Rc).map(([x1, y1, x2, y2], i) => (
                  <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.maroon} strokeWidth={2} strokeDasharray="8 10" strokeDashoffset={-(f - TL.belt) * 1.6} opacity={belt} />
                ))
              : null}
          </svg>
          {/* labels */}
          <div style={{position: 'absolute', left: T_L.x - 120, width: 240, top: T_L.y - 18, textAlign: 'center', ...TYPE.node, color: C.cream, opacity: labL}}>Sentence</div>
          <div style={{position: 'absolute', left: T_R.x - 120, width: 240, top: T_R.y - 18, textAlign: 'center', ...TYPE.node, fontSize: 32, opacity: labR}}>System</div>
          {/* the pill, then the bar */}
          {pill > 0 ? (
            <Box
              x={bx}
              y={470}
              w={bw}
              h={bh}
              style={{
                opacity: ease(f, TL.promise + 4, 4, EASE.linear),
                background: C.card, // stays white: it shrinks behind the maroon button rather than blending into it
                borderRadius: br,
                boxShadow: shadowK(1 - collapse),
                overflow: 'hidden',
                filter: collapse > 0 && collapse < 1 ? `blur(${4 * Math.sin(collapse * Math.PI)}px)` : undefined,
              }}
            >
              <div style={{position: 'absolute', left: bw / 2 - (PROMISE_W - 96) / 2, top: bh / 2 - 22, ...TYPE.bar, opacity: words, filter: words < 1 && f > TL.bar3 ? `blur(${(1 - words) * 4}px)` : undefined}}>
                {TEXT.promise}
              </div>
              <div style={{position: 'absolute', left: TEXT_LEFT + 16 - (bx - bw / 2), top: bh / 2 - 22, ...TYPE.bar, color: rgba(C.muted, 0.85), opacity: place}}>
                {TEXT.placeholder}
              </div>
            </Box>
          ) : null}
          {/* the left disc's dot → the caret */}
          {m > 0 ? (
            <Box x={cx} y={470} w={cw} h={chh} style={{borderRadius: lerp(L.r, 1, u), background: C.maroon, opacity: caretA}} />
          ) : null}
          {/* the right circle's dot → the send button */}
          {u > 0 ? (
            <SendButton x={lerp(sx, BTN.x, collapse)} y={470} d={sd} on={on} style={{boxShadow: `inset 0 0 0 ${2.5 * (1 - u)}px ${C.maroon}`, background: mix(C.page, mix('#E6DCD6', C.maroon, on), u)}} />
          ) : null}
        </AbsoluteFill>
      ) : null}
      {/* the button, grown to the centre */}
      {f >= TL.grow ? (
        <Box x={gx} y={gy} w={gd} h={gd} style={{borderRadius: gd / 2, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Glyph name="send" size={gd * 0.44} color={C.cream} stroke={2.2} style={{opacity: 1 - ease(f, TL.grow, 6, EASE.exit)}} />
        </Box>
      ) : null}
    </AbsoluteFill>
  );
};

// ---- V and W: the lockup
const MARK_H = 176;
const MARK_W = (MARK_H * FULL.w) / FULL.h;
const GAP = 30;
const WORD_W = serifW(TEXT.word, 124, 500, -0.02);
const LOCK_LEFT = 540 - (MARK_W + GAP + WORD_W) / 2;
const LY = 413;
const BIG_H = 360;

export const SceneVW: React.FC<{f: number}> = ({f}) => {
  if (f < TL.bull) return null;
  // A hard cut on the boom: the maroon disc is the bull, a touch large, settling (no morph between the two shapes).
  const bullIn = ease(f, TL.bull, 10, EASE.settle);
  const lock = ease(f, TL.lockup, 18, EASE.camera);
  const h = lerp(BIG_H, MARK_H, lock);
  const cx = lerp(540, LOCK_LEFT + MARK_W / 2, lock);
  const cy = lerp(540, LY, lock);
  const word = ease(f, TL.wordmark, 14, EASE.enter);
  const tag = ease(f, TL.tagline - 4, 10, EASE.enter); // the tagline whole, read from about 1728
  const cta = ease(f, TL.cta, 12, EASE.settle);
  const ctaW = serifW(TEXT.cta, 30) + 84;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: cx - ((h * FULL.w) / FULL.h) / 2,
          top: cy - h / 2,
          transform: `scale(${1.05 - 0.05 * bullIn})`,
        }}
      >
        <MarkFull height={h} color={C.maroon} eye={C.page} blink={bump(f, TL.blink, 8)} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: LOCK_LEFT + MARK_W + GAP,
          top: LY - 70,
          height: 140,
          display: 'flex',
          alignItems: 'center',
          clipPath: `inset(-20px ${(1 - word) * 100}% -20px 0)`,
          transform: `translateX(${(1 - word) * -24}px)`,
        }}
      >
        <span style={{...TYPE.word, color: C.maroon}}>{TEXT.word}</span>
      </div>
      {TEXT.tagline.map((line, li) => (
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
            filter: tag < 1 ? `blur(${(1 - tag) * 3}px)` : undefined,
          }}
        >
          {line}
        </div>
      ))}
      <Box
        x={540}
        y={LY + 304}
        w={ctaW}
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
        <span style={{...TYPE.node, color: C.cream}}>{TEXT.cta}</span>
      </Box>
    </AbsoluteFill>
  );
};

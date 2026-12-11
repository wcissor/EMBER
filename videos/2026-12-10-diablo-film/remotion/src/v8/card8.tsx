// Diablo's morning message for v8 (beats D and E) as a glass card on the soft page: the bull on its maroon tile and
// the name, the time, the night's news in two lines, and the two buttons. Once the person taps the refund, the buttons
// give way to the three steps Diablo takes, each with its glyph: in grey with a spinner while it is being done, in
// maroon with a check once it is. The app windows open out of the step being done (stepRect), and Diablo's cursor
// comes out of it.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {MarkFull} from '../film/Mark';
import {EASE, clamp01, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {Copy} from '../v7/copy';
import {G7} from '../v7/glyphs';
import {GlassPane} from './glass';
import {Copy8} from './copy8';

/** The card's width, corner radius, its height before and after the tap, and the rows of the steps (card space,
 *  each row's centre). */
export const CARD8 = {w: 480, r: 36, h0: 316, h1: 418, rows: [262, 324, 386], rowH: 58};
const PAD = 28;
const LINE_Y = [130, 180]; // the two lines' centres
const BTN = {y: 226, h: 60};

/** The news lines' size: 38 px, or smaller if the language's longer line would not fit the card. */
const linePx = (lines: [string, string]) => {
  const w = Math.max(...lines.map((l) => serifW(l, 1, 400)));
  return Math.min(38, Math.floor((CARD8.w - 2 * PAD) / w));
};

/** A step's row in the frame, for a card at (x, y): where a window opens out of and the cursor starts from. */
export const stepRect = (x: number, y: number, i: number) => ({
  x: x + 14,
  y: y + CARD8.rows[i] - CARD8.rowH / 2,
  w: CARD8.w - 28,
  h: CARD8.rowH,
});

/** A frame that never comes: a step not started, a tap not made. A frame before 0 means it happened before the scene. */
export const NEVER = Number.POSITIVE_INFINITY;
/** When each step starts (spinner) and is done (check). */
export type StepTimes = {start: number; done: number}[];
const at = (f: number, t: number, dur: number) => (t === NEVER ? 0 : ease(f, t, dur, EASE.enter));

const serif = (size: number, color: string, weight = 400): React.CSSProperties => ({
  fontFamily: FONT.serif,
  fontWeight: weight,
  fontSize: size,
  lineHeight: 1,
  letterSpacing: '-0.01em',
  color,
  whiteSpace: 'pre',
});

const Spinner: React.FC<{f: number; size: number}> = ({f, size}) => (
  <svg width={size} height={size} viewBox="0 0 30 30" style={{display: 'block', transform: `rotate(${(f * 18) % 360}deg)`}}>
    <circle cx={15} cy={15} r={11.5} fill="none" stroke={rgba(C.maroon, 0.14)} strokeWidth={3} />
    <path d="M15 3.5a11.5 11.5 0 0 1 11.5 11.5" fill="none" stroke={C.maroon} strokeWidth={3} strokeLinecap="round" />
  </svg>
);

export const MorningCard: React.FC<{
  f: number;
  x: number;
  y: number;
  T: Copy;
  T8: Copy8['card'];
  /** The frame the refund is tapped (NEVER: not yet). */
  tapAt: number;
  steps: StepTimes;
  opacity?: number;
  lift?: number;
  /** The white in the glass (v9 draws the card solid, as an app's card on the flat field). */
  tint?: number;
}> = ({f, x, y, T, T8, tapAt, steps, opacity = 1, lift = 0.3, tint = 0.62}) => {
  const tapped = f >= tapAt;
  const open = tapAt === NEVER ? 0 : ease(f, tapAt + 2, 12, EASE.camera);
  const h = lerp(CARD8.h0, CARD8.h1, open);
  const px = linePx(T.ping.lines);
  const press = tapped ? Math.sin(clamp01((f - tapAt) / 8) * Math.PI) : 0;
  const btnW = (s: string) => serifW(s, 28, 400) + 56;
  const actW = btnW(T.ping.act);
  const laterW = btnW(T.ping.later);
  return (
    <GlassPane x={x} y={y} w={CARD8.w} h={h} r={CARD8.r} tint={tint} frost={16} lift={lift} opacity={opacity}>
      {/* the bull on its tile, the name, the time */}
      <div style={{position: 'absolute', left: PAD, top: 28, width: 52, height: 52, borderRadius: 15, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <MarkFull height={34} color={C.cream} />
      </div>
      <div style={{position: 'absolute', left: 96, top: 54 - 16, height: 32, display: 'flex', alignItems: 'center', ...serif(30, C.maroon, 500)}}>{T.ping.app}</div>
      <div style={{position: 'absolute', right: PAD + 2, top: 54 - 12, fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: '24px', color: C.muted}}>{T.ping.when}</div>
      {/* the news */}
      {T.ping.lines.map((line, i) => (
        <div key={i} style={{position: 'absolute', left: PAD, top: LINE_Y[i] - px / 2 - 4, height: px + 8, display: 'flex', alignItems: 'center', ...serif(px, C.maroon)}}>
          {line}
        </div>
      ))}
      {/* the buttons, until the tap */}
      {open < 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - clamp01(open / 0.4)}}>
          <div
            style={{
              position: 'absolute',
              left: CARD8.w - PAD - actW - 14 - laterW,
              top: BTN.y,
              width: laterW,
              height: BTN.h,
              borderRadius: BTN.h / 2,
              boxSizing: 'border-box',
              border: `1.5px solid ${rgba(C.maroon, 0.3)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              ...serif(28, C.maroon),
            }}
          >
            {T.ping.later}
          </div>
          <div
            style={{
              position: 'absolute',
              left: CARD8.w - PAD - actW,
              top: BTN.y,
              width: actW,
              height: BTN.h,
              borderRadius: BTN.h / 2,
              background: C.maroon,
              transform: `scale(${(1 - 0.07 * press).toFixed(4)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              ...serif(28, C.cream),
            }}
          >
            {T.ping.act}
          </div>
        </div>
      ) : null}
      {/* the steps, once tapped */}
      {open > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: clamp01((open - 0.3) / 0.7), overflow: 'hidden', borderRadius: CARD8.r}}>
          <div style={{position: 'absolute', left: PAD, right: PAD, top: 222, height: 1.5, background: rgba(C.maroon, 0.1)}} />
          {T.steps.map((s, i) => {
            const t = steps[i] ?? {start: NEVER, done: NEVER};
            const started = f >= t.start;
            const doneK = at(f, t.done, 8);
            const doing = started && doneK < 1;
            const cy = CARD8.rows[i];
            const glow = doing ? at(f, t.start, 6) * (1 - doneK) : 0;
            const label = (text: string, color: string, a: number, dy: number) => (
              <div style={{position: 'absolute', left: 88, top: cy - 17, height: 34, display: 'flex', alignItems: 'center', opacity: a, transform: `translateY(${dy}px)`, ...serif(30, color)}}>
                {text}
              </div>
            );
            return (
              <React.Fragment key={i}>
                {glow > 0 ? (
                  <div style={{position: 'absolute', left: 14, right: 14, top: cy - CARD8.rowH / 2, height: CARD8.rowH, borderRadius: 18, background: rgba(C.maroon, 0.05 * glow)}} />
                ) : null}
                <div
                  style={{
                    position: 'absolute',
                    left: PAD,
                    top: cy - 21,
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: rgba(C.maroon, 0.07),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: started ? 1 : 0.45,
                  }}
                >
                  <G7 name={s.glyph} size={23} />
                </div>
                {/* a step still to come stays readable: 0.85 of the muted grey (0.8 measured 4.44:1 on the glass card) */}
                {doneK < 1 ? label(T8.doing[i], C.muted, (started ? 1 : 0.85) * (1 - doneK), -6 * doneK) : null}
                {doneK > 0 ? label(s.text, C.maroon, doneK, 6 * (1 - doneK)) : null}
                <div style={{position: 'absolute', left: CARD8.w - PAD - 30, top: cy - 15, width: 30, height: 30}}>
                  {doing ? <Spinner f={f} size={30} /> : null}
                  {doneK > 0 ? (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 15,
                        background: C.maroon,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: `scale(${lerp(0.5, 1, doneK).toFixed(4)})`,
                        opacity: doneK,
                      }}
                    >
                      <G7 name="check" size={20} color={C.cream} stroke={2.6} />
                    </div>
                  ) : null}
                  {!started ? <div style={{position: 'absolute', inset: 3, borderRadius: 12, border: `2px solid ${rgba(C.maroon, 0.14)}`}} /> : null}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
    </GlassPane>
  );
};

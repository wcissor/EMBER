// The end, back on the light ground: the card and the bar go out of focus as the light opens behind them; the line
// comes in word by word as it is said; on "Diablo" it steps down under the bull and the word; on "Build yours" the
// maroon button comes. One light crosses the button once, and the frame holds.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {EASE, clamp01, crit, ease, lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {reveal} from './aura';
import {Mark5, Wordmark} from './open';
import type {Timeline} from './timing';
import type {Copy} from './copy';

const BIG = 64;
const SMALL = 40;
const LEAD = 1.22;
const LINE_Y = 520; // the line's centre while it is said
const LOCK = {mark: 296, markH: 150, word: 462, wordSize: 100, line: 614, cta: 792, ctaH: 80, ctaSize: 32};

export const End: React.FC<{f: number; T: Timeline; c: Copy}> = ({f, T, c}) => {
  if (f < T.endIn) return null;
  // each word of the line on its word in the voice (spread evenly if the counts differ)
  const words = c.tagline.flatMap((l, li) => l.split(' ').map((w) => ({w, li})));
  const vo = T.tagline.words;
  const span = T.tagline.out - T.tagline.at;
  const wordAt = (i: number) => (vo.length === words.length ? vo[i].at : T.tagline.at + (span * i) / words.length);
  const lock = ease(f, T.lockup, 30, EASE.camera);
  const s = lerp(1, SMALL / BIG, lock);
  const lineH = BIG * LEAD;
  const blockH = c.tagline.length * lineH;
  const ctaW = serifW(c.cta, LOCK.ctaSize) + 2 * 46;
  const cta = crit(f, T.ctaIn, 16);
  const ctaR = reveal(f, T.ctaIn, 16, 16, 8, 1);
  const sweep = ease(f, T.ctaIn + 26, 30, EASE.camera);
  let idx = 0;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080}}>
      {/* the line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: LINE_Y - blockH / 2,
          height: blockH,
          transformOrigin: `540px ${blockH / 2}px`,
          transform: `translateY(${lerp(0, LOCK.line - LINE_Y, lock)}px) scale(${s})`,
        }}
      >
        {c.tagline.map((l, li) => (
          <div
            key={li}
            style={{
              position: 'absolute',
              left: 0,
              width: 1080,
              top: li * lineH,
              height: lineH,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontWeight: 500,
              fontSize: BIG,
              lineHeight: `${lineH}px`,
              letterSpacing: '-0.01em',
              color: C.maroon,
              whiteSpace: 'pre',
            }}
          >
            {l.split(' ').map((w, k) => {
              const i = idx++;
              const r = reveal(f, wordAt(i) - 3, 14, 12, 8, 1);
              return (
                <React.Fragment key={k}>
                  {k > 0 ? ' ' : null}
                  <span style={{display: 'inline-block', ...r.style}}>{w}</span>
                </React.Fragment>
              );
            })}
          </div>
        ))}
      </div>
      {/* the bull and the word, on "Diablo" */}
      <Mark5 f={f} x={540} y={LOCK.mark} height={LOCK.markH} at={T.lockup + 2} dur={26} />
      <Wordmark f={f} x={540} y={LOCK.word} size={LOCK.wordSize} at={T.lockup + 8} />
      {/* the button, on "Build yours" */}
      {cta > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 540 - ctaW / 2,
            top: LOCK.cta - LOCK.ctaH / 2,
            width: ctaW,
            height: LOCK.ctaH,
            borderRadius: LOCK.ctaH / 2,
            background: C.maroon,
            boxShadow: `0 18px 44px ${rgba(C.maroon, 0.3)}`,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: clamp01(cta * 2),
            filter: ctaR.style.filter,
            transform: `scale(${lerp(0.86, 1, cta)})`,
          }}
        >
          {sweep > 0 && sweep < 1 ? (
            <div
              style={{
                position: 'absolute',
                left: lerp(-160, ctaW + 20, sweep),
                top: 0,
                width: 140,
                height: LOCK.ctaH,
                background: `linear-gradient(100deg, ${rgba('#FFFFFF', 0)} 0%, ${rgba('#FFFFFF', 0.3)} 50%, ${rgba('#FFFFFF', 0)} 100%)`,
              }}
            />
          ) : null}
          <div style={{position: 'relative', fontFamily: FONT.serif, fontWeight: 500, fontSize: LOCK.ctaSize, lineHeight: '40px', color: C.cream, whiteSpace: 'pre'}}>{c.cta}</div>
        </div>
      ) : null}
    </div>
  );
};

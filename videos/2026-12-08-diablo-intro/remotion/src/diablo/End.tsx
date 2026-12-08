// Shot 8: the glass system pours into one drop (EndDrop, under the system), the maroon field opens from it (whole-frame hit 3), the drop
// becomes the Diablo mark (PLACEHOLDER), and "Introducing", the wordmark and the tagline land. Hold 2 s+.
import React from 'react';
import {TEXT, TL} from './config';
import {END, GATHER} from './layout';
import {C, FONT, rgba} from './theme';
import {Glass} from './Glass';
import {MarkGlyph} from './Mark';
import {EASE, clamp01, crit, ease, lerp, wave} from './motion';

const DROP_R = 92;

/** The glass drop the pieces pour into. Drawn under the system, so the pieces dissolve on top of it. */
export const EndDrop: React.FC<{f: number}> = ({f}) => {
  if (f < TL.gather) return null;
  const grow = ease(f, TL.gather + 6, 30, EASE.enter);
  const r = DROP_R * grow;
  if (r <= 1 || f > TL.markIn + 10) return null;
  const toMaroon = ease(f, TL.reveal - 10, 12);
  const box = {x: GATHER.x - r, y: GATHER.y - r, w: 2 * r, h: 2 * r, r};
  return (
    <>
      <Glass {...box} kind="card" opacity={clamp01(grow * 2) * (1 - toMaroon)} />
      {toMaroon > 0.001 ? <Glass {...box} kind="maroon" opacity={toMaroon} /> : null}
    </>
  );
};

export const End: React.FC<{f: number}> = ({f}) => {
  if (f < TL.gather) return null;
  const reveal = ease(f, TL.reveal, 24, EASE.camera);
  const R = DROP_R + 1330 * reveal;
  const morph = crit(f, TL.reveal + 2, 24);
  const tile = lerp(2 * DROP_R, END.tile, morph);
  const tileR = lerp(DROP_R, END.tileR, morph);
  const mark = crit(f, TL.markIn, 18);
  const intro = ease(f + 1, TL.introIn, 18);
  const tag = ease(f + 1, TL.taglineIn, 18);
  const light = 0.5 + 0.5 * wave(f, 240, 0.1);
  const letters = TEXT.word.split('');
  return (
    <>
      {reveal > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `circle(${R}px at ${GATHER.x}px ${GATHER.y}px)`,
            background: [
              `radial-gradient(900px 560px at 960px ${300 + 20 * light}px, ${rgba(C.cream, 0.14 + 0.03 * light)}, ${rgba(C.cream, 0)} 70%)`,
              `radial-gradient(1300px 800px at 960px 1180px, ${rgba(C.maroonDeep, 0.9)}, ${rgba(C.maroonDeep, 0)} 70%)`,
              C.maroon,
            ].join(', '),
          }}
        />
      ) : null}
      {reveal > 0 ? (
        // the drop becomes the icon tile (circle → rounded square, critically damped), and the mark forms inside it
        <Glass x={GATHER.x - tile / 2} y={GATHER.y - tile / 2} w={tile} h={tile} r={tileR} kind="maroon" contentStyle={{overflow: 'hidden'}}>
          {mark > 0.001 ? (
            <MarkGlyph size={tile} style={{opacity: clamp01(mark * 1.3), transform: `scale(${1.08 - 0.08 * mark})`, transformOrigin: '50% 50%'}} />
          ) : null}
        </Glass>
      ) : null}
      {intro > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: END.introY,
            textAlign: 'center',
            fontFamily: FONT.display,
            fontWeight: 300,
            fontSize: 40,
            letterSpacing: '-0.01em',
            color: rgba(C.cream, 0.82),
            opacity: intro,
            transform: `translateY(${(1 - intro) * 14}px)`,
          }}
        >
          {TEXT.intro}
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: END.wordY, display: 'flex', justifyContent: 'center'}}>
        {letters.map((ch, i) => {
          const p = ease(f + 1, TL.wordIn + i * 2, 16);
          if (p <= 0.001) return null;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                fontFamily: FONT.display,
                fontWeight: 500,
                fontSize: END.wordSize,
                lineHeight: 1,
                letterSpacing: '-0.035em',
                color: C.cream,
                opacity: p,
                transform: `scale(${0.9 + 0.1 * p})`,
                filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      {tag > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: END.taglineY,
            textAlign: 'center',
            fontFamily: FONT.display,
            fontWeight: 300,
            fontSize: 44,
            letterSpacing: '-0.015em',
            color: rgba(C.cream, 0.92),
            opacity: tag,
            transform: `translateY(${(1 - tag) * 14}px)`,
          }}
        >
          {TEXT.tagline}
        </div>
      ) : null}
    </>
  );
};

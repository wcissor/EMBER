// Shot 8: the camera has dived into the Live pill, and its maroon is now the field (whole-frame hit 3, beat 70).
// The icon flies in and brakes in the centre, then slides left while the name rises beside it letter by letter,
// out from behind the icon: a horizontal lockup. "Introducing" above, the tagline below, then a long hold while the
// card drifts very slightly closer.
import React from 'react';
import {Easing} from 'remotion';
import {DURATION, TEXT, TL} from './config';
import {END} from './layout';
import {C, FONT, rgba} from './theme';
import {Glass} from './Glass';
import {MarkGlyph} from './Mark';
import {EASE, clamp01, ease, lerp, wave} from './motion';
import {Kinetic} from './ui';

const EXPO_OUT = Easing.out(Easing.exp);
// "Diablo" at 168 px with line-height 1: the glyphs span 22–147 of the line box (measured), so this top centres
// them on the icon.
const WORD_TOP = END.cy - (22 + 147) / 2;
const WORD_LEFT = END.left + END.tile + END.gap;

export const End: React.FC<{f: number}> = ({f}) => {
  if (f < TL.hit) return null;
  const light = ease(f, TL.hit, 24, EASE.camera); // the field takes on its light after the cut
  const breathe = 0.5 + 0.5 * wave(f, 240, 0.1);
  const push = 1 + 0.03 * ease(f, TL.hit, DURATION - TL.hit, Easing.out(Easing.quad));
  // the icon: flies in towards the camera and brakes (0.38 → 1), then slides left to make room for the name
  const fly = ease(f, TL.markIn, 12, EXPO_OUT);
  const slide = ease(f, TL.slide, 16, EASE.camera);
  const tileCx = lerp(960, END.left + END.tile / 2, slide);
  const tileScale = lerp(0.38, 1, fly);
  const tileRight = tileCx + (END.tile / 2) * tileScale;
  const clipLeft = Math.max(0, tileRight - WORD_LEFT);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.maroon}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: light,
          background: [
            `radial-gradient(900px 560px at 960px ${300 + 20 * breathe}px, ${rgba(C.cream, 0.14 + 0.03 * breathe)}, ${rgba(C.cream, 0)} 70%)`,
            `radial-gradient(1300px 800px at 960px 1180px, ${rgba(C.maroonDeep, 0.9)}, ${rgba(C.maroonDeep, 0)} 70%)`,
          ].join(', '),
        }}
      />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `960px ${END.cy}px`}}>
        <Kinetic
          f={f}
          text={TEXT.intro}
          inAt={TL.introIn}
          style={{position: 'absolute', left: 0, right: 0, top: END.introTop, textAlign: 'center', fontFamily: FONT.display, fontWeight: 300, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.01em', color: rgba(C.cream, 0.82)}}
        />
        {/* the name: each letter rises out of its line, and the icon uncovers it as it slides away */}
        <div style={{position: 'absolute', left: WORD_LEFT, top: WORD_TOP, clipPath: `inset(-80px -80px -80px ${clipLeft}px)`}}>
          <Kinetic
            f={f}
            text={TEXT.word}
            by="letter"
            inAt={TL.wordIn}
            stagger={2}
            style={{fontFamily: FONT.display, fontWeight: 500, fontSize: END.wordSize, lineHeight: 1, letterSpacing: '-0.035em', color: C.cream}}
          />
        </div>
        <Kinetic
          f={f}
          text={TEXT.tagline}
          inAt={TL.taglineIn}
          style={{position: 'absolute', left: 0, right: 0, top: END.taglineTop, textAlign: 'center', fontFamily: FONT.display, fontWeight: 300, fontSize: 44, lineHeight: 1.1, letterSpacing: '-0.015em', color: rgba(C.cream, 0.92)}}
        />
        {fly > 0.001 ? (
          <Glass
            x={tileCx - END.tile / 2}
            y={END.cy - END.tile / 2}
            w={END.tile}
            h={END.tile}
            r={END.tileR}
            kind="maroon"
            opacity={clamp01((f - TL.markIn + 1) / 3)}
            lift={1 - fly}
            transform={`scale(${tileScale})`}
            contentStyle={{overflow: 'hidden'}}
          >
            <MarkGlyph size={END.tile} />
          </Glass>
        ) : null}
      </div>
    </div>
  );
};

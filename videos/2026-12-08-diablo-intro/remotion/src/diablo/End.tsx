// Shot 8: the camera has dived into the Live pill, and its maroon is now the field (whole-frame hit 3, beat 70).
// The explainer's end-card lockup, with our words: the whole mark flies in and brakes, a cream ring draws round it,
// "Introducing" types on, the name rises letter by letter under it, the tagline types on in mono, and the caption line
// says "From one sentence." Then a long hold while the card drifts very slightly closer.
import React from 'react';
import {Easing} from 'remotion';
import {DURATION, TEXT, TL} from './config';
import {END} from './layout';
import {C, FONT, TYPE, rgba} from './theme';
import {MarkFull} from './Mark';
import {EASE, clamp01, ease} from './motion';
import {Caption, Kinetic} from './ui';

const EXPO_OUT = Easing.out(Easing.exp);
const cut = TEXT.tagline.indexOf('. ');
const TAG_MONO = TEXT.tagline.slice(0, cut); // "Your own AI agents and infrastructure"
const TAG_LINE = TEXT.tagline.slice(cut + 2); // "From one sentence."

/** Mono text that types on a character a frame, laid out whole from the start so a centred line never shifts. */
const Typed: React.FC<{f: number; text: string; at: number; style: React.CSSProperties}> = ({f, text, at, style}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor(f) - at + 1));
  if (n <= 0) return null;
  const busy = n < text.length || Math.floor(f) - at < text.length + 6;
  return (
    <div style={{position: 'absolute', whiteSpace: 'pre', ...style}}>
      <span>{text.slice(0, n)}</span>
      <span style={{position: 'relative'}}>
        {busy && Math.floor(f / 4) % 2 === 0 ? (
          <span style={{position: 'absolute', left: 2, top: '0.12em', width: '0.5em', height: '0.78em', background: 'currentColor', opacity: 0.75}} />
        ) : null}
        <span style={{opacity: 0}}>{text.slice(n)}</span>
      </span>
    </div>
  );
};

export const End: React.FC<{f: number}> = ({f}) => {
  if (f < TL.hit) return null;
  const push = 1 + 0.03 * ease(f, TL.hit, DURATION - TL.hit, Easing.out(Easing.quad));
  // the mark: flies in towards the camera and brakes (0.38 → 1)
  const fly = ease(f, TL.markIn, 12, EXPO_OUT);
  const markScale = 0.38 + 0.62 * fly;
  const ring = ease(f, TL.slide, 20, EASE.camera);
  const circ = 2 * Math.PI * END.ringR;
  const markW = (END.markH * 312) / 445;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.maroon}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: `960px 520px`}}>
        {/* the ring draws clockwise from the top as the mark settles */}
        {ring > 0 ? (
          <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
            <circle
              cx={END.ringCx}
              cy={END.ringCy}
              r={END.ringR}
              fill="none"
              stroke={C.cream}
              strokeWidth={2.5}
              strokeDasharray={`${circ * ring} ${circ}`}
              transform={`rotate(-90 ${END.ringCx} ${END.ringCy})`}
            />
          </svg>
        ) : null}
        {fly > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: END.ringCx - markW / 2,
              top: END.ringCy - END.markH / 2,
              opacity: clamp01((f - TL.markIn + 1) / 3),
              transform: `scale(${markScale})`,
            }}
          >
            <MarkFull height={END.markH} color={C.cream} />
          </div>
        ) : null}
        <Typed f={f} text={TEXT.intro.toUpperCase()} at={TL.introIn} style={{left: 0, right: 0, top: END.introTop, textAlign: 'center', ...TYPE.label, fontSize: 24, letterSpacing: '0.2em', color: rgba(C.cream, 0.78)}} />
        <Kinetic
          f={f}
          text={TEXT.word}
          by="letter"
          inAt={TL.wordIn}
          stagger={2}
          style={{position: 'absolute', left: 0, right: 0, top: END.wordBase - 0.735 * END.wordSize, textAlign: 'center', fontFamily: FONT.serif, fontWeight: 500, fontSize: END.wordSize, lineHeight: 1, color: C.cream}}
        />
        <Typed f={f} text={TAG_MONO.toUpperCase()} at={TL.taglineIn} style={{left: 0, right: 0, top: END.taglineTop, textAlign: 'center', ...TYPE.label, color: rgba(C.cream, 0.86)}} />
      </div>
      {/* the caption line stays where the captions were all film long */}
      <Caption f={f} text={TAG_LINE} inAt={TL.taglineIn + 14} color={C.cream} />
    </div>
  );
};

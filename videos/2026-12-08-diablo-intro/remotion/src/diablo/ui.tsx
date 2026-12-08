// Small shared pieces: statements, truth tags, status lights, the caret.
import React from 'react';
import {C, FONT, TYPE, rgba} from './theme';
import {pieceIn, pieceOut} from './kinetic';
import {STATEMENT_TOP} from './layout';

/** Text that rises into place piece by piece (words, or letters), each out of its own line, and leaves upwards. */
export const Kinetic: React.FC<{
  f: number;
  text: string;
  inAt: number;
  outAt?: number;
  by?: 'word' | 'letter';
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
}> = ({f, text, inAt, outAt = 1e9, by = 'word', stagger, dur, style}) => {
  const pieces = by === 'word' ? text.split(' ') : text.split('');
  const last = pieces.length - 1;
  if (pieceIn(f, inAt, 0, stagger, dur) <= 0.001 || pieceOut(f, outAt, last) >= 0.999) return null;
  return (
    <div style={{whiteSpace: 'nowrap', ...style}}>
      {pieces.map((w, i) => {
        const a = pieceIn(f, inAt, i, stagger, dur);
        const b = pieceOut(f, outAt, i);
        const y = (1 - a) * 112 - b * 112; // % of the piece's own line height
        const shown = a > 0.001 && b < 0.999;
        return (
          <React.Fragment key={i}>
            {by === 'word' && i > 0 ? ' ' : null}
            <span style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.06em 0.05em 0.22em', margin: '-0.06em -0.05em -0.22em'}}>
              <span style={{display: 'inline-block', transform: `translateY(${y}%)`, visibility: shown ? 'visible' : 'hidden'}}>{w}</span>
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** A statement: each word rises out of its own line, 2 frames apart, and leaves upwards the same way. */
export const Statement: React.FC<{f: number; text: string; inAt: number; outAt?: number; top?: number; kind?: 'statement' | 'hook'}> = ({
  f,
  text,
  inAt,
  outAt = 1e9,
  top = STATEMENT_TOP,
  kind = 'statement',
}) => <Kinetic f={f} text={text} inAt={inAt} outAt={outAt} style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', ...TYPE[kind]}} />;

/** A small truth label ("Preview", "Demo"). */
export const Tag: React.FC<{text: string; style?: React.CSSProperties; dark?: boolean}> = ({text, style, dark}) => (
  <div
    style={{
      height: 36,
      padding: '0 14px',
      borderRadius: 18,
      display: 'inline-flex',
      alignItems: 'center',
      fontFamily: FONT.ui,
      fontWeight: 500,
      fontSize: 22,
      letterSpacing: '0.01em',
      color: dark ? C.cream : C.body,
      background: dark ? rgba(C.cream, 0.12) : 'rgba(255,255,255,0.62)',
      boxShadow: `0 0 0 1px ${dark ? rgba(C.cream, 0.3) : 'rgba(12,10,9,0.12)'}`,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {text}
  </div>
);

/** Status light: hidden until live, then maroon with one soft pulse ring. `ring`: a white keyline, for a badge that
 *  sits on an icon. */
export const StatusDot: React.FC<{live: number; pulse?: number; size?: number; ring?: boolean}> = ({live, pulse = 0, size = 12, ring = false}) => (
  <div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background: C.maroon,
        boxShadow: ring ? '0 0 0 2.5px rgba(255,255,255,0.92)' : undefined,
        opacity: live,
        transform: `scale(${0.4 + 0.6 * live})`,
      }}
    />
    {pulse > 0 && pulse < 1 ? (
      <div
        style={{
          position: 'absolute',
          left: size / 2,
          top: size / 2,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
          borderRadius: '50%',
          boxShadow: `0 0 0 1.5px ${rgba(C.maroon, 0.55 * (1 - pulse))}`,
          transform: `scale(${1 + 2.2 * pulse})`,
        }}
      />
    ) : null}
  </div>
);

/** Text caret: blinks (16 frames on, 16 off) unless typing, when it stays solid. */
export const Caret: React.FC<{f: number; solid: boolean; height: number; color?: string}> = ({f, solid, height, color = C.ink}) => {
  const on = solid || Math.floor(f / 16) % 2 === 0;
  return <span style={{display: 'inline-block', width: 2.5, height, marginLeft: 3, verticalAlign: 'middle', background: color, opacity: on ? 1 : 0, borderRadius: 1}} />;
};

export const SafeArea: React.FC = () => (
  <div style={{position: 'absolute', left: 96, top: 54, width: 1728, height: 972, outline: '2px dashed rgba(0,160,255,0.75)', pointerEvents: 'none'}} />
);

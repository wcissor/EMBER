// Small shared pieces: statements, truth tags, status lights, the caret.
import React from 'react';
import {C, FONT, TYPE, rgba} from './theme';
import {D, EASE, ease} from './motion';
import {STATEMENT_TOP} from './layout';

/** A statement: rises 14 px over 0.6 s (f + 1, so the cue frame already shows it), leaves in 0.27 s. */
export const Statement: React.FC<{f: number; text: string; inAt: number; outAt?: number; top?: number; kind?: 'statement' | 'hook'}> = ({
  f,
  text,
  inAt,
  outAt = 1e9,
  top = STATEMENT_TOP,
  kind = 'statement',
}) => {
  const tin = ease(f + 1, inAt, D.text);
  const tout = ease(f, outAt, D.exit, EASE.exit);
  const o = tin * (1 - tout);
  if (o <= 0.001) return null;
  const y = (1 - tin) * 14 - tout * 8;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', ...TYPE[kind], opacity: o, transform: `translateY(${y}px)`, whiteSpace: 'nowrap'}}>
      {text}
    </div>
  );
};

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

/** Status light: a hollow ring until live, then maroon with one soft pulse ring. */
export const StatusDot: React.FC<{live: number; pulse?: number; size?: number}> = ({live, pulse = 0, size = 12}) => (
  <div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background: C.maroon,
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

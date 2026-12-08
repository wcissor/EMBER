// Small shared pieces: kinetic text, the captions, the caret, a glyph cell, a mono chip.
import React from 'react';
import {C, CHIP_STYLE, FONT, TYPE} from './theme';
import {pieceIn, pieceOut} from './kinetic';
import {CAPTION} from './layout';
import {Glyph} from './Glyph';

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

/** A caption on the explainer's caption line (Newsreader 52, centred on x 1120, baseline 965). Each word rises out of
 *  its own line, 2 frames apart, and leaves upwards the same way. */
export const Caption: React.FC<{f: number; text: string; inAt: number; outAt?: number; color?: string}> = ({f, text, inAt, outAt = 1e9, color = C.maroon}) => (
  <Kinetic f={f} text={text} inAt={inAt} outAt={outAt} style={{position: 'absolute', left: CAPTION.cx - 800, width: 1600, top: CAPTION.top, textAlign: 'center', ...TYPE.caption, color}} />
);

/** Text caret: blinks (16 frames on, 16 off) unless typing, when it stays solid. */
export const Caret: React.FC<{f: number; solid: boolean; height: number; color?: string}> = ({f, solid, height, color = C.maroon}) => {
  const on = solid || Math.floor(f / 16) % 2 === 0;
  return <span style={{display: 'inline-block', width: 2.5, height, marginLeft: 3, verticalAlign: 'middle', background: color, opacity: on ? 1 : 0}} />;
};

/** A square glyph cell: a maroon outline with the glyph in it; `live` 0 → 1 fills it maroon with the glyph in cream,
 *  and `pulse` 0 → 1 sends one pink ring out from it. */
export const GlyphCell: React.FC<{name: string; size: number; live: number; pulse?: number}> = ({name, size, live, pulse = 0}) => (
  <div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
    <div style={{position: 'absolute', inset: 0, border: `2px solid ${C.maroon}`, boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', inset: 0, background: C.maroon, opacity: live}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Glyph name={name} size={Math.round(size * 0.56)} color={live > 0.5 ? C.cream : C.maroon} stroke={2} />
    </div>
    {pulse > 0 && pulse < 1 ? (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          border: `2px solid ${C.pink}`,
          opacity: 1 - pulse,
          transform: `scale(${1 + 0.9 * pulse})`,
        }}
      />
    ) : null}
  </div>
);

/** A chip: a 2 px maroon border round a mono label, the label's caps centred in the box. `solid` fills it maroon with
 *  cream text (the knowledge files). */
export const MonoChip: React.FC<{text: string; h: number; size: number; solid?: boolean; upper?: boolean; style?: React.CSSProperties}> = ({
  text,
  h,
  size,
  solid = false,
  upper = true,
  style,
}) => (
  <div
    style={{
      ...CHIP_STYLE,
      height: h,
      padding: `0 ${16 - 2}px`,
      background: solid ? C.maroon : C.field,
      borderColor: C.maroon,
      fontFamily: FONT.mono,
      fontWeight: 500,
      fontSize: size,
      lineHeight: `${h - 4}px`,
      color: solid ? C.cream : C.maroon,
      textTransform: upper ? 'uppercase' : 'none',
      whiteSpace: 'nowrap',
      textAlign: 'center',
      ...style,
    }}
  >
    {text}
  </div>
);

export const SafeArea: React.FC = () => (
  <div style={{position: 'absolute', left: 96, top: 54, width: 1728, height: 972, outline: '2px dashed rgba(0,160,255,0.75)', pointerEvents: 'none'}} />
);

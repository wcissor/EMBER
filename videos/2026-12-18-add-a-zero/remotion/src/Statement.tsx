// Statements in the site's H1 style (uppercase 700, −0.03em). Each word rises in on the voice's own timestamp; one
// accent word per statement. Words not yet spoken keep their place (invisible), so lines never reflow.
import React from 'react';
import {E, prog} from './anim';
import {C, STATEMENT, TYPE} from './config';
import {FONT} from './fonts';
import {TL, lineAt} from './timeline';

export type SWord = {text: string; at: number; accent?: boolean; br?: boolean};

/** Words `from`..`to` (inclusive) of a voice line, uppercase, timed to the voice. */
export const fromLine = (id: string, from: number, to: number, opts: {accent?: number[]; br?: number[]; replace?: Record<number, string>} = {}): SWord[] => {
  const words = TL.lines[id].words;
  const t0 = lineAt(id);
  const out: SWord[] = [];
  for (let i = from; i <= to; i++) {
    const raw = opts.replace?.[i] ?? words[i][0];
    out.push({text: raw.toLocaleUpperCase('en'), at: t0 + words[i][1], accent: opts.accent?.includes(i), br: opts.br?.includes(i)});
  }
  return out;
};

export const Statement: React.FC<{
  f: number;
  words: SWord[];
  exit: number; // frame the statement starts to leave
  enter?: number; // no word shows before this frame
  x?: number;
  y?: number;
  w?: number;
  size?: number;
  color?: string;
  accent?: string;
  align?: 'left' | 'center';
}> = ({f, words, exit, enter = -1e9, x = STATEMENT.x, y = STATEMENT.y, w = STATEMENT.w, size = TYPE.statement.size, color = C.white, accent = C.bright, align = 'left'}) => {
  if (!words.length || f < words[0].at - 3 || f > exit + 10) return null;
  const out = prog(f, exit, 8, E.in);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        fontFamily: FONT,
        fontWeight: TYPE.statement.weight,
        fontSize: size,
        lineHeight: TYPE.statement.lineHeight,
        letterSpacing: TYPE.statement.track,
        color,
        textAlign: align,
        opacity: 1 - out,
        transform: `translateY(${-24 * out}px)`,
      }}
    >
      {words.map((wd, i) => {
        const t = prog(f, Math.max(wd.at - 2, enter), 7, E.expo);
        return (
          <React.Fragment key={i}>
            <span style={{display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 0.22 * size}px)`, color: wd.accent ? accent : undefined}}>{wd.text}</span>
            {wd.br ? <br /> : i < words.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Small uppercase label in the site's eyebrow style. */
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.inkSoft, size = TYPE.eyebrow.size, style}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1, letterSpacing: TYPE.eyebrow.track, textTransform: 'uppercase', color, ...style}}>{children}</div>
);

/** The site's eyebrow pill: #5B91F2 with night text. */
export const Pill: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number; style?: React.CSSProperties}> = ({children, bg = C.bright, color = C.night, size = 28, style}) => (
  <span
    style={{
      display: 'inline-block',
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1,
      padding: `${Math.round(size * 0.36)}px ${Math.round(size * 0.62)}px`,
      borderRadius: 999,
      background: bg,
      color,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </span>
);

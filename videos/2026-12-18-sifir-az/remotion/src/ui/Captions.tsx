// Spoken-word captions: 1–3 word chunks on a white pill, each chunk shown from its first word; one accent word per
// line in VolunTrack blue. Inside the safe zone (bottom edge y 1226), centred on the safe zone's axis (x 515).
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {BRAND, SAFE} from '../config';
import {FONT} from '../fonts';
import {LINES, type BeatT} from '../timeline';

type Chunk = {words: string[]; accent: number[]; from: number; to: number};

/** Split a line into chunks: break after sentence ends and before the line's `breaks` (word indices), keep at most 3
 *  words or 18 characters. */
export const chunksOf = (id: string, at: number, holdTo: number): Chunk[] => {
  const L = LINES[id];
  const out: Chunk[] = [];
  let cur: {w: string; s: number}[] = [];
  const flush = () => {
    if (cur.length) out.push({words: cur.map((c) => c.w), accent: [], from: at + cur[0].s, to: 0});
    cur = [];
  };
  L.words.forEach(([w, s], i) => {
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0) + w.length;
    if (cur.length && (cur.length >= 3 || len > 18 || (L.breaks ?? []).includes(i))) flush();
    cur.push({w, s});
    const end = /[.?!…”]$/.test(w);
    if (end && i < L.words.length - 1) flush();
  });
  flush();
  out.forEach((c, i) => {
    c.to = i < out.length - 1 ? out[i + 1].from : holdTo;
    c.accent = c.words.map((w, k) => (L.accent && w === L.accent ? k : -1)).filter((k) => k >= 0);
  });
  return out;
};

export const Caption: React.FC<{f: number; chunk: Chunk; y?: number}> = ({f, chunk, y = 1226}) => {
  if (f < chunk.from || f >= chunk.to) return null;
  const t = interpolate(f, [chunk.from, chunk.from + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const out = interpolate(f, [chunk.to - 3, chunk.to], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cx = (SAFE.x0 + SAFE.x1) / 2;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: y,
        transform: `translate(-50%, -100%) scale(${0.94 + 0.06 * t})`,
        transformOrigin: '50% 100%',
        opacity: Math.min(t, out),
        maxWidth: SAFE.x1 - SAFE.x0 - 40,
        padding: '14px 28px 16px',
        borderRadius: 26,
        background: '#FFFFFF',
        boxShadow: '0 6px 0 rgba(11,21,48,0.18)',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 60,
        lineHeight: 1.08,
        letterSpacing: '-0.02em',
        color: BRAND.ink,
        textAlign: 'center',
        whiteSpace: 'nowrap',
      }}
    >
      {chunk.words.map((w, k) => (
        <span key={k} style={{color: chunk.accent.includes(k) ? BRAND.blue : BRAND.ink}}>
          {k ? ' ' : ''}
          {w}
        </span>
      ))}
    </div>
  );
};

/** All captions of a beat (its lines), each line's last chunk held until `holdTo` frames after it ends (capped by the
 *  next line's start or the beat's end). */
export const BeatCaptions: React.FC<{f: number; b: BeatT; hold?: number; y?: number; hide?: (id: string) => boolean}> = ({f, b, hold = 16, y, hide}) => (
  <>
    {b.lines.map((l, i) => {
      if (hide && hide(l.id)) return null;
      const next = b.lines[i + 1];
      const holdTo = Math.min(l.at + l.dur + hold, next ? next.at : b.dur);
      return chunksOf(l.id, l.at, holdTo).map((c, k) => <Caption key={`${l.id}-${k}`} f={f} chunk={c} y={y} />);
    })}
  </>
);

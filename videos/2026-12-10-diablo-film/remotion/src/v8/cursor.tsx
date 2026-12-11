// Diablo's own cursor: an arrow drawn for the film (not an operating system's pointer), maroon with a cream outline,
// and a name tag with the bull and "Diablo", the way a collaborator's cursor is tagged. It moves fast, in arcs that
// land on their targets; a click is a small press and a ripple. Everything is computed from the frame number, so the
// motion-blur render can sample it between frames.
import React from 'react';
import {Easing} from 'remotion';
import {C, FONT, rgba} from '../film/theme';
import {MarkFull} from '../film/Mark';
import {clamp01, lerp} from '../film/motion';

/** A target: the cursor arrives at (x, y) on frame `at`, after `dur` frames of travel (default 8). `click` presses
 *  on arrival. */
export type Way = {at: number; x: number; y: number; dur?: number; click?: boolean};

/** Quick off the mark, long soft landing on the target. */
const MOVE = Easing.bezier(0.4, 0, 0.1, 1);
/** How far an arc bows out, as a share of the move's length. */
const BOW = 0.16;

export type CursorState = {x: number; y: number; press: number; ripple: number; rippleX: number; rippleY: number};

/** Where the cursor is at frame f, how far it is pressed (0–1) and how old the last click's ripple is (frames, or -1). */
export const cursorAt = (f: number, ways: Way[]): CursorState => {
  let x = ways[0].x;
  let y = ways[0].y;
  for (let i = 1; i < ways.length; i++) {
    const a = ways[i - 1];
    const b = ways[i];
    const dur = b.dur ?? 8;
    if (f <= b.at - dur) break; // still holding at a
    if (f >= b.at) {
      x = b.x;
      y = b.y;
      continue;
    }
    const t = MOVE(clamp01((f - (b.at - dur)) / dur));
    // a quadratic arc: the control point sits off the middle of the move, alternating sides
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const side = i % 2 ? 1 : -1;
    const cx = mx - dy * BOW * side;
    const cy = my + dx * BOW * side;
    const u = 1 - t;
    x = u * u * a.x + 2 * u * t * cx + t * t * b.x;
    y = u * u * a.y + 2 * u * t * cy + t * t * b.y;
    break;
  }
  // the last click that has happened
  let ripple = -1;
  let rippleX = 0;
  let rippleY = 0;
  for (const w of ways) {
    if (w.click && f >= w.at) {
      ripple = f - w.at;
      rippleX = w.x;
      rippleY = w.y;
    }
  }
  const press = ripple >= 0 && ripple < 6 ? Math.sin((ripple / 6) * Math.PI) : 0;
  return {x, y, press, ripple, rippleX, rippleY};
};

// the arrow, in a 20 × 28 box with its tip at (1, 1)
const ARROW = 'M1 1 L1 22.6 L6.6 17.6 L10.3 26.2 L13.9 24.7 L10.3 16.3 L17.6 16.3 Z';
const SCALE = 1.7; // the arrow is about 30 × 45 px in the 1080 frame

/** The cursor at its tip (x, y). `tag` fades the name tag in (0–1); `a` fades the whole cursor. */
export const DiabloCursor: React.FC<{s: CursorState; a?: number; tag?: number; label?: string; frameW?: number}> = ({s, a = 1, tag = 1, label = 'Diablo', frameW = 1080}) => {
  if (a <= 0.001) return null;
  const k = 1 - 0.14 * s.press;
  const rip = s.ripple >= 0 && s.ripple < 14 ? s.ripple / 14 : -1;
  // near the frame's right edge the tag swings to the left of the arrow, so it never runs off the frame
  const tagW = 10 + (26 * 312) / 445 + 8 + label.length * 24 * 0.6 + 14;
  const flip = clamp01((s.x - (frameW - 40 - 26 - tagW)) / 60);
  const tagLeft = lerp(26, -tagW - 4, flip);
  return (
    <>
      {rip >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: s.rippleX - lerp(10, 40, rip),
            top: s.rippleY - lerp(10, 40, rip),
            width: 2 * lerp(10, 40, rip),
            height: 2 * lerp(10, 40, rip),
            borderRadius: '50%',
            border: `2px solid ${rgba(C.maroon, 0.5 * (1 - rip) * a)}`,
            background: rgba(C.maroon, 0.1 * (1 - rip) * a),
          }}
        />
      ) : null}
      <div style={{position: 'absolute', left: s.x, top: s.y, opacity: a, transform: `scale(${k})`, transformOrigin: '0 0'}}>
        <svg
          width={20 * SCALE}
          height={28 * SCALE}
          viewBox="0 0 20 28"
          style={{position: 'absolute', left: -SCALE, top: -SCALE, overflow: 'visible', filter: 'drop-shadow(0 3px 5px rgba(62,0,18,0.28))'}}
        >
          <path d={ARROW} fill={C.maroon} stroke={C.cream} strokeWidth={1.5} strokeLinejoin="round" />
        </svg>
        <div
          style={{
            position: 'absolute',
            left: tagLeft,
            top: 40,
            height: 40,
            padding: '0 14px 0 10px',
            borderRadius: 20,
            background: C.maroon,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 6}px)`,
            boxShadow: '0 4px 12px rgba(62,0,18,0.22)',
            whiteSpace: 'nowrap',
          }}
        >
          <MarkFull height={26} color={C.cream} />
          <span style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.cream}}>{label}</span>
        </div>
      </div>
    </>
  );
};

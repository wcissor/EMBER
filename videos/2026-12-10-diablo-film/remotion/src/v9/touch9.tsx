// Diablo's touch on the phone: on a phone there is no pointer, so Diablo's hand shows as a touch does in a screen
// recording, a soft disc, in its maroon, with its name tag. It moves in the same arcs as its cursor on the computer
// (cursorAt), presses on each tap and leaves a ring.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {MarkFull} from '../film/Mark';
import {clamp01, lerp} from '../film/motion';
import {CursorState} from '../v8/cursor';

const R = 27;

/** The touch at (s.x, s.y) in the frame; `a` fades it, `tag` its name tag. */
export const DiabloTouch: React.FC<{s: CursorState; a?: number; tag?: number; label?: string}> = ({s, a = 1, tag = 1, label = 'Diablo'}) => {
  if (a <= 0.001) return null;
  const k = 1 - 0.16 * s.press;
  const rip = s.ripple >= 0 && s.ripple < 16 ? s.ripple / 16 : -1;
  const ringR = lerp(R, R + 34, clamp01(rip));
  return (
    <>
      {rip >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: s.rippleX - ringR,
            top: s.rippleY - ringR,
            width: 2 * ringR,
            height: 2 * ringR,
            borderRadius: '50%',
            boxSizing: 'border-box',
            border: `2.5px solid ${rgba(C.maroon, 0.55 * (1 - rip) * a)}`,
          }}
        />
      ) : null}
      <div style={{position: 'absolute', left: s.x, top: s.y, opacity: a}}>
        <div
          style={{
            position: 'absolute',
            left: -R,
            top: -R,
            width: 2 * R,
            height: 2 * R,
            borderRadius: R,
            boxSizing: 'border-box',
            background: rgba(C.maroon, 0.2 + 0.16 * s.press),
            border: `2.5px solid ${rgba(C.maroon, 0.85)}`,
            boxShadow: `0 0 0 2px rgba(255,255,255,0.75), 0 4px 12px rgba(62,0,18,0.22)`,
            transform: `scale(${k.toFixed(4)})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: R - 4,
            top: R + 2,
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

// A real-looking phone for v9, drawn for the film: a thin metal band around a black bezel, rounded as a recent large
// phone is, with its buttons on the sides and a soft shadow under it. No camera cut-out, no logo. The screen is the
// apps' 430 × 932 (one pixel to the point, as v8 drew them); they draw their own status bar and home indicator.
import React from 'react';
import {PHONE} from '../v8/phone';

/** The black bezel around the screen and the metal band around the bezel. */
export const HANDSET = {bezel: 15, band: 5};
const OUT = HANDSET.bezel + HANDSET.band;
/** The whole phone. */
export const HANDSET_SIZE = {w: PHONE.w + 2 * OUT, h: PHONE.h + 2 * OUT, r: PHONE.r + OUT};

/** A side button: a short metal bar standing out of the band. */
const Key: React.FC<{side: 'l' | 'r'; y: number; h: number}> = ({side, y, h}) => (
  <div
    style={{
      position: 'absolute',
      [side === 'l' ? 'left' : 'right']: -4,
      top: y,
      width: 7,
      height: h,
      borderRadius: 3,
      background: side === 'l' ? 'linear-gradient(90deg, #6A6A70 0%, #3A3A3F 60%, #2A2A2E 100%)' : 'linear-gradient(270deg, #6A6A70 0%, #3A3A3F 60%, #2A2A2E 100%)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
    }}
  />
);

/** The phone with its top left corner at (0, 0) of its own box; place and scale it with `style`. */
export const Handset: React.FC<{shadow?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({shadow = 1, style, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: HANDSET_SIZE.w, height: HANDSET_SIZE.h, ...style}}>
    <Key side="l" y={172} h={44} />
    <Key side="l" y={246} h={78} />
    <Key side="l" y={336} h={78} />
    <Key side="r" y={282} h={118} />
    {/* the band: brushed metal, lit from the top left */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: HANDSET_SIZE.r,
        background: 'linear-gradient(135deg, #8A8A90 0%, #4A4A50 22%, #2C2C31 50%, #46464C 78%, #77777D 100%)',
        boxShadow: [
          `0 ${(30 * shadow).toFixed(1)}px ${(70 * shadow).toFixed(1)}px rgba(50,14,22,${(0.3 * shadow).toFixed(3)})`,
          `0 ${(8 * shadow).toFixed(1)}px ${(18 * shadow).toFixed(1)}px rgba(50,14,22,${(0.18 * shadow).toFixed(3)})`,
        ].join(', '),
      }}
    />
    {/* the bezel */}
    <div
      style={{
        position: 'absolute',
        inset: HANDSET.band,
        borderRadius: HANDSET_SIZE.r - HANDSET.band,
        background: '#09090A',
        boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.06)',
      }}
    />
    {/* the screen */}
    <div
      style={{
        position: 'absolute',
        left: OUT,
        top: OUT,
        width: PHONE.w,
        height: PHONE.h,
        borderRadius: PHONE.r,
        overflow: 'hidden',
        background: '#FFFFFF',
      }}
    >
      {children}
      {/* the glass: a faint sheen from the top left */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(125deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 38%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  </div>
);

/** Where a point on the screen (screen pixels) lands in the frame, for a phone drawn with its top left at (x, y),
 *  scaled by s about that corner. */
export const onScreen = (x: number, y: number, s: number, p: {x: number; y: number}) => ({x: x + (OUT + p.x) * s, y: y + (OUT + p.y) * s});

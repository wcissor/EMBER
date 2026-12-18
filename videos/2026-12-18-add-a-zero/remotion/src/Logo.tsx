// VolunTrack's own emblem (traced from the team's logo file: points, ring, diamonds and the serif VT monogram) and the
// QR code for voluntrack.site. `ring` lets the end card draw the emblem without its ring, so the falling zero can
// close it; `slot` draws the missing ring dashed (on the planet, dashed means not yet confirmed).
import React from 'react';
import {C} from './config';
import {LOGO, LOGO_DIAMONDS, LOGO_MONOGRAM, LOGO_POINTS} from './logoData';
import {QR} from './qrData';

export const Logo: React.FC<{size: number; bg?: string; ring?: number; parts?: number; disc?: boolean; slot?: number}> = ({size, bg = C.night, ring = 1, parts = 1, disc = true, slot = 0}) => {
  const mid = (LOGO.ringIn + LOGO.ringOut) / 2;
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{display: 'block', overflow: 'visible'}}>
      {disc ? <circle r={100} fill={bg} /> : null}
      <g opacity={parts} transform={`scale(${0.9 + 0.1 * parts})`}>
        <path d={LOGO_POINTS} fill="#FFFFFF" />
      </g>
      {slot > 0 ? <circle r={mid} fill="none" stroke="#FFFFFF" strokeWidth={3.2} strokeDasharray="11 8" opacity={slot} /> : null}
      {ring > 0 ? <circle r={mid} fill="none" stroke="#FFFFFF" strokeWidth={LOGO.ringOut - LOGO.ringIn} opacity={ring} /> : null}
      <circle r={LOGO.ringIn} fill={bg} />
      <g opacity={parts}>
        {LOGO_DIAMONDS.map((d, i) => (
          <path key={i} d={d} fill="#FFFFFF" fillRule="evenodd" />
        ))}
        <path d={LOGO_MONOGRAM} fill="#FFFFFF" fillRule="evenodd" />
      </g>
    </svg>
  );
};

/** Ring geometry in logo units (disc radius 100). */
export const RING = {mid: (LOGO.ringIn + LOGO.ringOut) / 2, width: LOGO.ringOut - LOGO.ringIn, outer: LOGO.ringOut};

export const SiteQR: React.FC<{module: number}> = ({module}) => (
  <svg width={(QR.size + 8) * module} height={(QR.size + 8) * module} viewBox={`-4 -4 ${QR.size + 8} ${QR.size + 8}`} shapeRendering="crispEdges" style={{display: 'block'}}>
    <rect x={-4} y={-4} width={QR.size + 8} height={QR.size + 8} rx={1.6} fill="#FFFFFF" />
    <path d={QR.path} fill={C.ink} />
  </svg>
);

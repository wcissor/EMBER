// End card. The zero that fell off the CV drops in from the top, turns white and closes the emblem's ring; the
// wordmark wipes out from it, then "Hours that check out.", the QR code and the address. Holds for the scan.
import React from 'react';
import {E, lerp, mixHex, prog} from '../anim';
import {C, STR} from '../config';
import {FONT} from '../fonts';
import {Logo, RING, SiteQR} from '../Logo';
import {Zero, zeroGeom} from '../Num';

export const END = {cx: 540, logoY: 384, logoSize: 168, wordTop: 500, stmtTop: 620, qrTop: 856, qrModule: 8, urlTop: 1146};

export type EndCues = {enter: number; land: number; word: number; qr: number; zeroX0: number; rot0: number; size0: number};

export const EndCard: React.FC<{f: number; c: EndCues}> = ({f, c}) => {
  const k = END.logoSize / 200; // px per logo unit
  const ringOuter = RING.outer * k * 2;
  const zSize = ringOuter / (zeroGeom(1000).h / 1000); // zero as tall as the ring
  // fall: gravity from the top edge (already in view on the first frame) into the emblem's centre
  // it comes back in already moving (half speed) and still accelerates into the ring, so it never hangs at the edge
  const u = prog(f, c.enter, c.land - c.enter, E.linear);
  const fall = 0.45 * u + 0.55 * u * u;
  const settle = prog(f, c.land, 7, E.out);
  const zx = lerp(c.zeroX0, END.cx, fall);
  const zy = lerp(-20, END.logoY, fall);
  const size = lerp(c.size0, zSize, prog(f, c.enter, c.land - c.enter, E.out));
  const rotFall = c.rot0 + 70 * fall;
  const rotEnd = Math.round(rotFall / 180) * 180;
  const rot = lerp(rotFall, rotEnd, settle);
  const g = zeroGeom(size);
  const sx = lerp(1, ringOuter / g.w, settle);
  const fill = mixHex(C.red, C.white, prog(f, c.enter + 2, c.land - c.enter - 2, E.linear));
  const ring = settle;
  // the emblem waits, dim, with its ring missing (dashed) from the cut; the zero lands in the slot and it lights up
  const slotIn = prog(f, c.enter, 6, E.out);
  const parts = 0.3 * slotIn + 0.7 * prog(f, c.land + 2, 10, E.expo);
  const pulse = 1 + 0.035 * Math.sin(Math.PI * prog(f, c.land, 8, E.linear));
  const word = prog(f, c.word, 16, E.expo);
  const qr = prog(f, c.qr, 12, E.expo);
  const rise = (t: number) => `translateY(${(1 - t) * 22}px)`;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: END.cx - END.logoSize / 2, top: END.logoY - END.logoSize / 2, transform: `scale(${pulse})`}}>
        <Logo size={END.logoSize} disc={false} ring={ring} parts={parts} slot={0.72 * slotIn * (1 - ring)} />
      </div>
      {f < c.land + 7 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <Zero x={zx} y={zy} size={size} fill={fill} rotate={rot} sx={sx} opacity={1 - ring} />
        </svg>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 1080,
          top: END.wordTop,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1,
          letterSpacing: '-0.02em',
          color: C.white,
          clipPath: `inset(0 ${(1 - word) * 100}% 0 0)`,
        }}
      >
        {STR.end.wordmark}
      </div>
      <div style={{position: 'absolute', left: END.cx - ((25 + 8) * END.qrModule) / 2, top: END.qrTop, opacity: qr, transform: rise(qr)}}>
        <SiteQR module={END.qrModule} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: END.urlTop, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1, color: C.bright, opacity: qr, transform: rise(qr)}}>
        {STR.end.url}
      </div>
    </div>
  );
};

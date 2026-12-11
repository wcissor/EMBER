// A glass window shaped like a phone, for the apps that live on the phone (the courier app, the bank): the phone's
// screen floats in the film's liquid glass the way a phone's screen can be mirrored on a computer, with no hardware
// drawn around it. The screen has a recent large phone's proportions (430 × 932, one pixel to the point), its status
// bar and its home indicator; the app draws everything in between.
//
// The film's text is never under 24 px, so the apps in it are drawn as a phone shows them with large text: the same
// layout and controls, with the type bigger and less on the screen at once.
import React from 'react';
import {GlassPane} from './glass';
import {SANS} from './fonts8';

/** The screen's size, the glass around it, its corner radius and the status bar's height. */
export const PHONE = {w: 430, h: 932, bezel: 13, r: 56, status: 54};
/** The whole window, glass included. */
export const PHONE_WIN = {w: PHONE.w + 2 * PHONE.bezel, h: PHONE.h + 2 * PHONE.bezel};

export const PhoneWindow: React.FC<{
  x: number;
  y: number;
  lift?: number;
  opacity?: number;
  transform?: string;
  background?: string;
  children?: React.ReactNode;
}> = ({x, y, lift = 0.6, opacity = 1, transform, background = '#FFFFFF', children}) => (
  <GlassPane x={x} y={y} w={PHONE_WIN.w} h={PHONE_WIN.h} r={PHONE.r + PHONE.bezel} tint={0.46} frost={22} lift={lift} opacity={opacity} transform={transform}>
    <div
      style={{
        position: 'absolute',
        left: PHONE.bezel,
        top: PHONE.bezel,
        width: PHONE.w,
        height: PHONE.h,
        borderRadius: PHONE.r,
        overflow: 'hidden',
        background,
        boxShadow: '0 0 0 1px rgba(85,1,25,0.07)',
      }}
    >
      {children}
    </div>
  </GlassPane>
);

/** The phone's status bar: the time on the left; signal, Wi-Fi and battery on the right. Drawn, not copied. */
export const StatusBar: React.FC<{time: string; color?: string}> = ({time, color = '#000000'}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: PHONE.w, height: PHONE.status, pointerEvents: 'none'}}>
    <div
      style={{
        position: 'absolute',
        left: 40,
        top: 15,
        fontFamily: SANS,
        fontWeight: 600,
        fontSize: 24,
        lineHeight: '26px',
        color,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {time}
    </div>
    <svg width={96} height={18} viewBox="0 0 96 18" style={{position: 'absolute', right: 26, top: 19}}>
      {/* signal */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 6} y={12 - i * 3.6} width={4.2} height={5 + i * 3.6} rx={1.2} fill={color} />
      ))}
      {/* Wi-Fi: three arcs over a dot */}
      <g transform="translate(43 15.5)" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
        <path d="M-10.6 -9.4a15 15 0 0 1 21.2 0" />
        <path d="M-6.6 -5.6a9.4 9.4 0 0 1 13.2 0" />
        <path d="M-2.8 -1.9a4 4 0 0 1 5.6 0" />
      </g>
      {/* battery */}
      <rect x={62.5} y={2.5} width={27} height={13} rx={3.6} fill="none" stroke={color} strokeOpacity={0.4} strokeWidth={1.4} />
      <rect x={64.6} y={4.6} width={19} height={8.8} rx={2} fill={color} />
      <path d="M91.4 6.6v4.8a2.2 2.2 0 0 0 0-4.8z" fill={color} fillOpacity={0.45} />
    </svg>
  </div>
);

/** The home indicator at the foot of the screen. */
export const HomeBar: React.FC<{color?: string}> = ({color = '#000000'}) => (
  <div style={{position: 'absolute', left: (PHONE.w - 150) / 2, bottom: 9, width: 150, height: 6, borderRadius: 3, background: color, opacity: 0.9}} />
);

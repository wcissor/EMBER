// The window Diablo works in on the computer: a browser on the Mac with dark charcoal chrome, drawn to the owner's
// reference picture. One toolbar row: the window buttons, back, forward and reload, a light rounded address field (a
// search glass at its left, a star at its right), and share, new tab and the menu at the right. Rounded corners and a
// soft shadow under the window. It is solid, not glass. The icons are drawn here for the film. Nothing in it is a logo.
import React from 'react';
import {SANS} from './fonts8';

/** The toolbar's height, the page's inset and the window's corner radius. */
export const WIN = {title: 66, inset: 0, r: 20};

/** The window buttons at the top left, in the colours a Mac draws them (close, minimise, full screen). */
const LIGHTS = [
  {fill: '#FF5F57', rim: '#E0443E'},
  {fill: '#FEBC2E', rim: '#DEA123'},
  {fill: '#28C840', rim: '#1AAB29'},
];
/** The chrome: a charcoal toolbar, lit a little at its top edge, with a dark line under it. */
const CHROME = {top: '#3C3C40', bottom: '#323235', line: '#1D1D20', icon: '#D4D4D9'};
/** The address field: light on the dark toolbar. */
const FIELD = {x: 262, right: 196, h: 42, fill: '#EEEEF0', text: '#1C1C1E', icon: '#6C6C72'};
const ICON = 26;

const Icon: React.FC<{x: number; color: string; opacity?: number; children: React.ReactNode; fill?: boolean}> = ({x, color, opacity = 1, children, fill}) => (
  <svg width={ICON} height={ICON} viewBox="0 0 24 24" style={{position: 'absolute', left: x - ICON / 2, top: WIN.title / 2 - ICON / 2, opacity}}>
    <g fill={fill ? color : 'none'} stroke={fill ? 'none' : color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);

const BACK = <path d="M14.5 5.5L8 12l6.5 6.5" />;
const FORWARD = <path d="M9.5 5.5L16 12l-6.5 6.5" />;
const RELOAD = (
  <>
    <path d="M18.5 12a6.5 6.5 0 1 1-1.9-4.6" />
    <path d="M18.6 4.6v3.6H15" />
  </>
);
const SHARE = (
  <>
    <path d="M12 3.5v11M8 7.5l4-4 4 4" />
    <path d="M8 10.5H7a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />
  </>
);
const PLUS = <path d="M12 5v14M5 12h14" />;
const MENU = (
  <>
    <circle cx="12" cy="5.5" r="1.9" />
    <circle cx="12" cy="12" r="1.9" />
    <circle cx="12" cy="18.5" r="1.9" />
  </>
);
const SEARCH = (
  <>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15l5 5" />
  </>
);
/** A five-pointed star, worked out from its two radii. */
const STAR_D = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 8.6 : 3.9;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12.6 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
})();

export const BrowserWindow: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  address: string;
  lift?: number; // 0–1: the shadow grows as the window lifts
  opacity?: number;
  transform?: string; // about the centre
  children?: React.ReactNode;
}> = ({x, y, w, h, address, lift = 0.6, opacity = 1, transform, children}) => {
  if (opacity <= 0.001) return null;
  const fieldW = w - FIELD.x - FIELD.right;
  const shadow = [
    `0 ${(16 + 22 * lift).toFixed(1)}px ${(44 + 46 * lift).toFixed(1)}px rgba(24,10,14,${(0.16 + 0.1 * lift).toFixed(3)})`,
    `0 ${(3 + 5 * lift).toFixed(1)}px ${(10 + 8 * lift).toFixed(1)}px rgba(24,10,14,0.12)`,
    '0 0 0 1px rgba(0,0,0,0.42)',
  ].join(', ');
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: WIN.r,
        opacity,
        transform,
        transformOrigin: '50% 50%',
        boxShadow: shadow,
        overflow: 'hidden',
        background: '#FFFFFF',
      }}
    >
      {/* the toolbar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: w,
          height: WIN.title,
          background: `linear-gradient(180deg, ${CHROME.top} 0%, ${CHROME.bottom} 100%)`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.13), inset 0 -1px 0 ${CHROME.line}`,
        }}
      >
        {LIGHTS.map((l, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 34 + i * 30 - 10,
              top: WIN.title / 2 - 10,
              width: 20,
              height: 20,
              borderRadius: 10,
              background: l.fill,
              boxShadow: `inset 0 0 0 1px ${l.rim}`,
            }}
          />
        ))}
        <Icon x={146} color={CHROME.icon}>{BACK}</Icon>
        <Icon x={188} color={CHROME.icon} opacity={0.38}>{FORWARD}</Icon>
        <Icon x={230} color={CHROME.icon}>{RELOAD}</Icon>
        <div
          style={{
            position: 'absolute',
            left: FIELD.x,
            top: WIN.title / 2 - FIELD.h / 2,
            width: fieldW,
            height: FIELD.h,
            borderRadius: FIELD.h / 2,
            background: FIELD.fill,
            boxShadow: 'inset 0 1px 1.5px rgba(0,0,0,0.12), 0 1px 0 rgba(255,255,255,0.06)',
          }}
        >
          <svg width={22} height={22} viewBox="0 0 24 24" style={{position: 'absolute', left: 16, top: FIELD.h / 2 - 11}}>
            <g fill="none" stroke={FIELD.icon} strokeWidth={2.2} strokeLinecap="round">{SEARCH}</g>
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 50,
              right: 52,
              top: 0,
              height: FIELD.h,
              lineHeight: `${FIELD.h}px`,
              fontFamily: SANS,
              fontWeight: 400,
              fontSize: 24,
              color: FIELD.text,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
          >
            {address}
          </div>
          <svg width={24} height={24} viewBox="0 0 24 24" style={{position: 'absolute', right: 16, top: FIELD.h / 2 - 12}}>
            <path d={STAR_D} fill="none" stroke={FIELD.icon} strokeWidth={1.9} strokeLinejoin="round" />
          </svg>
        </div>
        <Icon x={w - 154} color={CHROME.icon}>{SHARE}</Icon>
        <Icon x={w - 106} color={CHROME.icon}>{PLUS}</Icon>
        <Icon x={w - 60} color={CHROME.icon} fill>{MENU}</Icon>
      </div>
      {/* the page */}
      <div style={{position: 'absolute', left: WIN.inset, right: WIN.inset, top: WIN.title, bottom: WIN.inset, overflow: 'hidden', background: '#FFFFFF'}}>
        {children}
      </div>
    </div>
  );
};

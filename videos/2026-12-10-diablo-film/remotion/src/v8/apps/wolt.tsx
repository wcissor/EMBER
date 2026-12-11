// The courier app on the phone, drawn for the film: a courier sent to the refunded customer's door for the parcel she
// is returning, then the parcel's tracking. The look follows the app's own screens: the header and type as the owner's
// screenshot of a category screen shows them (2026: a round grey back button with the address and its chevron in
// the middle of the same row, a very heavy title at the left under it, outlined chips), and the check-out and the
// order's tracking as public tutorial videos showed them in 2025–26 (a map with the route, rows with blue icons and
// grey second lines, the chosen chip in blue, a full-width blue button at the foot; the map, a large ring with the
// minutes left, the status under it). Tutorials do not show the package form itself,
// so its rows follow the app's description of the service: pick-up, drop-off, an estimated size, the delivery time,
// and a tracking link by SMS for the person receiving it. Nothing is copied: the icons, the map and the type are the
// film's own; the app's logo is not drawn. Diablo works it: the pick-up fills, Small is chosen, send, and the
// tracking comes up.
import React from 'react';
import {EASE, clamp01, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {PHONE, HomeBar, StatusBar} from '../phone';
import {Icon, IconName} from './icons';
import {CityMap, routeAt} from './map';

/** The app's light theme. Its blue fills buttons, pins and icons; text in blue uses a deeper shade so it reads at
 *  4.9:1. The white label on the blue button is 3.0:1, as in the app: large bold text. */
export const WOLT_UI = {
  blue: '#009DE0',
  blueText: '#0076B3',
  ink: '#202125',
  sub: '#5F6064', // 6.2:1 on white
  line: '#E3E3E6',
  fill: '#F1F1F2',
  round: '#ECECEE', // the round header buttons
  green: '#2FD716',
};

const W = PHONE.w;
const MAP_TOP = 178;
const MAP_H = 186;
const ROW = {from: 372, to: 452, size: 532, eta: 642, sms: 722};
const CHIP = {top: 578, h: 48, w: 108, gap: 10, left: 70};
const BTN = {top: 812, h: 64, x: 20};

/** Where the cursor goes, in screen pixels. */
export const WOLT = {
  from: {x: 214, y: ROW.from + 40},
  size: (i: number) => ({x: CHIP.left + i * (CHIP.w + CHIP.gap) + CHIP.w / 2, y: CHIP.top + CHIP.h / 2}),
  send: {x: W / 2, y: BTN.top + BTN.h / 2},
};

/** The frames on which Diablo fills the pick-up, chooses the size, presses send, and the tracking comes up
 *  (-1: not yet). */
export type WoltState = {fromAt: number; sizeAt: number; sendAt: number; doneAt: number};

const text = (size: number, weight: number, color: string, lh = 30): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: `${lh}px`,
  color,
  whiteSpace: 'nowrap',
});

const RoundButton: React.FC<{x: number; y: number; icon: IconName; size?: number; bg?: string}> = ({x, y, icon, size = 46, bg = WOLT_UI.round}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: size,
      height: size,
      borderRadius: size / 2,
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Icon name={icon} size={size * 0.56} color={WOLT_UI.ink} stroke={2.2} />
  </div>
);

/** A row: a blue icon, a line and a grey second line, and a chevron when it opens something. */
const Row: React.FC<{top: number; icon: IconName; title: React.ReactNode; sub?: React.ReactNode; chevron?: boolean; tint?: number}> = ({
  top,
  icon,
  title,
  sub,
  chevron = true,
  tint = 0,
}) => (
  <div style={{position: 'absolute', left: 0, top, width: W, height: 80}}>
    {tint > 0 ? <div style={{position: 'absolute', inset: '4px 8px', borderRadius: 14, background: `rgba(0,157,224,${(0.12 * tint).toFixed(3)})`}} /> : null}
    <Icon name={icon} size={30} color={WOLT_UI.blue} stroke={2.2} style={{position: 'absolute', left: 22, top: 25}} />
    <div style={{position: 'absolute', left: 70, top: sub ? 10 : 25, ...text(24, 600, WOLT_UI.ink)}}>{title}</div>
    {sub ? <div style={{position: 'absolute', left: 70, top: 40, ...text(24, 400, WOLT_UI.sub)}}>{sub}</div> : null}
    {chevron ? <Icon name="right" size={26} color={WOLT_UI.sub} stroke={2.2} style={{position: 'absolute', right: 14, top: 27}} /> : null}
  </div>
);

/** The form for sending the package. */
const Form: React.FC<{f: number; st: WoltState; T: Copy8['wolt']}> = ({f, st, T}) => {
  const filled = st.fromAt >= 0 && f >= st.fromAt;
  const flash = filled ? 1 - ease(f, st.fromAt, 14, EASE.linear) : 0;
  const chosen = st.sizeAt >= 0 && f >= st.sizeAt ? 0 : -1;
  const ready = filled && chosen >= 0;
  const readyA = ready ? ease(f, Math.max(st.fromAt, st.sizeAt), 6, EASE.enter) : 0;
  const pressed = st.sendAt >= 0 && f >= st.sendAt;
  const press = pressed ? Math.sin(clamp01((f - st.sendAt) / 6) * Math.PI) : 0;
  const spin = pressed ? (f - st.sendAt) * 30 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <StatusBar time="07:33" color={WOLT_UI.ink} />
      {/* header: the back button, the address in the middle with its chevron; the heavy title under them */}
      <RoundButton x={18} y={60} icon="left" />
      <div style={{position: 'absolute', left: 74, right: 18, top: 68, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4}}>
        <span style={text(24, 600, WOLT_UI.ink)}>{T.address}</span>
        <Icon name="chevron" size={22} color={WOLT_UI.ink} stroke={2.2} />
      </div>
      <div style={{position: 'absolute', left: 20, top: 118, ...text(40, 800, WOLT_UI.ink, 48), letterSpacing: '-0.02em'}}>{T.title}</div>
      {/* the map */}
      <div style={{position: 'absolute', left: 0, top: MAP_TOP, width: W, height: MAP_H, overflow: 'hidden'}}>
        <CityMap width={W} height={MAP_H} route={filled} top={30}>
          {filled ? (
            <g transform={`translate(${routeAt(0.5).x - 6} ${routeAt(0.5).y + 46})`} opacity={1 - flash * 0.6}>
              <circle r={30} fill="#FFFFFF" stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
              <circle r={25} fill="none" stroke="#2FD716" strokeWidth={3} strokeDasharray="110 200" transform="rotate(-90)" />
              <text x={0} y={2} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={24} fill={WOLT_UI.ink}>
                {T.eta[0].match(/\d+/)?.[0] ?? ''}
              </text>
            </g>
          ) : null}
        </CityMap>
      </div>
      {/* the rows */}
      {filled ? (
        <Row top={ROW.from} icon="pin" title={T.from[0]} sub={T.from[1]} tint={flash} />
      ) : (
        <Row top={ROW.from} icon="plus" title={<span style={{color: WOLT_UI.blueText}}>{T.fromEmpty}</span>} />
      )}
      <Row top={ROW.to} icon="pin" title={T.to[0]} sub={T.to[1]} />
      <div style={{position: 'absolute', left: 0, top: ROW.size, width: W, height: 110}}>
        <Icon name="box" size={30} color={WOLT_UI.blue} stroke={2.2} style={{position: 'absolute', left: 22, top: 10}} />
        <div style={{position: 'absolute', left: 70, top: 10, ...text(24, 600, WOLT_UI.ink)}}>{T.size}</div>
      </div>
      {T.sizes.map((s, i) => {
        const on = chosen === i;
        const pop = on ? ease(f, st.sizeAt, 8, EASE.enter) : 0;
        return (
          <div
            key={s}
            style={{
              position: 'absolute',
              left: CHIP.left + i * (CHIP.w + CHIP.gap),
              top: CHIP.top,
              width: CHIP.w,
              height: CHIP.h,
              boxSizing: 'border-box',
              borderRadius: CHIP.h / 2,
              border: on ? `2.5px solid ${WOLT_UI.blue}` : `1.5px solid ${WOLT_UI.line}`,
              background: on ? `rgba(0,157,224,${(0.08 * pop).toFixed(3)})` : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${(1 + 0.05 * Math.sin(pop * Math.PI)).toFixed(4)})`,
              ...text(24, on ? 600 : 400, on ? WOLT_UI.blueText : WOLT_UI.ink),
            }}
          >
            {s}
          </div>
        );
      })}
      <Row top={ROW.eta} icon="clock" title={T.eta[0]} sub={T.eta[1]} />
      <div style={{position: 'absolute', left: 0, top: ROW.sms, width: W, height: 90}}>
        <Icon name="note" size={30} color={WOLT_UI.blue} stroke={2.2} style={{position: 'absolute', left: 22, top: 12}} />
        <div style={{position: 'absolute', left: 70, top: 10, width: W - 70 - 30, ...text(24, 400, WOLT_UI.sub), whiteSpace: 'normal', textWrap: 'balance'}}>{T.sms}</div>
      </div>
      {/* send */}
      <div
        style={{
          position: 'absolute',
          left: BTN.x,
          top: BTN.top,
          width: W - 2 * BTN.x,
          height: BTN.h,
          borderRadius: 12,
          background: WOLT_UI.blue,
          opacity: lerp(0.38, 1, readyA),
          transform: `scale(${(1 - 0.03 * press).toFixed(4)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...text(26, 700, '#FFFFFF', 30),
        }}
      >
        {pressed ? (
          <svg width={30} height={30} viewBox="0 0 30 30" style={{transform: `rotate(${spin}deg)`}}>
            <circle cx={15} cy={15} r={11} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3.5} />
            <path d="M15 4a11 11 0 0 1 11 11" fill="none" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" />
          </svg>
        ) : (
          T.send
        )}
      </div>
      <HomeBar color={WOLT_UI.ink} />
    </div>
  );
};

/** The tracking: the map with the courier, the ring with the minutes, the status. */
const Tracking: React.FC<{f: number; at: number; T: Copy8['wolt']}> = ({f, at, T}) => {
  const ring = ease(f, at + 6, 22, EASE.enter);
  const words = ease(f, at + 10, 10, EASE.enter);
  const courier = routeAt(0.04 + 0.1 * clamp01((f - at) / 120));
  const R = 140; // the ring's radius
  const C = 2 * Math.PI * R;
  const share = 0.64 * ring; // the green part: the time still to go
  const cx = W / 2;
  const cy = 476;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 380, overflow: 'hidden'}}>
        <CityMap width={W} height={380}>
          <g transform={`translate(${courier.x} ${courier.y})`}>
            <circle r={17} fill={WOLT_UI.blue} stroke="#FFFFFF" strokeWidth={3} />
            <g transform="translate(-11 -11) scale(0.92)" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="5.6" cy="16" r="3.4" />
              <circle cx="18.4" cy="16" r="3.4" />
              <path d="M5.6 16 9.4 9h5.2L18.4 16M9.4 9 12.4 16H5.6M14.6 9l-1-2.6h-2.4" />
            </g>
          </g>
        </CityMap>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 60, background: 'linear-gradient(rgba(255,255,255,0), #FFFFFF)'}} />
      </div>
      <StatusBar time="07:33" color={WOLT_UI.ink} />
      <RoundButton x={18} y={63} icon="chevron" bg="#FFFFFF" />
      {/* the ring */}
      <div
        style={{
          position: 'absolute',
          left: cx - 170,
          top: cy - 170,
          width: 340,
          height: 340,
          borderRadius: 170,
          background: '#FFFFFF',
          boxShadow: '0 10px 30px rgba(32,33,37,0.12), 0 1px 3px rgba(32,33,37,0.08)',
        }}
      />
      <svg width={340} height={340} viewBox="-170 -170 340 340" style={{position: 'absolute', left: cx - 170, top: cy - 170}}>
        <circle r={R} fill="none" stroke="#ECEDEF" strokeWidth={26} />
        <circle
          r={R}
          fill="none"
          stroke={WOLT_UI.green}
          strokeWidth={26}
          strokeDasharray={`${(C * share).toFixed(2)} ${C.toFixed(2)}`}
          transform="rotate(-90)"
        />
        {/* the ring's fine radial grain, as in the app */}
        <circle r={R} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={26} strokeDasharray="1.3 3.1" transform="rotate(-90)" />
      </svg>
      <div style={{position: 'absolute', left: cx - 130, top: cy - 70, width: 260, textAlign: 'center', opacity: words}}>
        <div style={{...text(80, 800, WOLT_UI.ink, 84), transform: `translateY(${(1 - words) * 8}px)`}}>{T.minutes}</div>
        <div style={{...text(24, 400, WOLT_UI.sub, 30), marginTop: 2}}>{T.mins[0]}</div>
        <div style={text(24, 400, WOLT_UI.sub, 30)}>{T.mins[1]}</div>
      </div>
      <RoundButton x={34} y={cy + 106} icon="note" size={56} />
      <RoundButton x={W - 34 - 56} y={cy + 106} icon="receipt" size={56} />
      {/* the status */}
      <div style={{position: 'absolute', left: 20, width: W - 40, top: 680, textAlign: 'center', opacity: words}}>
        <div style={{...text(24, 600, WOLT_UI.sub), letterSpacing: '0.04em'}}>{T.caps}</div>
        <div style={{...text(27, 700, WOLT_UI.ink, 34), marginTop: 10}}>{T.status}</div>
        <div style={{...text(24, 400, WOLT_UI.sub), marginTop: 6, whiteSpace: 'normal', textWrap: 'balance'}}>{T.statusSub}</div>
      </div>
      <HomeBar color={WOLT_UI.ink} />
    </div>
  );
};

export const Wolt: React.FC<{f: number; st: WoltState; T: Copy8['wolt']}> = ({f, st, T}) => {
  const up = st.doneAt >= 0 ? ease(f, st.doneAt, 12, EASE.camera) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <Form f={f} st={st} T={T} />
      {up > 0 ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${((1 - up) * PHONE.h).toFixed(2)}px)`, boxShadow: '0 -10px 30px rgba(0,0,0,0.12)'}}>
          <Tracking f={f} at={st.doneAt} T={T} />
        </div>
      ) : null}
    </div>
  );
};

// A plain placeholder for a real app screen, until the owner's recordings arrive: grey blocks in a generic
// list-and-conversation layout, labelled as a placeholder. It is not a copy of any app's design; the real screens
// replace it. It reacts to the cursor (the selected row, a reply typing, a reply sent) so the motion can be judged.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {EASE, ease} from '../film/motion';

/** The screen's size inside a 940 × 660 window, and the places the cursor goes, in screen pixels. */
export const SCR = {
  w: 920,
  h: 594,
  listW: 300,
  rowY: (i: number) => 88 + i * 76, // a row's centre
  field: {x: 322, y: 520, w: 578, h: 46},
  send: {x: 872, y: 543},
};

export type ScreenState = {sel: number; typed: number; sent: number; sentAt: number; label: string};

const BLOCK = '#EEE9E2';
const BLOCK_DARK = '#E2DAD0';

export const ScreenSlot: React.FC<{f: number; st: ScreenState}> = ({f, st}) => {
  const rows = [0, 1, 2, 3, 4, 5];
  const sentIn = st.sent > 0 ? ease(f, st.sentAt, 8, EASE.enter) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      {/* the list */}
      <div style={{position: 'absolute', left: 24, top: 26, width: 150, height: 18, borderRadius: 9, background: BLOCK_DARK}} />
      {rows.map((i) => {
        const cy = SCR.rowY(i);
        const on = i === st.sel;
        return (
          <div key={i} style={{position: 'absolute', left: 8, top: cy - 34, width: SCR.listW - 16, height: 68, borderRadius: 14, background: on ? rgba(C.maroon, 0.06) : 'transparent'}}>
            <div style={{position: 'absolute', left: 12, top: 12, width: 44, height: 44, borderRadius: 22, background: BLOCK_DARK}} />
            <div style={{position: 'absolute', left: 70, top: 20, width: 140 - (i % 3) * 18, height: 13, borderRadius: 7, background: on ? BLOCK_DARK : BLOCK}} />
            <div style={{position: 'absolute', left: 70, top: 41, width: 96 + (i % 2) * 30, height: 11, borderRadius: 6, background: BLOCK}} />
            {i < 3 && i > st.sel ? <div style={{position: 'absolute', right: 14, top: 29, width: 10, height: 10, borderRadius: 5, background: rgba(C.maroon, 0.45)}} /> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: SCR.listW, top: 0, width: 1, height: SCR.h, background: rgba(C.maroon, 0.07)}} />
      {/* the conversation */}
      <div
        style={{
          position: 'absolute',
          left: SCR.listW + 22,
          top: 18,
          height: 40,
          padding: '0 16px',
          borderRadius: 20,
          border: `1.5px dashed ${rgba(C.maroon, 0.3)}`,
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT.mono,
          fontWeight: 500,
          fontSize: 24,
          color: C.muted,
          whiteSpace: 'nowrap',
        }}
      >
        {st.label}
      </div>
      <div style={{position: 'absolute', left: SCR.listW + 22, top: 104, width: 250, height: 50, borderRadius: 25, background: BLOCK}} />
      <div style={{position: 'absolute', left: SCR.listW + 22, top: 166, width: 190, height: 50, borderRadius: 25, background: BLOCK}} />
      {st.sent > 0 ? (
        <div
          style={{
            position: 'absolute',
            right: 20,
            top: 236 + (1 - sentIn) * 40,
            width: 230,
            height: 50,
            borderRadius: 25,
            background: rgba(C.maroon, 0.14),
            opacity: sentIn,
          }}
        />
      ) : null}
      {/* the reply field, with the reply typing as a growing bar */}
      <div
        style={{
          position: 'absolute',
          left: SCR.field.x,
          top: SCR.field.y,
          width: SCR.field.w,
          height: SCR.field.h,
          borderRadius: SCR.field.h / 2,
          border: `1.5px solid ${rgba(C.maroon, 0.12)}`,
        }}
      >
        <div style={{position: 'absolute', left: 20, top: SCR.field.h / 2 - 6, width: 380 * st.typed, height: 12, borderRadius: 6, background: rgba(C.maroon, 0.22)}} />
      </div>
      <div style={{position: 'absolute', left: SCR.send.x - 13, top: SCR.send.y - 13, width: 26, height: 26, borderRadius: 13, background: rgba(C.maroon, st.typed > 0.99 ? 0.5 : 0.16)}} />
    </div>
  );
};

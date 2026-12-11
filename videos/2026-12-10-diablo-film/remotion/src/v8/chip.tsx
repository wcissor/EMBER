// The agent's chip (beats F and G): a glass pill with the agent's glyph, its name, its time, and a ring that turns into
// a maroon check once the evening's job is done. The WhatsApp window opens out of it.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {lerp} from '../film/motion';
import {serifW} from '../film/metrics';
import {G7} from '../v7/glyphs';
import {GlassPane} from './glass';

export const CHIP = {h: 64, font: 30};

/** The chip's width for an agent's name (its time is five characters of Geist Mono at 24 px). */
export const chipW = (name: string) => 14 + 40 + 14 + serifW(name, CHIP.font, 400) + 18 + 5 * 24 * 0.6 + 16 + 30 + 16;

/** Where the cursor rests on the chip's check, for a chip at (x, y). */
export const chipCheck = (x: number, y: number, name: string) => ({x: x + chipW(name) - 16 - 15 + 6, y: y + CHIP.h / 2 + 6});

export const AgentChip: React.FC<{
  x: number;
  y: number;
  name: string;
  glyph: string;
  when: string;
  /** 0 → 1: the ring gives way to the check. */
  done: number;
  opacity?: number;
  /** The contents' opacity (the agent's card folds into the chip as they come in). */
  inner?: number;
}> = ({x, y, name, glyph, when, done, opacity = 1, inner = 1}) => (
  <GlassPane x={x} y={y} w={chipW(name)} h={CHIP.h} r={CHIP.h / 2} tint={0.62} frost={14} lift={0.1} opacity={opacity}>
    <div style={{position: 'absolute', inset: 0, opacity: inner}}>
      <div style={{position: 'absolute', left: 12, top: 12, width: 40, height: 40, borderRadius: 20, background: rgba(C.maroon, 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <G7 name={glyph} size={22} />
      </div>
      <div style={{position: 'absolute', left: 68, top: 0, height: CHIP.h, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap'}}>
        <span style={{fontFamily: FONT.serif, fontWeight: 400, fontSize: CHIP.font, lineHeight: 1, color: C.maroon}}>{name}</span>
        <span style={{fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.muted}}>{when}</span>
      </div>
      <div style={{position: 'absolute', right: 16, top: (CHIP.h - 30) / 2, width: 30, height: 30}}>
        <div style={{position: 'absolute', inset: 3, borderRadius: 12, border: `2px solid ${rgba(C.maroon, 0.16)}`, opacity: 1 - done}} />
        {done > 0 ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 15,
              background: C.maroon,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${lerp(0.5, 1, done).toFixed(4)})`,
              opacity: done,
            }}
          >
            <G7 name="check" size={20} color={C.cream} stroke={2.6} />
          </div>
        ) : null}
      </div>
    </div>
  </GlassPane>
);

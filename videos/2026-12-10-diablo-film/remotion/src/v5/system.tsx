// The build: the sentence, now a pill at the top, branches into three agents; each agent takes the one tool it uses;
// all of them stand on one platform (server, database, queue, backups). Names and glyphs only: the voice explains.
// Once it is built, light runs down the branches now and then, and each agent's edge answers when it arrives.
// It stands on the light ground: maroon lines and type, white glass.
import React from 'react';
import {C, FONT, rgba} from '../film/theme';
import {EASE, clamp01, crit, ease, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {Glass, dissolve, reveal, skin} from './aura';
import type {Timeline} from './timing';
import type {Copy} from './copy';

export const PILL = {x: 540, y: 150, h: 84, size: 30};
const BUS = 262;
const BEND = 22;
const TILE = {w: 228, h: 188, r: 34, y: 432};
const XS = [250, 540, 830];
const TOOL = {d: 92, y: 652};
const SLAB = {w: 860, h: 112, r: 40, y: 840};
const SPEED = 30; // px a frame: the branches draw at one speed, so the middle agent is reached first
const PULSE = {from: 30, every: 48, len: 26, dash: 54};

const tileTop = TILE.y - TILE.h / 2;
const tileBottom = TILE.y + TILE.h / 2;
const pillBottom = PILL.y + PILL.h / 2;

/** A branch from the pill to agent i: its path and its length in px. */
const branch = (i: number) => {
  const x = XS[i];
  if (x === 540) return {d: `M540 ${pillBottom} V${tileTop}`, len: tileTop - pillBottom};
  const s = x < 540 ? -1 : 1;
  const arc = (Math.PI / 2) * BEND;
  const d = `M540 ${pillBottom} V${BUS - BEND} Q540 ${BUS} ${540 + s * BEND} ${BUS} H${x - s * BEND} Q${x} ${BUS} ${x} ${BUS + BEND} V${tileTop}`;
  const len = BUS - BEND - pillBottom + arc + (Math.abs(x - 540) - 2 * BEND) + arc + (tileTop - BUS - BEND);
  return {d, len};
};
const BRANCHES = [0, 1, 2].map(branch);
const LONGEST = Math.max(...BRANCHES.map((b) => b.len));

/** The frame the drawing line reaches agent i (the branches start together at `from`). */
const reach = (from: number, i: number) => from + BRANCHES[i].len / SPEED;

export const System: React.FC<{f: number; T: Timeline; c: Copy}> = ({f, T, c}) => {
  const drawFrom = T.agentsAt - Math.round(LONGEST / SPEED) + 2;
  const out = dissolve(f, T.testsIn - 8, 12, 12, 0.97);
  if (f < drawFrom || out.t <= 0.001) return null;
  const built = T.infraAt + PULSE.from;
  const sk = skin(0);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: '540px 520px', ...out.style}}>
      {/* the branches, drawn at one speed; one group opacity, so where they share the trunk they do not add up */}
      <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity={0.3}>
          {BRANCHES.map((b, i) => {
            const drawn = clamp01((f - drawFrom) * SPEED / b.len);
            if (drawn <= 0) return null;
            return <path key={i} d={b.d} fill="none" stroke={C.maroon} strokeWidth={2} strokeLinecap="round" strokeDasharray={`${b.len} ${b.len}`} strokeDashoffset={b.len * (1 - drawn)} />;
          })}
          {/* the stems from each agent down to its tool */}
          {XS.map((x, i) => {
            const t = ease(f, T.toolsAt - 8 + i * 3, 7, EASE.enter);
            if (t <= 0) return null;
            return <path key={i} d={`M${x} ${tileBottom} V${lerp(tileBottom, TOOL.y - TOOL.d / 2, t)}`} fill="none" stroke={C.maroon} strokeWidth={2} strokeLinecap="round" />;
          })}
        </g>
        {/* light running down the branches once the system is built */}
        {f >= built
          ? BRANCHES.map((b, i) => {
              const k = Math.floor((f - built - i * 9) / PULSE.every);
              if (k < 0) return null;
              const p = (f - built - i * 9 - k * PULSE.every) / PULSE.len;
              if (p >= 1) return null;
              const e = EASE.camera(p);
              const head = lerp(0, b.len + PULSE.dash, e);
              return (
                <path
                  key={`p${i}`}
                  d={b.d}
                  fill="none"
                  stroke={rgba(C.maroon, 0.72)}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray={`${PULSE.dash} ${b.len + PULSE.dash}`}
                  strokeDashoffset={PULSE.dash - head}
                />
              );
            })
          : null}
      </svg>

      {/* the agents */}
      {c.agents.map((a, i) => {
        const at = reach(drawFrom, i) - 3;
        const r = reveal(f, at, 18, 22, 10, 0.94);
        if (r.t <= 0) return null;
        // the edge answers each pulse as it arrives
        let ping = 0;
        if (f >= built) {
          const k = Math.floor((f - built - i * 9) / PULSE.every);
          if (k >= 0) {
            const arrive = built + i * 9 + k * PULSE.every + PULSE.len * 0.8;
            const x = f - arrive;
            ping = x >= 0 && x < 18 ? Math.sin((x / 18) * Math.PI) : 0;
          }
        }
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `${XS[i]}px ${TILE.y}px`, ...r.style}}>
            <Glass x={XS[i]} y={TILE.y} w={TILE.w} h={TILE.h} r={TILE.r} tone={0} emph={ping}>
              <div style={{position: 'absolute', left: TILE.w / 2 - 32, top: 30, width: 64, height: 64, borderRadius: 32, background: sk.glyphBg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Glyph name={a.glyph} size={32} color={C.maroon} stroke={1.8} />
              </div>
              <div style={{position: 'absolute', left: 0, width: TILE.w, top: 118, textAlign: 'center', fontFamily: FONT.serif, fontWeight: 500, fontSize: 30, lineHeight: '36px', color: sk.text, whiteSpace: 'pre'}}>
                {a.name}
              </div>
            </Glass>
          </div>
        );
      })}

      {/* each agent's tool */}
      {c.agents.map((a, i) => {
        const at = T.toolsAt - 2 + i * 3;
        const s = crit(f, at, 14);
        if (s <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: XS[i] - TOOL.d / 2,
              top: TOOL.y - TOOL.d / 2,
              width: TOOL.d,
              height: TOOL.d,
              borderRadius: TOOL.d / 2,
              background: C.maroon,
              boxShadow: `0 14px 34px ${rgba(C.maroon, 0.26)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: clamp01(s * 2),
              transform: `scale(${lerp(0.55, 1, s)})`,
            }}
          >
            <Glyph name={a.tool} size={36} color={C.cream} stroke={1.9} />
          </div>
        );
      })}

      {/* the platform they all run on */}
      {(() => {
        const r = reveal(f, T.infraAt - 4, 20, 26, 10, 0.96);
        if (r.t <= 0) return null;
        const sweep = ease(f, T.infraAt + 14, 28, EASE.camera);
        const sx = lerp(-260, SLAB.w + 60, sweep);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `540px ${SLAB.y}px`, ...r.style}}>
            <Glass x={540} y={SLAB.y} w={SLAB.w} h={SLAB.h} r={SLAB.r} tone={0}>
              {sweep > 0 && sweep < 1 ? (
                <>
                  <div style={{position: 'absolute', left: sx, top: 0, width: 200, height: SLAB.h, background: `linear-gradient(90deg, ${rgba(C.pink, 0)} 0%, ${rgba(C.pink, 0.34)} 50%, ${rgba(C.pink, 0)} 100%)`}} />
                  <div style={{position: 'absolute', left: sx, top: 0, width: 200, height: 2, background: `linear-gradient(90deg, ${rgba(C.maroon, 0)} 0%, ${rgba(C.maroon, 0.4)} 50%, ${rgba(C.maroon, 0)} 100%)`}} />
                </>
              ) : null}
              {c.infra.map((g, i) => {
                const s = crit(f, T.infraAt + 2 + i * 3, 12);
                return (
                  <div
                    key={g}
                    style={{
                      position: 'absolute',
                      left: (i + 0.5) * (SLAB.w / c.infra.length) - 20,
                      top: SLAB.h / 2 - 20,
                      width: 40,
                      height: 40,
                      opacity: clamp01(s * 2),
                      transform: `scale(${lerp(0.6, 1, s)})`,
                    }}
                  >
                    <Glyph name={g} size={40} color={C.maroon} stroke={1.7} />
                  </div>
                );
              })}
            </Glass>
          </div>
        );
      })()}
    </div>
  );
};

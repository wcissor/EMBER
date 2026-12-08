// Shot 4, the hero: the system builds on the beats. Agents drop out of the sentence's phrases, tools attach,
// knowledge files fall into their chamber, infrastructure slabs lock in underneath. Every piece lands in its slot at
// the end of a drawn line: straight maroon lines, vertical between rows and horizontal within a row, that stop where
// they meet a card. No curves, no end dots. Two pieces flip to show their code.
// Shots 5–7 reuse it: lights go live, a message runs along the lines, a ripple passes.
import React from 'react';
import {AGENTS, CODE_AGENT, CODE_DB, FILES, SLABS, TL, TOOLS, lightAt} from './config';
import {AGENT_BOX, AGENT_CODE_BOX, Box, CHAMBER, CHIP, DB_CODE_BOX, DB_X, FILE_BOX, KNOW_X, PHRASE_X, ROW, SLAB_BOX, TOOL_BOX, TOOL_PORT_AGENT_X, UNDERLINE_Y} from './layout';
import {C, FONT} from './theme';
import {Glass, paperShadow} from './Glass';
import {Glyph} from './Glyph';
import {StatusDot} from './ui';
import {D, EASE, bump, clamp01, ease, lerp} from './motion';
import {Cam} from './camera';
import {DEPTH, FLIPS, Mode, dimAt, flipPhase, rippleGlow, rowOffset} from './state';

type Row = keyof typeof DEPTH;
type Pt = {x: number; y: number};
/** A straight line from (x0, y0) on row r0 to (x1, y1) on row r1, drawn from frame t over `dur` frames. */
type Conn = {id: string; x0: number; y0: number; x1: number; y1: number; r0: Row; r1: Row; t: number; dur: number};

// Line style: a fine maroon line, butt caps, dense enough to read as the brand's maroon on the light field. While it
// draws, its last 28 px are solid and heavier (the pen).
const LINE = {width: 2, opacity: 0.85, pen: 28, penWidth: 3, pulse: 30, pulseWidth: 3};

const NodeName: React.FC<{text: string; size: number}> = ({text, size}) => (
  <div style={{fontFamily: FONT.ui, fontWeight: 500, fontSize: size, lineHeight: 1, color: C.ink, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{text}</div>
);

// The status light is a badge on the piece's icon, as on an avatar, well away from where its lines leave the card.
const AgentFace: React.FC<{i: number; live: number; pulse: number}> = ({i, live, pulse}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 24px 0 22px', gap: 14}}>
    <div style={{position: 'relative', width: 44, height: 44, borderRadius: 22, background: 'rgba(12,10,9,0.055)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
      <Glyph name={AGENTS[i].glyph} size={24} />
      <div style={{position: 'absolute', right: -2, bottom: -2}}>
        <StatusDot live={live} pulse={pulse} ring />
      </div>
    </div>
    <NodeName text={AGENTS[i].name} size={32} />
  </div>
);

const SlabFace: React.FC<{k: number; live: number; pulse: number}> = ({k, live, pulse}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
    <div style={{position: 'relative', width: 38, height: 38, borderRadius: 10, background: 'rgba(12,10,9,0.055)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
      <Glyph name={SLABS[k].glyph} size={24} />
      <div style={{position: 'absolute', right: -3, bottom: -3}}>
        <StatusDot live={live} pulse={pulse} size={11} ring />
      </div>
    </div>
    <NodeName text={SLABS[k].name} size={26} />
  </div>
);

const tokenStyle = (tok: string): React.CSSProperties => {
  if (/^".*"$/.test(tok)) return {color: C.body};
  if (/^(export|const|true)$/.test(tok)) return {fontWeight: 500};
  if (/^[{}()[\],;:.]+$/.test(tok)) return {color: C.muted};
  return {};
};
export const CodeCard: React.FC<{file: string; lines: string[]; w: number; h: number}> = ({file, lines, w, h}) => (
  <div style={{width: w, height: h, borderRadius: 20, background: C.surface, boxShadow: paperShadow(1), overflow: 'hidden'}}>
    <div style={{height: 58, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px', borderBottom: '1px solid rgba(12,10,9,0.07)'}}>
      <Glyph name="file" size={22} color={C.body} />
      <span style={{fontFamily: FONT.mono, fontSize: 22, color: C.body}}>{file}</span>
    </div>
    <div style={{padding: '18px 28px', fontFamily: FONT.mono, fontSize: 25, lineHeight: '38px', whiteSpace: 'pre', color: C.ink}}>
      {lines.map((line, n) => (
        <div key={n} style={{display: 'flex'}}>
          <span style={{width: 34, color: C.muted, fontSize: 20, flex: 'none'}}>{n + 1}</span>
          <span>
            {line.split(/("[^"]*"|\bexport\b|\bconst\b|\btrue\b|[{}()[\],;:.]+)/).map((tok, j) => (
              <span key={j} style={tokenStyle(tok)}>
                {tok}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  </div>
);

/** A piece that lifts, flips to its code (growing to a readable size), holds, and flips back. */
const Flip: React.FC<{from: Box; to: Box; lift: number; open: number; r: number; kind: 'card' | 'slab'; front: React.ReactNode; back: React.ReactNode}> = ({
  from,
  to,
  lift,
  open,
  r,
  kind,
  front,
  back,
}) => {
  const fc = {x: from.x + from.w / 2, y: from.y + from.h / 2};
  const tc = {x: to.x + to.w / 2, y: to.y + to.h / 2};
  const cx = lerp(fc.x, tc.x, open);
  const cy = lerp(fc.y, tc.y, open) - 28 * lift * (1 - open);
  const angle = open * 180;
  const wNow = lerp(from.w * (1 + 0.08 * lift), to.w, open);
  if (angle < 90) {
    const s = wNow / from.w;
    return (
      <Glass
        x={cx - from.w / 2}
        y={cy - from.h / 2}
        w={from.w}
        h={from.h}
        r={r}
        kind={kind}
        lift={lift}
        transform={`perspective(1600px) rotateY(${angle}deg) scale(${s})`}
      >
        {front}
      </Glass>
    );
  }
  const s = wNow / to.w;
  return (
    <div style={{position: 'absolute', left: cx - to.w / 2, top: cy - to.h / 2, width: to.w, height: to.h, transform: `perspective(1600px) rotateY(${angle - 180}deg) scale(${s})`}}>
      {back}
    </div>
  );
};

/** Lift and seat: 0 → 1 over 12 frames from `t`; visible within 3 frames. */
const seat = (f: number, t: number, film: boolean) =>
  film ? {p: ease(f, t, D.enter, EASE.enter), o: clamp01((f - t + 1) / 3)} : {p: 1, o: 1};

// ---- The lines, in the order they draw (world coordinates at camera scale 1)
const AGENTS_BOTTOM = ROW.agents.y + ROW.agents.h;
const lead = (t: number) => t - D.lead; // a line leads the piece it brings by 6 frames
export const CONNS: Conn[] = [
  // the sentence: each underlined phrase drops a line to the agent it becomes
  ...PHRASE_X.map((x, i) => ({id: `phrase${i}`, x0: x, y0: CHIP.y + UNDERLINE_Y + 1, x1: x, y1: ROW.agents.y, r0: 'chip' as Row, r1: 'agents' as Row, t: lead(TL.agents[i]), dur: D.draw})),
  // the agents hand over to each other
  ...[0, 1].map((i) => ({
    id: `chain${i}`, x0: AGENT_BOX[i].x + AGENT_BOX[i].w, y0: ROW.agents.y + ROW.agents.h / 2, x1: AGENT_BOX[i + 1].x, y1: ROW.agents.y + ROW.agents.h / 2,
    r0: 'agents' as Row, r1: 'agents' as Row, t: TL.chain + i * 3, dur: 6,
  })),
  // each tool hangs from the agent that uses it
  ...TOOLS.map((_, j) => ({id: `tool${j}`, x0: TOOL_PORT_AGENT_X[j], y0: AGENTS_BOTTOM, x1: TOOL_PORT_AGENT_X[j], y1: ROW.tools.y, r0: 'agents' as Row, r1: 'tools' as Row, t: lead(TL.tools[j]), dur: D.draw})),
  // the knowledge lines pass between the tools, down to the chamber
  ...KNOW_X.map((x, i) => ({id: `know${i}`, x0: x, y0: AGENTS_BOTTOM, x1: x, y1: CHAMBER.y, r0: 'agents' as Row, r1: 'chamber' as Row, t: lead(TL.chamber) + i * 2, dur: D.draw})),
  // the chamber's data lives in the database
  {id: 'db', x0: DB_X, y0: CHAMBER.y + CHAMBER.h, x1: DB_X, y1: ROW.infra.y, r0: 'chamber', r1: 'infra', t: lead(TL.slabs[1]), dur: D.draw},
  // the slabs lock together
  ...[0, 1, 2, 3].map((k) => ({
    id: `infra${k}`, x0: SLAB_BOX[k].x + SLAB_BOX[k].w, y0: ROW.infra.y + ROW.infra.h / 2, x1: SLAB_BOX[k + 1].x, y1: ROW.infra.y + ROW.infra.h / 2,
    r0: 'infra' as Row, r1: 'infra' as Row, t: TL.infraLines + k * 2, dur: 5,
  })),
];

/** The line's two ends after parallax: a vertical line sits at the mean of its two rows' x offsets. */
const ends = (c: Conn, off: Record<Row, Pt>) => {
  const o0 = off[c.r0];
  const o1 = off[c.r1];
  if (c.x0 === c.x1) {
    const x = c.x0 + (o0.x + o1.x) / 2;
    return {a: {x, y: c.y0 + o0.y}, b: {x, y: c.y1 + o1.y}};
  }
  return {a: {x: c.x0 + o0.x, y: c.y0 + o0.y}, b: {x: c.x1 + o1.x, y: c.y1 + o1.y}};
};
/** The part of a–b from distance s0 to s1 (px, clipped to the line). */
const part = (a: Pt, b: Pt, s0: number, s1: number) => {
  const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const u0 = clamp01(s0 / L);
  const u1 = clamp01(s1 / L);
  if (u1 - u0 <= 0) return null;
  return {x1: lerp(a.x, b.x, u0), y1: lerp(a.y, b.y, u0), x2: lerp(a.x, b.x, u1), y2: lerp(a.y, b.y, u1)};
};

export const Diagram: React.FC<{f: number; mode: Mode; cam: Cam}> = ({f, mode, cam}) => {
  const film = mode === 'film';
  const dim = dimAt(f, mode);
  const off: Record<Row, Pt> = {
    chip: rowOffset(f, mode, DEPTH.chip),
    labels: rowOffset(f, mode, DEPTH.labels),
    agents: rowOffset(f, mode, DEPTH.agents),
    tools: rowOffset(f, mode, DEPTH.tools),
    chamber: rowOffset(f, mode, DEPTH.chamber),
    infra: rowOffset(f, mode, DEPTH.infra),
  };
  const glowAt = (b: Box) => (film ? rippleGlow(f, cam, b.x + b.w / 2, b.y + b.h / 2) : 0);

  // ---- live lights: agents first, then the slabs
  const liveP = (n: number) => (film ? ease(f, lightAt(n), 6) : 1);
  const pulseP = (n: number) => (film ? clamp01((f - lightAt(n)) / 20) : 0);

  // ---- lines
  const drawn = (c: Conn) => (film ? ease(f, c.t, c.dur, EASE.enter) : 1);
  const byId = Object.fromEntries(CONNS.map((c) => [c.id, c]));

  // pulses: [line, start, frames, reverse]: a 30 px stroke runs along a finished line
  const pulses: [string, number, number, boolean][] = film
    ? [
        ...TOOLS.map((_, j) => [`tool${j}`, TL.tools[j] + 6, 10, false] as [string, number, number, boolean]),
        // shot 6: the patient's message runs up from WhatsApp to Front desk, across to Booking, down to the calendar and back
        ['tool0', TL.msgUser + 1, 8, true],
        ['chain0', TL.msgUser + 9, 6, false],
        ['tool1', TL.msgUser + 15, 7, false],
        ['tool1', TL.msgUser + 22, 6, true],
      ]
    : mode === 'loop'
      ? [
          ['tool0', 30, 9, true],
          ['chain0', 39, 7, false],
          ['tool1', 46, 8, false],
          ['tool1', 54, 7, true],
          ['know1', 120, 10, false],
          ['db', 130, 8, false],
          ['chain1', 180, 7, false],
          ['tool3', 187, 9, false],
        ]
      : [];
  const pf = mode === 'loop' ? f % 240 : f;

  const svg = (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: dim}}>
      {CONNS.map((c) => {
        const p = drawn(c);
        if (p <= 0.001) return null;
        const {a, b} = ends(c, off);
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        const body = part(a, b, 0, p * L);
        const pen = film ? 1 - ease(f, c.t + c.dur, 5, EASE.linear) : 0; // the pen fades once the line is down
        const head = pen > 0.001 ? part(a, b, p * L - LINE.pen, p * L) : null;
        return (
          <g key={c.id}>
            {body ? <line {...body} stroke={C.maroon} strokeOpacity={LINE.opacity} strokeWidth={LINE.width} strokeLinecap="butt" /> : null}
            {head ? <line {...head} stroke={C.maroon} strokeOpacity={pen} strokeWidth={LINE.penWidth} strokeLinecap="butt" /> : null}
          </g>
        );
      })}
      {pulses.map(([id, t, len, rev], n) => {
        const q = (pf - t) / len;
        const c = byId[id];
        if (!c || q < 0 || q > 1 || drawn(c) < 1) return null;
        const e = ends(c, off);
        const [a, b] = rev ? [e.b, e.a] : [e.a, e.b];
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        const s = EASE.camera(q) * (L + LINE.pulse);
        const seg = part(a, b, s - LINE.pulse, s);
        return seg ? <line key={`p${n}`} {...seg} stroke={C.maroon} strokeWidth={LINE.pulseWidth} strokeLinecap="butt" /> : null;
      })}
    </svg>
  );

  // ---- flips (shot 4)
  const flips = FLIPS.map((fl) => (film ? flipPhase(f, fl.at, fl.hold) : {lift: 0, open: 0}));
  const flipping = (n: number) => flips[n].lift > 0.001 || flips[n].open > 0.001;

  // ---- agents: drop out of their phrase lines and seat
  const agents = AGENTS.map((_, i) => {
    if (i === 1 && flipping(0)) return null;
    const s = seat(f, TL.agents[i], film);
    if (s.o <= 0.001) return null;
    const b = AGENT_BOX[i];
    const o = off.agents;
    const active = film ? Math.max(i === 0 ? bump(f, TL.msgUser + 6, 16) : 0, i === 1 ? bump(f, TL.msgAgent - 8, 22) : 0) : 0;
    const extraPulse = film && i === 1 ? clamp01((f - (TL.msgAgent - 4)) / 20) : 0;
    const glow = glowAt(b);
    return (
      <Glass
        key={`a${i}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={24}
        kind="card"
        opacity={s.o * dim}
        glow={Math.max(glow, active)}
        lift={1 - s.p}
        transform={`translate(${o.x}px, ${o.y - (1 - s.p) * 22}px) scale(${(1.05 - 0.05 * s.p) * (1 + 0.03 * glow)})`}
      >
        <AgentFace i={i} live={liveP(i)} pulse={extraPulse > 0 && extraPulse < 1 ? extraPulse : pulseP(i)} />
      </Glass>
    );
  });

  // ---- tools: each drops onto the end of its line, faster and faster
  const tools = TOOLS.map((t, j) => {
    const s = seat(f, TL.tools[j], film);
    if (s.o <= 0.001) return null;
    const b = TOOL_BOX[j];
    const o = off.tools;
    const glow = glowAt(b);
    return (
      <Glass
        key={`t${j}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={32}
        kind="card"
        opacity={s.o * dim}
        glow={glow}
        lift={1 - s.p}
        transform={`translate(${o.x}px, ${o.y - (1 - s.p) * 18}px) scale(${(1.05 - 0.05 * s.p) * (1 + 0.03 * glow)})`}
      >
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 22px 0 20px', gap: 10}}>
          <Glyph name={t.glyph} size={26} />
          <NodeName text={t.name} size={28} />
        </div>
      </Glass>
    );
  });

  // ---- knowledge chamber (clear glass) and its files (paper), which fall in one by one
  const ch = seat(f, TL.chamber, film);
  const chamber =
    ch.o > 0.001 ? (
      <Glass
        x={CHAMBER.x}
        y={CHAMBER.y}
        w={CHAMBER.w}
        h={CHAMBER.h}
        r={28}
        kind="clear"
        opacity={ch.o * dim}
        glow={glowAt(CHAMBER)}
        lift={1 - ch.p}
        transform={`translate(${off.chamber.x}px, ${off.chamber.y - (1 - ch.p) * 14}px) scale(${1.03 - 0.03 * ch.p})`}
      >
        <div style={{position: 'absolute', inset: 0, borderRadius: 28, boxShadow: 'inset 0 3px 10px rgba(12,10,9,0.07), inset 0 -1px 0 rgba(255,255,255,0.6)'}} />
      </Glass>
    ) : null;
  const files = FILES.map((name, k) => {
    const s = film ? {p: ease(f, TL.files[k], 10, EASE.enter), o: clamp01((f - TL.files[k] + 1) / 3)} : {p: 1, o: 1};
    if (s.o <= 0.001) return null;
    const b = FILE_BOX[k];
    return (
      <div
        key={`f${k}`}
        style={{
          position: 'absolute',
          left: b.x,
          top: b.y,
          width: b.w,
          height: b.h,
          borderRadius: 14,
          background: C.surface,
          boxShadow: paperShadow(1 - s.p),
          opacity: s.o * dim,
          transform: `translate(${off.chamber.x}px, ${off.chamber.y - (1 - s.p) * 54}px)`,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 18px',
        }}
      >
        <Glyph name="file" size={22} color={C.body} />
        <span style={{fontFamily: FONT.mono, fontSize: 25, color: C.ink, whiteSpace: 'nowrap'}}>{name}</span>
      </div>
    );
  });

  // ---- infrastructure slabs: they rise into place underneath and lock
  const slabs = SLABS.map((_, k) => {
    if (k === 1 && flipping(1)) return null;
    const s = seat(f, TL.slabs[k], film);
    if (s.o <= 0.001) return null;
    const b = SLAB_BOX[k];
    const glow = glowAt(b);
    return (
      <Glass
        key={`s${k}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={18}
        kind="slab"
        opacity={s.o * dim}
        glow={glow}
        lift={1 - s.p}
        transform={`translate(${off.infra.x}px, ${off.infra.y + (1 - s.p) * 24}px) scale(${(1.03 - 0.03 * s.p) * (1 + 0.03 * glow)})`}
      >
        <SlabFace k={k} live={liveP(3 + k)} pulse={pulseP(3 + k)} />
      </Glass>
    );
  });

  const flipCards = [
    flipping(0) ? (
      <Flip
        key="flip0"
        from={{...AGENT_BOX[1], x: AGENT_BOX[1].x + off.agents.x, y: AGENT_BOX[1].y + off.agents.y}}
        to={AGENT_CODE_BOX}
        lift={flips[0].lift}
        open={flips[0].open}
        r={24}
        kind="card"
        front={<AgentFace i={1} live={liveP(1)} pulse={0} />}
        back={<CodeCard file={CODE_AGENT.file} lines={CODE_AGENT.lines} w={AGENT_CODE_BOX.w} h={AGENT_CODE_BOX.h} />}
      />
    ) : null,
    flipping(1) ? (
      <Flip
        key="flip1"
        from={{...SLAB_BOX[1], x: SLAB_BOX[1].x + off.infra.x, y: SLAB_BOX[1].y + off.infra.y}}
        to={DB_CODE_BOX}
        lift={flips[1].lift}
        open={flips[1].open}
        r={18}
        kind="slab"
        front={<SlabFace k={1} live={liveP(4)} pulse={0} />}
        back={<CodeCard file={CODE_DB.file} lines={CODE_DB.lines} w={DB_CODE_BOX.w} h={DB_CODE_BOX.h} />}
      />
    ) : null,
  ];

  return (
    <>
      {slabs}
      {chamber}
      {files}
      {tools}
      {agents}
      {svg}
      {flipCards}
    </>
  );
};

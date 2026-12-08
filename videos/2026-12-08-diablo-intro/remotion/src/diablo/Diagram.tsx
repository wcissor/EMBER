// Shot 4, the hero: the system builds on the beats. Agents are born from the sentence's phrases, tools attach,
// knowledge files slide into their chamber, infrastructure slabs lock in underneath. Every piece lands in its slot
// and connects with a drawn maroon line; nothing floats. Two pieces flip to show their code.
// Shots 5–8 reuse it: lights go live, a message flows through, a ripple passes, then it gathers into the mark.
import React from 'react';
import {AGENTS, CODE_AGENT, CODE_DB, FILES, SLABS, TL, TOOLS, lightAt} from './config';
import {AGENT_BOX, AGENT_CX, Box, CHAMBER, CHIP, DB_X, FILE_BOX, GATHER, KNOW_X, PHRASE_X, ROW, SLAB_BOX, TOOL_BOX, TOOL_PORT_AGENT_X, UNDERLINE_Y} from './layout';
import {C, FONT} from './theme';
import {Glass, paperShadow} from './Glass';
import {Glyph} from './Glyph';
import {StatusDot} from './ui';
import {EASE, clamp01, crit, ease, lerp} from './motion';
import {DEPTH, FLIPS, Mode, camAt, dimAt, flipPhase, gatherAt, rippleGlow, rowOffset} from './state';

type Row = keyof typeof DEPTH;
type Conn = {id: string; x0: number; y0: number; x1: number; y1: number; r0: Row; r1: Row; kind: 'v' | 's'; p: number};
type Pt = {x: number; y: number};

const bezier = (c: Conn, o0: Pt, o1: Pt): Pt[] => {
  const a = {x: c.x0 + o0.x, y: c.y0 + o0.y};
  const b = {x: c.x1 + o1.x, y: c.y1 + o1.y};
  if (c.kind === 's') return [a, {x: lerp(a.x, b.x, 1 / 3), y: lerp(a.y, b.y, 1 / 3)}, {x: lerp(a.x, b.x, 2 / 3), y: lerp(a.y, b.y, 2 / 3)}, b];
  const k = (b.y - a.y) * 0.55;
  return [a, {x: a.x, y: a.y + k}, {x: b.x, y: b.y - k}, b];
};
const at = (P: Pt[], t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t * t * t * P[3].x,
    y: u * u * u * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t * t * t * P[3].y,
  };
};
/** Point at a fraction of the path's length (the dash draws by length, so the pen head must too). */
const atLength = (P: Pt[], q: number): Pt => {
  const N = 32;
  const pts = Array.from({length: N + 1}, (_, i) => at(P, i / N));
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const target = clamp01(q) * acc[N];
  let i = 1;
  while (i < N && acc[i] < target) i++;
  const seg = acc[i] - acc[i - 1] || 1;
  const t = (target - acc[i - 1]) / seg;
  return {x: lerp(pts[i - 1].x, pts[i].x, t), y: lerp(pts[i - 1].y, pts[i].y, t)};
};

const NodeName: React.FC<{text: string; size: number}> = ({text, size}) => (
  <div style={{fontFamily: FONT.ui, fontWeight: 500, fontSize: size, lineHeight: 1, color: C.ink, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{text}</div>
);

const AgentFace: React.FC<{i: number; live: number; pulse: number}> = ({i, live, pulse}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 24px 0 22px', gap: 14}}>
    <div style={{width: 44, height: 44, borderRadius: 22, background: 'rgba(12,10,9,0.055)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
      <Glyph name={AGENTS[i].glyph} size={24} />
    </div>
    <NodeName text={AGENTS[i].name} size={32} />
    <StatusDot live={live} pulse={pulse} />
  </div>
);

const SlabFace: React.FC<{k: number; live: number; pulse: number}> = ({k, live, pulse}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 22px', gap: 10}}>
    <Glyph name={SLABS[k].glyph} size={28} />
    <NodeName text={SLABS[k].name} size={26} />
    <StatusDot live={live} pulse={pulse} size={11} />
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

export const AGENT_CODE_BOX: Box = {x: 960 - 330, y: 448, w: 660, h: 312};
export const DB_CODE_BOX: Box = {x: 960 - 275, y: 470, w: 550, h: 274};

export const Diagram: React.FC<{f: number; mode: Mode}> = ({f, mode}) => {
  const film = mode === 'film';
  const cam = camAt(f, mode);
  const dim = dimAt(f, mode);
  const off: Record<Row, Pt> = {
    chip: rowOffset(f, mode, DEPTH.chip),
    labels: rowOffset(f, mode, DEPTH.labels),
    agents: rowOffset(f, mode, DEPTH.agents),
    tools: rowOffset(f, mode, DEPTH.tools),
    chamber: rowOffset(f, mode, DEPTH.chamber),
    infra: rowOffset(f, mode, DEPTH.infra),
  };
  const target = {x: (GATHER.x - cam.tx) / cam.s, y: (GATHER.y - cam.ty) / cam.s};
  const screen = (x: number, y: number) => ({x: cam.tx + cam.s * x, y: cam.ty + cam.s * y});
  /** Gather: move towards the centre, shrink, fade at the end. */
  const gather = (b: Box) => {
    const c = {x: b.x + b.w / 2, y: b.y + b.h / 2};
    const sc = screen(c.x, c.y);
    const g = gatherAt(f, mode, sc.x, sc.y);
    return {dx: g * (target.x - c.x), dy: g * (target.y - c.y), s: lerp(1, 0.12, g), o: 1 - clamp01((g - 0.15) / 0.5), g};
  };
  const glowAt = (b: Box) => {
    const sc = screen(b.x + b.w / 2, b.y + b.h / 2);
    return film ? rippleGlow(f, sc.x) : 0;
  };
  const bump = (t: number, len: number) => {
    const x = f - t;
    return x < 0 || x > len ? 0 : Math.sin((x / len) * Math.PI);
  };
  const retract = film ? 1 - ease(f, TL.gather - 2, 10, EASE.exit) : 1;

  // ---- live lights: agents first, then the slabs
  const liveP = (n: number) => (film ? ease(f, lightAt(n), 6) : 1);
  const pulseP = (n: number) => (film ? clamp01((f - lightAt(n)) / 20) : 0);

  // ---- connections
  const agentsBottom = ROW.agents.y + ROW.agents.h;
  const conns: Conn[] = [
    ...AGENT_CX.map((cx, i) => ({
      id: `phrase${i}`, x0: PHRASE_X[i], y0: CHIP.y + UNDERLINE_Y + 3, x1: cx, y1: ROW.agents.y, r0: 'chip' as Row, r1: 'agents' as Row, kind: 'v' as const,
      p: film ? ease(f, TL.agents[i] - 8, 16) : 1,
    })),
    ...[0, 1].map((i) => ({
      id: `chain${i}`, x0: AGENT_BOX[i].x + AGENT_BOX[i].w, y0: ROW.agents.y + 48, x1: AGENT_BOX[i + 1].x, y1: ROW.agents.y + 48, r0: 'agents' as Row, r1: 'agents' as Row, kind: 's' as const,
      p: film ? ease(f, TL.chain + i * 3, 10) : 1,
    })),
    ...TOOLS.map((_, j) => ({
      id: `tool${j}`, x0: TOOL_PORT_AGENT_X[j], y0: agentsBottom, x1: TOOL_BOX[j].x + TOOL_BOX[j].w / 2, y1: ROW.tools.y, r0: 'agents' as Row, r1: 'tools' as Row, kind: 'v' as const,
      p: film ? ease(f, TL.toolLines, 9) : 1,
    })),
    ...KNOW_X.map((x, i) => ({
      id: `know${i}`, x0: x, y0: agentsBottom, x1: x, y1: CHAMBER.y, r0: 'agents' as Row, r1: 'chamber' as Row, kind: 's' as const,
      p: film ? ease(f, TL.knowLines + i * 2, 10) : 1,
    })),
    {id: 'db', x0: DB_X, y0: CHAMBER.y + CHAMBER.h, x1: DB_X, y1: ROW.infra.y, r0: 'chamber', r1: 'infra', kind: 's', p: film ? ease(f, TL.infraLines, 8) : 1},
    ...[0, 1, 2, 3].map((k) => ({
      id: `infra${k}`, x0: SLAB_BOX[k].x + SLAB_BOX[k].w, y0: ROW.infra.y + 46, x1: SLAB_BOX[k + 1].x, y1: ROW.infra.y + 46, r0: 'infra' as Row, r1: 'infra' as Row, kind: 's' as const,
      p: film ? ease(f, TL.infraLines + 2 + k * 2, 6) : 1,
    })),
  ];
  const byId = Object.fromEntries(conns.map((c) => [c.id, c]));

  // pulses: [connection, start, frames, reverse]
  const loopF = f % 240;
  const pulses: [string, number, number, boolean][] = film
    ? [
        ...TOOLS.map((_, j) => [`tool${j}`, TL.toolLines + 9, 12, false] as [string, number, number, boolean]),
        // shot 6: the patient's message flows in through WhatsApp to Front desk, on to Booking and its calendar, and back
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
  const pf = mode === 'loop' ? loopF : f;

  const lineColor = C.maroon;
  const svg = (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: dim}}>
      {conns.map((c) => {
        const p = c.p * retract;
        if (p <= 0.001) return null;
        const P = bezier(c, off[c.r0], off[c.r1]);
        const d = `M${P[0].x} ${P[0].y}C${P[1].x} ${P[1].y} ${P[2].x} ${P[2].y} ${P[3].x} ${P[3].y}`;
        const head = p < 1 ? atLength(P, p) : null;
        const endIn = clamp01((p - 0.92) / 0.08);
        return (
          <g key={c.id}>
            <path d={d} pathLength={1} fill="none" stroke={lineColor} strokeOpacity={0.9} strokeWidth={2} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
            <circle cx={P[0].x} cy={P[0].y} r={3.6} fill="#FFFFFF" stroke={lineColor} strokeWidth={1.6} />
            {endIn > 0 ? <circle cx={P[3].x} cy={P[3].y} r={3.6 * endIn} fill="#FFFFFF" stroke={lineColor} strokeWidth={1.6} /> : null}
            {head ? <circle cx={head.x} cy={head.y} r={3.2} fill={lineColor} /> : null}
          </g>
        );
      })}
      {pulses.map(([id, t, len, rev], n) => {
        const q = (pf - t) / len;
        const c = byId[id];
        if (!c || q < 0 || q > 1 || c.p * retract < 1) return null;
        const P = bezier(c, off[c.r0], off[c.r1]);
        const pt = atLength(P, rev ? 1 - EASE.camera(q) : EASE.camera(q));
        return <circle key={`p${n}`} cx={pt.x} cy={pt.y} r={5} fill={lineColor} />;
      })}
    </svg>
  );

  // ---- flips (shot 4)
  const flips = FLIPS.map((fl) => (film ? flipPhase(f, fl.at, fl.hold) : {lift: 0, open: 0}));
  const flipping = (n: number) => flips[n].lift > 0.001 || flips[n].open > 0.001;

  // ---- agents
  const agents = AGENTS.map((_, i) => {
    if (i === 1 && flipping(0)) return null;
    const a = film ? crit(f, TL.agents[i], 16) : 1;
    if (a <= 0.001) return null;
    const b = AGENT_BOX[i];
    const g = gather(b);
    if (g.o <= 0.001) return null;
    const o = off.agents;
    const active = film ? Math.max(i === 0 ? bump(TL.msgUser + 6, 16) : 0, i === 1 ? bump(TL.msgAgent - 8, 22) : 0) : 0;
    const extraPulse = film && i === 1 ? clamp01((f - (TL.msgAgent - 4)) / 20) : 0;
    return (
      <Glass
        key={`a${i}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={24}
        kind="card"
        opacity={clamp01(a * 1.3) * dim * g.o}
        glow={Math.max(glowAt(b), active)}
        gx={screen(b.x, b.y).x}
        gy={screen(b.x, b.y).y}
        transform={`translate(${o.x + g.dx}px, ${o.y + (1 - a) * 12 + g.dy}px) scale(${(0.92 + 0.08 * a) * g.s * (1 + 0.03 * glowAt(b))})`}
        contentStyle={{filter: a < 1 ? `blur(${(1 - a) * 6}px)` : undefined}}
      >
        <AgentFace i={i} live={liveP(i)} pulse={extraPulse > 0 && extraPulse < 1 ? extraPulse : pulseP(i)} />
      </Glass>
    );
  });

  // ---- tools
  const tools = TOOLS.map((t, j) => {
    const a = film ? crit(f, TL.tools, 16) : 1;
    if (a <= 0.001) return null;
    const b = TOOL_BOX[j];
    const g = gather(b);
    if (g.o <= 0.001) return null;
    const o = off.tools;
    return (
      <Glass
        key={`t${j}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={32}
        kind="card"
        opacity={clamp01(a * 1.3) * dim * g.o}
        glow={glowAt(b)}
        gx={screen(b.x, b.y).x}
        gy={screen(b.x, b.y).y}
        transform={`translate(${o.x + g.dx}px, ${o.y + (1 - a) * 10 + g.dy}px) scale(${(0.9 + 0.1 * a) * g.s * (1 + 0.03 * glowAt(b))})`}
      >
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 22px 0 20px', gap: 10}}>
          <Glyph name={t.glyph} size={26} />
          <NodeName text={t.name} size={28} />
        </div>
      </Glass>
    );
  });

  // ---- knowledge chamber (clear glass) and its files (paper)
  const ch = film ? crit(f, TL.chamber, 16) : 1;
  const chg = gather(CHAMBER);
  const chamber =
    ch > 0.001 && chg.o > 0.001 ? (
      <Glass
        x={CHAMBER.x}
        y={CHAMBER.y}
        w={CHAMBER.w}
        h={CHAMBER.h}
        r={28}
        kind="clear"
        opacity={clamp01(ch * 1.3) * dim * chg.o}
        glow={glowAt(CHAMBER)}
        gx={screen(CHAMBER.x, CHAMBER.y).x}
        gy={screen(CHAMBER.x, CHAMBER.y).y}
        transform={`translate(${off.chamber.x + chg.dx}px, ${off.chamber.y + (1 - ch) * 10 + chg.dy}px) scale(${(0.96 + 0.04 * ch) * chg.s})`}
      >
        <div style={{position: 'absolute', inset: 0, borderRadius: 28, boxShadow: 'inset 0 3px 10px rgba(12,10,9,0.07), inset 0 -1px 0 rgba(255,255,255,0.6)'}} />
      </Glass>
    ) : null;
  const files = FILES.map((name, k) => {
    const a = film ? crit(f, TL.files[k], 14) : 1;
    if (a <= 0.001) return null;
    const b = FILE_BOX[k];
    const g = gather(b);
    if (g.o <= 0.001) return null;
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
          boxShadow: paperShadow(0),
          opacity: clamp01(a * 1.4) * dim * g.o,
          transform: `translate(${off.chamber.x + g.dx}px, ${off.chamber.y - (1 - a) * 46 + g.dy}px) scale(${g.s})`,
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

  // ---- infrastructure slabs
  const slabs = SLABS.map((_, k) => {
    if (k === 1 && flipping(1)) return null;
    const a = film ? crit(f, TL.slabs[k], 14) : 1;
    if (a <= 0.001) return null;
    const b = SLAB_BOX[k];
    const g = gather(b);
    if (g.o <= 0.001) return null;
    return (
      <Glass
        key={`s${k}`}
        x={b.x}
        y={b.y}
        w={b.w}
        h={b.h}
        r={18}
        kind="slab"
        opacity={clamp01(a * 1.3) * dim * g.o}
        glow={glowAt(b)}
        gx={screen(b.x, b.y).x}
        gy={screen(b.x, b.y).y}
        transform={`translate(${off.infra.x + g.dx}px, ${off.infra.y + (1 - a) * 40 + g.dy}px) scale(${(0.97 + 0.03 * a) * g.s * (1 + 0.03 * glowAt(b))})`}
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

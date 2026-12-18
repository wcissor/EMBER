// The planet, drawn the way voluntrack.site draws its own: a dotted sphere lit from above, map pins, dashed flight
// paths with a paper-plane head. Here the paths carry the mechanism: dashed = you applied, solid blue = the
// organisation confirmed you came; the confirmed hours fly into your certificate.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {E, lerp, prog, smooth} from '../anim';
import {C, DEMO, STR} from '../config';
import {FONT} from '../fonts';
import {Digits, layoutNum} from '../Num';
import {Eyebrow, Pill} from '../Statement';
import {Logo} from '../Logo';
import {FLY} from '../cues';

export const PL = {cx: 540, cy: 1330, R: 720, tilt: (24 * Math.PI) / 180};

type V3 = [number, number, number];
const norm3 = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const LIGHT = norm3([-0.35, 0.8, 0.5]);

/** Dots on latitude rows, like the site's globe (world space, y up, z toward the viewer at yaw 0). */
const makeDots = () => {
  const out: V3[] = [];
  let row = 0;
  for (let lat = -84; lat <= 84; lat += 3, row++) {
    const phi = (lat * Math.PI) / 180;
    const n = Math.max(6, Math.round(118 * Math.cos(phi)));
    for (let k = 0; k < n; k++) {
      const lam = ((k + (row % 2) * 0.5) / n) * Math.PI * 2;
      out.push([Math.cos(phi) * Math.sin(lam), Math.sin(phi), Math.cos(phi) * Math.cos(lam)]);
    }
  }
  return out;
};

/** The sphere and its dots on a canvas (thousands of dots: cheaper than SVG). */
export const PlanetBody: React.FC<{yaw: number}> = ({yaw}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const dots = useMemo(makeDots, []);
  useLayoutEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d')!;
    const {cx, cy, R, tilt} = PL;
    ctx.clearRect(0, 0, cv.width, cv.height);
    // body: a dark sphere lit from the upper left
    const g = ctx.createRadialGradient(cx - 0.28 * R, cy - 0.78 * R, 0, cx - 0.1 * R, cy - 0.3 * R, 1.35 * R);
    g.addColorStop(0, '#1B2A5E');
    g.addColorStop(0.45, '#0F1838');
    g.addColorStop(1, '#090F21');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(91,145,242,0.28)';
    ctx.stroke();
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    for (const [x, y, z] of dots) {
      const x1 = x * cyw + z * syw;
      const z1 = -x * syw + z * cyw;
      const y2 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      if (z2 <= 0.015) continue;
      const lit = Math.max(0, x1 * LIGHT[0] + y2 * LIGHT[1] + z2 * LIGHT[2]);
      const a = (0.07 + 0.85 * Math.pow(lit, 1.5)) * smooth(0, 0.32, z2);
      if (a < 0.01) continue;
      ctx.fillStyle = `rgba(195,213,244,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx + R * x1, cy - R * y2, 3.2 * (0.55 + 0.45 * z2), 0, Math.PI * 2);
      ctx.fill();
    }
  }, [yaw, dots]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />;
};

/* ---------- geometry for pins and paths (view space, the planet at rest) ---------- */

const onSphere = (x: number, y: number): V3 => {
  const px = (x - PL.cx) / PL.R, py = (PL.cy - y) / PL.R;
  return [px, py, Math.sqrt(Math.max(0, 1 - px * px - py * py))];
};
const toScreen = (v: V3, lift = 1): [number, number] => [PL.cx + PL.R * v[0] * lift, PL.cy - PL.R * v[1] * lift];
const slerp = (a: V3, b: V3, t: number): V3 => {
  const d = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const s = Math.sin(d);
  if (s < 1e-6) return a;
  const k0 = Math.sin((1 - t) * d) / s, k1 = Math.sin(t * d) / s;
  return [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1];
};
/** Points of a flight path from a to b, lifted off the surface. */
const pathPts = (a: V3, b: V3, lift: number, n = 64) =>
  Array.from({length: n + 1}, (_, i) => {
    const t = i / n;
    return toScreen(slerp(a, b, t), 1 + lift * Math.sin(Math.PI * t));
  });
const polyD = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
/** The first fraction t of a polyline, with the point and heading at its end. */
const partial = (pts: [number, number][], t: number) => {
  const n = pts.length - 1;
  const u = Math.max(0, Math.min(1, t)) * n;
  const i = Math.min(n - 1, Math.floor(u));
  const fr = u - i;
  const end: [number, number] = [lerp(pts[i][0], pts[i + 1][0], fr), lerp(pts[i][1], pts[i + 1][1], fr)];
  const head = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
  return {pts: [...pts.slice(0, i + 1), end], end, head};
};
/** A circle on the sphere around v (angular radius a), as an SVG path. */
const ringD = (v: V3, a: number) => {
  const up: V3 = Math.abs(v[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = norm3([up[1] * v[2] - up[2] * v[1], up[2] * v[0] - up[0] * v[2], up[0] * v[1] - up[1] * v[0]]);
  const e2: V3 = [v[1] * e1[2] - v[2] * e1[1], v[2] * e1[0] - v[0] * e1[2], v[0] * e1[1] - v[1] * e1[0]];
  const pts: [number, number][] = [];
  for (let i = 0; i <= 72; i++) {
    const p = (i / 72) * Math.PI * 2;
    const w: V3 = [0, 1, 2].map((k) => Math.cos(a) * v[k] + Math.sin(a) * (Math.cos(p) * e1[k] + Math.sin(p) * e2[k])) as V3;
    pts.push(toScreen(w));
  }
  return polyD(pts) + 'Z';
};

/** Map pin with its tip at (0, 0): the site's teardrop. */
const pinD = (h: number, r: number) => {
  const c = -(h - r);
  return `M0 0C${-0.18 * r} ${-0.32 * h} ${-r} ${c + 0.62 * r} ${-r} ${c}A${r} ${r} 0 1 1 ${r} ${c}C${r} ${c + 0.62 * r} ${0.18 * r} ${-0.32 * h} 0 0Z`;
};

export const PINS = {
  you: {x: 470, y: 860},
  A: {x: 230, y: 930, label: 'below' as const},
  B: {x: 850, y: 730, label: 'belowRight' as const},
  C: {x: 760, y: 1000, label: 'below' as const},
};
const LIFT = {A: 0.07, B: 0.12, C: 0.06};

export const MINI = {x: 270, y: 1096, w: 540, h: 130};

export type RoleCue = {apply: number; applyDur: number; confirm: number; confirmDur: number; chip: number; fly: number};
export type PlanetCues = {youDrop: number; pinsUp: number; pick: number; showUp: number; certIn: number; roles: Record<'A' | 'B' | 'C', RoleCue>; hideAt: number};


export const PlanetOverlay: React.FC<{f: number; cues: PlanetCues}> = ({f, cues}) => {
  const you = onSphere(PINS.you.x, PINS.you.y);
  const keys = ['A', 'B', 'C'] as const;
  // the you pin falls in on "you" and lands with ripples
  const drop = prog(f, cues.youDrop - 8, 8, E.in);
  const youY = PINS.you.y - 260 * (1 - drop);
  const youOn = f >= cues.youDrop - 8;
  const landed = f >= cues.youDrop;
  // hours collected so far, for the certificate counter
  let hours = 0;
  let last = -1e9;
  keys.forEach((k, i) => {
    const r = cues.roles[k];
    if (f >= r.fly + FLY) {
      hours += DEMO.roles[i].hours;
      last = Math.max(last, r.fly + FLY);
    }
  });
  const prevHours = (() => {
    let h = 0;
    keys.forEach((k, i) => {
      const r = cues.roles[k];
      if (r.fly + FLY < last) h += DEMO.roles[i].hours;
    });
    return h;
  })();
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {/* landing rings around you (the site's ellipses), rippling once as the pin lands */}
        {landed
          ? [0.045, 0.085, 0.125].map((a, i) => {
              const rip = prog(f, cues.youDrop + i * 3, 22, E.out);
              const op = [0.55, 0.35, 0.2][i] * Math.min(1, rip * 1.5);
              return <path key={i} d={ringD(you, a * lerp(0.4, 1, rip))} fill="none" stroke={C.bright} strokeWidth={2} opacity={op} />;
            })
          : null}
        {/* flight paths: dashed while applied, solid blue once confirmed (drawn from the organisation back to you) */}
        {keys.map((k) => {
          const r = cues.roles[k];
          if (f < r.apply) return null;
          const role = onSphere(PINS[k].x, PINS[k].y);
          const pts = pathPts(you, role, LIFT[k]);
          const a = partial(pts, prog(f, r.apply, r.applyDur, E.cam));
          const back = [...pts].reverse() as [number, number][];
          const sol = partial(back, prog(f, r.confirm, r.confirmDur, E.cam));
          const planeOut = prog(f, r.apply + r.applyDur, 6, E.out);
          return (
            <g key={k}>
              <path d={polyD(a.pts)} fill="none" stroke={C.white} strokeOpacity={0.75} strokeWidth={3} strokeDasharray="12 12" strokeLinecap="round" />
              {f >= r.confirm ? <path d={polyD(sol.pts)} fill="none" stroke={C.bright} strokeWidth={6} strokeLinecap="round" /> : null}
              {planeOut < 1 ? (
                <g transform={`translate(${a.end[0]} ${a.end[1]}) rotate(${(a.head * 180) / Math.PI}) scale(${1 - planeOut})`}>
                  <path d="M18 0L-14 -13L-7 0L-14 13Z" fill={C.bright} />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* ripples where you showed up (role A) */}
        {f >= cues.showUp
          ? [0, 1].map((i) => {
              const rip = prog(f, cues.showUp + i * 5, 20, E.out);
              return <path key={i} d={ringD(onSphere(PINS.A.x, PINS.A.y), lerp(0.015, 0.07, rip))} fill="none" stroke={C.white} strokeWidth={2.5} opacity={(1 - rip) * 0.8} />;
            })
          : null}
        {/* role pins */}
        {keys.map((k, i) => {
          const t = prog(f, cues.pinsUp + i * 4, 9, E.expo);
          if (t <= 0) return null;
          const r = cues.roles[k];
          const ok = prog(f, r.confirm + r.confirmDur - 2, 6, E.out);
          return (
            <g key={k} transform={`translate(${PINS[k].x} ${PINS[k].y}) scale(${t})`}>
              <ellipse cx={0} cy={0} rx={12} ry={4} fill="#000" opacity={0.35} />
              <path d={pinD(64, 22)} fill={ok > 0.5 ? C.bright : C.soft} />
              <circle cx={0} cy={-42} r={8.5} fill={C.night} opacity={1 - ok} />
              {ok > 0 ? <path d="M-8 -42l5.5 5.5L8.5 -48" fill="none" stroke={C.white} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" opacity={ok} /> : null}
            </g>
          );
        })}
        {/* you */}
        {youOn ? (
          <g transform={`translate(${PINS.you.x} ${youY})`}>
            <ellipse cx={0} cy={260 * (1 - drop)} rx={18 * drop} ry={6 * drop} fill="#000" opacity={0.4} />
            <path d={pinD(100, 36)} fill={C.white} />
            <circle cx={0} cy={-64} r={14} fill={C.accent} />
          </g>
        ) : null}
      </svg>
      {/* labels */}
      {youOn ? (
        <div style={{position: 'absolute', left: PINS.you.x - 36 - 14, top: youY - 64 - 22, transform: 'translateX(-100%)', opacity: prog(f, cues.youDrop, 8, E.expo)}}>
          <Pill>{STR.you}</Pill>
        </div>
      ) : null}
      {keys.map((k, i) => {
        const t = prog(f, cues.pinsUp + i * 4 + 3, 9, E.expo);
        if (t <= 0) return null;
        const picked = k === 'A' ? prog(f, cues.pick, 6, E.out) : 0;
        const p = PINS[k];
        const style: React.CSSProperties =
          p.label === 'belowRight' ? {right: 1080 - 940, top: p.y + 14} : {left: p.x, top: p.y + 14, transform: `translateX(-50%) translateY(${(1 - t) * 10}px)`};
        return (
          <div key={k} style={{position: 'absolute', ...style, opacity: t}}>
            <Pill bg={picked > 0.5 ? C.white : C.night3} color={picked > 0.5 ? C.ink : C.white} size={30} style={{border: `2px solid ${picked > 0.5 ? C.white : '#2A3A66'}`}}>
              {DEMO.roles[i].name}
            </Pill>
          </div>
        );
      })}
      {/* +N h: pops at the confirmed role, then flies into the certificate */}
      {keys.map((k, i) => {
        const r = cues.roles[k];
        if (f < r.chip || f >= r.fly + FLY) return null;
        const pop = prog(f, r.chip, 8, E.expo);
        const fl = prog(f, r.fly, FLY, E.cam);
        const side = k === 'B' ? -1 : 1;
        const x0 = PINS[k].x + side * 96, y0 = PINS[k].y - 44;
        const x1 = MINI.x + MINI.w - 120, y1 = MINI.y + MINI.h / 2;
        const x = lerp(x0, x1, fl);
        const y = lerp(y0, y1, fl) - 120 * Math.sin(Math.PI * fl);
        return (
          <div key={k} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${lerp(0.6, 1, pop) * lerp(1, 0.7, fl)})`, opacity: Math.min(pop, 1 - prog(f, r.fly + FLY - 3, 3, E.linear))}}>
            <Pill bg={C.accent} color={C.white} size={36} style={{fontWeight: 800}}>
              +{DEMO.roles[i].hours} h
            </Pill>
          </div>
        );
      })}
      {/* the certificate the hours go on */}
      <MiniCert f={f} at={cues.certIn} hours={hours} prev={prevHours} changedAt={last} />
    </div>
  );
};

/** What the small certificate shows: logo, "Certificate", your name, and the hours rolling up as they land. */
export const MiniContent: React.FC<{hours: number; prev: number; roll: number}> = ({hours, prev, roll}) => {
  const size = 84;
  const base = 92;
  const unitX = (n: number) => layoutNum(String(n), size).width;
  const right = MINI.w - 40;
  return (
    <>
      <div style={{position: 'absolute', left: 28, top: 27}}>
        <Logo size={76} bg={C.ink} />
      </div>
      <div style={{position: 'absolute', left: 124, top: 34}}>
        <Eyebrow>{STR.cert.mini}</Eyebrow>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, lineHeight: 1, color: C.ink, marginTop: 12}}>{DEMO.name}</div>
      </div>
      <svg width={MINI.w} height={MINI.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'hidden'}}>
        {[{n: prev, y: -size * roll, o: 1 - roll}, {n: hours, y: size * (1 - roll), o: roll}].map((d, i) =>
          d.o > 0.001 ? (
            <g key={i} opacity={d.o}>
              <Digits text={String(d.n)} size={size} x={right - 46 - unitX(d.n)} y={base + d.y} fill={C.accent} />
            </g>
          ) : null,
        )}
        <text x={right} y={base} textAnchor="end" fontFamily="Plus Jakarta Sans" fontWeight={700} fontSize={40} fill={C.ink}>
          h
        </text>
      </svg>
    </>
  );
};

/** Small certificate at the bottom of the planet scene. */
export const MiniCert: React.FC<{f: number; at: number; hours: number; prev: number; changedAt: number}> = ({f, at, hours, prev, changedAt}) => {
  const t = prog(f, at, 10, E.expo);
  if (t <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: MINI.x,
        top: MINI.y,
        width: MINI.w,
        height: MINI.h,
        borderRadius: 28,
        background: C.paper,
        boxShadow: '0 24px 60px rgba(0,8,20,0.55)',
        opacity: t,
        transform: `translateY(${(1 - t) * 40}px)`,
        overflow: 'hidden',
      }}
    >
      <MiniContent hours={hours} prev={prev} roll={prog(f, changedAt, 7, E.expo)} />
    </div>
  );
};

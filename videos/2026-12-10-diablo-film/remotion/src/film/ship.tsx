// Scenes O–Q share one world to the right of the prompt bar's button, and the camera travels along its line.
// O: the line from the button splits into the live version and the changed one; both replay the tests (40/40 and
// 41/41: one new test); they merge (v2 live, v1 saved). P: the line turns down into the infrastructure, five cards
// whose switches turn on one by one. Q: the cards gather into one card, the system's files; it collapses into a
// circle (scene R takes it from there, in screen space).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FILES, INFRA, TL, TRACKS} from './config';
import {C, CHIP_PX, FONT, SHADOW, SHADOW_LIFT, TYPE, mix, monoW} from './theme';
import {EASE, bump, clamp01, ease, lerp} from './motion';
import {Box, Cam, Toggle, World, camAt} from './ui';
import {Glyph} from './Glyph';
import {BTN} from './prompt';

const TR = {split: 1090, a: 1230, b: 1630, join: 1770, out: 1900, top: 370, bot: 570, mid: 470};
const TICKS = 8;
const tickX = (k: number) => TR.a + 25 + k * ((TR.b - TR.a - 50) / (TICKS - 1));
const P_CARD = {w: 680, h: 92, r: 22};
const P_YS = [760, 870, 980, 1090, 1200];
export const Q_CARD = {x: TR.out, y: 980, w: 940, h: 470, r: 28};
export const Q_CIRCLE = 240;

/** The world camera of scenes O–Q. */
export const camOQ = (f: number): Cam =>
  camAt(f, [
    [960, {x: 540, y: 540, s: 1}],
    [998, {x: 1430, y: 470, s: 1}],
    [TL.merge, {x: 1455, y: 470, s: 1}],
    [TL.down, {x: 1640, y: 470, s: 1}],
    [1100, {x: TR.out, y: 960, s: 1}],
    [TL.gather, {x: TR.out, y: 980, s: 1}],
  ]);

const Path: React.FC<{d: string; draw?: number; color?: string; width?: number; dash?: string; opacity?: number}> = ({d, draw = 1, color = C.maroon, width = 3, dash, opacity = 1}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={dash ? undefined : 1} strokeDasharray={dash ?? `${draw} 1`} opacity={opacity} />
);

const splitPath = (y: number) => `M${TR.split} ${TR.mid} C${TR.split + 70} ${TR.mid} ${TR.a - 70} ${y} ${TR.a} ${y} L${TR.b} ${y}`;
const joinPath = (y: number) => `M${TR.b} ${y} C${TR.b + 70} ${y} ${TR.join - 70} ${TR.mid} ${TR.join} ${TR.mid}`;
/** A point on the join curve (cubic), t in [0, 1]. */
const joinAt = (y: number, t: number) => {
  const p = [
    [TR.b, y],
    [TR.b + 70, y],
    [TR.join - 70, TR.mid],
    [TR.join, TR.mid],
  ];
  const u = 1 - t;
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return {x: k.reduce((s, c, i) => s + c * p[i][0], 0), y: k.reduce((s, c, i) => s + c * p[i][1], 0)};
};

export const ShipWorld: React.FC<{f: number}> = ({f}) => {
  if (f < 960 || f >= 1271) return null;
  const cam = camOQ(f);
  const node = ease(f, 960, 9, EASE.settle);
  const stem = ease(f, 962, 10, EASE.camera);
  const tracks = ease(f, TL.split, 24, EASE.camera);
  const ride = ease(f, TL.ride, TL.merge - TL.ride, EASE.camera);
  const merge = ease(f, TL.merge, 10, EASE.camera);
  const outLine = ease(f, TL.merge + 6, 24, EASE.camera);
  const downLine = ease(f, TL.down, 30, EASE.camera);
  const stack = ease(f, TL.cards[0] - 4, 40, EASE.camera);
  const saved = ease(f, TL.merge, 10, EASE.linear);
  const v2Join = ease(f, TL.merge, 12, EASE.camera);
  const chip = ease(f, TL.merged, 12, EASE.settle);
  const gather = ease(f, TL.gather, 12, EASE.camera);
  const lines = 1 - ease(f, TL.gather, 8, EASE.exit);
  const oFade = 1 - ease(f, TL.down + 8, 14, EASE.exit); // the tracks, labels and chip leave as the camera turns down
  const mask = 'linear-gradient(to bottom, transparent 80px, black 140px, black 880px, transparent 946px)';
  return (
    <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask}}>
      <World cam={cam}>
        <svg width={2600} height={1500} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: lines}}>
          <g opacity={oFade}>
          <Path d={`M${BTN.x + 10} ${TR.mid} L${TR.split} ${TR.mid}`} draw={stem} />
          {/* v1: solid while live, dashed once saved */}
          <Path d={splitPath(TR.top)} draw={tracks} opacity={1 - saved} />
          <Path d={splitPath(TR.top)} color={C.line} width={2.5} dash="6 9" opacity={saved} />
          <Path d={joinPath(TR.top)} color={C.line} width={2.5} dash="6 9" opacity={saved * merge} />
          {/* v2 */}
          <Path d={splitPath(TR.bot)} draw={tracks} />
          <Path d={joinPath(TR.bot)} draw={v2Join} />
          </g>
          <Path d={`M${TR.join} ${TR.mid} L${TR.out - 26} ${TR.mid} Q${TR.out} ${TR.mid} ${TR.out} ${TR.mid + 26} L${TR.out} ${P_YS[0] - P_CARD.h / 2}`} draw={Math.min(outLine, 0.42 + 0.58 * downLine)} />
          <Path d={`M${TR.out} ${P_YS[0]} L${TR.out} ${P_YS[P_YS.length - 1]}`} color={C.line} width={2.5} draw={stack} />
          {/* the tests on each track */}
          <g opacity={oFade}>
          {[TR.top, TR.bot].map((y, j) =>
            Array.from({length: TICKS}, (_, k) => {
              const x = tickX(k);
              const riderX = lerp(TR.a, TR.b, ride);
              const passed = clamp01((riderX - x) / 14);
              const seen = ease(f, TL.split + 8 + k * 1.5, 8, EASE.enter);
              const isNew = j === 1 && k === TICKS - 1;
              const dim = j === 0 ? saved : 0;
              return (
                <g key={`${j}-${k}`} opacity={seen}>
                  <circle cx={x} cy={y} r={7} fill={mix(C.page, mix(C.maroon, C.line, dim), passed)} stroke={mix(C.line, mix(C.maroon, C.line, dim), passed)} strokeWidth={2} />
                  {isNew ? <circle cx={x} cy={y} r={13 + 3 * bump(f, TL.merge - 4, 10)} fill="none" stroke={C.ochre} strokeWidth={2.5} opacity={ease(f, TL.split + 14, 10, EASE.enter)} /> : null}
                </g>
              );
            }),
          )}
          </g>
        </svg>
        {/* the button from scene N, now the line's start */}
        <Box x={BTN.x} y={BTN.y} w={lerp(BTN.d, 22, node)} h={lerp(BTN.d, 22, node)} style={{borderRadius: 40, background: C.maroon, opacity: oFade}} />
        <div style={{position: 'absolute', inset: 0, opacity: oFade}}>
        {/* the riders */}
        {[TR.top, TR.bot].map((y, j) => {
          let x = lerp(TR.a, TR.b, ride);
          let yy = y;
          if (j === 1 && f > TL.merge) {
            const p = joinAt(y, v2Join);
            x = p.x;
            yy = p.y;
          }
          const a = ease(f, TL.split + 10, 8, EASE.enter) * (j === 0 ? 1 - 0.6 * saved : 1 - ease(f, TL.merged, 6, EASE.exit));
          return <Box key={j} x={x} y={yy} w={22} h={22} style={{borderRadius: 11, background: j === 0 ? mix(C.maroon, C.line, saved) : C.maroon, opacity: a}} />;
        })}
        {/* labels and counters */}
        {[
          {y: TR.top, label: TRACKS.live, total: 40, above: true},
          {y: TR.bot, label: TRACKS.next, total: 41, above: false},
        ].map((t, j) => {
          const a = ease(f, TL.split + 22 + 3 * j, 12, EASE.enter); // once the camera has brought the track's end into the frame
          const n = Math.min(t.total, Math.floor(t.total * ride + 1e-6));
          const done = ease(f, TL.merge, 6, EASE.enter);
          const top = t.above ? t.y - 62 : t.y + 26;
          return (
            <React.Fragment key={j}>
              <div style={{position: 'absolute', left: TR.a, top: top + 8, ...TYPE.label, color: j === 0 ? mix(C.muted, '#A0898F', saved) : C.muted, opacity: a}}>{t.label}</div>
              <div
                style={{
                  position: 'absolute',
                  left: TR.b - 300,
                  width: 300,
                  textAlign: 'right',
                  top,
                  fontFamily: FONT.serif,
                  fontWeight: 500,
                  fontSize: 34,
                  lineHeight: '38px',
                  color: j === 0 ? mix(mix(C.ochreText, C.maroon, done), '#A0898F', saved) : mix(C.ochreText, C.maroon, done),
                  fontVariantNumeric: 'tabular-nums',
                  opacity: a,
                  whiteSpace: 'pre',
                }}
              >
                {`${n}/${t.total}`}
              </div>
              {j === 1 ? (
                <div style={{position: 'absolute', left: TR.b - 300, width: 300, textAlign: 'right', top: top + 46, ...TYPE.label, color: C.ochreText, opacity: ease(f, TL.split + 28, 12, EASE.enter)}}>{TRACKS.newTest}</div>
              ) : null}
            </React.Fragment>
          );
        })}
        {/* v2 live · v1 saved */}
        <Box
          x={1835}
          y={TR.mid - 52}
          w={monoW(TRACKS.merged, CHIP_PX) + 62}
          h={52}
          style={{
            borderRadius: 26,
            background: C.maroon,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            opacity: chip,
            transform: `translateY(${(1 - chip) * 14}px) scale(${0.9 + 0.1 * chip})`,
          }}
        >
          <div style={{width: 9, height: 9, borderRadius: 5, background: C.cream}} />
          <span style={{...TYPE.chip, color: C.cream}}>{TRACKS.merged}</span>
        </Box>
        </div>
        {/* P: the infrastructure */}
        <InfraCards f={f} gather={gather} />
        {/* Q: the files */}
        <FilesCard f={f} />
      </World>
    </AbsoluteFill>
  );
};

const InfraCards: React.FC<{f: number; gather: number}> = ({f, gather}) => {
  if (f < TL.cards[0] || f >= TL.gather + 13) return null;
  let act = 0;
  for (const t of TL.toggles) act += ease(f, t, 8, EASE.settle);
  // The cards' words fade out before they move (1188–1196); as they close on the middle card, the other four fade, so
  // the gather ends as one card, never five overlapping edges.
  const content = 1 - ease(f, TL.gather - 7, 8, EASE.camera);
  const merge = ease(f, TL.gather + 3, 6, EASE.linear);
  return (
    <>
      {INFRA.map((it, i) => {
        const a = ease(f, TL.cards[i], 12, EASE.settle);
        const on = ease(f, TL.toggles[i], 6, EASE.settle);
        const emph = act > 0 ? clamp01(1 - Math.abs(act - 1 - i)) : 0;
        const x = TR.out;
        const y = lerp(P_YS[i], Q_CARD.y, gather);
        const w = lerp(P_CARD.w, Q_CARD.w, gather);
        const h = lerp(P_CARD.h, Q_CARD.h, gather);
        const s = (0.92 + 0.08 * a) * (1 + 0.035 * emph * (1 - gather));
        return (
          <Box
            key={it.name}
            x={x}
            y={y}
            w={w}
            h={h}
            style={{
              background: C.card,
              borderRadius: lerp(P_CARD.r, Q_CARD.r, gather),
              boxShadow: i === 2 || gather < 0.5 ? (emph > 0.5 ? SHADOW_LIFT : SHADOW) : 'none',
              opacity: a * (i === 2 ? 1 : 1 - merge),
              transform: `translateY(${(1 - a) * 22}px) scale(${s})`,
              zIndex: emph > 0.5 ? 2 : 1,
            }}
          >
            <div style={{position: 'absolute', left: 26, top: P_CARD.h / 2 - 20, width: 40, height: 40, borderRadius: 12, background: '#F6DCDF', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: content}}>
              <Glyph name={it.glyph} size={24} color={C.maroon} stroke={1.9} />
            </div>
            <div style={{position: 'absolute', left: 86, top: 16, opacity: content}}>
              <div style={{...TYPE.node, fontSize: 29}}>{it.name}</div>
              <div style={{...TYPE.card, fontSize: 24, color: C.muted, marginTop: 4}}>{it.note}</div>
            </div>
            <Toggle on={on} style={{position: 'absolute', right: 26, top: P_CARD.h / 2 - 19, opacity: content}} />
          </Box>
        );
      })}
    </>
  );
};

const FilesCard: React.FC<{f: number}> = ({f}) => {
  if (f < TL.gather + 12) return null;
  const collapse = ease(f, TL.collapse3, 15, EASE.camera);
  const w = lerp(Q_CARD.w, Q_CIRCLE, collapse);
  const h = lerp(Q_CARD.h, Q_CIRCLE, collapse);
  const content = 1 - ease(f, TL.collapse3 - 8, 8, EASE.camera); // the files fade before the card closes into the circle
  const head = ease(f, TL.grid - 2, 10, EASE.enter);
  const tileW = (Q_CARD.w - 72 - 3 * 16) / 4;
  const tileH = 160;
  return (
    <Box x={Q_CARD.x} y={Q_CARD.y} w={w} h={h} style={{background: C.card, borderRadius: lerp(Q_CARD.r, Q_CIRCLE / 2, collapse), boxShadow: SHADOW, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (w - Q_CARD.w) / 2, top: (h - Q_CARD.h) / 2, width: Q_CARD.w, height: Q_CARD.h, opacity: content}}>
        <div style={{position: 'absolute', left: 36, top: 30, ...TYPE.chip, fontSize: 26, color: C.maroon, opacity: head}}>{FILES.root}</div>
        <div style={{position: 'absolute', right: 36, top: 32, ...TYPE.label, opacity: head}}>{`${FILES.items.length} files`}</div>
        {FILES.items.map((name, k) => {
          const t = ease(f, TL.grid + 2 * k, 10, EASE.settle);
          const col = k % 4;
          const row = Math.floor(k / 4);
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: 36 + col * (tileW + 16),
                top: 86 + row * (tileH + 16),
                width: tileW,
                height: tileH,
                borderRadius: 18,
                background: C.tile,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                opacity: t,
                transform: `scale(${0.9 + 0.1 * t})`,
              }}
            >
              <Glyph name="file" size={38} color={C.maroon} stroke={1.7} />
              <div style={{...TYPE.chip, fontSize: 21, color: C.maroon}}>{name}</div>
            </div>
          );
        })}
      </div>
    </Box>
  );
};

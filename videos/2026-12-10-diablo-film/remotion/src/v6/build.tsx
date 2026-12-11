// Scenes G–J share one world: everything hangs on one line, and the camera travels down it.
// G: the front desk branches to its three helpers while a patient's message arrives (the camera pulls back).
// H: the line runs down through the two tools Booking uses (the tree above fades as the camera leaves it). I: the
// camera settles on the four tests, framed whole and still: each dot turns while its test runs, then fills with a
// tick, in place; the last dot rings and "All tests pass" comes in beside it (words, no score). J: the line branches
// into the channels; WhatsApp is chosen and the camera dives into its tile, whose maroon becomes the field of scene K.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHANNEL, CHILD_X, CHILD_Y, END_Y, G_CAM0, MESSAGE, ROOT, TEST_PITCH, TEST_Y0, TL, TOOL_Y} from './config';
import {copy} from './copy';
import {C, FONT, TYPE, mix} from '../film/theme';
import {EASE, bump, clamp01, ease} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';
import {Box, Cam, FieldShape, Node, Pill, TestDot, World, camAt} from './ui';

/** The camera that frames the four tests and the end dot whole, a little above the frame's centre. */
const CY_LIST = (TEST_Y0 + END_Y) / 2 + 20;
const CY_CHANNELS = CHANNEL.y - 15;
/** The tree and the tools fade as the camera leaves them, before they reach the band under the tag. */
const treeOut = (f: number) => ease(f, 432, 12, EASE.exit);
const toolsOut = (f: number) => ease(f, 458, 12, EASE.exit);
/** The test rows fade as the camera travels on to the channels (the end dot and its words stay). */
const rowsOut = (f: number) => ease(f, TL.run + 2, 12, EASE.exit);
const CHILD_GLYPHS = ['file', 'calendarCheck', 'person'];
const TOOL_GLYPHS = ['calendar', 'calendarCheck'];
const CHANNEL_GLYPHS = ['chat', 'window', 'phone', 'mail'];

/** The world camera of scenes G–J. */
export const camGJ = (f: number): Cam => {
  if (f < TL.tilt) return camAt(f, [[360, G_CAM0], [TL.tilt, {x: 540, y: 380, s: 1}]], (t) => 1 - Math.pow(1 - t, 1.6));
  if (f < TL.run)
    return camAt(f, [
      [TL.tilt, {x: 540, y: 380, s: 1}],
      [448, {x: 540, y: 640, s: 1}],
      [454, {x: 540, y: 652, s: 1}],
      [486, {x: 540, y: CY_LIST, s: 1}],
    ]);
  if (f < TL.dive) return camAt(f, [[TL.run, {x: 540, y: CY_LIST, s: 1}], [TL.run + 34, {x: 540, y: CY_CHANNELS, s: 1}]], EASE.camera);
  return diveCam(f);
};

/** The dive into WhatsApp's tile: the zoom grows faster and faster (its logarithm with the square of the time), and
 * the tile glides to the centre while it grows (its offset shrinks on screen), filling the frame a frame before K. */
const DIVE_ZOOM = 16;
const diveCam = (f: number): Cam => {
  const t = clamp01((f - TL.dive) / (TL.field - TL.dive));
  const s = Math.pow(DIVE_ZOOM, t * t);
  const left = 1 - EASE.camera(t);
  return {x: CHANNEL.xs[0] - ((CHANNEL.xs[0] - 540) * left) / s, y: CHANNEL.y - ((CHANNEL.y - CY_CHANNELS) * left) / s, s};
};

/** WhatsApp's tile on screen during the dive (the tag and the step word take the field's colours inside it). */
export const diveTile = (f: number): FieldShape | null => {
  if (f < TL.dive || f >= TL.field) return null;
  const cam = diveCam(f);
  const k = 1 + 0.06 * bump(f, TL.choose, 10);
  const half = (CHANNEL.size / 2) * k * cam.s;
  return {x: 540 + cam.s * (CHANNEL.xs[0] - cam.x), y: 540 + cam.s * (CHANNEL.y - cam.y), hw: half, hh: half, r: CHANNEL.r * k * cam.s, ground: 1};
};

const Line: React.FC<{d: string; draw?: number; color?: string; width?: number; dash?: string}> = ({d, draw = 1, color = C.line, width = 2.5, dash}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ?? `${draw} 1`} />
);

const elbow = (x0: number, y0: number, xm: number, ym: number, x1: number, y1: number, r = 26) => {
  if (Math.abs(x1 - x0) < 1) return `M${x0} ${y0} L${x1} ${y1}`;
  const dir = Math.sign(x1 - x0);
  return `M${x0} ${y0} L${x0} ${ym - r} Q${x0} ${ym} ${x0 + dir * r} ${ym} L${x1 - dir * r} ${ym} Q${x1} ${ym} ${x1} ${ym + r} L${x1} ${y1}`;
};

/** A test's state at f: running (its dot turns) from 8 frames before it passes. */
export const testState = (f: number, at: number) => ({
  run: ease(f, at - 8, 3, EASE.linear),
  spin: Math.max(0, f - (at - 8)) * 34,
  on: ease(f, at, 7, EASE.enter),
  pop: bump(f, at, 9),
});

/** The end of a test list: a dot that rings when every test has passed, and the words beside it. */
export const EndDot: React.FC<{x: number; y: number; f: number; at: number; label: string; labelA: number}> = ({x, y, f, at, label, labelA}) => {
  const fill = ease(f, at, 6, EASE.enter);
  const ring = ease(f, at + 2, 14, EASE.settle);
  const d = 18 + 12 * fill;
  const lw = serifW(label, 44);
  const lt = ease(f, at + 1, 9, EASE.enter);
  return (
    <>
      <svg width={1080} height={200} style={{position: 'absolute', left: 0, top: y - 100, overflow: 'visible'}}>
        <circle cx={x} cy={100} r={d / 2} fill={mix(C.page, C.maroon, fill)} stroke={mix(C.line, C.maroon, fill)} strokeWidth={2.5} />
        {ring > 0 ? <circle cx={x} cy={100} r={17 + 11 * ring} fill="none" stroke={C.maroon} strokeWidth={2.5} pathLength={1} strokeDasharray={`${ring} 1`} transform={`rotate(-90 ${x} 100)`} /> : null}
        {lt > 0 ? <line x1={x - 62} y1={100} x2={x - 62 + 28 * lt} y2={100} stroke={C.maroon} strokeWidth={2} strokeDasharray="4 5" opacity={labelA * lt} /> : null}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x - 76 - lw,
          top: y - 26,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          opacity: labelA * lt,
          transform: `translateX(${(1 - lt) * 26}px)`,
        }}
      >
        <span style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: 44, lineHeight: 1, letterSpacing: '-0.01em', color: C.maroon, whiteSpace: 'pre'}}>{label}</span>
      </div>
    </>
  );
};

export const BuildWorld: React.FC<{f: number}> = ({f}) => {
  if (f < 360 || f >= TL.field + 1) return null;
  const T = copy();
  const cam = camGJ(f);
  const branch = ease(f, TL.branches, 12, EASE.camera);
  const trunk = ease(f, TL.tilt, 30, EASE.camera); // Booking down through the tools
  const testsLine = ease(f, 446, 28, EASE.camera);
  const endLine = ease(f, TL.passed + 8, 20, EASE.camera);
  const channelLine = ease(f, TL.branch, 16, EASE.camera);
  const chosen = ease(f, TL.choose, 8, EASE.camera);
  const dive = ease(f, TL.dive, 18, EASE.accel);
  // As the dive starts, everything but the chosen tile dissolves while the zoom is still small.
  const clear = ease(f, TL.dive, 10, EASE.camera);
  // Keep the step word and the tag clear: the world fades out under y 880 and above y 170 (a test row that has moved
  // up past the tag is gone before it reaches it). Only the chosen tile leaves the mask, from the dive on, so that it
  // alone grows into scene K's field.
  const mask = 'linear-gradient(to bottom, transparent 112px, black 170px, black 880px, transparent 946px)';
  return (
    <AbsoluteFill style={{background: C.page}}>
      <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask, opacity: 1 - clear}}>
        <World cam={cam}>
          <svg width={1080} height={2400} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <g opacity={1 - treeOut(f)}>
              <Line d={`M${MESSAGE.x} ${MESSAGE.y + 34} L${ROOT.x} ${ROOT.y - 42}`} draw={ease(f, TL.message + 6, 8, EASE.camera)} />
              {CHILD_X.map((x, i) => (
                <Line key={i} d={elbow(ROOT.x, ROOT.y + 42, x, 372, x, CHILD_Y - 42)} draw={branch} />
              ))}
            </g>
            <Line d={`M540 ${CHILD_Y + 42} L540 ${TOOL_Y[1] + 40}`} draw={trunk} />
            <Line d={`M540 ${TOOL_Y[1] + 40} L540 ${END_Y - 9}`} draw={testsLine} />
            <Line d={`M540 ${END_Y + 15} L540 ${CHANNEL.bar - 26}`} draw={endLine} />
            {CHANNEL.xs.map((x, i) => (
              <Line key={i} d={elbow(540, CHANNEL.bar - 26, x, CHANNEL.bar, x, CHANNEL.y - CHANNEL.size / 2)} draw={channelLine} />
            ))}
          </svg>
          {treeOut(f) < 1 ? (
            <div style={{position: 'absolute', inset: 0, opacity: 1 - treeOut(f)}}>
              <Message f={f} />
              {T.tree.children.map((name, i) => {
                const t = ease(f, TL.children[i], 10, EASE.settle);
                return (
                  <div key={i} style={{position: 'absolute', inset: 0, opacity: t, transform: `translateY(${(1 - t) * 18}px)`}}>
                    <Node x={CHILD_X[i]} y={CHILD_Y} name={name} glyph={CHILD_GLYPHS[i]} />
                  </div>
                );
              })}
              <Node x={ROOT.x} y={ROOT.y} name={T.tree.root} glyph="chat" />
            </div>
          ) : null}
          {T.tools.map((name, i) => {
            const a = ease(f, TL.tools[i], 12, EASE.settle) * (1 - toolsOut(f));
            return a > 0 ? <Pill key={i} x={540} y={TOOL_Y[i]} name={name} glyph={TOOL_GLYPHS[i]} style={{opacity: a, transform: `translateY(${(1 - Math.min(1, ease(f, TL.tools[i], 12, EASE.settle))) * 36}px) scale(${0.94 + 0.06 * Math.min(1, ease(f, TL.tools[i], 12, EASE.settle))})`}} /> : null;
          })}
          {T.tests.map((q, i) => {
            const y = TEST_Y0 + i * TEST_PITCH;
            const a = ease(f, TL.testsIn + i * 3, 12, EASE.enter) * (1 - rowsOut(f));
            const s = testState(f, TL.checks[i]);
            return (
              <div key={i} style={{position: 'absolute', inset: 0, opacity: a}}>
                <TestDot x={540} y={y} d={34} run={s.run} on={s.on} spin={s.spin} pop={s.pop} />
                <div style={{position: 'absolute', left: 582, top: y - 18, ...TYPE.row, color: mix(C.muted, C.maroon, s.on)}}>{q}</div>
              </div>
            );
          })}
          <div style={{position: 'absolute', inset: 0, opacity: ease(f, TL.testsIn + 12, 10, EASE.enter)}}>
            <EndDot x={540} y={END_Y} f={f} at={TL.passed} label={T.passed} labelA={1} />
          </div>
          {T.channels.map((name, i) => {
            const t = ease(f, TL.tiles[i], 12, EASE.settle);
            const other = i === 0 ? 0 : chosen;
            return (
              <React.Fragment key={i}>
                {i === 0 && f >= TL.dive ? null : <ChannelTile f={f} i={i} t={t} other={other} />}
                {i === 0 ? (
                  <Box
                    x={CHANNEL.xs[0]}
                    y={CHANNEL.y}
                    w={CHANNEL.size + 22}
                    h={CHANNEL.size + 22}
                    style={{borderRadius: CHANNEL.r + 10, border: `2.5px solid ${C.maroon}`, opacity: chosen * (1 - dive), transform: `scale(${0.9 + 0.1 * chosen})`}}
                  />
                ) : null}
                <div
                  style={{
                    position: 'absolute',
                    left: CHANNEL.xs[i] - 105,
                    width: 210,
                    top: CHANNEL.label - 12,
                    textAlign: 'center',
                    ...TYPE.label,
                    fontSize: 26,
                    color: i === 0 ? C.maroon : mix(C.muted, '#B9A9A5', chosen),
                    opacity: t * (1 - dive),
                  }}
                >
                  {name}
                </div>
              </React.Fragment>
            );
          })}
        </World>
      </AbsoluteFill>
      {f >= TL.dive ? (
        <World cam={cam}>
          <ChannelTile f={f} i={0} t={1} other={0} />
        </World>
      ) : null}
    </AbsoluteFill>
  );
};

const ChannelTile: React.FC<{f: number; i: number; t: number; other: number}> = ({f, i, t, other}) => (
  <Box
    x={CHANNEL.xs[i]}
    y={CHANNEL.y}
    w={CHANNEL.size}
    h={CHANNEL.size}
    style={{
      borderRadius: CHANNEL.r,
      background: mix(C.maroon, '#DCCFC9', other),
      transform: `scale(${(0.6 + 0.4 * t) * (i === 0 ? 1 + 0.06 * bump(f, TL.choose, 10) : 1)})`,
      opacity: t,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Glyph name={CHANNEL_GLYPHS[i]} size={50} color={C.cream} stroke={1.8} style={{opacity: 1 - (i === 0 ? ease(f, TL.dive, 8, EASE.exit) : 0)}} />
  </Box>
);

const Message: React.FC<{f: number}> = ({f}) => {
  const t = ease(f, TL.message, 12, EASE.settle);
  const text = copy().tree.message;
  const w = serifW(text, 27) + 48;
  return (
    <Box
      x={MESSAGE.x}
      y={MESSAGE.y}
      w={w}
      h={64}
      style={{
        background: '#F6DCDF',
        borderRadius: '24px 24px 24px 8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: t,
        transform: `translate(${(1 - t) * -40}px, ${(1 - t) * -10}px)`,
      }}
    >
      <span style={{...TYPE.card, fontSize: 27, color: C.maroon}}>{text}</span>
    </Box>
  );
};

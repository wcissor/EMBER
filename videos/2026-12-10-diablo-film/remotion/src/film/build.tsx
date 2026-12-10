// Scenes G–J share one world: everything hangs on one line, and the camera travels down it.
// G: the front desk branches to its three helpers while a patient's message arrives (the camera pulls back).
// H: the camera follows the line down to the tools (maroon pills). I: the replayed tests tick past, one row a step,
// while the count at the lower left reaches "40 of 40 conversations pass"; then the list runs. J: the line branches into the channels; WhatsApp is chosen and the
// camera dives into its tile, whose maroon becomes the field of scene K.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CHANNELS, TESTS, TEST_COUNT, TL, TOOLS, TREE, testFrame} from './config';
import {C, FONT, TYPE, mix, rgba} from './theme';
import {EASE, bump, clamp01, ease} from './motion';
import {Box, Cam, Check, FieldShape, Node, Pill, World, camAt} from './ui';
import {Glyph} from './Glyph';
import {ACTIVE_Y, CHANNEL, CHILD_X, CHILD_Y, G_CAM0, MESSAGE, ROOT, TEST_PITCH, TEST_Y0, TOOL_Y} from './geom';
import {serifW} from './metrics';

const STEP = TEST_PITCH;
const CY_TESTS = TEST_Y0 + (540 - ACTIVE_Y); // the camera that puts row 0 on the active line
const CY_CHANNELS = CHANNEL.y - 15;

/** The world camera of scenes G–J. */
export const camGJ = (f: number): Cam => {
  if (f < TL.tilt) return camAt(f, [[360, G_CAM0], [TL.tilt, {x: 540, y: 380, s: 1}]], (t) => 1 - Math.pow(1 - t, 1.6));
  if (f < TL.tests) return camAt(f, [[TL.tilt, {x: 540, y: 380, s: 1}], [450, {x: 540, y: 700, s: 1}], [466, {x: 540, y: 712, s: 1}], [TL.tests + 6, {x: 540, y: CY_TESTS, s: 1}]]);
  if (f < TL.run) {
    // one row a step (the reference's step curve), each step adding its own eased share
    let y = CY_TESTS;
    for (const s of TL.steps) y += STEP * ease(f, s, 20, EASE.step);
    return {x: 540, y, s: 1};
  }
  const y0 = CY_TESTS + STEP * TL.steps.length;
  if (f < TL.dive) return camAt(f, [[TL.run, {x: 540, y: y0, s: 1}], [590, {x: 540, y: CY_CHANNELS, s: 1}]], EASE.camera);
  return diveCam(f);
};

/** The dive into WhatsApp's tile. The zoom grows faster and faster (its logarithm with the square of the time), so the
 * tile fills the frame from 629, a frame before scene K's field. The tile's offset from the centre of the frame shrinks
 * on screen as the camera turns to it, so it glides to the centre while it grows. Easing the camera's position in
 * world units instead would let the zoom throw the tile off the left edge until the very end. */
const DIVE_ZOOM = 16;
const diveCam = (f: number): Cam => {
  const t = clamp01((f - TL.dive) / (TL.field - TL.dive));
  const s = Math.pow(DIVE_ZOOM, t * t);
  const left = 1 - EASE.camera(t); // the share of the tile's starting offset still to go, on screen
  return {x: CHANNEL.xs[0] - ((CHANNEL.xs[0] - 540) * left) / s, y: CHANNEL.y - ((CHANNEL.y - CY_CHANNELS) * left) / s, s};
};

/** WhatsApp's tile on screen during the dive: the captions and the truth tag take the field's colours wherever it has
 * covered them, until scene K's field takes over at TL.field (fieldAt in Film.tsx). */
export const diveTile = (f: number): FieldShape | null => {
  if (f < TL.dive || f >= TL.field) return null;
  const cam = diveCam(f);
  const k = 1 + 0.06 * bump(f, TL.choose, 10); // the tile's own scale (ChannelTile)
  const half = (CHANNEL.size / 2) * k * cam.s;
  return {x: 540 + cam.s * (CHANNEL.xs[0] - cam.x), y: 540 + cam.s * (CHANNEL.y - cam.y), half, r: CHANNEL.r * k * cam.s, ground: 1};
};

const Line: React.FC<{d: string; draw?: number; color?: string; width?: number; dash?: string}> = ({d, draw = 1, color = C.line, width = 2.5, dash}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={dash ?? `${draw} 1`} />
);

const elbow = (x0: number, y0: number, xm: number, ym: number, x1: number, y1: number, r = 26) => {
  // down from (x0, y0) to ym, across to x1, down to y1, with rounded corners
  if (Math.abs(x1 - x0) < 1) return `M${x0} ${y0} L${x1} ${y1}`;
  const dir = Math.sign(x1 - x0);
  return `M${x0} ${y0} L${x0} ${ym - r} Q${x0} ${ym} ${x0 + dir * r} ${ym} L${x1 - dir * r} ${ym} Q${x1} ${ym} ${x1} ${ym + r} L${x1} ${y1}`;
};

export const BuildWorld: React.FC<{f: number}> = ({f}) => {
  if (f < 360 || f >= TL.field + 1) return null;
  const cam = camGJ(f);
  const branch = ease(f, TL.branches, 12, EASE.camera);
  const trunk = ease(f, TL.tilt, 40, EASE.camera); // the line from Booking down through the tools
  const testsLine = ease(f, 462, 30, EASE.camera);
  const channelLine = ease(f, TL.branch, 16, EASE.camera);
  const chosen = ease(f, TL.choose, 8, EASE.camera);
  const dive = ease(f, TL.dive, 18, EASE.accel);
  // As the dive starts, everything but the chosen tile dissolves while the zoom is still small, so nothing else sweeps
  // across the frame (no flicker as tiles and lines rush past).
  const clear = ease(f, TL.dive, 10, EASE.camera);
  const trunkEnd = TEST_Y0 + (TESTS.length - 1) * TEST_PITCH;
  // Keep the caption band and the truth tag clear: the world fades out under y 880 and above y 140. Only the chosen
  // tile leaves the mask, from the dive on, so that it alone grows over the caption and the tag into scene K's field.
  const mask = 'linear-gradient(to bottom, transparent 80px, black 140px, black 880px, transparent 946px)';
  return (
    <AbsoluteFill style={{background: C.page}}>
      <AbsoluteFill style={{maskImage: mask, WebkitMaskImage: mask, opacity: 1 - clear}}>
      <World cam={cam}>
        <svg width={1080} height={2600} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {/* message → root */}
          <Line d={`M${MESSAGE.x} ${MESSAGE.y + 34} L${ROOT.x} ${ROOT.y - 42}`} draw={ease(f, TL.message + 6, 8, EASE.camera)} />
          {/* root → helpers */}
          {CHILD_X.map((x, i) => (
            <Line key={i} d={elbow(ROOT.x, ROOT.y + 42, x, 372, x, CHILD_Y - 42)} draw={branch} />
          ))}
          {/* Booking → tools → tests (one line) */}
          <Line d={`M540 ${CHILD_Y + 42} L540 ${TOOL_Y[2] + 40}`} draw={trunk} />
          <Line d={`M540 ${TOOL_Y[2] + 40} L540 ${trunkEnd + 60}`} draw={testsLine} />
          {/* tests → channels */}
          <Line d={`M540 ${trunkEnd + 60} L540 ${CHANNEL.bar - 26}`} draw={ease(f, 548, 24, EASE.camera)} />
          {CHANNEL.xs.map((x, i) => (
            <Line key={i} d={elbow(540, CHANNEL.bar - 26, x, CHANNEL.bar, x, CHANNEL.y - CHANNEL.size / 2)} draw={channelLine} />
          ))}
        </svg>
        {/* the patient's message */}
        <Message f={f} />
        {/* the helpers */}
        {TREE.children.map((c, i) => {
          const t = ease(f, TL.children[i], 10, EASE.settle);
          return (
            <div key={c.name} style={{position: 'absolute', inset: 0, opacity: t, transform: `translateY(${(1 - t) * 18}px)`}}>
              <Node x={CHILD_X[i]} y={CHILD_Y} name={c.name} glyph={c.glyph} />
            </div>
          );
        })}
        {/* the root (landed from the plan) */}
        <Node x={ROOT.x} y={ROOT.y} name={TREE.root.name} glyph={TREE.root.glyph} />
        {/* the tools */}
        {TOOLS.map((t, i) => {
          const a = ease(f, TL.tools[i], 12, EASE.settle);
          return <Pill key={t.name} x={540} y={TOOL_Y[i]} name={t.name} glyph={t.glyph} style={{opacity: a, transform: `translateY(${(1 - a) * 36}px) scale(${0.94 + 0.06 * a})`}} />;
        })}
        {/* the tests */}
        {TESTS.map((q, i) => {
          const y = TEST_Y0 + i * TEST_PITCH;
          const screenY = 540 + (y - cam.y) * cam.s;
          // A row is checked as it crosses the active line; the rows still below it when the counter reaches 40/40 are
          // checked then, one after another, so that no visible row is left open beside "40/40".
          const crossed = clamp01((ACTIVE_Y + 12 - screenY) / 22);
          const on = Math.max(crossed, ease(f, TL.passed + 2 * Math.max(0, i - TL.steps.length - 1), 6, EASE.enter));
          const a = ease(f, 468 + i * 3, 12, EASE.enter);
          return (
            <React.Fragment key={q}>
              <div style={{opacity: a}}>
                <Check x={540} y={y} d={34} on={on} />
              </div>
              {/* a row still to run reads in the muted ink (7.2:1) beside its empty dot; maroon once it passes */}
              <div style={{position: 'absolute', left: 580, top: y - 20, ...TYPE.row, color: mix(C.muted, C.maroon, on), opacity: a}}>{q}</div>
            </React.Fragment>
          );
        })}
        {/* the channels */}
        {CHANNELS.map((c, i) => {
          const t = ease(f, TL.tiles[i], 12, EASE.settle);
          const other = i === 0 ? 0 : chosen;
          return (
            <React.Fragment key={c.name}>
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
              <div style={{position: 'absolute', left: CHANNEL.xs[i] - 105, width: 210, top: CHANNEL.label - 12, textAlign: 'center', ...TYPE.label, fontSize: 26, color: i === 0 ? C.maroon : mix(C.muted, '#B9A9A5', chosen), opacity: t * (1 - dive)}}>
                {c.name}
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
      <Counter f={f} />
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
    <Glyph name={CHANNELS[i].glyph} size={50} color={C.cream} stroke={1.8} style={{opacity: 1 - (i === 0 ? ease(f, TL.dive, 8, EASE.exit) : 0)}} />
  </Box>
);

const Message: React.FC<{f: number}> = ({f}) => {
  const t = ease(f, TL.message, 12, EASE.settle);
  const w = serifW(TREE.message, 27) + 48;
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
      <span style={{...TYPE.card, fontSize: 27, color: C.maroon}}>{TREE.message}</span>
    </Box>
  );
};

/** The count of the replayed conversations that pass, at the lower left (screen space), clear of the list on the line
 *  and of the tool pills still scrolling out at the top: "n of 40" counting up in ochre, maroon at 40 of 40, when a
 *  ring marks the row on the active line. */
const Counter: React.FC<{f: number}> = ({f}) => {
  const a = Math.min(ease(f, TL.tests + 2, 10, EASE.enter), 1 - ease(f, 562, 8, EASE.exit));
  if (a <= 0) return null;
  let n = 0;
  while (n < TEST_COUNT && testFrame(n) <= f) n++;
  const done = ease(f, TL.passed, 6, EASE.enter);
  const ring = ease(f, TL.passed, 16, EASE.settle);
  return (
    <>
      <div style={{position: 'absolute', left: 110, top: 706, opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
        <div style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: 76, lineHeight: '80px', letterSpacing: '-0.02em', color: mix(C.ochreText, C.maroon, done), whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums'}}>
          {`${n} of ${TEST_COUNT}`}
        </div>
        <div style={{...TYPE.card, fontSize: 30, color: C.muted, marginTop: 4}}>conversations pass</div>
      </div>
      {ring > 0 ? (
        <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0, opacity: a}}>
          <circle cx={540} cy={ACTIVE_Y} r={17 + 16 * ring} fill="none" stroke={rgba(C.maroon, 0.9 * (1 - ring) + 0.25)} strokeWidth={2.5} />
        </svg>
      ) : null}
    </>
  );
};

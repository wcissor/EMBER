// Scene N: the change is tested before it goes live. The send button becomes the dot at the top of a line; the four
// tests hang on it again with the new one under them. The four pass in a quick run; then the new one runs on its own,
// its "New" tag lifting, and passes; the last dot rings ("All tests pass") and holds; then it grows into the maroon
// field of scene O.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BTN, RETEST, TL} from './config';
import {copy, perLang} from './copy';
import {C, CHIP, TYPE, mix, monoW} from '../film/theme';
import {EASE, bump, ease, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';
import {Box, FieldShape, TestDot, disc} from './ui';
import {EndDot, testState} from './build';

/** The line's x: the frame's centre, or left of it by as much as the longest row (the new test and its tag) needs to
 *  end inside the title-safe area (x 1015). */
const lineX = perLang((T) => {
  const longest = Math.max(...T.tests.map((q) => serifW(q, 33)), serifW(T.newTest, 33) + 16 + monoW(T.newTag, 24) + 26);
  return Math.min(RETEST.x, 1015 - 42 - longest);
});

/** The field growing out of the last dot (its radius): 1000 px covers the frame from any x the line can take. */
const irisR = (f: number) => lerp(15, 1000, ease(f, TL.iris2, TL.field2 - TL.iris2, EASE.accel));

/** The growing field as a shape for the tag and the step word (field colours inside it until it covers the frame). */
export const irisDisc = (f: number): FieldShape | null => (f < TL.iris2 || f >= TL.field2 ? null : disc(lineX(), RETEST.end, irisR(f), 1));

export const Retest: React.FC<{f: number}> = ({f}) => {
  if (f < TL.dot || f >= TL.field2 + 1) return null;
  const T = copy();
  const X = lineX();
  const rows = [...T.tests, T.newTest];
  const checks = [...TL.rechecks, TL.newCheck];
  const move = ease(f, TL.dot, 10, EASE.camera);
  const dd = lerp(BTN.d, 22, move);
  const dx = lerp(BTN.x, X, move);
  const dy = lerp(BTN.y, RETEST.top, move);
  const line = ease(f, TL.line, 18, EASE.camera);
  const iris = f >= TL.iris2 ? irisR(f) : 0;
  const newA = ease(f, TL.rowsIn + 12, 10, EASE.enter);
  const newLift = bump(f, TL.newRun, 14); // the tag lifts as the new test starts its own run
  return (
    <AbsoluteFill>
      <svg width={1080} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
        <path
          d={`M${X} ${RETEST.top + 11} L${X} ${RETEST.end - 9}`}
          fill="none"
          stroke={C.line}
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${line} 1`}
        />
      </svg>
      {rows.map((q, i) => {
        const y = RETEST.y0 + i * RETEST.pitch;
        const a = ease(f, TL.rowsIn + 2 * i, 10, EASE.enter);
        const isNew = i === rows.length - 1;
        // the new test runs on its own, from newRun until it passes (the others run 8 frames each, in a quick sweep)
        const s = isNew
          ? {run: ease(f, TL.newRun, 3, EASE.linear), spin: Math.max(0, f - TL.newRun) * 34, on: ease(f, TL.newCheck, 7, EASE.enter), pop: bump(f, TL.newCheck, 9)}
          : testState(f, checks[i]);
        return (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: a, transform: `translateY(${(1 - a) * 12}px)`}}>
            <TestDot x={X} y={y} d={34} run={s.run} on={s.on} spin={s.spin} pop={s.pop} />
            <div style={{position: 'absolute', left: X + 42, top: y - 18, display: 'flex', alignItems: 'center', gap: 16}}>
              <span style={{...TYPE.row, color: mix(C.muted, C.maroon, s.on)}}>{q}</span>
              {isNew ? (
                <span style={{...TYPE.chip, color: CHIP.tool.fg, background: CHIP.tool.bg, borderRadius: 10, padding: '8px 13px', opacity: newA, display: 'inline-block', transform: `translateY(${-6 * newLift}px) scale(${1 + 0.06 * newLift})`}}>{T.newTag}</span>
              ) : null}
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', inset: 0, opacity: ease(f, TL.rowsIn + 10, 10, EASE.enter)}}>
        <EndDot x={X} y={RETEST.end} f={f} at={TL.passed2} label={T.passed} labelA={1} />
      </div>
      {/* the button, becoming the dot at the top of the line */}
      <Box x={dx} y={dy} w={dd} h={dd} style={{borderRadius: dd / 2, background: C.maroon, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Glyph name="send" size={dd * 0.44} color={C.cream} stroke={2.2} style={{opacity: 1 - ease(f, TL.dot, 5, EASE.exit)}} />
      </Box>
      {iris > 0 ? <Box x={X} y={RETEST.end} w={2 * iris} h={2 * iris} style={{borderRadius: iris, background: C.maroon}} /> : null}
    </AbsoluteFill>
  );
};


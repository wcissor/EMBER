// The film: one continuous timeline (shots are frame ranges of it), plus the poster and the 8 s idle loop.
// Layers, back to front: the light (fixed to the frame); the shot camera, which holds the world camera (the grid,
// the hook, the plan, the sentence and the system) and the right-hand panels; the statements; the end card; the truth
// tags; the grain. For motion blur the film also renders as DiabloIntroMB (`mb`): each frame becomes several instants
// inside a half-frame shutter, as many as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT, TL} from './config';
import {GO_LIVE, HOOK_TOP} from './layout';
import {C, rgba} from './theme';
import {ensureFonts} from './fonts';
import {Atmosphere, WorldGrid} from './Field';
import {Grain} from './Grain';
import {Plan, Sentence} from './Prompt';
import {Diagram} from './Diagram';
import {Bar2, Chat, GoLive, Ring, Sweep, Tags, TestsPanel} from './Right';
import {End} from './End';
import {SafeArea, Statement} from './ui';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';
import {Mode, camAt, shotAt, shotTransform, worldTransform} from './camera';

export type FilmProps = {mode?: Mode; safe?: boolean; frameOffset?: number; mb?: boolean};

// The motion-blur composition's frames: frame n of the film is instants MB_START[n] … MB_START[n] + MB_SAMPLES[n] − 1.
const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES = instants;
/** The first instant of film frame n in DiabloIntroMB (n = DURATION gives the total). */
export const mbStart = (n: number) => (n < MB_START.length ? MB_START[n] : MB_FRAMES);

/** The film's time for composition frame j. With motion blur, j is one of frame n's instants, spread evenly over a
 *  shutter centred on n; a frame with one instant is drawn at n itself. */
export const filmTime = (j: number, mb: boolean) => {
  if (!mb) return {n: j, f: j};
  let lo = 0;
  let hi = MB_START.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (MB_START[mid] <= j) lo = mid;
    else hi = mid - 1;
  }
  const k = MB_SAMPLES[lo];
  return {n: lo, f: lo + ((j - MB_START[lo] + 0.5) / k - 0.5) * MB_SHUTTER};
};

export const Film: React.FC<FilmProps> = ({mode = 'film', safe = false, frameOffset = 0, mb = false}) => {
  ensureFonts();
  const {n, f} = filmTime(useCurrentFrame() + (mb ? mbStart(frameOffset) : frameOffset), mb);
  const film = mode === 'film';
  const cam = camAt(f, mode);
  const shot = shotAt(f, mode);
  const world = !film || f < TL.hit + 5; // once the end card's field covers the frame, the world is not drawn
  return (
    <AbsoluteFill style={{background: C.stone, overflow: 'hidden'}}>
      {world ? (
        <>
          <Atmosphere f={f} />
          <AbsoluteFill style={{transform: shotTransform(shot), transformOrigin: '0 0'}}>
            <AbsoluteFill style={{transform: worldTransform(cam), transformOrigin: '0 0'}}>
              <WorldGrid />
              {film ? <Statement f={f} kind="hook" top={HOOK_TOP} text={TEXT.hook} inAt={TL.hookIn} outAt={TL.hookOut} /> : null}
              <Plan f={f} mode={mode} />
              <Sentence f={f} mode={mode} />
              <Diagram f={f} mode={mode} cam={cam} />
            </AbsoluteFill>
            {film ? (
              <>
                <Sweep f={f} />
                <TestsPanel f={f} />
                <Chat f={f} />
                <Bar2 f={f} cam={cam} />
                <Ring f={f} at={TL.tap} x={GO_LIVE.x + GO_LIVE.w / 2} y={GO_LIVE.y + GO_LIVE.h / 2} color={rgba(C.maroon, 0.5)} />
                <Ring f={f} at={TL.ripple} x={1190} y={600} color="rgba(255,255,255,0.85)" dur={30} reach={1300} />
                <GoLive f={f} />
              </>
            ) : null}
          </AbsoluteFill>
        </>
      ) : null}
      {film ? (
        <>
          <Statement f={f} text={TEXT.builds} inAt={TL.buildsIn} outAt={TL.buildsOut} />
          <Statement f={f} text={TEXT.layers} inAt={TL.layersIn} outAt={TL.layersOut} />
          <Statement f={f} text={TEXT.code} inAt={TL.codeIn} outAt={TL.codeOut} />
          <Statement f={f} text={TEXT.tested} inAt={TL.testedIn} outAt={TL.testedOut} />
          <Statement f={f} text={TEXT.live} inAt={TL.liveIn} outAt={TL.liveOut} />
          <Statement f={f} text={TEXT.change} inAt={TL.changeIn} outAt={TL.changeOut} />
          <End f={f} />
        </>
      ) : null}
      {mode === 'poster' ? <Statement f={f} text={TEXT.builds} inAt={-100} outAt={100000} /> : null}
      <Tags f={f} film={film} />
      <Grain f={n} amount={0.055} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

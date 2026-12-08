// The film: one continuous timeline (shots are frame ranges of it), plus the poster and the 8 s idle loop.
// Layers, back to front: the cream page; the shot camera, which holds the page's drawing (tiles, curve, bull), its
// section label and truth tag, the world camera (the hook, the plan, the sentence and the system) and the cards beside
// the system; the captions; the end card; the grain. For motion blur the film also renders as DiabloIntroMB (`mb`): each
// frame becomes several instants inside a half-frame shutter, as many as its motion needs (shutter.ts), which
// scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT, TL} from './config';
import {C} from './theme';
import {ensureFonts} from './fonts';
import {Header, PageArt} from './Page';
import {CamCtx, PageCtx} from './Glass';
import {Grain} from './Grain';
import {Hook, Plan, Sentence} from './Prompt';
import {Diagram} from './Diagram';
import {Bar2, Chat, GoLive, ProofChip, Sweep, TestsPanel} from './Right';
import {End} from './End';
import {Caption, SafeArea} from './ui';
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
  const world = !film || f < TL.hit + 5; // once the end card's field covers the frame, the page and world are not drawn
  return (
    <AbsoluteFill style={{background: C.field, overflow: 'hidden'}}>
      {world ? (
        <PageCtx.Provider value={{f, mode}}>
          <AbsoluteFill style={{transform: shotTransform(shot), transformOrigin: '0 0'}}>
            <PageArt f={f} mode={mode} />
            <Header f={f} mode={mode} />
            <AbsoluteFill style={{transform: worldTransform(cam), transformOrigin: '0 0'}}>
              <CamCtx.Provider value={cam}>
                {film ? <Hook f={f} /> : null}
                <Plan f={f} mode={mode} />
                <Sentence f={f} mode={mode} />
                <Diagram f={f} mode={mode} cam={cam} />
              </CamCtx.Provider>
            </AbsoluteFill>
            {film ? (
              <>
                <Sweep f={f} />
                <ProofChip f={f} />
                <TestsPanel f={f} />
                <Chat f={f} />
                <Bar2 f={f} />
                <GoLive f={f} />
              </>
            ) : null}
          </AbsoluteFill>
        </PageCtx.Provider>
      ) : null}
      {film ? (
        <>
          <Caption f={f} text={TEXT.builds} inAt={TL.buildsIn} outAt={TL.buildsOut} />
          <Caption f={f} text={TEXT.layers} inAt={TL.layersIn} outAt={TL.layersOut} />
          <Caption f={f} text={TEXT.code} inAt={TL.codeIn} outAt={TL.codeOut} />
          <Caption f={f} text={TEXT.tested} inAt={TL.testedIn} outAt={TL.testedOut} />
          <Caption f={f} text={TEXT.live} inAt={TL.liveIn} outAt={TL.liveOut} />
          <Caption f={f} text={TEXT.change} inAt={TL.changeIn} outAt={TL.changeOut} />
          <End f={f} />
        </>
      ) : null}
      {mode === 'poster' ? <Caption f={f} text={TEXT.builds} inAt={-100} outAt={100000} /> : null}
      <Grain f={n} amount={0.035} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

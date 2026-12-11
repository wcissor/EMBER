// The v7 film: the app (the bar and its thread), the field moment, the lockup and the grain. No captions, no voice, no
// labels about the film itself. `lang` sets the words (English, or Azerbaijani once a native speaker has checked it).
// For motion blur it also renders as Diablo7MB (`mb`): each frame becomes as many instants inside a half-frame
// shutter as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TL} from './config';
import {Lang, setLang} from './copy';
import {C} from '../film/theme';
import {Grain} from '../film/Grain';
import {ensureFonts5} from '../v5/fonts';
import {SafeArea} from '../v6/ui';
import {AppLayer} from './thread';
import {Ping, irisClip} from './ping';
import {End} from './end';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';

export type Film7Props = {lang: Lang; safe?: boolean; mb?: boolean};

const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES7 = instants;

/** The frames that open on a hard cut (onto the field; onto the bull). Their shutter opens at the cut, so none of
 *  their instants shows the shot before it. */
const CUT_FRAMES = new Set<number>([TL.ping, TL.bull]);

/** The film's time for composition frame j. With motion blur, j is one of frame n's instants, spread evenly over a
 *  shutter centred on n (on a cut frame, over the half of it after the cut); a frame with one instant is drawn at n. */
export const filmTime7 = (j: number, mb: boolean) => {
  if (!mb) return {n: j, f: j};
  let lo = 0;
  let hi = MB_START.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (MB_START[mid] <= j) lo = mid;
    else hi = mid - 1;
  }
  const k = MB_SAMPLES[lo];
  if (k === 1) return {n: lo, f: lo};
  const u = (j - MB_START[lo] + 0.5) / k;
  return {n: lo, f: CUT_FRAMES.has(lo) ? lo + u * 0.5 * MB_SHUTTER : lo + (u - 0.5) * MB_SHUTTER};
};

export const Film7: React.FC<Film7Props> = ({lang, safe = false, mb = false}) => {
  setLang(lang);
  ensureFonts5();
  const {n, f} = filmTime7(useCurrentFrame(), mb);
  // the app sits under the field from the cut to the iris; through the iris it shows inside the opening button
  const fieldUp = f >= TL.ping && f < TL.page;
  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      {!fieldUp ? <AppLayer f={f} /> : null}
      <Ping f={f} />
      {fieldUp && f >= TL.iris ? <AppLayer f={f} clip={irisClip(f)} /> : null}
      <End f={f} />
      <Grain f={n} amount={0.03} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

// The film: one timeline of scenes that hand their pieces to each other (script/beats.md), the captions, the truth tag
// and the grain. For motion blur the film also renders as DiabloFilmMB (`mb`): each frame becomes several instants
// inside a half-frame shutter, as many as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TL} from './config';
import {C} from './theme';
import {ensureFonts} from './fonts';
import {Grain} from './Grain';
import {Captions, SafeArea, TruthTag} from './ui';
import {OpenA, OpenBC} from './open';
import {HeadlineBar, Plan} from './prompt';
import {BuildWorld, diveTile} from './build';
import {pageDisc} from './chat';
import {Scenes2} from './later';
import {irisDisc, pushDisc} from './end';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';
import {clamp01} from './motion';

export type FilmProps = {safe?: boolean; mb?: boolean; poster?: boolean};

const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES = instants;

/** The frames that open on a hard cut (into the code card; onto the bull). Their shutter opens at the cut, so none of
 *  their instants shows the shot before it: a centred shutter would average the two shots into a double image. */
const CUT_FRAMES = new Set<number>([TL.cut, TL.bull]);

/** The film's time for composition frame j. With motion blur, j is one of frame n's instants, spread evenly over a
 *  shutter centred on n (on a cut frame, over the half of it after the cut); a frame with one instant is drawn at n. */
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
  if (k === 1) return {n: lo, f: lo};
  const u = (j - MB_START[lo] + 0.5) / k; // 0 → 1 across the shutter
  return {n: lo, f: CUT_FRAMES.has(lo) ? lo + u * 0.5 * MB_SHUTTER : lo + (u - 0.5) * MB_SHUTTER};
};

/** How much of the caption's and the tag's ground is a dark field (0 page, 1 field), frame by frame. */
export const fieldAt = (f: number) => {
  if (f < TL.page - 1) return 1; // maroon, then the deep field, until the flying square covers the caption band (about 223.9) and the tag (224.2)
  if (f < 622) return 0;
  if (f < 722) return clamp01((f - 629.5) / 0.5); // scene K's field at 630; before it, the captions and the tag turn cream inside the dive's tile (diveTile)
  if (f < TL.push + 19) return f < TL.blob + 18 ? 1 : 0; // scene K's page opens out of a circle; inside it the captions and the tag already take the page's colours (pageDisc); scene R's maroon circle grows over the tag (pushDisc)
  if (f < TL.iris) return 1; // the versions' field
  return 0; // the page again outside scene S's closing iris (irisDisc)
};

/** Where the other ground has grown over part of the frame while one gives way to the other (see FieldShape in ui.tsx). */
const shapeAt = (f: number) => diveTile(f) ?? pageDisc(f) ?? pushDisc(f) ?? irisDisc(f);

export const Film: React.FC<FilmProps> = ({safe = false, mb = false, poster = false}) => {
  ensureFonts();
  const {n, f: f0} = filmTime(useCurrentFrame(), mb);
  const f = poster ? 1770 : f0;
  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <OpenA f={f} />
      <OpenBC f={f} />
      <HeadlineBar f={f} />
      <Plan f={f} />
      <BuildWorld f={f} />
      <Scenes2 f={f} />
      <TruthTag f={f} from={TL.cardGrow} out={TL.press3} field={fieldAt} shape={shapeAt} />
      <Captions f={f} field={fieldAt} shape={shapeAt} />
      <Grain f={n} amount={0.03} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

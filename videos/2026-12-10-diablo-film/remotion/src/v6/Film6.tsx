// The v6 film: one timeline of scenes that hand their pieces to each other, the truth tag, the step word and the
// grain. No captions and no voice. `lang` sets the words on screen (English, or Azerbaijani once a native speaker has
// checked it). For motion blur the film also renders as Diablo6MB (`mb`): each frame becomes several instants inside a
// half-frame shutter, as many as its motion needs (shutter.ts), which scripts/render.mjs averages back.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TL} from './config';
import {Lang, setLang} from './copy';
import {C} from '../film/theme';
import {clamp01} from '../film/motion';
import {Grain} from '../film/Grain';
import {ensureFonts5} from '../v5/fonts';
import {FieldShape, SafeArea, StepWord, TruthTag} from './ui';
import {OpenA, OpenBC} from './open';
import {HeadlineBar, Plan} from './prompt';
import {BuildWorld, diveTile} from './build';
import {SceneK, SceneO, pageDisc} from './chat';
import {Marked, SceneL, SceneM} from './logs';
import {Retest, irisDisc} from './retest';
import {SceneP, SceneVW, pageRect} from './end';
import {MB_SAMPLES, MB_SHUTTER} from './shutter';

export type Film6Props = {lang: Lang; safe?: boolean; mb?: boolean};

const MB_START: number[] = [];
let instants = 0;
for (const k of MB_SAMPLES) {
  MB_START.push(instants);
  instants += k;
}
export const MB_FRAMES6 = instants;

/** The frames that open on a hard cut (into the code card; onto the bull). Their shutter opens at the cut, so none of
 *  their instants shows the shot before it: a centred shutter would average the two shots into a double image. */
const CUT_FRAMES = new Set<number>([TL.cut, TL.bull]);

/** The film's time for composition frame j. With motion blur, j is one of frame n's instants, spread evenly over a
 *  shutter centred on n (on a cut frame, over the half of it after the cut); a frame with one instant is drawn at n. */
export const filmTime6 = (j: number, mb: boolean) => {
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

/** How much of the tag's and the step word's ground is a dark field (0 page, 1 field), frame by frame. */
export const fieldAt6 = (f: number) => {
  if (f < TL.page - 1) return 1; // the opening fields, until the flying square covers the tag
  if (f < 622) return 0;
  if (f < 722) return clamp01((f - 629.5) / 0.5); // scene K's field from 630; before it, inside the dive's tile (diveTile)
  if (f < TL.blob + 18) return 1; // the page opens out of the first topic (pageDisc)
  if (f < TL.field2) return 0; // the page; the last test's dot grows into the field (irisDisc)
  if (f < TL.pageOpen + 14) return 1; // scene O's field; the page opens out of the bar (pageRect)
  return 0;
};

/** Where the other ground has grown over part of the frame while one gives way to the other. */
const shapeAt6 = (f: number): FieldShape | null => diveTile(f) ?? pageDisc(f) ?? irisDisc(f) ?? pageRect(f);

export const Film6: React.FC<Film6Props> = ({lang, safe = false, mb = false}) => {
  setLang(lang);
  ensureFonts5();
  const {n, f} = filmTime6(useCurrentFrame(), mb);
  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <OpenA f={f} />
      <OpenBC f={f} />
      <HeadlineBar f={f} />
      <Plan f={f} />
      <BuildWorld f={f} />
      <SceneK f={f} />
      <SceneL f={f} />
      <SceneM f={f} />
      <Marked f={f} />
      <Retest f={f} />
      <SceneO f={f} />
      <SceneP f={f} />
      <SceneVW f={f} />
      <TruthTag f={f} from={TL.cardGrow} out={TL.press3} field={fieldAt6} shape={shapeAt6} />
      <StepWord f={f} field={fieldAt6} shape={shapeAt6} />
      <Grain f={n} amount={0.03} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

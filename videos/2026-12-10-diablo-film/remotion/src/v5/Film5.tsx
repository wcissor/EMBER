// The v5 film, in English or Azerbaijani: grounds lit by a slow aura, glass in front of them. The voice explains;
// the picture shows. Every moment is counted from the voice's lines (timing.ts).
//   light   open → the bar (one sentence) → the system it builds
//   gold    the tests
//   maroon  the phone → a change, tested
//   light   the line, the bull, the word, the button
// Each new ground opens as a soft circle from the card in focus.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FONT, mix} from '../film/theme';
import {EASE, ease, lerp} from '../film/motion';
import {Grain} from '../film/Grain';
import {SafeArea} from '../film/ui';
import {serifW} from '../film/metrics';
import {COPY, Lang} from './copy';
import {timeline, Timeline} from './timing';
import {ensureFonts5} from './fonts';
import {Grounds, Iris, irisCover, liftAt, tint} from './aura';
import {Open} from './open';
import {Bar} from './bar';
import {PILL, System} from './system';
import {Card} from './card';
import {End} from './end';

export type Film5Props = {lang: Lang; safe?: boolean};

/** Where the aura's brightest light rests in each part of the film (it drifts between them). */
const focusAt = (f: number, T: Timeline) => {
  const keys: [number, {x: number; y: number}][] = [
    [0, {x: 540, y: 440}],
    [T.barIn - 10, {x: 600, y: 540}],
    [T.pillUp, {x: 500, y: 470}],
    [T.testsIn - 10, {x: 590, y: 520}],
    [T.chatIn, {x: 520, y: 500}],
    [T.changeIn, {x: 570, y: 450}],
    [T.endIn - 10, {x: 540, y: 500}],
  ];
  let p = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const t = ease(f, keys[i][0], 45, EASE.camera);
    p = {x: lerp(p.x, keys[i][1].x, t), y: lerp(p.y, keys[i][1].y, t)};
  }
  return p;
};

/** A slow push into a part of the film, from `a` to `b` (scale 1 → 1 + k). */
const Push: React.FC<{f: number; a: number; b: number; k: number; y?: number; children: React.ReactNode}> = ({f, a, b, k, y = 520, children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: `540px ${y}px`, transform: `scale(${1 + k * ease(f, a, Math.max(1, b - a), EASE.linear)})`}}>
    {children}
  </div>
);

/** The grounds' changes: gold for the tests, maroon for the live system and the change, light again for the end. */
const irises = (T: Timeline): Iris[] => [
  {at: T.testsIn - 10, dur: 30, x: 540, y: 520, ground: 'gold', soft: 240},
  {at: T.chatIn - 2, dur: 30, x: 540, y: 520, ground: 'maroon', soft: 240},
  {at: T.endIn - 8, dur: 36, x: 540, y: 500, ground: 'light', soft: 280},
];

/** "Preview · Demo data", always there once the product is on screen: muted plum on the light and gold grounds,
 *  cream on maroon, following the ground under it. */
const Tag: React.FC<{f: number; at: number; text: string; dark: number}> = ({f, at, text, dark}) => {
  const a = ease(f, at, 14, EASE.enter);
  if (a <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        width: 1080,
        top: 984,
        height: 28,
        textAlign: 'center',
        fontFamily: FONT.mono,
        fontWeight: 500,
        fontSize: 24,
        lineHeight: '28px',
        color: tint(mix(C.muted, C.cream, dark), lerp(0.9, 0.6, dark)),
        opacity: a,
        whiteSpace: 'pre',
      }}
    >
      {text}
    </div>
  );
};

export const Film5: React.FC<Film5Props> = ({lang, safe = false}) => {
  ensureFonts5();
  const f = useCurrentFrame();
  const T = useMemo(() => timeline(lang), [lang]);
  const c = COPY[lang];
  const pillText = c.sentence.split(':')[0];
  const pillW = serifW(pillText, PILL.size) + 2 * 40;
  const lift = Math.max(
    liftAt(f, [
      [T.markIn + 10, 0.5],
      [T.send, 0.7],
      [T.infraAt + 10, 0.6],
      [T.allPassed, 0.85],
      [T.msgs[3], 0.6],
      [T.changeChecked, 0.75],
      [T.lockup + 6, 0.9],
    ]),
    0.45 * ease(f, T.endIn, 40, EASE.camera),
  );
  const iris = irises(T);
  // how much of the maroon lies under the tag
  const dark = irisCover(f, iris[1], 540, 998) * (1 - irisCover(f, iris[2], 540, 998));
  return (
    <AbsoluteFill style={{background: C.page, overflow: 'hidden'}}>
      <Grounds f={f} first="light" irises={iris} lift={lift} focus={focusAt(f, T)} />
      <Push f={f} a={0} b={T.barIn} k={0.025} y={500}>
        <Open f={f} T={T} />
      </Push>
      <Push f={f} a={T.barIn} b={T.testsIn} k={0.03}>
        <Bar
          f={f}
          x={540}
          y={540}
          w={880}
          size={40}
          text={c.sentence}
          placeholder={c.placeholder}
          inAt={T.barIn}
          typeFrom={T.typeFrom}
          typeTo={T.typeTo}
          send={T.send}
          tone={0}
          toPill={{at: T.pillUp, x: PILL.x, y: PILL.y, w: pillW, h: PILL.h, text: pillText, size: PILL.size, outAt: T.testsIn - 6}}
        />
        <System f={f} T={T} c={c} />
      </Push>
      <Push f={f} a={T.testsIn} b={T.endIn} k={0.02}>
        <Card f={f} T={T} c={c} tone={irisCover(f, iris[1], 540 + 220, 520 + 220)} />
        <Bar
          f={f}
          x={540}
          y={914}
          anchor="bottom"
          w={880}
          size={40}
          text={c.change}
          inAt={T.changeIn + 8}
          typeFrom={T.changeTypeFrom}
          typeTo={T.changeTypeTo}
          send={T.changeSend}
          tone={1}
          toButton={{at: T.changeSend + 4, x: 540, y: 812, check: T.changeChecked, outAt: T.endIn - 6}}
        />
      </Push>
      <Push f={f} a={T.endIn} b={T.duration} k={0.02} y={540}>
        <End f={f} T={T} c={c} />
      </Push>
      <Tag f={f} at={T.barIn + 6} text={c.truth} dark={dark} />
      <Grain f={f} amount={0.03} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

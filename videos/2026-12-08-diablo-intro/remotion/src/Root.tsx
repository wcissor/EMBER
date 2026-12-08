import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './diablo/config';
import {Film, FilmProps, MB_FRAMES} from './diablo/Film';

// DiabloIntro: the film at 30 fps (stills, previews). DiabloIntroMB: the same film as the instants of its motion blur
// (as many a frame as its motion needs, see diablo/shutter.ts), which scripts/render.mjs averages back to 30 fps. Its
// frame rate is nominal: its frames are instants, not time.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DiabloIntro" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{mode: 'film', safe: false} as FilmProps} />
    <Composition
      id="DiabloIntroMB"
      component={Film}
      durationInFrames={MB_FRAMES}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{mode: 'film', safe: false, mb: true} as FilmProps}
    />
    <Composition id="DiabloPoster" component={Film} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{mode: 'poster', safe: false} as FilmProps} />
    <Composition id="DiabloLoop" component={Film} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{mode: 'loop', safe: false} as FilmProps} />
  </>
);

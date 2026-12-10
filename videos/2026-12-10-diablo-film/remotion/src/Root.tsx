import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './film/config';
import {Film, FilmProps, MB_FRAMES} from './film/Film';

// DiabloFilm: the film at 30 fps (stills, previews). DiabloFilmMB: the same film as the instants of its motion blur
// (film/shutter.ts), which scripts/render.mjs averages back to 30 fps. Its frame rate is nominal.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DiabloFilm" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{safe: false} as FilmProps} />
    <Composition id="DiabloFilmMB" component={Film} durationInFrames={MB_FRAMES} fps={FPS} width={W} height={H} defaultProps={{safe: false, mb: true} as FilmProps} />
    <Composition id="DiabloFilmPoster" component={Film} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{safe: false, poster: true} as FilmProps} />
  </>
);

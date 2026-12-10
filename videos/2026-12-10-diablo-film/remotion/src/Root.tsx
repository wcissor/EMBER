import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './film/config';
import {Film, FilmProps, MB_FRAMES} from './film/Film';
import {Film5, Film5Props} from './v5/Film5';
import {timeline} from './v5/timing';

// DiabloFilm: the film at 30 fps (stills, previews). DiabloFilmMB: the same film as the instants of its motion blur
// (film/shutter.ts), which scripts/render.mjs averages back to 30 fps. Its frame rate is nominal.
// Diablo5-en / Diablo5-az: the v5 film (src/v5), its length set by where the voice's lines sit (vo-placed.<lang>.json).
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DiabloFilm" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{safe: false} as FilmProps} />
    <Composition id="DiabloFilmMB" component={Film} durationInFrames={MB_FRAMES} fps={FPS} width={W} height={H} defaultProps={{safe: false, mb: true} as FilmProps} />
    <Composition id="DiabloFilmPoster" component={Film} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{safe: false, poster: true} as FilmProps} />
    <Composition id="Diablo5-en" component={Film5} durationInFrames={timeline('en').duration} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false} as Film5Props} />
    <Composition id="Diablo5-az" component={Film5} durationInFrames={timeline('az').duration} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false} as Film5Props} />
  </>
);

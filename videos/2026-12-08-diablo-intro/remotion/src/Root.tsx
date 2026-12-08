import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './diablo/config';
import {Film, FilmProps} from './diablo/Film';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DiabloIntro" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{mode: 'film', safe: false} as FilmProps} />
    <Composition id="DiabloPoster" component={Film} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{mode: 'poster', safe: false} as FilmProps} />
    <Composition id="DiabloLoop" component={Film} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{mode: 'loop', safe: false} as FilmProps} />
  </>
);

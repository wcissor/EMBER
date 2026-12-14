import React from 'react';
import {Composition} from 'remotion';
import {Test} from './shots/Test';
import {Film} from './Film';
import {FPS, H, W, type Hook} from './config';
import {totalFrames} from './timeline';

export const RemotionRoot: React.FC = () => (
  <>
    {/* The reel: one composition, the hook (A, B or C) chosen by props. */}
    <Composition
      id="Film"
      component={Film}
      durationInFrames={totalFrames('A')}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={{hook: 'A' as Hook, clean: false}}
      calculateMetadata={({props}) => ({durationInFrames: totalFrames(props.hook)})}
    />
    {/* Styleframes for the look and the render-speed test (one frame per set-up). */}
    <Composition id="Test" component={Test} durationInFrames={4} fps={FPS} width={W} height={H} />
  </>
);

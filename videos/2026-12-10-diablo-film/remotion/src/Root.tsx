import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, H, W} from './film/config';
import {Film, FilmProps, MB_FRAMES} from './film/Film';
import {Film5, Film5Props} from './v5/Film5';
import {timeline} from './v5/timing';
import {Film6, Film6Props, MB_FRAMES6} from './v6/Film6';
import {DURATION as D6} from './v6/config';
import {Film7, Film7Props, MB_FRAMES7} from './v7/Film7';
import {DURATION as D7} from './v7/config';
import {Frame8, Frame8Props, FRAME8_DURATION} from './v8/Frame8';
import {Bank8, Wolt8, Phone8Props, PHONE8_DURATION} from './v8/Phone8';
import {Mom8, Mom8Props, MOM8_DURATION} from './v8/Mom8';
import {Film8, Film8Props, MB_FRAMES8} from './v8/Film8';
import {DURATION as D8} from './v8/config';
import {Film9, Film9Props, MB_FRAMES9} from './v9/Film9';
import {DURATION as D9} from './v9/config';

// DiabloFilm: the film at 30 fps (stills, previews). DiabloFilmMB: the same film as the instants of its motion blur
// (film/shutter.ts), which scripts/render.mjs averages back to 30 fps. Its frame rate is nominal.
// Diablo5-en / Diablo5-az: the v5 film (src/v5), its length set by where the voice's lines sit (vo-placed.<lang>.json).
// Diablo6-en / Diablo6-az: the v6 film (src/v6): v4's look cut down to the core story, no captions and no voice.
// Diablo6MB-en / Diablo6MB-az: the same, as the instants of its motion blur (src/v6/shutter.ts).
// Diablo7-en / Diablo7-az: the v7 film (src/v7): one person, one interface. Diablo7MB-<lang>: its motion-blur instants.
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="DiabloFilm" component={Film} durationInFrames={DURATION} fps={FPS} width={W} height={H} defaultProps={{safe: false} as FilmProps} />
    <Composition id="DiabloFilmMB" component={Film} durationInFrames={MB_FRAMES} fps={FPS} width={W} height={H} defaultProps={{safe: false, mb: true} as FilmProps} />
    <Composition id="DiabloFilmPoster" component={Film} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{safe: false, poster: true} as FilmProps} />
    <Composition id="Diablo5-en" component={Film5} durationInFrames={timeline('en').duration} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false} as Film5Props} />
    <Composition id="Diablo5-az" component={Film5} durationInFrames={timeline('az').duration} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false} as Film5Props} />
    <Composition id="Diablo6-en" component={Film6} durationInFrames={D6} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false} as Film6Props} />
    <Composition id="Diablo6-az" component={Film6} durationInFrames={D6} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false} as Film6Props} />
    <Composition id="Diablo6MB-en" component={Film6} durationInFrames={MB_FRAMES6} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false, mb: true} as Film6Props} />
    <Composition id="Diablo6MB-az" component={Film6} durationInFrames={MB_FRAMES6} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false, mb: true} as Film6Props} />
    <Composition id="Diablo7-en" component={Film7} durationInFrames={D7} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false} as Film7Props} />
    <Composition id="Diablo7-az" component={Film7} durationInFrames={D7} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false} as Film7Props} />
    <Composition id="Diablo7MB-en" component={Film7} durationInFrames={MB_FRAMES7} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false, mb: true} as Film7Props} />
    <Composition id="Diablo7MB-az" component={Film7} durationInFrames={MB_FRAMES7} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false, mb: true} as Film7Props} />
    {/* Diablo8-en / Diablo8-az: the v8 film (src/v8): the work shown inside the apps. Diablo8MB-<lang>: its motion-blur instants. */}
    <Composition id="Diablo8-en" component={Film8} durationInFrames={D8} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false} as Film8Props} />
    <Composition id="Diablo8-az" component={Film8} durationInFrames={D8} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false} as Film8Props} />
    <Composition id="Diablo8MB-en" component={Film8} durationInFrames={MB_FRAMES8} fps={30} width={1080} height={1080} defaultProps={{lang: 'en', safe: false, mb: true} as Film8Props} />
    <Composition id="Diablo8MB-az" component={Film8} durationInFrames={MB_FRAMES8} fps={30} width={1080} height={1080} defaultProps={{lang: 'az', safe: false, mb: true} as Film8Props} />
    {/* Diablo8Frame-<lang>: a v8 styleframe (src/v8): the glass window and Diablo's cursor, with a placeholder screen. */}
    <Composition id="Diablo8Frame-en" component={Frame8} durationInFrames={FRAME8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'en'} as Frame8Props} />
    <Composition id="Diablo8Frame-az" component={Frame8} durationInFrames={FRAME8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'az'} as Frame8Props} />
    {/* Diablo8Bank-<lang>, Diablo8Wolt-<lang>: v8 styleframes of the phone apps (src/v8/Phone8.tsx): the refund in the bank app, the pickup in the courier app. */}
    <Composition id="Diablo8Bank-en" component={Bank8} durationInFrames={PHONE8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'en'} as Phone8Props} />
    <Composition id="Diablo8Bank-az" component={Bank8} durationInFrames={PHONE8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'az'} as Phone8Props} />
    <Composition id="Diablo8Wolt-en" component={Wolt8} durationInFrames={PHONE8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'en'} as Phone8Props} />
    <Composition id="Diablo8Wolt-az" component={Wolt8} durationInFrames={PHONE8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'az'} as Phone8Props} />
    {/* Diablo8Mom-<lang>: a v8 styleframe of the messaging app at 20:00 (src/v8/Mom8.tsx): the reminder to Mom and her answer. */}
    <Composition id="Diablo8Mom-en" component={Mom8} durationInFrames={MOM8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'en'} as Mom8Props} />
    <Composition id="Diablo8Mom-az" component={Mom8} durationInFrames={MOM8_DURATION} fps={30} width={1080} height={1080} defaultProps={{lang: 'az'} as Mom8Props} />
    {/* Diablo9-en / Diablo9-az: the v9 film (src/v9), 16:9: v8's story in the reference film's language. Diablo9MB-<lang>: its motion-blur instants. */}
    <Composition id="Diablo9-en" component={Film9} durationInFrames={D9} fps={30} width={1920} height={1080} defaultProps={{lang: 'en'} as Film9Props} />
    <Composition id="Diablo9-az" component={Film9} durationInFrames={D9} fps={30} width={1920} height={1080} defaultProps={{lang: 'az'} as Film9Props} />
    <Composition id="Diablo9MB-en" component={Film9} durationInFrames={MB_FRAMES9} fps={30} width={1920} height={1080} defaultProps={{lang: 'en', mb: true} as Film9Props} />
    <Composition id="Diablo9MB-az" component={Film9} durationInFrames={MB_FRAMES9} fps={30} width={1920} height={1080} defaultProps={{lang: 'az', mb: true} as Film9Props} />
  </>
);

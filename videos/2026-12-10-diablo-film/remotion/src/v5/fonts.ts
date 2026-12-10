// Newsreader and Geist Mono (SIL OFL), each as its latin and latin-ext subsets with their unicode ranges, so the
// Azerbaijani letters (ə ğ ı İ ş) come from the same family as the rest. Kept in public/fonts: no network to render.
import {continueRender, delayRender, staticFile} from 'remotion';

const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT =
  'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

let started = false;
export const ensureFonts5 = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Newsreader and Geist Mono (latin, latin-ext)');
  const faces: FontFace[] = [];
  for (const [family, file] of [
    ['Newsreader', 'newsreader'],
    ['Geist Mono', 'geist-mono'],
  ]) {
    for (const weight of ['400', '500']) {
      faces.push(new FontFace(family, `url(${staticFile(`fonts/${file}-latin-${weight}-normal.woff2`)}) format('woff2')`, {weight, unicodeRange: LATIN}));
      faces.push(new FontFace(family, `url(${staticFile(`fonts/${file}-latin-ext-${weight}-normal.woff2`)}) format('woff2')`, {weight, unicodeRange: LATIN_EXT}));
    }
  }
  Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
      return document.fonts.ready;
    })
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Font load failed', err);
      continueRender(handle);
    });
};

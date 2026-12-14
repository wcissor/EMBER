// Plus Jakarta Sans (the site's font; 600/700/800, latin + latin-ext, SIL OFL) from public/fonts, so rendering needs
// no network.
import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Plus Jakarta Sans');
  const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
  const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
  const face = (file: string, weight: string, range: string) =>
    new FontFace('Plus Jakarta Sans', `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight, style: 'normal', unicodeRange: range});
  const faces = ['600', '700', '800'].flatMap((w) => [
    face(`plus-jakarta-sans-latin-${w}-normal.woff2`, w, LATIN),
    face(`plus-jakarta-sans-latin-ext-${w}-normal.woff2`, w, LATIN_EXT),
  ]);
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

export const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

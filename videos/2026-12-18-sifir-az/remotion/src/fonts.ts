// Plus Jakarta Sans (the site's font; 600/700/800, latin + latin-ext, SIL OFL) from public/fonts, so rendering needs
// no network. The 3D scene draws text into canvas textures (the CV, the nameplate), so compositions wait for the
// fonts with useFontsReady() before they mount the 3D canvas: a texture drawn with a fallback font would be cached.
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

let promise: Promise<void> | null = null;
let done = false;

const load = () => {
  if (promise) return promise;
  const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
  const LATIN_EXT = 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';
  const face = (file: string, weight: string, range: string) =>
    new FontFace('Plus Jakarta Sans', `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight, style: 'normal', unicodeRange: range});
  const faces = ['600', '700', '800'].flatMap((w) => [
    face(`plus-jakarta-sans-latin-${w}-normal.woff2`, w, LATIN),
    face(`plus-jakarta-sans-latin-ext-${w}-normal.woff2`, w, LATIN_EXT),
  ]);
  promise = Promise.all(faces.map((f) => f.load()))
    .then((loaded) => {
      loaded.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
      return document.fonts.ready;
    })
    .then(() => {
      done = true;
    })
    .catch((err) => {
      console.error('Font load failed', err);
      done = true;
    });
  return promise;
};

/** Starts loading the fonts (for 2D-only compositions; the render waits for them). */
export const ensureFonts = () => {
  if (typeof document === 'undefined' || promise) return;
  const handle = delayRender('Loading Plus Jakarta Sans');
  load().then(() => continueRender(handle));
};

/** True once the fonts are in the document; the render waits until then. */
export const useFontsReady = () => {
  const [ready, setReady] = useState(done);
  const [handle] = useState(() => (done ? null : delayRender('Loading Plus Jakarta Sans for the 3D textures')));
  useEffect(() => {
    if (ready) return;
    load().then(() => setReady(true));
  }, [ready]);
  useEffect(() => {
    if (ready && handle !== null) continueRender(handle);
  }, [ready, handle]);
  return ready;
};

export const FONT = "'Plus Jakarta Sans', system-ui, sans-serif";

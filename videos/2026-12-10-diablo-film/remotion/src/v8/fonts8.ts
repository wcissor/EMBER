// Geist, the sans-serif of the Geist family (SIL OFL, licenses/geist-sans-OFL.txt), for the app screens Diablo works
// in, so they read as software next to the film's own Newsreader. Its latin file already holds the Azerbaijani
// letters (ə ğ ı İ ş ç ö ü), so one file per weight serves both languages. Kept in public/fonts: no network to render.
import {continueRender, delayRender, staticFile} from 'remotion';
import {ensureFonts5} from '../v5/fonts';

/** The app screens' family. */
export const SANS = 'Geist';

let started = false;
export const ensureFonts8 = () => {
  ensureFonts5();
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Geist (400, 600)');
  const faces = ['400', '600'].map(
    (weight) => new FontFace(SANS, `url(${staticFile(`fonts/geist-sans-latin-${weight}-normal.woff2`)}) format('woff2')`, {weight}),
  );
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

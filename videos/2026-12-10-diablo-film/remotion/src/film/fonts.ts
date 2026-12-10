// Newsreader (what is read) and Geist Mono (what labels it), both SIL OFL, kept in public/fonts so rendering needs no
// network.
import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Newsreader and Geist Mono');
  const face = (family: string, file: string, weight: string) =>
    new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight});
  const faces = [
    face('Newsreader', 'newsreader-latin-400-normal.woff2', '400'),
    face('Newsreader', 'newsreader-latin-500-normal.woff2', '500'),
    face('Geist Mono', 'geist-mono-latin-400-normal.woff2', '400'),
    face('Geist Mono', 'geist-mono-latin-500-normal.woff2', '500'),
  ];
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

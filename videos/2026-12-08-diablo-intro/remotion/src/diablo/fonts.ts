// Inter Display (statements), Inter (interface) and Geist Mono (code), all SIL OFL, kept in public/fonts so
// rendering needs no network. Never Waldenburg.
import {continueRender, delayRender, staticFile} from 'remotion';

let started = false;
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading Inter Display, Inter and Geist Mono');
  const face = (family: string, file: string, weight: string, format: string) =>
    new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('${format}')`, {weight, style: 'normal'});
  const faces = [
    face('Inter Display', 'InterDisplay-Light.otf', '300', 'opentype'),
    face('Inter Display', 'InterDisplay-Regular.otf', '400', 'opentype'),
    face('Inter Display', 'InterDisplay-Medium.otf', '500', 'opentype'),
    face('Inter', 'Inter-Regular.otf', '400', 'opentype'),
    face('Inter', 'Inter-Medium.otf', '500', 'opentype'),
    face('Inter', 'Inter-SemiBold.otf', '600', 'opentype'),
    face('Geist Mono', 'geist-mono-latin-400-normal.woff2', '400', 'woff2'),
    face('Geist Mono', 'geist-mono-latin-500-normal.woff2', '500', 'woff2'),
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

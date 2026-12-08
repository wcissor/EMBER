// Styleframes for review: renders single frames at full size with the title-safe area drawn.
//   node scripts/stills.mjs 8 150 205            → ../qa/stills/f0008.jpg …  (DiabloIntro)
//   node scripts/stills.mjs --comp=DiabloPoster 0
//   node scripts/stills.mjs --clean 330           → without the title-safe overlay
// Uses a local Chrome headless shell if there is one (CHROME_HEADLESS_SHELL, or this container's); otherwise Remotion's own.
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const SHELL = process.env.CHROME_HEADLESS_SHELL || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const executable = fs.existsSync(SHELL) ? SHELL : null;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.resolve(root, '..', 'qa', 'stills');
fs.mkdirSync(outDir, {recursive: true});

const args = process.argv.slice(2);
const comp = (args.find((a) => a.startsWith('--comp=')) || '--comp=DiabloIntro').slice(7);
const safe = !args.includes('--clean');
const frames = args.filter((a) => /^\d+$/.test(a)).map(Number);
if (!frames.length) frames.push(0);

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'swangle'}});
const inputProps = {safe};
const composition = await selectComposition({serveUrl, id: comp, inputProps, puppeteerInstance: browser, browserExecutable: executable});
const tag = comp === 'DiabloIntro' ? 'f' : `${comp.replace('Diablo', '').toLowerCase()}-`;
for (const frame of frames) {
  const name = `${tag}${String(frame).padStart(4, '0')}${safe ? '' : '-clean'}`;
  const tmp = path.join(outDir, `${name}.part.jpg`);
  const final = path.join(outDir, `${name}.jpg`);
  const t0 = Date.now();
  await renderStill({composition, serveUrl, inputProps, frame, output: tmp, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: browser, browserExecutable: executable, chromiumOptions: {gl: 'swangle'}});
  fs.renameSync(tmp, final);
  console.log(`${final} (${Date.now() - t0} ms)`);
}
await browser.close({silent: true});

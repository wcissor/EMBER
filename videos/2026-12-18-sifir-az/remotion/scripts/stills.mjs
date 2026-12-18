// Styleframes for review: renders single frames at full size; --clean hides the captions and phone cards.
//   node scripts/stills.mjs --comp=Test 0 1 2 3        → ../qa/stills/test-0000.jpg …
// Uses the container's headless browser shell if there is one (or the path in CHROME_HEADLESS_SHELL), otherwise Remotion's own.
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
const comp = (args.find((a) => a.startsWith('--comp=')) || '--comp=Film').slice(7);
const propsArg = args.find((a) => a.startsWith('--props='));
const extra = propsArg ? JSON.parse(propsArg.slice(8)) : {};
const clean = args.includes('--clean');
const frames = args.filter((a) => /^\d+$/.test(a)).map(Number);
if (!frames.length) frames.push(0);

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'swangle'}});
const inputProps = {clean, ...extra};
const composition = await selectComposition({serveUrl, id: comp, inputProps, puppeteerInstance: browser, browserExecutable: executable});
const tag = `${comp.toLowerCase()}${extra.hook ? extra.hook : ''}-`;
for (const frame of frames) {
  const name = `${tag}${String(frame).padStart(4, '0')}${clean ? '-clean' : ''}`;
  const tmp = path.join(outDir, `${name}.part.jpg`);
  const final = path.join(outDir, `${name}.jpg`);
  const t0 = Date.now();
  await renderStill({composition, serveUrl, inputProps, frame, output: tmp, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: browser, browserExecutable: executable, chromiumOptions: {gl: 'swangle'}, timeoutInMilliseconds: 240000});
  fs.renameSync(tmp, final);
  console.log(`${final} (${Date.now() - t0} ms)`);
}
await browser.close({silent: true});

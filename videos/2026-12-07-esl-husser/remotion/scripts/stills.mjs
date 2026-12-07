// Render a list of frames of a composition to JPEG (one bundle), for checking layout.
// node scripts/render/stills.mjs <composition> <outDir> <scale> <propsJSON> <frame,frame,...>
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';

const SHELL = process.env.CHROME_HEADLESS_SHELL || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const executable = fs.existsSync(SHELL) ? SHELL : null; // otherwise Remotion's own headless shell

const [comp, outDir, scale, propsJson, framesArg] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const inputProps = JSON.parse(propsJson || '{}');
const browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'swangle'}});
const composition = await selectComposition({serveUrl, id: comp, inputProps, puppeteerInstance: browser, browserExecutable: executable});
fs.mkdirSync(outDir, {recursive: true});
for (const fr of framesArg.split(',').map(Number)) {
  const out = path.join(outDir, `${comp}-${String(fr).padStart(3, '0')}.jpg`);
  await renderStill({composition, serveUrl, output: out, frame: fr, inputProps, imageFormat: 'jpeg', jpegQuality: 88, scale: Number(scale), puppeteerInstance: browser, browserExecutable: executable});
  console.log(out);
}

await browser.close({silent: true});

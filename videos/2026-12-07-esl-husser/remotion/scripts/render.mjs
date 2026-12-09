// Render the reel's muted video segments with identical settings (brief, section 9), and the covers:
//   ../build/video/hook-{A|B|C}.mp4 (f0–76), ../build/video/body.mp4 (f77–573): H.264, CRF 16, yuv420p, no audio
//   ../out/cover-{A|B|C}.jpg: the HussCover still (row 9's extra close-up, «əsl husser» in the central 1080×1440)
// With --lang en, the English version (the input prop lang: 'en'), under names with -en: hook-en-A.mp4, body-en.mp4,
// cover-en-A.jpg. The Azerbaijani renders get no lang prop, as before.
// Each file is written under a temporary name ending in .mp4 / .jpg and renamed once it is complete.
// Usage (from remotion/): node scripts/render.mjs [--lang en] [hooks|body|covers ...]   (no part named: all three)
import path from 'node:path';
import fs from 'node:fs';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';

// A local Chrome headless shell if there is one (CHROME_HEADLESS_SHELL, or this container's); otherwise Remotion's own.
const SHELL = process.env.CHROME_HEADLESS_SHELL || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const executable = fs.existsSync(SHELL) ? SHELL : null;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const videoDir = path.resolve(root, '..', 'build', 'video');
const outDir = path.resolve(root, '..', 'out');
fs.mkdirSync(videoDir, {recursive: true});
fs.mkdirSync(outDir, {recursive: true});

const args = process.argv.slice(2);
const li = args.indexOf('--lang');
const lang = li >= 0 ? args.splice(li, 2)[1] : 'az';
if (!['az', 'en'].includes(lang)) throw new Error(`--lang must be az or en, not ${lang}`);
const sfx = lang === 'az' ? '' : `-${lang}`; // file names: the Azerbaijani ones stay as they were
const props = (hook) => (lang === 'az' ? {hook} : {hook, lang});
const want = new Set(args.length ? args : ['hooks', 'body', 'covers']);
const HOOKS = ['A', 'B', 'C'];

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions: {gl: 'swangle'}});

const segment = async (name, hook, frameRange) => {
  const inputProps = props(hook);
  const composition = await selectComposition({serveUrl, id: 'ReelHuss', inputProps, puppeteerInstance: browser, browserExecutable: executable});
  const final = path.join(videoDir, `${name}.mp4`);
  const tmp = path.join(videoDir, `${name}.part.mp4`);
  let last = -1;
  const t0 = Date.now();
  await renderMedia({
    composition, serveUrl, inputProps, frameRange, outputLocation: tmp,
    codec: 'h264', crf: 16, pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, // bt709: limited range, tagged
    puppeteerInstance: browser, browserExecutable: executable, chromiumOptions: {gl: 'swangle'}, concurrency: 4,
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 10);
      if (p !== last) {
        last = p;
        process.stdout.write(`${name} ${p * 10}%\n`);
      }
    },
  });
  fs.renameSync(tmp, final);
  console.log(`${final} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
};

if (want.has('hooks')) for (const h of HOOKS) await segment(`hook${sfx}-${h}`, h, [0, 76]);
if (want.has('body')) await segment(`body${sfx}`, 'A', [77, 573]);
if (want.has('covers')) {
  for (const h of HOOKS) {
    const inputProps = props(h);
    const composition = await selectComposition({serveUrl, id: 'HussCover', inputProps, puppeteerInstance: browser, browserExecutable: executable});
    const final = path.join(outDir, `cover${sfx}-${h}.jpg`);
    const tmp = path.join(outDir, `cover${sfx}-${h}.part.jpg`);
    await renderStill({composition, serveUrl, inputProps, frame: 0, output: tmp, imageFormat: 'jpeg', jpegQuality: 92, puppeteerInstance: browser, browserExecutable: executable});
    fs.renameSync(tmp, final);
    console.log(final);
  }
}
await browser.close({silent: true});

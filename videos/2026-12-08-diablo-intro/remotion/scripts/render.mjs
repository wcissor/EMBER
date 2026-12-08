// Render the film's muted picture shot by shot with identical settings, plus the poster and the idle loop:
//   ../build/video/s1.mp4 … s8.mp4   (frame ranges from SHOTS in src/diablo/config.ts): H.264, CRF 16, yuv420p, no audio
//   ../build/video/loop.mp4          (DiabloLoop, 240 frames = 8 s, seamless)
//   ../out/poster.png                (DiabloPoster)
// Each file is written under a temporary name that still ends in .mp4 / .png and renamed once it is complete.
// Usage (from remotion/): node scripts/render.mjs [shots|s4|loop|poster ...]   (no argument: everything)
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {build} from 'esbuild';

// A local Chrome headless shell if there is one (CHROME_HEADLESS_SHELL, or this container's); otherwise Remotion's own.
const SHELL = process.env.CHROME_HEADLESS_SHELL || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const executable = fs.existsSync(SHELL) ? SHELL : null;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const videoDir = path.resolve(root, '..', 'build', 'video');
const outDir = path.resolve(root, '..', 'out');
fs.mkdirSync(videoDir, {recursive: true});
fs.mkdirSync(outDir, {recursive: true});

// The shot list comes from the same config the film reads.
const cfg = await build({entryPoints: [path.join(root, 'src/diablo/config.ts')], bundle: true, write: false, format: 'esm', platform: 'node'});
const {SHOTS} = await import(`data:text/javascript;base64,${Buffer.from(cfg.outputFiles[0].text).toString('base64')}`);

const args = process.argv.slice(2);
const want = new Set(args.length ? args : ['shots', 'loop', 'poster']);
const chromiumOptions = {gl: 'swangle'};

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions});

const video = async (id, name, frameRange) => {
  const inputProps = {safe: false};
  const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable: executable});
  const final = path.join(videoDir, `${name}.mp4`);
  const tmp = path.join(videoDir, `${name}.part.mp4`);
  let last = -1;
  const t0 = Date.now();
  await renderMedia({
    composition, serveUrl, inputProps, frameRange, outputLocation: tmp,
    codec: 'h264', crf: 16, pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, // bt709: limited range, tagged
    puppeteerInstance: browser, browserExecutable: executable, chromiumOptions, concurrency: Math.max(1, os.cpus().length),
    onProgress: ({progress}) => {
      const p = Math.floor(progress * 4);
      if (p !== last) {
        last = p;
        process.stdout.write(`${name} ${p * 25}%\n`);
      }
    },
  });
  fs.renameSync(tmp, final);
  console.log(`${final} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
};

for (const s of SHOTS) {
  if (want.has('shots') || want.has(s.id)) await video('DiabloIntro', s.id, [s.from, s.to - 1]);
}
if (want.has('loop')) await video('DiabloLoop', 'loop', [0, 239]);
if (want.has('poster')) {
  const inputProps = {safe: false};
  const composition = await selectComposition({serveUrl, id: 'DiabloPoster', inputProps, puppeteerInstance: browser, browserExecutable: executable});
  const final = path.join(outDir, 'poster.png');
  const tmp = path.join(outDir, 'poster.part.png');
  await renderStill({composition, serveUrl, inputProps, frame: 0, output: tmp, imageFormat: 'png', puppeteerInstance: browser, browserExecutable: executable, chromiumOptions});
  fs.renameSync(tmp, final);
  console.log(final);
}
await browser.close({silent: true});

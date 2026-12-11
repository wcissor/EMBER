// Render the film's muted picture scene by scene with identical settings, plus the poster:
//   ../build/video/A.mp4 … W.mp4   (frame ranges from SCENES in src/film/config.ts): H.264, CRF 16, yuv420p, no audio
//   ../out/poster.png              (DiabloFilmPoster)
// Motion blur: the scenes render from DiabloFilmMB, the film as the instants of a 180° shutter, as many a frame as
// its motion needs (src/film/shutter.ts, from scripts/motion_blur.py: 1 on a still frame, up to 64 in the dive).
// Remotion writes the instants as JPEG (as renderMedia would); scripts/mix-frames.py averages each frame's instants
// and pipes the frames to the system ffmpeg, which encodes them. --nomb renders DiabloFilm at 30 fps without blur,
// for quick checks and for the motion measurement.
// Each file is written under a temporary name that still ends in .mp4 / .png and renamed once it is complete; the
// frames are deleted once their file is encoded. Frames render in short chunks, each in a fresh browser (see plan).
// Usage (from remotion/): node scripts/render.mjs [scenes|A|K ...|poster] [--nomb] [--range=from-to] [--resume]
//   (no argument: everything; --range renders film frames from–to, inclusive, to ../build/video/range.mp4;
//   --resume keeps the complete frames an interrupted run left in ../build/frames and renders only the rest)
// --film=v6 --lang=en|az renders the v6 film instead (src/v6, Diablo6-<lang> / Diablo6MB-<lang>) into
//   ../build/video6/<lang>/A.mp4 … R.mp4, with its frames in ../build/frames6/<lang>; it has no poster.
//   --film=v7 does the same for the v7 film (src/v7, Diablo7-<lang> / Diablo7MB-<lang>, ../build/video7/<lang>/A.mp4 … J.mp4).
//   --film=v8 does the same for the v8 film (src/v8, Diablo8-<lang> / Diablo8MB-<lang>, ../build/video8/<lang>/A.mp4 … I.mp4).
//   --film=v9 does the same for the v9 film, 1920 × 1080 (src/v9, Diablo9-<lang> / Diablo9MB-<lang>,
//   ../build/video9/<lang>/O.mp4, T.mp4, N.mp4, M.mp4, P.mp4, E.mp4).
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {spawn} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {makeCancelSignal, openBrowser, renderFrames, renderStill, selectComposition} from '@remotion/renderer';
import {build} from 'esbuild';

// A local Chrome headless shell if there is one (CHROME_HEADLESS_SHELL, or this container's); otherwise Remotion's own.
const SHELL = process.env.CHROME_HEADLESS_SHELL || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const executable = fs.existsSync(SHELL) ? SHELL : null;
const FFMPEG = process.env.FFMPEG || 'ffmpeg'; // the system ffmpeg (needs zscale)
const PYTHON = process.env.PYTHON || 'python3'; // with numpy and Pillow, for scripts/mix-frames.py
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => (args.find((a) => a.startsWith(`--${name}=`)) || `=${fallback}`).split('=')[1];
const FILM = opt('film', 'v4');
if (!['v4', 'v6', 'v7', 'v8', 'v9'].includes(FILM)) throw new Error(`--film=${FILM}: v4, v6, v7, v8 or v9`);
const V6 = FILM !== 'v4'; // the later films: one per language, no poster
const N = FILM.slice(1); // '6', '7', '8' or '9'
const LANG = opt('lang', 'en');
if (V6 && !['en', 'az'].includes(LANG)) throw new Error(`--lang=${LANG}: en or az`);
const SRC = V6 ? `src/${FILM}` : 'src/film';
const COMP = V6 ? `Diablo${N}-${LANG}` : 'DiabloFilm';
const COMP_MB = V6 ? `Diablo${N}MB-${LANG}` : 'DiabloFilmMB';
const videoDir = V6 ? path.resolve(root, '..', 'build', `video${N}`, LANG) : path.resolve(root, '..', 'build', 'video');
const framesRoot = V6 ? path.resolve(root, '..', 'build', `frames${N}`, LANG) : path.resolve(root, '..', 'build', 'frames');
const outDir = path.resolve(root, '..', 'out');
fs.mkdirSync(videoDir, {recursive: true});
fs.mkdirSync(outDir, {recursive: true});

// The shot list and the motion-blur schedule come from the same files the film reads.
const cfg = await build({
  stdin: {contents: "export * from './config'; export * from './shutter';", resolveDir: path.join(root, SRC), loader: 'ts'},
  bundle: true, write: false, format: 'esm', platform: 'node',
});
const {SCENES, FPS, W, H, MB_SAMPLES} = await import(`data:text/javascript;base64,${Buffer.from(cfg.outputFiles[0].text).toString('base64')}`);
// DiabloFilmMB's first instant of each film frame (as Film.tsx counts them)
const START = [0];
for (const k of MB_SAMPLES) START.push(START[START.length - 1] + k);
const mb = !args.includes('--nomb');
const resume = args.includes('--resume');
const rangeArg = args.find((a) => a.startsWith('--range='));
const names = args.filter((a) => !a.startsWith('--'));
const want = new Set(names.length || rangeArg ? names : V6 ? ['scenes'] : ['scenes', 'poster']);

// Chrome's JPEG frames are full-range BT.601 YCbCr (JFIF), the mixed frames RGB; the film is delivered as
// limited-range BT.709, tagged.
const JPEG_TO_709 = 'zscale=matrixin=470bg:rangein=full:matrix=709:range=limited,format=yuv420p';
const RGB_TO_709 = 'zscale=matrix=709:range=limited,format=yuv420p';
const ENCODE = [
  '-r', String(FPS), '-an',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-video_track_timescale', '90000', '-movflags', '+faststart',
];

const run = (cmd, argv) =>
  new Promise((resolve, reject) => {
    const p = spawn(cmd, argv, {stdio: ['ignore', 'ignore', 'pipe']});
    let err = '';
    p.stderr.on('data', (d) => {
      err = (err + d).slice(-8000);
    });
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited with ${code}\n${err}`))));
  });
/** The mixer's frames, piped into ffmpeg; resolves once both have finished cleanly. */
const runPiped = (mixArgv, ffArgv) =>
  new Promise((resolve, reject) => {
    const mix = spawn(PYTHON, mixArgv, {stdio: ['ignore', 'pipe', 'pipe']});
    const ff = spawn(FFMPEG, ffArgv, {stdio: ['pipe', 'ignore', 'pipe']});
    mix.stdout.pipe(ff.stdin);
    let err = '';
    const keep = (d) => {
      err = (err + d).slice(-8000);
    };
    mix.stderr.on('data', keep);
    ff.stderr.on('data', keep);
    ff.stdin.on('error', keep); // ffmpeg gone: its own exit code tells
    let left = 2;
    let failed = null;
    const done = (who) => (code) => {
      if (code !== 0 && !failed) failed = `${who} exited with ${code}`;
      if (--left === 0) (failed ? reject(new Error(`${failed}\n${err}`)) : resolve());
    };
    mix.on('error', reject);
    ff.on('error', reject);
    mix.on('close', done('mix-frames.py'));
    ff.on('close', done(FFMPEG));
  });

const chromiumOptions = {gl: 'swangle'};

const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});

// Chrome's memory grows with every frame it renders and is only given back when the browser closes: on the build's
// busiest frames (all the glass under a moving camera) by up to 0.3 GB a frame, and every command here shares a
// 14 GB limit. So the frames render in chunks, each in a fresh browser, and a chunk is cut short (its frames so far
// kept) as soon as free memory falls under MIN_FREE_GB; the next browser carries on from the first missing frame.
// CHUNK (frames, default 120) and CONCURRENCY (tabs, default 4, or the number of cores if lower) override.
const CHUNK = Number(process.env.CHUNK) || 120;
const CONCURRENCY = Number(process.env.CONCURRENCY) || Math.min(4, Math.max(1, os.cpus().length));
const MIN_FREE_GB = Number(process.env.MIN_FREE_GB) || 5;
const freeGB = () => {
  const m = /MemAvailable:\s+(\d+) kB/.exec(fs.readFileSync('/proc/meminfo', 'utf8'));
  return m ? Number(m[1]) / 1048576 : Infinity;
};
/** A frame Remotion finished writing: a JPEG that ends with its end-of-image marker. */
const complete = (file) => {
  try {
    const st = fs.statSync(file);
    if (st.size < 1024) return false;
    const fd = fs.openSync(file, 'r');
    const b = Buffer.alloc(2);
    fs.readSync(fd, b, 0, 2, st.size - 2);
    fs.closeSync(fd);
    return b[0] === 0xff && b[1] === 0xd9;
  } catch {
    return false;
  }
};
const withBrowser = async (fn) => {
  const b = await openBrowser('chrome', {browserExecutable: executable, chromiumOptions});
  try {
    return await fn(b);
  } finally {
    await b.close({silent: true}).catch(() => undefined);
  }
};

/** Remotion renders the frames as JPEG (as renderMedia would). With `counts` (instants per output frame) they are a
 *  motion-blur render, which mix-frames.py averages for ffmpeg; without, ffmpeg encodes them as they are. */
const video = async (id, name, frameRange, counts = null) => {
  const inputProps = {safe: false};
  const final = path.join(videoDir, `${name}.mp4`);
  const tmp = path.join(videoDir, `${name}.part.mp4`);
  const dir = path.join(framesRoot, name);
  if (!resume) fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  const total = frameRange[1] - frameRange[0] + 1;
  // Remotion pads a frame's number to the width of its chunk's last frame (f980 or f0980), so frames are found by
  // number; where two files hold the same frame, the newer one is kept.
  const frameFiles = () => {
    const m = new Map();
    for (const f of fs.readdirSync(dir)) {
      const r = /^f(\d+)\.jpeg$/.exec(f);
      if (!r) continue;
      const n = Number(r[1]);
      const file = path.join(dir, f);
      if (!m.has(n) || fs.statSync(file).mtimeMs > fs.statSync(m.get(n)).mtimeMs) m.set(n, file);
    }
    return m;
  };
  const firstMissing = (from) => {
    const m = frameFiles();
    let n = from;
    while (n <= frameRange[1] && m.has(n) && complete(m.get(n))) n++;
    return n;
  };
  let last = -1;
  const t0 = Date.now();
  let next = firstMissing(frameRange[0]);
  let failures = 0;
  let stalls = 0;
  while (next <= frameRange[1]) {
    const end = Math.min(frameRange[1], next + CHUNK - 1);
    const {cancelSignal, cancel} = makeCancelSignal();
    let cut = false;
    try {
      await withBrowser(async (b) => {
        const composition = await selectComposition({serveUrl, id, inputProps, puppeteerInstance: b, browserExecutable: executable});
        await renderFrames({
          composition, serveUrl, inputProps, frameRange: [next, end], outputDir: dir,
          imageFormat: 'jpeg', jpegQuality: 92, imageSequencePattern: 'f[frame].[ext]',
          puppeteerInstance: b, browserExecutable: executable, chromiumOptions, concurrency: CONCURRENCY, cancelSignal,
          logLevel: process.env.RLOG || 'info',
          onStart: () => undefined,
          onFrameUpdate: (n) => {
            const p = Math.floor(((next - frameRange[0] + n) / total) * 4);
            if (p > last) {
              last = p;
              process.stdout.write(`${name} ${p * 25}%\n`);
            }
            if (!cut && n < end - next + 1 && freeGB() < MIN_FREE_GB) {
              cut = true;
              cancel();
            }
          },
        });
      });
    } catch (e) {
      if (!cut) {
        failures++;
        if (failures > 2) throw e;
        console.log(`${name}: frames ${next}–${end} failed (${String(e.message).split('\n')[0]}); trying again`);
      }
    }
    const was = next;
    next = firstMissing(next);
    if (cut) console.log(`${name}: memory low after frame ${next - 1}; a fresh browser carries on`);
    stalls = next === was ? stalls + 1 : 0;
    if (stalls >= 3) throw new Error(`${name}: no frames rendered from ${was} in three tries (free memory ${freeGB().toFixed(1)} GB)`);
  }
  fs.readdirSync(dir).filter((f) => /^s\d+\.jpeg$/.test(f)).forEach((f) => fs.rmSync(path.join(dir, f))); // left by an encode that failed
  const byFrame = frameFiles();
  const missing = [];
  for (let n = frameRange[0]; n <= frameRange[1]; n++) if (!byFrame.has(n) || !complete(byFrame.get(n))) missing.push(n);
  if (missing.length) throw new Error(`${name}: ${missing.length} of ${total} frames missing (first ${missing[0]})`);
  for (let n = frameRange[0]; n <= frameRange[1]; n++) {
    fs.renameSync(byFrame.get(n), path.join(dir, `s${String(n - frameRange[0]).padStart(6, '0')}.jpeg`));
  }
  const t1 = Date.now();
  if (counts) {
    if (counts.reduce((a, b) => a + b, 0) !== total) throw new Error(`${name}: the schedule does not match the frames`);
    fs.writeFileSync(path.join(dir, 'counts.json'), JSON.stringify(counts));
    await runPiped(
      [path.join(root, 'scripts', 'mix-frames.py'), dir],
      ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`,
        '-framerate', String(FPS), '-i', '-', '-vf', RGB_TO_709, ...ENCODE, tmp],
    );
  } else {
    await run(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(dir, 's%06d.jpeg'),
      '-vf', JPEG_TO_709, ...ENCODE, tmp]);
  }
  fs.renameSync(tmp, final);
  if (!process.env.KEEP_FRAMES) fs.rmSync(dir, {recursive: true, force: true});
  const secs = (t) => ((t / 1000).toFixed(0));
  const out = counts ? `${counts.length} frames from ${total} instants` : `${total} frames`;
  console.log(`${final} (${out}: render ${secs(t1 - t0)} s, encode ${secs(Date.now() - t1)} s)`);
};

const film = (name, from, to) =>
  mb ? video(COMP_MB, name, [START[from], START[to] - 1], MB_SAMPLES.slice(from, to)) : video(COMP, name, [from, to - 1]);
for (const s of SCENES) {
  if (want.has('scenes') || want.has(s.id)) await film(s.id, s.from, s.to);
}
if (rangeArg) {
  const [from, to] = rangeArg.slice(8).split('-').map(Number);
  await film('range', from, to + 1);
}
if (want.has('poster') && !V6) {
  const inputProps = {safe: false};
  const final = path.join(outDir, 'poster.png');
  const tmp = path.join(outDir, 'poster.part.png');
  await withBrowser(async (b) => {
    const composition = await selectComposition({serveUrl, id: 'DiabloFilmPoster', inputProps, puppeteerInstance: b, browserExecutable: executable});
    await renderStill({composition, serveUrl, inputProps, frame: 0, output: tmp, imageFormat: 'png', puppeteerInstance: b, browserExecutable: executable, chromiumOptions});
  });
  fs.renameSync(tmp, final);
  console.log(final);
}

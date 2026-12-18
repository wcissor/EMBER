// Writes ../build/cues.json for the sound mix: the beats with their voice lines (timeline.json) and every
// on-screen moment that gets a sound (src/cues.ts → soundCues), bundled with esbuild so the mix uses exactly the
// timing the film draws.
// Usage: node scripts/cues.mjs
import {build} from 'esbuild';
import {mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, '..', 'src');
const outDir = path.resolve(here, '..', '..', 'build');
const work = mkdtempSync(path.join(tmpdir(), 'cues-'));
const bundle = path.join(work, 'cues.mjs');
await build({entryPoints: [path.join(src, 'cues.ts')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'error'});
const mod = await import(pathToFileURL(bundle).href);
const tl = JSON.parse(readFileSync(path.join(src, 'timeline.json'), 'utf8'));
const data = {fps: tl.fps, frames: tl.dur, beats: tl.beats, cues: mod.soundCues()};
mkdirSync(outDir, {recursive: true});
const file = path.join(outDir, 'cues.json');
writeFileSync(file + '.part', JSON.stringify(data, null, 1));
renameSync(file + '.part', file);
console.log(file, data.frames, 'frames,', data.cues.length, 'cues');
rmSync(work, {recursive: true, force: true});

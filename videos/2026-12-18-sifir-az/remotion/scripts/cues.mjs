// Writes ../build/cues-<hook>.json for the sound mix: the beats (with their voice lines) and the on-screen cue
// frames from src/cues.ts, bundled with esbuild so the mix uses exactly the timing the shots draw.
// Usage: node scripts/cues.mjs [A B C]
import {build} from 'esbuild';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync, renameSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..', '..', 'build');
const work = mkdtempSync(path.join(tmpdir(), 'cues-'));
const bundle = path.join(work, 'cues.mjs');
await build({entryPoints: [path.resolve(here, '..', 'src', 'cues.ts')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, logLevel: 'error'});
const mod = await import(pathToFileURL(bundle).href);
mkdirSync(outDir, {recursive: true});
const hooks = process.argv.slice(2).length ? process.argv.slice(2) : ['A', 'B', 'C'];
for (const h of hooks) {
  const beats = mod.beats(h);
  const data = {hook: h, fps: 30, frames: beats[beats.length - 1].start + beats[beats.length - 1].dur, beats, cues: mod.cues(h)};
  const file = path.join(outDir, `cues-${h}.json`);
  writeFileSync(file + '.part', JSON.stringify(data, null, 1));
  renameSync(file + '.part', file);
  console.log(file, data.frames, 'frames,', data.cues.length, 'cues');
}
rmSync(work, {recursive: true, force: true});

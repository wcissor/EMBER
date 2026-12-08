// Export the film's cues for the sound (scripts/audio/make_audio.py), from the same config and layout the picture
// reads, so the score and the sound effects land on the frames the picture uses:
//   the timeline (TL), the typed text and its per-character frames, the 40 test passes and the 8 shown rows,
//   the 8 status lights, and the positions the sound pans to.
// Usage (from remotion/): node scripts/cues.mjs   → ../build/cues.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.resolve(root, '..', 'build', 'cues.json');

const res = await build({
  stdin: {contents: "export * from './config'; export * from './layout';", resolveDir: path.join(root, 'src/diablo'), loader: 'ts'},
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);

const centre = (b) => b.x + b.w / 2;
const cues = {
  fps: m.FPS,
  bpm: m.BPM,
  beat: m.BEAT,
  downbeat: m.DOWNBEAT,
  duration: m.DURATION,
  shots: m.SHOTS,
  tl: m.TL,
  text: {prompt: m.TEXT.prompt, prompt2: m.TEXT.prompt2},
  tests: Array.from({length: m.TEST_COUNT}, (_, i) => m.testFrame(i)),
  testRows: m.TESTS.map((_, r) => m.testFrame(r * 5)),
  lights: Array.from({length: m.AGENTS.length + m.SLABS.length}, (_, n) => m.lightAt(n)),
  // Screen x (px, camera at rest) of what makes each sound; shots 5–7 move the system with CAM_LEFT
  // (screen = (world − (x, y)) · z + (960, 540)).
  layout: {
    typeX: m.BAR.x + m.BAR.padL, // where the typed text starts, in the prompt bar and in the second bar
    type2X: m.BAR2.x + m.BAR.padL,
    send: m.BAR.x + m.BAR.w - 50,
    agents: m.AGENT_CX,
    tools: m.TOOL_BOX.map(centre),
    files: m.FILE_BOX.map(centre),
    slabs: m.SLAB_BOX.map(centre),
    db: m.DB_X,
    tests: centre(m.TESTS_PANEL),
    goLive: centre(m.GO_LIVE),
    chat: centre(m.CHAT),
    bar2: centre(m.BAR2),
    camLeft: m.CAM_LEFT,
  },
};
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, JSON.stringify(cues, null, 1));
console.log(out);

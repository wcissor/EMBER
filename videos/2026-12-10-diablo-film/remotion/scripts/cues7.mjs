// Export the v7 film's cues for its sound (scripts/audio/make_audio7.py) and its motion blur (scripts/motion_blur.py),
// from the same code the picture runs: the timeline (TL), every typed text with each character's frame, the screen x of
// what makes each sound (for a light pan), and the screen speed of the moves optical flow cannot follow, measured on
// the film's own camera, scroll and layout functions (src/v7/thread.tsx, ping.tsx). One file a language (the typing
// and the widths differ).
// Usage (from remotion/): node scripts/cues7.mjs   → ../build/cues7.en.json, ../build/cues7.az.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const res = await build({
  stdin: {
    contents: [
      "export * from './config';",
      "export * from './copy';",
      "export {serifW} from '../film/metrics';",
      "export {EASE, ease, lerp} from '../film/motion';",
      "export {BAR_PX, BIG, BIG_Y, DOTS_W, DROP_N, barWorldY, bigLeft, bubbleW, camThread, flight, scrollAt, shiftAt, threadA, uiW} from './thread';",
      "export {cardRect, irisClip} from './ping';",
    ].join('\n'),
    resolveDir: path.join(root, 'src/v7'),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  logLevel: 'error',
});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);

/** The frame each character of `text` lands on, typed evenly over `span` (as typedN draws it). */
const typed = (text, span) => Array.from(text, (_, i) => Math.round(m.typedFrame(i, text.length, span) * 100) / 100);
const r1 = (v) => Math.round(v * 10) / 10;

// ---- The moves optical flow cannot follow (an edge jumping further in a frame than the flow's search, or fading as it
// moves): each is a set of screen points, a function of the frame, or null where it is not on screen. A frame's speed
// is the furthest any of its points travels to the next frame (points off screen at both ends do not count).
const rect = (l, t, r, b) => [
  [l, t],
  [r, t],
  [l, b],
  [r, b],
];
const toScreen = (x, y, cam) => [540 + (x - cam.x) * cam.s, 540 + (y - cam.y) * cam.s];
const within = (f, a, b) => f >= a && f <= b;

const moves = (T, TL) => {
  /** A bubble in flight from the bar to its place in the thread (thread.tsx: Bubble, flight). */
  const bubble = (f, from, text, top) => {
    const w = m.bubbleW(text);
    const p = m.flight(f, from, {x: m.COL.r - w + m.BUB.padX, y: top + m.BUB.h / 2}, m.BUB.font);
    const l = p.x - m.BUB.padX * p.k;
    const t = p.y - (m.BUB.h / 2) * p.k - m.scrollAt(f);
    return rect(l, t, l + w * p.k, t + m.BUB.h * p.k);
  };
  /** The thread's items in the world (left and right ends of their top edges), for the camera's pull and dive. */
  const thread = (f) => {
    const sh = m.shiftAt(f);
    const ys = [m.Y.bub1, m.Y.team, m.Y.team + m.teamH(3) + sh, m.Y.steps + sh, m.Y.bub2 + sh, m.Y.agent + sh, m.Y.agent + m.AGENT.h + sh, m.Y.divider + sh, m.Y.end + sh];
    return ys.flatMap((y) => [
      [m.COL.l, y],
      [m.COL.r, y],
    ]);
  };
  return {
    // A: the ask drops from large type into the bar (BigAsk)
    drop: (f) => {
      if (!within(f, TL.drop, TL.drop + m.DROP_N)) return null;
      const drop = m.ease(f, TL.drop, m.DROP_N, m.EASE.camera);
      const k = m.lerp(1, m.BAR_PX / m.BIG, drop);
      const left = m.lerp(m.bigLeft(), m.TEXT_LEFT, drop);
      const mid = m.lerp(m.BIG_Y, m.BAR.y, drop);
      return rect(left, mid - (m.BIG / 2) * k, left + m.serifW(T.ask1.big, m.BIG, 500, -0.02) * k, mid + (m.BIG / 2) * k);
    },
    // A, F: the words fly out of the bar into the thread
    flight1: (f) => (within(f, TL.lift, TL.lift + 14) ? bubble(f, TL.lift, T.ask1.full, m.Y.bub1) : null),
    flight2: (f) => (within(f, TL.lift2, TL.lift2 + 14) ? bubble(f, TL.lift2, T.ask2, m.Y.bub2 + m.shiftAt(f)) : null),
    // B: the team card opens out of its pill and grows a row as each agent joins (TeamCard)
    team: (f) => {
      if (!within(f, TL.think, TL.rows[2] + 10)) return null;
      const s = 0.85 + 0.15 * m.ease(f, TL.think, 6, m.EASE.enter);
      const u = m.ease(f, TL.unfold, 16, m.EASE.settle);
      const joined = TL.rows.reduce((n, r) => n + m.ease(f, r - 2, 10, m.EASE.settle), 0);
      return rect(m.COL.l, m.TEAM.top, m.COL.l + m.lerp(m.PILL.w, m.COL.w, u) * s, m.TEAM.top + m.lerp(m.PILL.h, m.teamH(joined), u) * s);
    },
    // D: the message drops into the field; the page opens out of the refund button
    card: (f) => {
      if (!within(f, TL.ping, TL.page - 1)) return null;
      const {l, t, r, b} = m.cardRect(f);
      return rect(l, t, r, b);
    },
    iris: (f) => {
      if (!within(f, TL.iris, TL.page)) return null;
      const {x, y, hw, hh} = m.irisClip(f);
      return rect(x - hw, y - hh, x + hw, y + hh);
    },
    // E-G: the thread scrolls (everything on it moves together)
    scroll: (f) => (within(f, TL.tap, TL.pull) ? [[540, 540 - m.scrollAt(f)]] : null),
    // F: the new agent's card opens out of its pill (AgentCard)
    agent: (f) => {
      if (!within(f, TL.build, TL.build + 18)) return null;
      const s = 0.85 + 0.15 * m.ease(f, TL.build, 6, m.EASE.enter);
      const u = m.ease(f, TL.build + 4, 14, m.EASE.settle);
      const top = m.Y.agent + m.shiftAt(f) - m.scrollAt(f);
      return rect(m.COL.l, top, m.COL.l + m.lerp(m.PILL.w, m.COL.w, u) * s, top + m.lerp(m.PILL.h, m.AGENT.h, u) * s);
    },
    // G: Mom's answer opens out of the typing dots (MomReply)
    reply: (f) => {
      if (!within(f, TL.reply, TL.reply + 12)) return null;
      const w = m.lerp(m.DOTS_W, m.uiW(T.mom.reply, m.BUB.font) + 2 * m.BUB.padX, m.ease(f, TL.reply, 12, m.EASE.settle));
      const top = m.Y.momBubble + m.shiftAt(f) - m.scrollAt(f);
      return rect(m.COL.l, top, m.COL.l + w, top + m.BUB.h);
    },
    // H, I: the camera pulls back to the whole day and dives back into the bar (the thread fades as it dives)
    camera: (f) => {
      if (!within(f, TL.pull, TL.dive + m.DIVE_N) || m.threadA(f) < 0.2) return null;
      const cam = m.camThread(f);
      return thread(f).map(([x, y]) => toScreen(x, y, cam));
    },
    bar: (f) => {
      if (!within(f, TL.pull, TL.dive + m.DIVE_N - 1)) return null;
      const cam = m.camThread(f);
      const y = m.barWorldY(f);
      const [l, t] = toScreen(m.BAR.x - m.BAR.w / 2, y - m.BAR.h / 2, cam);
      const [r, b] = toScreen(m.BAR.x + m.BAR.w / 2, y + m.BAR.h / 2, cam);
      return rect(l, t, r, b);
    },
    // H: the new agent's row is carried into the team (DockRow)
    dock: (f) => {
      if (!within(f, TL.dock - 2, TL.dock + 20)) return null;
      const t = m.ease(f, TL.dock, 16, m.EASE.camera);
      const lift = Math.min(m.ease(f, TL.dock - 2, 7, m.EASE.enter), 1 - m.ease(f, TL.dock + 9, 8, m.EASE.camera));
      const y = m.lerp(m.Y.agent + 60, m.TEAM.top + m.teamRowY(3), t);
      const s = 1 + 0.22 * lift;
      const cam = m.camThread(f);
      const [l, top] = toScreen(m.COL.x - (m.COL.w / 2) * s, y - 38 * s, cam);
      const [r, bottom] = toScreen(m.COL.x + (m.COL.w / 2) * s, y + 38 * s, cam);
      return rect(l, top, r, bottom);
    },
    // I: the bar gathers into its button, which grows to the centre (Composer)
    press: (f) => {
      if (!within(f, TL.press, TL.grow)) return null;
      const c = m.ease(f, TL.press, TL.grow - TL.press, m.EASE.accel);
      const w = m.lerp(m.BAR.w, m.BTN.d, c);
      const h = m.lerp(m.BAR.h, m.BTN.d, c);
      const x = m.lerp(m.BAR.x, m.BTN.x, c);
      return rect(x - w / 2, 540 - h / 2, x + w / 2, 540 + h / 2);
    },
    grow: (f) => {
      if (!within(f, TL.grow, TL.grow + 11)) return null;
      const g = m.ease(f, TL.grow, 11, m.EASE.camera);
      const x = m.lerp(m.BTN.x, 540, g);
      const d = m.lerp(m.BTN.d, 300, g);
      return rect(x - d / 2, 540 - d / 2, x + d / 2, 540 + d / 2);
    },
  };
};

const onScreen = ([x, y]) => x >= -100 && x <= m.W + 100 && y >= -100 && y <= m.H + 100;

/** speed[f]: the furthest any moving point travels from frame f to f + 1 (px at 1080 × 1080), and which move it is. */
const speeds = (T, TL) => {
  const mv = moves(T, TL);
  const speed = [];
  const by = [];
  for (let f = 0; f < m.DURATION; f++) {
    let best = 0;
    let who = null;
    for (const [name, fn] of Object.entries(mv)) {
      const a = fn(f);
      const b = fn(f + 1);
      if (!a || !b) continue;
      for (let i = 0; i < a.length; i++) {
        if (!onScreen(a[i]) && !onScreen(b[i])) continue;
        const d = Math.hypot(b[i][0] - a[i][0], b[i][1] - a[i][1]);
        if (d > best) {
          best = d;
          who = name;
        }
      }
    }
    speed.push(r1(best));
    by.push(who);
  }
  return {speed, by};
};

for (const lang of ['en', 'az']) {
  m.setLang(lang);
  const T = m.COPY[lang];
  const TL = m.TL;
  const pre = T.ask1.big.slice(0, T.ask1.pre);
  const big = T.ask1.big.slice(T.ask1.pre); // the first words are on screen from frame 0: only the rest is typed
  const rest = T.ask1.full.slice(T.ask1.big.length);
  const bigW = m.serifW(T.ask1.big, m.BIG, 500, -0.02);
  const preW = m.serifW(pre, m.BIG, 500, -0.02);
  const {speed, by} = speeds(T, TL);
  const cues = {
    lang,
    fps: m.FPS,
    bpm: m.BPM,
    beat: m.BEAT,
    downbeat: 0, // bar 1 starts on frame 0
    duration: m.DURATION,
    scenes: m.SCENES,
    tl: TL,
    text: {
      big: {text: big, frames: typed(big, TL.bigType)},
      rest: {text: rest, frames: typed(rest, TL.rest)},
      ask2: {text: T.ask2, frames: typed(T.ask2, TL.type2)},
      lines: T.agent.lines.map((line, i) => ({text: line, frames: typed(line, m.lineSpan(i))})),
    },
    // Screen x (px) of what makes each sound (the frame is 1080 wide; 540 is the centre).
    layout: {
      width: m.W,
      send: m.BTN.x,
      typeX: m.TEXT_LEFT,
      bigX: r1(m.bigLeft() + preW),
      bigStep: r1((bigW - preW) / Math.max(1, big.length)),
      rows: m.COL.l + 62, // the agents' tiles
      clock: m.COL.r - 80,
      steps: m.COL.r - 52, // the steps' dots
      act: r1(m.irisClip(TL.iris).x), // the refund button
      lines: m.COL.l + 68,
      ready: m.COL.l + 56,
      mom: m.COL.l + 60,
    },
    // The analytic speed of the moves flow cannot follow, px per frame from each frame to the next (motion_blur.py
    // takes the faster of a frame's two neighbours as its floor), and which move set it.
    motion: {speed, by},
  };
  const out = path.resolve(root, '..', 'build', `cues7.${lang}.json`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(cues, null, 1));
  const top = speed
    .map((v, f) => [v, f])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 12)
    .map(([v, f]) => `${f} ${v} (${by[f]})`);
  console.log(out, '\n  fastest:', top.join(', '));
}

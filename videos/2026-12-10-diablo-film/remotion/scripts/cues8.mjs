// Export the v8 film's cues for its sound (scripts/audio/make_audio8.py) and its motion blur (scripts/motion_blur.py),
// from the same code the picture runs: the timeline (TL), every typed text with each character's frame, the cursor's
// clicks, the screen x of what makes each sound (for a light pan), and the screen speed of the moves optical flow
// cannot follow, measured on the film's own placement, cursor and layout functions (src/v8/Film8.tsx, convo.tsx,
// cursor.tsx). One file a language (the typing and the widths differ).
// Usage (from remotion/): node scripts/cues8.mjs   → ../build/cues8.en.json, ../build/cues8.az.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const res = await build({
  stdin: {
    contents: [
      "export * from './config';",
      "export {COPY8} from './copy8';",
      "export {COPY, setLang} from '../v7/copy';",
      "export {serifW} from '../film/metrics';",
      "export {FULL} from '../film/Mark';",
      "export {EASE, ease, lerp, clamp01} from '../film/motion';",
      "export {BIG, BIG_Y, DROP_N, bigLeft, bubbleRect, chipRect} from './convo';",
      "export {CARD8, NEVER, stepRect} from './card8';",
      "export {PHONE, PHONE_WIN} from './phone';",
      "export {WIN} from './browser';",
      "export {cursorAt} from './cursor';",
      "export {CHIP, chipCheck} from './chip';",
      "export {INBOX} from './apps/inbox';",
      "export {BANK} from './apps/birbank';",
      "export {IGM} from './apps/igphone';",
      "export {WOLT} from './apps/wolt';",
      "export {WA} from './apps/whatsapp';",
      "export {CARD_C, DESK_C, PHONE_C, PULL, SHOWN, SLOT, cardAt, inboxPlace, overview, phonePlace, waPlace, waysFor} from './Film8';",
      "export {AT as END_AT} from './end8';",
    ].join('\n'),
    resolveDir: path.join(root, 'src/v8'),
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

const r2 = (v) => Math.round(v * 100) / 100;
const r1 = (v) => Math.round(v * 10) / 10;
const chars = (text) => Array.from(text);

// ---- When each typed character first shows, by the rule its piece of the picture types with (a sound plays on the
// first whole frame at or after its time).
/** typedN (config.ts): character i shows from span[0] + i × (span[1] − span[0]) / n (the ask, the second ask). */
const typedEven = (text, span) => chars(text).map((_, i, a) => r2(span[0] + (i * (span[1] - span[0])) / a.length));
/** A share of the text, rounded (the inbox, WhatsApp): character i shows once the share passes (i + ½) / n. */
const typedRound = (text, span) => chars(text).map((_, i, a) => r2(span[0] + ((i + 0.5) * (span[1] - span[0])) / a.length));
/** The same with the first character at the start (the chat on the phone shows at least one). */
const typedRoundFirst = (text, span) => typedRound(text, span).map((v, i) => (i === 0 ? span[0] : v));
/** Birbank's amount (a character every other frame) and comment (one a frame), birbank.tsx Transfer. */
const typedBank = (text, at, every, lead) => chars(text).map((_, i) => at + lead + every * i);

// ---- The moves optical flow cannot follow (an edge jumping further in a frame than the flow's search, a small
// object, or an edge fading as it moves): each is a set of screen points, a function of the frame, or null where it
// is not on screen. A frame's speed is the furthest any of its points travels to the next frame (points off screen at
// both ends do not count).
const rect = (l, t, r, b) => [
  [l, t],
  [r, t],
  [l, b],
  [r, b],
];
/** A box (x, y, w, h) drawn with a Place (Film8.tsx: moved by dx, dy and scaled by s about its centre). */
const placed = (p, x, y, w, h) => {
  if (!p || p.a <= 0.001) return null;
  const cx = x + w / 2 + p.dx;
  const cy = y + h / 2 + p.dy;
  return rect(cx - (w / 2) * p.s, cy - (h / 2) * p.s, cx + (w / 2) * p.s, cy + (h / 2) * p.s);
};
const within = (f, a, b) => f >= a && f <= b;

const moves = (T, TL) => {
  const D = m.DESK;
  const P = {x: m.PHONE_AT.x, y: m.PHONE_AT.y, w: m.PHONE_WIN.w, h: m.PHONE_WIN.h};
  const phones = [
    {i: 0, at: TL.bankOff + 4, close: TL.bankClose, slot: m.SLOT.bank},
    {i: 1, at: TL.igmOpen, close: TL.igmClose, slot: m.SLOT.igm},
    {i: 2, at: TL.woltOff + 4, close: TL.woltClose, slot: m.SLOT.wolt},
  ];
  const ways = m.waysFor(T);
  const curA = (f) => Math.max(...m.SHOWN.map(([a, b]) => m.ease(f, a, 6, m.EASE.enter) * (1 - m.ease(f, b, 6, m.EASE.exit))));
  /** An ask in flight from the bar to its bubble at the top right (convo.tsx: Bubble). */
  const bubble = (f, from, text) => {
    if (!within(f, from, from + 14)) return null;
    const b = m.bubbleRect(text);
    const t = m.ease(f, from, 14, m.EASE.camera);
    const k0 = m.BAR.px / m.BUB.font;
    const k = m.lerp(k0, 1, t);
    const cx = m.lerp(m.BAR.x + m.BAR.pad + (b.w / 2 - m.BUB.padX) * k0, b.cx, t);
    const cy = m.lerp(m.BAR.y + m.BAR.h / 2, b.cy, t);
    return rect(cx - (b.w / 2) * k, cy - (b.h / 2) * k, cx + (b.w / 2) * k, cy + (b.h / 2) * k);
  };
  /** The screen of the phone window at its working place (the apps' own moves happen while it is open). */
  const SCR = {x: m.PHONE_AT.x + m.PHONE.bezel, y: m.PHONE_AT.y + m.PHONE.bezel};
  const word = m.serifW(T.word, 124, 500, -0.02);
  const markW = (176 * m.FULL.w) / m.FULL.h;
  const lockLeft = 540 - (markW + 30 + word) / 2;
  return {
    // A: the ask drops from large type into the bar (BigAsk)
    drop: (f) => {
      if (!within(f, TL.drop, TL.drop + m.DROP_N)) return null;
      const drop = m.ease(f, TL.drop, m.DROP_N, m.EASE.camera);
      const k = m.lerp(1, m.BAR.px / m.BIG, drop);
      const left = m.lerp(m.bigLeft(), m.BAR.x + m.BAR.pad, drop);
      const mid = m.lerp(m.BIG_Y, m.BAR.y + m.BAR.h / 2, drop);
      return rect(left, mid - (m.BIG / 2) * k, left + m.serifW(T.ask1.big, m.BIG, 400, -0.02) * k, mid + (m.BIG / 2) * k);
    },
    // A, F: the asks rise out of the bar into their bubbles
    flight1: (f) => bubble(f, TL.lift, T.ask1.full),
    flight2: (f) => bubble(f, TL.lift2, T.ask2),
    // B: the inbox opens out of the first ask's bubble
    inbox: (f) => (within(f, TL.igOff + 8, TL.igOff + 26) ? placed(m.inboxPlace(f, T), D.x, D.y, D.w, D.h) : null),
    // D: the card opens for the steps after the tap, and moves left to make room for the phone
    cardOpen: (f) => {
      if (!within(f, TL.tap + 2, TL.tap + 14)) return null;
      const c = m.cardAt(f);
      const h = m.lerp(m.CARD8.h0, m.CARD8.h1, m.ease(f, TL.tap + 2, 12, m.EASE.camera));
      return [
        [c.x, c.y + h],
        [c.x + m.CARD8.w, c.y + h],
      ];
    },
    cardMove: (f) => {
      if (!within(f, TL.cardMove, TL.cardMove + 18)) return null;
      const c = m.cardAt(f);
      return rect(c.x, c.y, c.x + m.CARD8.w, c.y + m.CARD8.h1);
    },
    // E: each phone window opens out of its step and goes back into it
    phones: (f) => {
      if (f >= TL.pull) return null;
      const pts = [];
      for (const ph of phones) {
        if (!within(f, ph.at, ph.at + 18) && !within(f, ph.close, ph.close + 12)) continue;
        const r = placed(m.phonePlace(f, ph.i, ph.at, ph.close, ph.slot), P.x, P.y, P.w, P.h);
        if (r) pts.push(...r);
      }
      return pts.length ? pts : null;
    },
    // E: inside the apps, the transfer screen pushed in from the right and the tracking sheet coming up
    bankPush: (f) => {
      if (!within(f, TL.bank.tileAt + 3, TL.bank.tileAt + 13)) return null;
      const x = SCR.x + (1 - m.ease(f, TL.bank.tileAt + 3, 10, m.EASE.camera)) * m.PHONE.w;
      return [
        [x, SCR.y],
        [x, SCR.y + m.PHONE.h],
      ];
    },
    woltUp: (f) => {
      if (!within(f, TL.wolt.doneAt, TL.wolt.doneAt + 12)) return null;
      const y = SCR.y + (1 - m.ease(f, TL.wolt.doneAt, 12, m.EASE.camera)) * m.PHONE.h;
      return [
        [SCR.x, y],
        [SCR.x + m.PHONE.w, y],
      ];
    },
    // F: the agent's card folds into its chip (AgentCard)
    fold: (f) => {
      if (!within(f, TL.fold, TL.fold + 16)) return null;
      const chip = m.chipRect(T);
      const u = m.ease(f, TL.fold, 16, m.EASE.camera);
      const x = m.lerp(m.AGENT.right - m.AGENT.w, chip.x, u);
      const y = m.lerp(m.AGENT.top, chip.y, u);
      return rect(x, y, x + m.lerp(m.AGENT.w, chip.w, u), y + m.lerp(m.AGENT.h, chip.h, u));
    },
    // G: WhatsApp opens out of the agent's chip
    wa: (f) => (within(f, TL.momOff + 8, TL.momOff + 26) ? placed(m.waPlace(f, T), D.x, D.y, D.w, D.h) : null),
    // H: the camera pulls back on every window the day used
    pull: (f) => {
      if (!within(f, TL.pull, TL.pull + m.PULL)) return null;
      const boxes = [
        placed(m.overview(f, m.SLOT.inbox, m.DESK_C, 0), D.x, D.y, D.w, D.h),
        ...phones.map((ph) => placed(m.overview(f, ph.slot, m.PHONE_C, ph.i + 1), P.x, P.y, P.w, P.h)),
        placed(m.overview(f, m.SLOT.card, m.CARD_C, 4), m.CARD_AT.x, m.CARD_AT.y, m.CARD8.w, m.CARD8.h1),
        placed(m.overview(f, m.SLOT.wa, m.DESK_C, 5), D.x, D.y, D.w, D.h),
      ];
      return boxes.flatMap((b) => b ?? []);
    },
    // B to H: Diablo's cursor, while it is on screen (it is small and fast: flow loses it)
    cursor: (f) => {
      if (curA(f) <= 0.05) return null;
      const c = m.cursorAt(f, ways);
      return [[c.x, c.y]];
    },
    // H, I: the bar gathers into its button, which grows to the centre (Bar)
    press: (f) => {
      if (!within(f, TL.press, TL.grow)) return null;
      const c = m.ease(f, TL.press, TL.grow - TL.press, m.EASE.accel);
      const w = m.lerp(m.BAR.w, m.SEND.d, c);
      const x = m.BAR.x + m.BAR.w - w - m.lerp(0, 12, c);
      const top = m.BAR.y + m.lerp(0, (m.BAR.h - m.SEND.d) / 2, c);
      return rect(x, top, x + w, top + m.lerp(m.BAR.h, m.SEND.d, c));
    },
    grow: (f) => {
      if (!within(f, TL.grow, TL.grow + 11)) return null;
      const g = m.ease(f, TL.grow, 11, m.EASE.camera);
      const d = m.lerp(m.SEND.d, 300, g);
      const x = m.lerp(m.SEND.x, 540, g);
      const y = m.lerp(m.SEND.y, 540, g);
      return rect(x - d / 2, y - d / 2, x + d / 2, y + d / 2);
    },
    // I: the bull settles into the lockup (end8.tsx)
    lockup: (f) => {
      const t0 = TL.bull + 15;
      if (!within(f, t0, t0 + 18)) return null;
      const u = m.ease(f, t0, 18, m.EASE.camera);
      const h = m.lerp(360, 176, u);
      const w = (h * m.FULL.w) / m.FULL.h;
      const cx = m.lerp(540, lockLeft + markW / 2, u);
      const cy = m.lerp(540, 392, u);
      return rect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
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
      if (!a || !b || a.length !== b.length) continue;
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
  const T8 = m.COPY8[lang];
  const TL = m.TL;
  const big = T.ask1.big; // typed from its first letter as the opening's name clears
  const rest = T.ask1.full.slice(T.ask1.big.length);
  const bigW = m.serifW(T.ask1.big, m.BIG, 400, -0.02);
  const SX = m.DESK.x + m.WIN.inset;
  const SY = m.DESK.y + m.WIN.title;
  const SCR = {x: m.PHONE_AT.x + m.PHONE.bezel, y: m.PHONE_AT.y + m.PHONE.bezel};
  const chip = m.chipRect(T);
  const ways = m.waysFor(T);
  const {speed, by} = speeds(T, TL);
  const cues = {
    lang,
    fps: m.FPS,
    bpm: m.BPM,
    beat: m.BEAT,
    downbeat: 0, // bar 1 (the opening) starts on frame 0
    duration: m.DURATION,
    // the opening: its length, and its moments (the bull and "Introducing", the wordmark, the lift away, the bar)
    intro: {frames: m.INTRO, at: m.INTRO_AT},
    scenes: m.SCENES,
    tl: TL,
    // the end card's moments, in frames after the cut to the bull (end8.tsx)
    endAt: m.END_AT,
    text: {
      big: {text: big, frames: typedEven(big, TL.bigType)},
      rest: {text: rest, frames: typedEven(rest, TL.rest)},
      ask2: {text: T.ask2, frames: typedEven(T.ask2, TL.type2)},
      // the inbox's answers, one a turn (Inbox: a rounded share of the answer)
      inbox: TL.turns.map((t) => ({row: t.row, text: T8.inbox.threads[t.row].reply, frames: typedRound(T8.inbox.threads[t.row].reply, t.type)})),
      igm: {text: T8.igm.reply, frames: typedRoundFirst(T8.igm.reply, TL.igm.type)},
      wa: {text: T8.wa.reminder, frames: typedRound(T8.wa.reminder, TL.wa.type)},
      amount: {text: T8.bank.value, frames: typedBank(T8.bank.value, TL.bank.amountAt, 2, 3)},
      note: {text: T8.bank.note, frames: typedBank(T8.bank.note, TL.bank.noteAt, 1, 2)},
    },
    // Diablo's clicks (all while its cursor is on screen), with where they land
    // (the last, on the bar's button, sounds with the press itself)
    clicks: ways.filter((w) => w.click && w.at !== TL.press).map((w) => ({at: w.at, x: r1(w.x), y: r1(w.y)})),
    // Screen x (px) of what makes each sound (the frame is 1080 wide; 540 is the centre).
    layout: {
      width: m.W,
      send: m.SEND.x,
      typeX: m.BAR.x + m.BAR.pad,
      bigX: r1(m.bigLeft()),
      bigStep: r1(bigW / Math.max(1, big.length)),
      bubble: r1(m.bubbleRect(T.ask1.full).cx),
      bubble2: r1(m.bubbleRect(T.ask2).cx),
      inboxField: r1(SX + m.INBOX.listW + m.INBOX.railW + 40),
      inboxSend: r1(SX + m.INBOX.send.x),
      rows: r1(SX + 236),
      clock: 540,
      card: r1(m.CARD_IN.x + m.CARD8.w / 2),
      act: r1(m.CARD_IN.x + m.CARD8.w - 28 - (m.serifW(T.ping.act, 28, 400) + 56) / 2),
      steps: r1(m.CARD_AT.x + m.CARD8.w - 28 - 15),
      phone: r1(SCR.x + m.PHONE.w / 2),
      agent: r1(m.AGENT.right - m.AGENT.w / 2),
      chip: r1(chip.x + chip.w / 2),
      waField: r1(SX + m.WA.field.x),
      waSend: r1(SX + m.WA.send.x),
      mom: r1(SX + m.WA.railW + m.WA.listW + 120),
    },
    // The analytic speed of the moves flow cannot follow, px per frame from each frame to the next (motion_blur.py
    // takes the faster of a frame's two neighbours as its floor), and which move set it.
    motion: {speed, by},
  };
  const out = path.resolve(root, '..', 'build', `cues8.${lang}.json`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(cues, null, 1));
  const top = speed
    .map((v, f) => [v, f])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 12)
    .map(([v, f]) => `${f} ${v} (${by[f]})`);
  console.log(out, '\n  fastest:', top.join(', '));
}

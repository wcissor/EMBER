// Export the v9 film's cues for its sound (scripts/audio/make_audio9.py) and its motion blur (scripts/motion_blur.py
// --film=v9), from the same code the picture runs: the timeline (TL), every typed text with each character's frame,
// when each word of the statements and the lines comes in, Diablo's clicks on the computer and taps on the phone, the
// screen x of what makes each sound (for a light pan), and the screen speed of the moves optical flow cannot follow,
// measured on the film's own placement, cursor and layout functions (src/v9/Film9.tsx, chat9.tsx, title9.tsx). One file
// a language (the typing and the widths differ).
// Usage (from remotion/): node scripts/cues9.mjs   → ../build/cues9.en.json, ../build/cues9.az.json
import path from 'node:path';
import fs from 'node:fs';
import {build} from 'esbuild';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const res = await build({
  stdin: {
    contents: [
      "export * from './config';",
      "export {COPY9, COPY_9, COPY8_9} from './copy9';",
      "export {setLang} from '../v7/copy';",
      "export {serifW} from '../film/metrics';",
      "export {EASE, ease, lerp, clamp01} from '../film/motion';",
      "export {cursorAt} from '../v8/cursor';",
      "export {INBOX} from '../v8/apps/inbox';",
      "export {WA} from '../v8/apps/whatsapp';",
      "export {PHONE} from '../v8/phone';",
      "export {CARD8} from '../v8/card8';",
      "export {HANDSET, HANDSET_SIZE, onScreen} from './handset';",
      "export {AGENT9, AVATAR, AV_GAP, DOTS_W, bubbleW} from './chat9';",
      "export {lockupGeo} from './title9';",
      "export {WORD_STAGGER, statementPx} from './statement';",
      "export {BTN_X, COL_R, END_CY, PH_X, SHOWN_DESK, SHOWN_PHONE, SX, SY, TEXT_X, TITLE_CY, WAYS_DESK, WAYS_PHONE, appLook, barGeo, cardX, phoneY, rise} from './Film9';",
    ].join('\n'),
    resolveDir: path.join(root, 'src/v9'),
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
/** typedN (config.ts): character i shows from span[0] + i × (span[1] − span[0]) / n (the two asks in the bar). */
const typedEven = (text, span) => chars(text).map((_, i, a) => r2(span[0] + (i * (span[1] - span[0])) / a.length));
/** A share of the text, rounded (the inbox, WhatsApp): character i shows once the share passes (i + ½) / n. */
const typedRound = (text, span) => chars(text).map((_, i, a) => r2(span[0] + ((i + 0.5) * (span[1] - span[0])) / a.length));
/** The same with the first character at the start (the chat on the phone shows at least one). */
const typedRoundFirst = (text, span) => typedRound(text, span).map((v, i) => (i === 0 ? span[0] : v));
/** Birbank's amount (a character every other frame) and comment (one a frame), birbank.tsx Transfer. */
const typedBank = (text, at, every, lead) => chars(text).map((_, i) => at + lead + every * i);
/** The frames the words of a statement or a line come in (statement.tsx Words: one every WORD_STAGGER frames). */
const wordFrames = (lines, at) => lines.join(' ').split(' ').map((_, k) => at + k * m.WORD_STAGGER);

// ---- The moves optical flow cannot follow (an edge jumping further in a frame than the flow's search reaches, a small
// object, or an edge fading as it moves): each is a set of screen points, a function of the frame, or null where it
// is not on screen. A frame's speed is the furthest any of its points travels to the next frame (points off screen at
// both ends do not count; a set whose size changes between the two frames does not count).
const rect = (l, t, r, b) => [
  [l, t],
  [r, t],
  [l, b],
  [r, b],
];
const within = (f, a, b) => f >= a && f <= b;
const OUT = m.HANDSET.bezel + m.HANDSET.band; // the phone's screen inside its band and bezel
const PS = m.PHONE9.s;
const PH_W = m.HANDSET_SIZE.w * PS;
const PH_H = m.HANDSET_SIZE.h * PS;

const moves = (T, T9, TL) => {
  const LT = m.lockupGeo(T.word, m.TITLE_CY);
  const LE = m.lockupGeo(T.word, m.END_CY);
  /** An ask rising out of the bar into the person's bubble (Film9.tsx PersonFromBar). */
  const flight = (f, lift, text, barCy) => {
    if (!within(f, lift, lift + 16)) return null;
    const u = m.ease(f, lift, 16, m.EASE.camera);
    const k0 = m.BAR.px / m.BUB.px;
    const w = m.bubbleW(text);
    const right = m.lerp(m.TEXT_X + (w - m.BUB.padX) * k0, m.COL_R, u);
    const cy = m.lerp(barCy - m.BUB.h / 2, m.BUB.person, u) + m.BUB.h / 2;
    const k = m.lerp(k0, 1, u);
    return rect(right - w * k, cy - (m.BUB.h * k) / 2, right, cy + (m.BUB.h * k) / 2);
  };
  /** Diablo's dots opening into its answer (DiabloBubble) or into the reminder's card (AgentCard9): the far corner. */
  const opening = (f, at, dur, w1, h1) => {
    if (!within(f, at, at + dur)) return null;
    const e = m.ease(m.ease(f, at, dur, m.EASE.linear), 0, 1, m.EASE.camera);
    const left = m.COL.x + m.AVATAR + m.AV_GAP;
    return [[left + m.lerp(m.DOTS_W, w1, e), m.BUB.diablo + m.lerp(m.BUB.h, h1, e)]];
  };
  /** The send button growing into the bull's tile (T and E). */
  const tile = (f, at, y0, L) => {
    if (!within(f, at, at + 16)) return null;
    const g = m.ease(f, at, 16, m.EASE.camera);
    const cx = m.lerp(m.BTN_X, L.tileCx, g);
    const cy = m.lerp(y0, L.tileCy, g);
    const d = m.lerp(m.SEND.d, m.LOCK.tile, g);
    return rect(cx - d / 2, cy - d / 2, cx + d / 2, cy + d / 2);
  };
  /** A browser window rising in and sinking away (Film9.tsx rise). */
  const browser = (f, at, out) => {
    if (!within(f, at, out + 16)) return null;
    const r = m.rise(f, at, out);
    if (r.a <= 0.001) return null;
    return rect(m.DESK.x, m.DESK.y + r.dy, m.DESK.x + m.DESK.w, m.DESK.y + m.DESK.h + r.dy);
  };
  const phoneOn = (f) => f >= TL.phoneIn - 1 && f < TL.outM + 16;
  /** A point on the phone's screen (its own pixels) in the frame, at frame f. */
  const scr = (f, x, y) => {
    const p = m.onScreen(m.PH_X, m.phoneY(f), PS, {x, y});
    return [p.x, p.y];
  };
  const shown = (f, spans) => Math.max(...spans.map(([a, b]) => m.ease(f, a, 6, m.EASE.enter) * (1 - m.ease(f, b, 6, m.EASE.exit))));
  return {
    // O, P, E: the bar growing out of the tile, stepping down, gathering into its button (barGeo): its body while it
    // shows, its button always
    bar: (f) => {
      const g = m.barGeo(f);
      if (!g) return null;
      const b = g.btn;
      const pts = b.a > 0.001 ? rect(b.cx - b.d / 2, b.cy - b.d / 2, b.cx + b.d / 2, b.cy + b.d / 2) : [];
      if (g.a > 0.01 && g.w > 0) pts.push(...rect(g.x, g.cy - g.h / 2, g.x + g.w, g.cy + g.h / 2));
      return pts.length ? pts : null;
    },
    // O, P: the asks rise out of the bar into their bubbles
    flight1: (f) => flight(f, TL.lift1, T.ask1.full, m.BAR.y0),
    flight2: (f) => flight(f, TL.lift2, T.ask2, m.BAR.y1),
    // O, P: Diablo's answer and the reminder's card open out of the dots
    reply1: (f) => opening(f, TL.reply1, 14, m.bubbleW(T9.reply1), m.BUB.h),
    agent: (f) => opening(f, TL.agentIn, 16, m.AGENT9.w, m.AGENT9.h),
    // T, E: the button grows into the bull's tile
    tileT: (f) => tile(f, TL.tile, m.BAR.y1, LT),
    tileE: (f) => tile(f, TL.tileE, m.BAR.y0, LE),
    // T, E: the wordmark written in from its left edge (title9.tsx Wordmark): the edge of what is written
    wordT: (f) => {
      if (!within(f, TL.word, TL.word + 16)) return null;
      const e = m.ease(m.ease(f, TL.word, 16, m.EASE.linear), 0, 1, m.EASE.enter);
      return [[LT.wordX + m.lerp(-24, 0, e) + e * LT.wordW, m.TITLE_CY]];
    },
    wordE: (f) => {
      if (!within(f, TL.wordE, TL.wordE + 16)) return null;
      const e = m.ease(m.ease(f, TL.wordE, 16, m.EASE.linear), 0, 1, m.EASE.enter);
      return [[LE.wordX + m.lerp(-24, 0, e) + e * LE.wordW, m.END_CY]];
    },
    // N, P: the browser windows rise in and sink away
    browserN: (f) => browser(f, TL.browserN, TL.outN),
    browserP: (f) => browser(f, TL.browserP, TL.outP),
    // N: the clock's hours roll in their window (Clock9): the hour going and the hour coming
    clock: (f) => {
      const i = TL.hours.filter((h) => Math.round(f) >= h).length;
      if (i === 0) return null;
      const h = TL.hours[i - 1];
      if (!within(f, h, h + 5)) return null;
      const roll = m.ease(f, h, 5, m.EASE.enter);
      const y = 640 - 32;
      const x = m.ST.leftX + 30 + 52 + 20;
      return [
        [x, y - 64 * roll],
        [x, y + 64 * (1 - roll)],
      ];
    },
    // M: the morning card moves over for the phone; the phone rises in, the camera follows the work down its screen,
    // it sinks away
    card: (f) => (within(f, TL.phoneIn, TL.phoneIn + 22) ? rect(m.cardX(f), m.CARD.y, m.cardX(f) + m.CARD8.w * m.CARD.s, m.CARD.y + m.CARD8.h1 * m.CARD.s) : null),
    phone: (f) => (phoneOn(f) ? rect(m.PH_X, m.phoneY(f), m.PH_X + PH_W, m.phoneY(f) + PH_H) : null),
    // M: inside the apps: the transfer pushed in from the right, the apps switching, the tracking sheet coming up
    bankPush: (f) => {
      if (!within(f, TL.bank.tileAt + 3, TL.bank.tileAt + 13)) return null;
      const x = (1 - m.ease(f, TL.bank.tileAt + 3, 10, m.EASE.camera)) * m.PHONE.w;
      return [scr(f, x, 0), scr(f, x, m.PHONE.h)];
    },
    switches: (f) => {
      const pts = [];
      for (const [from, to] of [
        [-1, TL.toIgm],
        [TL.toIgm + 2, TL.toWolt],
        [TL.toWolt + 2, Infinity],
      ]) {
        const busy = (from >= 0 && within(f, from, from + 10)) || within(f, to, to + 8);
        if (!busy) continue;
        const l = m.appLook(f, from, to);
        if (l.a <= 0.02) continue;
        const cx = m.PHONE.w / 2;
        const cy = m.PHONE.h / 2;
        pts.push(scr(f, cx - cx * l.s, cy - cy * l.s), scr(f, cx + cx * l.s, cy + cy * l.s));
      }
      return pts.length ? pts : null;
    },
    woltUp: (f) => {
      if (!within(f, TL.wolt.doneAt, TL.wolt.doneAt + 12)) return null;
      const y = (1 - m.ease(f, TL.wolt.doneAt, 12, m.EASE.camera)) * m.PHONE.h;
      return [scr(f, 0, y), scr(f, m.PHONE.w, y)];
    },
    // N, P: Diablo's cursor, while it is on screen (it is small and fast: flow loses it); it drifts with its window
    cursor: (f) => {
      if (shown(f, m.SHOWN_DESK) <= 0.05) return null;
      const c = m.cursorAt(f, m.WAYS_DESK);
      const d = f < TL.cardIn ? m.rise(f, TL.browserN, TL.outN).drift : m.rise(f, TL.browserP, TL.outP).drift;
      return [[c.x, c.y + d]];
    },
    // M: Diablo's touch on the phone
    touch: (f) => {
      if (!phoneOn(f) || shown(f, m.SHOWN_PHONE) <= 0.05) return null;
      const c = m.cursorAt(f, m.WAYS_PHONE);
      return [scr(f, c.x, c.y)];
    },
  };
};

const onFrame = ([x, y]) => x >= -100 && x <= m.W + 100 && y >= -100 && y <= m.H + 100;

/** speed[f]: the furthest any moving point travels from frame f to f + 1 (px at 1920 × 1080), and which move it is. */
const speeds = (T, T9, TL) => {
  const mv = moves(T, T9, TL);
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
        if (!onFrame(a[i]) && !onFrame(b[i])) continue;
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
  const T = m.COPY_9[lang];
  const T8 = m.COPY8_9[lang];
  const T9 = m.COPY9[lang];
  const TL = m.TL;
  const LT = m.lockupGeo(T.word, m.TITLE_CY);
  const LE = m.lockupGeo(T.word, m.END_CY);
  const stW = (lines, maxW) => {
    const px = m.statementPx(lines, m.ST.px, maxW);
    return Math.max(...lines.map((l) => m.serifW(l, px, 400, -0.02)));
  };
  const actW = m.serifW(T.ping.act, 28, 400) + 56;
  const bubbleLeft = m.COL.x + m.AVATAR + m.AV_GAP;
  const deskDrift = (f) => (f < TL.cardIn ? m.rise(f, TL.browserN, TL.outN).drift : m.rise(f, TL.browserP, TL.outP).drift);
  const {speed, by} = speeds(T, T9, TL);
  const cues = {
    lang,
    fps: m.FPS,
    bpm: m.BPM,
    beat: m.BEAT,
    downbeat: 0, // the grid starts on frame 0; the music's first downbeat is frame 180 (bar 4)
    duration: m.DURATION,
    scenes: m.SCENES,
    tl: TL,
    text: {
      ask1: {text: T.ask1.full, frames: typedEven(T.ask1.full, TL.type1)},
      ask2: {text: T.ask2, frames: typedEven(T.ask2, TL.type2)},
      // the inbox's answers, one a turn (Inbox: a rounded share of the answer)
      inbox: TL.turns.map((t) => ({row: t.row, text: T8.inbox.threads[t.row].reply, frames: typedRound(T8.inbox.threads[t.row].reply, t.type)})),
      igm: {text: T8.igm.reply, frames: typedRoundFirst(T8.igm.reply, TL.igm.type)},
      wa: {text: T8.wa.reminder, frames: typedRound(T8.wa.reminder, TL.wa.type)},
      amount: {text: T8.bank.value, frames: typedBank(T8.bank.value, TL.bank.amountAt, 2, 3)},
      note: {text: T8.bank.note, frames: typedBank(T8.bank.note, TL.bank.noteAt, 1, 2)},
    },
    // the frames each word of the statements and of the line under the name comes in
    words: {
      n: wordFrames(T9.st.n, TL.stN),
      m: wordFrames(T9.st.m, TL.stM),
      p: wordFrames(T9.st.p, TL.stP),
      taglineT: wordFrames([T.tagline], TL.tagline),
      taglineE: wordFrames([T.tagline], TL.taglineE),
    },
    // Diablo's clicks on the computer (each while its cursor is on screen; it drifts with its window) and its taps on
    // the phone, with where they land in the frame
    clicks: m.WAYS_DESK.filter((w) => w.click).map((w) => ({at: w.at, x: r1(w.x), y: r1(w.y + deskDrift(w.at))})),
    taps: m.WAYS_PHONE.filter((w) => w.click).map((w) => {
      const p = m.onScreen(m.PH_X, m.phoneY(w.at), PS, w);
      return {at: w.at, x: r1(p.x), y: r1(p.y)};
    }),
    // Screen x (px) of what makes each sound (the frame is 1920 wide; 960 is the centre).
    layout: {
      width: m.W,
      tile0: 960,
      send: m.BTN_X,
      typeX: m.TEXT_X,
      typeStep: r1(m.serifW(T.ask1.full, m.BAR.px, 400, -0.01) / Math.max(1, chars(T.ask1.full).length)),
      bubble: r1(m.COL_R - m.bubbleW(T.ask1.full) / 2),
      bubble2: r1(m.COL_R - m.bubbleW(T.ask2) / 2),
      reply: r1(bubbleLeft + m.bubbleW(T9.reply1) / 2),
      agent: r1(bubbleLeft + m.AGENT9.w / 2),
      lockTile: r1(LT.tileCx),
      lockWord: r1(LT.wordX + LT.wordW / 2),
      endTile: r1(LE.tileCx),
      endWord: r1(LE.wordX + LE.wordW / 2),
      stN: r1(m.ST.leftX + stW(T9.st.n, m.ST.leftW) / 2),
      stM: r1(m.ST.rightX + stW(T9.st.m, m.ST.rightW) / 2),
      stP: r1(m.ST.leftX + stW(T9.st.p, m.ST.leftW) / 2),
      desk: m.DESK.x + m.DESK.w / 2,
      inboxField: r1(m.SX + m.INBOX.listW + m.INBOX.railW + 40),
      inboxSend: r1(m.SX + m.INBOX.send.x),
      rows: r1(m.SX + 236),
      clock: m.ST.leftX + 156,
      card: r1(m.CARD.x0 + (m.CARD8.w * m.CARD.s) / 2),
      cardAside: r1(m.CARD.x1 + (m.CARD8.w * m.CARD.s) / 2),
      act: r1(m.cardX(TL.tap) + m.CARD.s * (m.CARD8.w - 28 - actW / 2)),
      steps: r1(m.CARD.x1 + m.CARD.s * (m.CARD8.w - 28 - 15)),
      phone: m.PHONE9.cx,
      waField: r1(m.SX + m.WA.field.x),
      waSend: r1(m.SX + m.WA.send.x),
      mom: r1(m.SX + m.WA.railW + m.WA.listW + 120),
    },
    // The analytic speed of the moves flow cannot follow, px per frame from each frame to the next (motion_blur.py
    // takes the faster of a frame's two neighbours as its floor), and which move set it.
    motion: {speed, by},
  };
  const out = path.resolve(root, '..', 'build', `cues9.${lang}.json`);
  fs.mkdirSync(path.dirname(out), {recursive: true});
  fs.writeFileSync(out, JSON.stringify(cues, null, 1));
  const top = speed
    .map((v, f) => [v, f])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 14)
    .map(([v, f]) => `${f} ${v} (${by[f]})`);
  console.log(out, '\n  fastest:', top.join(', '));
}

// Where things happen on screen, in frames of the whole film for one hook. The sound mix (scripts/make_audio.py)
// lands its foley and music turns on these. Each time mirrors the shot that draws it (shots/Home.tsx,
// shots/Beach.tsx, ui/Screens.tsx); keep them in step when a shot's timing changes.
import {BODY, LINES, hookBeats, hookDur, lineIn, wordAt, type BeatT} from './timeline';
import type {Hook} from './config';
import {boulevardCut, jobsTimes, mumsTurn, notTrashTimes, pay3Hit, shadesHit, sneakCut, vtTimes} from './shots/times';

export type Cue = {t: number; kind: string; beat: string};

const lineEnd = (b: BeatT, id: string) => lineIn(b, id).at + LINES[id].dur;
const body = (shot: string) => BODY.beats.find((b) => b.shot === shot)!;

/** Footfalls of a stride with phase f / k (shots/act.ts): the legs are at full reach at f = k(π/2 + nπ). */
const falls = (k: number, from: number, to: number) => {
  const out: number[] = [];
  for (let n = 0; ; n++) {
    const f = k * (Math.PI / 2 + n * Math.PI);
    if (f > to) break;
    if (f >= from) out.push(f);
  }
  return out;
};

export const beats = (h: Hook) => [
  ...hookBeats(h).map((b) => ({shot: b.shot, start: b.start, dur: b.dur, lines: b.lines})),
  ...BODY.beats.map((b) => ({shot: b.shot, start: hookDur(h) + b.start, dur: b.dur, lines: b.lines})),
];

export const cues = (h: Hook): Cue[] => {
  const out: Cue[] = [];
  const H = hookDur(h);
  // A motion that starts before its shot's first frame is already under way at the cut: its sound starts on the cut.
  const on = (beat: string, base: number) => (t: number, kind: string) => out.push({t: Math.round((base + Math.max(0, t)) * 100) / 100, kind, beat});

  // ── hooks ──
  const hb = hookBeats(h)[0];
  const hk = on(hb.shot, 0);
  if (h === 'A') {
    const close = wordAt(hb, 'hA', 2); // HookA: the door swings shut over close-6…close+8; he is gone by close-4
    for (const f of falls(3.2, 0, close - 4)) hk(f, 'tiptoe');
    hk(close - 6, 'doorSwing');
    hk(close + 8, 'doorShut');
  } else if (h === 'C') {
    hk(wordAt(hb, 'hC', 1) - 4, 'reach'); // HookC: her hand comes up towards us on "your"
  }

  // ── sneak: clock close-up, then the wide where he tiptoes out ──
  {
    const b = body('sneak');
    const p = on('sneak', H + b.start);
    const cut = sneakCut(b);
    const E = lineEnd(b, 'm1');
    p(cut, 'cutWide');
    for (const f of falls(3.4, cut - 4, E + 2)) p(f, 'tiptoe');
    p(E - 26, 'doorOpen');
    p(E + 1, 'doorSwing');
    p(E + 8, 'doorShut');
  }
  // ── shades: the spy coat, the glasses snap down ──
  {
    const b = body('shades');
    const p = on('shades', H + b.start);
    const fw = shadesHit(b) - 8;
    p(0, 'coat');
    p(fw, 'glassesDown');
    p(fw + 8, 'glassesClick');
  }
  // ── the beach ──
  {
    const b = body('boulevard');
    const p = on('boulevard', H + b.start);
    p(0, 'beach');
    p(boulevardCut(b), 'gust'); // the cut to her shivering behind the post, "In December."
  }
  {
    const b = body('pickup');
    const p = on('pickup', H + b.start);
    const p0 = wordAt(b, 'm4', 3) - 6;
    const trash = wordAt(b, 'm4', 5);
    p(p0, 'bend');
    p(p0 + 12, 'bottleGrab');
    p(trash - 2, 'bottleLift');
  }
  {
    const b = body('spotted');
    const p = on('spotted', H + b.start);
    p(lineIn(b, 's1').at - 8, 'turn'); // he turns and sees her: the music stops dead here
  }
  {
    const b = body('pay1');
    on('pay1', H + b.start)(lineIn(b, 'm5').at - 6, 'paperDown');
  }
  {
    const b = body('pay2');
    on('pay2', H + b.start)(lineIn(b, 's2').at - 2, 'shrug');
  }
  {
    const b = body('pay3');
    on('pay3', H + b.start)(pay3Hit(b) - 2, 'glassesSlide');
  }
  {
    const b = body('jobs');
    const p = on('jobs', H + b.start);
    const T = jobsTimes(b);
    p(T.raise, 'phoneUp');
    p(T.open, 'cardOpen');
    T.ins.forEach((f) => p(f, 'cardIn'));
    [0, 1, 2].forEach((i) => p(T.stamp + i * 3, 'stamp'));
    p(T.close, 'cardClose');
  }
  {
    const b = body('notTrash');
    const p = on('notTrash', H + b.start);
    const T = notTrashTimes(b);
    p(T.raise, 'bagUp');
    p(T.open, 'cardOpen');
    p(T.add - 6, 'strike');
    p(T.add, 'cardIn');
    p(T.close, 'cardClose');
  }
  {
    const b = body('where');
    const p = on('where', H + b.start);
    const L = lineIn(b, 'm7');
    p(L.at - 12, 'reach');
    p(L.at - 10, 'glassesUp');
  }
  {
    const b = body('vt');
    const p = on('vt', H + b.start);
    const T = vtTimes(b);
    p(T.raise, 'phoneUp');
    p(T.open, 'cardOpen');
    p(T.rise, 'listRise');
    p(T.scroll[0], 'scroll');
    p(T.close, 'cardClose');
  }
  {
    const b = body('mums');
    const p = on('mums', H + b.start);
    p(wordAt(b, 'm8', 1) - 6, 'look');
    p(mumsTurn(b), 'grin');
  }
  {
    const b = body('end');
    const p = on('end', H + b.start);
    p(0, 'logo');
    p(14, 'pill');
  }
  return out.sort((a, b) => a.t - b.t);
};

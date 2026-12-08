// Shots 5–7, beside the system (which the camera has moved left): the tests replay on a card and land on 40/40, the
// Go live tap (the button becomes the Live pill and docks under the system), the first live conversation, and the
// second sentence that changes the system. Plus the measuring sweep and, under the curve, the proof's chip.
// These sit in page space, under the shot camera (the tap punch and the dive move them too), outside the world camera.
import React from 'react';
import {BEAT, TEST_COUNT, TESTS, TEXT, TL, testFrame} from './config';
import {BAR, BAR2, CHAT, GO_LIVE, LIVE_PILL, TESTS_PANEL, VERSION} from './layout';
import {C, CARD, FONT, TYPE, rgba} from './theme';
import {Glass} from './Glass';
import {Glyph} from './Glyph';
import {Caret, MonoChip} from './ui';
import {D, EASE, clamp01, crit, ease, inOut, lerp} from './motion';

const count = (frames: number[], f: number) => {
  let n = 0;
  while (n < frames.length && frames[n] <= f) n++;
  return n;
};

// Baselines with line height 1 (Newsreader 0.735 em under the top, Geist Mono 0.855 em).
const serifTop = (base: number, size: number) => base - 0.735 * size;
const monoTop = (base: number, size: number) => base - 0.855 * size;

/** One measuring sweep across the system: a maroon line with a pink tail. */
export const Sweep: React.FC<{f: number}> = ({f}) => {
  const p = ease(f, TL.sweep, 34, EASE.camera);
  if (f < TL.sweep || p >= 1) return null;
  const x = lerp(468, 1058, p);
  const o = Math.sin(p * Math.PI);
  return (
    <div style={{position: 'absolute', left: x - 90, top: 92, width: 92, height: 406, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${rgba(C.pink, 0)} 0%, ${rgba(C.pink, 0.55)} 100%)`}} />
      <div style={{position: 'absolute', right: 0, top: 0, width: 2.5, height: '100%', background: C.maroon}} />
    </div>
  );
};

/** The explainer's card entering: up and in, its pink shadow growing under it; leaving: out to the right. */
const cardIn = (a: number, out: number): React.CSSProperties => ({
  ...CARD,
  boxShadow: `${10 * a}px ${10 * a}px 0 0 ${C.pink}`,
  opacity: clamp01(a * 1.6) * (1 - out),
  transform: `translate(${out * 40}px, ${(1 - a) * 24}px)`,
});

const CheckCell: React.FC<{p: number}> = ({p}) => (
  <div style={{position: 'relative', width: 28, height: 28, flex: 'none'}}>
    <div style={{position: 'absolute', inset: 0, border: `2px solid ${C.maroon}`, boxSizing: 'border-box'}} />
    <div style={{position: 'absolute', inset: 0, background: C.maroon, opacity: p, transform: `scale(${0.6 + 0.4 * p})`}} />
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p}}>
      <Glyph name="check" size={20} color={C.cream} stroke={2.6} />
    </div>
  </div>
);

export const TestsPanel: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.testsIn, D.enter);
  const out = ease(f, TL.testsOut, D.exit, EASE.exit);
  if (a * (1 - out) <= 0.001) return null;
  // whole frames only: every instant of a motion-blurred frame shows the same count, never two counts blended
  const passed = count(Array.from({length: TEST_COUNT}, (_, i) => testFrame(i)), Math.round(f));
  const landed = crit(f, TL.landed, 12);
  const ROWH = 54;
  const VISIBLE = 4;
  const TOP = 76;
  const shown = TESTS.map((_, r) => testFrame(r * 5));
  const nShown = count(shown, f);
  const scroll = TESTS.reduce((acc, _, r) => acc + (r >= VISIBLE ? crit(f, shown[r], 10) : 0), 0);
  return (
    <div style={{position: 'absolute', left: TESTS_PANEL.x, top: TESTS_PANEL.y, width: TESTS_PANEL.w, height: TESTS_PANEL.h, ...cardIn(a, out)}}>
      <div style={{position: 'absolute', left: 21, top: 25.2, ...TYPE.label}}>{TEXT.testsTitle}</div>
      <div style={{position: 'absolute', right: 21, top: monoTop(50.4, 20), ...TYPE.small, color: C.muted}}>{TEXT.replayed}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: TOP, height: ROWH * VISIBLE, overflow: 'hidden'}}>
        {TESTS.map((t, r) => {
          if (r >= nShown) return null;
          const rin = ease(f + 1, shown[r], 10);
          const ok = crit(f, shown[r] + 6, 10);
          return (
            <div
              key={r}
              style={{
                position: 'absolute',
                left: 21,
                right: 21,
                top: r * ROWH - scroll * ROWH,
                height: ROWH,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                opacity: clamp01(rin * 2),
                transform: `translateY(${(1 - rin) * 24}px)`,
              }}
            >
              <CheckCell p={ok} />
              <div style={{fontFamily: FONT.serif, fontWeight: 500, fontSize: 24, lineHeight: 1, color: C.maroon, whiteSpace: 'nowrap', flex: 1, transform: 'translateY(1px)'}}>{t.q}</div>
              <div style={{...TYPE.small, fontSize: 16, color: C.muted}}>{t.a}</div>
            </div>
          );
        })}
      </div>
      {/* the count: N/40, then "tests passed" once all 40 have */}
      <div style={{position: 'absolute', left: 21, top: serifTop(393, 72), fontFamily: FONT.serif, fontWeight: 500, fontSize: 72, lineHeight: 1, color: C.maroon, fontVariantNumeric: 'tabular-nums lining-nums', whiteSpace: 'nowrap'}}>
        {passed}/{TEST_COUNT}
      </div>
      <div style={{position: 'absolute', left: 240, top: monoTop(393, 22), ...TYPE.label, fontSize: 22, opacity: 0.35 + 0.65 * landed}}>{TEXT.passed}</div>
    </div>
  );
};

/** Under the curve, as the explainer notes its method: what the tests are. */
export const ProofChip: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.testsIn + 8, D.enter);
  const out = ease(f, TL.testsOut, D.exit, EASE.exit);
  const o = clamp01(a * 1.6) * (1 - out);
  if (o <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 500, top: 700, opacity: o, transform: `translateY(${(1 - a) * 16}px)`}}>
      <MonoChip text={TEXT.proof} h={52} size={26} />
    </div>
  );
};

/** Go live: a maroon glass button, one tap, then it becomes the Live pill, docks under the system, and its light beats
 *  with the music. In shot 8 the camera dives into this pill: its label goes, the glass flattens, and its maroon becomes
 *  the end card. */
export const GoLive: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.goLiveIn, D.enter);
  if (a <= 0.001) return null;
  const press = Math.max(0, 1 - Math.abs(f - (TL.tap - 1)) / 4);
  // button → pill: it drops first, then glides left along the curve to its place under the system
  const my = crit(f, TL.tap + 4, 12);
  const mx = crit(f, TL.tap + 6, 20);
  const ms = crit(f, TL.tap + 4, 14);
  const cx = lerp(GO_LIVE.x + GO_LIVE.w / 2, LIVE_PILL.x + LIVE_PILL.w / 2, mx);
  const cy = lerp(GO_LIVE.y + GO_LIVE.h / 2, LIVE_PILL.y + LIVE_PILL.h / 2, my);
  const w = lerp(GO_LIVE.w, LIVE_PILL.w, ms);
  const h = lerp(GO_LIVE.h, LIVE_PILL.h, ms);
  // the light: one soft beat on every beat of the music (15 frames), from the tap
  const k = f - TL.tap;
  const beat = k > 0 ? Math.exp(-(((k % BEAT) + BEAT) % BEAT) / 3.5) : 0;
  const label = 1 - ease(f, TL.liveLabelOut, 10, EASE.exit);
  const flat = ease(f, TL.liveLabelOut, 16, EASE.camera);
  return (
    <Glass
      x={cx - w / 2}
      y={cy - h / 2}
      w={w}
      h={h}
      r={h / 2}
      kind="maroon"
      opacity={clamp01(a * 1.6)}
      flat={flat}
      transform={`translateY(${(1 - a) * 26}px) scale(${(1.08 - 0.08 * a) * (1 - 0.05 * press)})`}
    >
      <div style={{position: 'absolute', inset: 0, ...TYPE.label, fontSize: 30, lineHeight: `${h}px`, textAlign: 'center', color: C.cream, opacity: 1 - clamp01(ms * 2.5)}}>{TEXT.goLive}</div>
      {label > 0.001 ? (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: clamp01(ms * 2 - 1) * label}}>
          <div style={{width: 10, height: 10, background: C.cream, opacity: 0.62 + 0.38 * beat, transform: `scale(${1 + 0.25 * beat})`}} />
          <div style={{...TYPE.label, fontSize: 24, lineHeight: `${h}px`, color: C.cream}}>{TEXT.isLive}</div>
        </div>
      ) : null}
    </Glass>
  );
};

export const Chat: React.FC<{f: number}> = ({f}) => {
  const a = crit(f, TL.chatIn, 18);
  const out = ease(f, TL.chatOut, D.exit, EASE.exit);
  if (a * (1 - out) <= 0.001) return null;
  const u = crit(f, TL.msgUser, 10);
  const dots = inOut(f, TL.dots, 4, TL.msgAgent - 3, 3);
  const r = crit(f, TL.msgAgent, 10);
  const bubble: React.CSSProperties = {fontFamily: FONT.serif, fontWeight: 500, fontSize: 28, lineHeight: 1.2, whiteSpace: 'nowrap', padding: '14px 18px 15px'};
  return (
    <div style={{position: 'absolute', left: CHAT.x, top: CHAT.y, width: CHAT.w, height: CHAT.h, ...cardIn(a, out)}}>
      <div style={{position: 'absolute', left: 21, top: 25.2, ...TYPE.label}}>{TEXT.chatTitle}</div>
      <div style={{position: 'absolute', right: 21, top: monoTop(50.4, 20), ...TYPE.small, color: C.muted}}>{TEXT.chatChannel}</div>
      {u > 0.001 ? (
        <div style={{position: 'absolute', left: 21, top: 84, ...bubble, color: C.maroon, background: C.field, border: `2px solid ${C.maroon}`, opacity: clamp01(u * 1.4), transform: `scale(${0.92 + 0.08 * u})`, transformOrigin: '0% 100%'}}>
          {TEXT.chatUser}
        </div>
      ) : null}
      {dots > 0.001 ? (
        <div style={{position: 'absolute', right: 21, top: 226, height: 48, padding: '0 18px', border: `2px solid ${C.maroon}`, display: 'flex', alignItems: 'center', gap: 8, opacity: dots}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{width: 9, height: 9, background: C.maroon, opacity: 0.3 + 0.7 * Math.max(0, Math.sin(((f - TL.dots) / 12 - k / 3) * Math.PI * 2))}} />
          ))}
        </div>
      ) : null}
      {r > 0.001 ? (
        <div style={{position: 'absolute', right: 21, top: 192, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: clamp01(r * 1.4)}}>
          <div style={{...TYPE.small, fontSize: 18, color: C.muted}}>{TEXT.chatAgentName}</div>
          <div style={{...bubble, color: C.cream, background: C.maroon, transform: `scale(${0.92 + 0.08 * r})`, transformOrigin: '100% 100%'}}>{TEXT.chatAgent}</div>
        </div>
      ) : null}
    </div>
  );
};

/** Shot 7: the second sentence is typed into a glass bar and sent; the bar becomes the version chip, which leaves to
 *  the right (as the cards do) when the dive clears the page for the Live pill. */
export const Bar2: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.bar2In, D.enter);
  const out = ease(f, TL.clearVersion, D.exit, EASE.exit);
  if (a <= 0.001 || out >= 0.999) return null;
  const n = count(TL.prompt2, f);
  const typing = f >= TL.prompt2[0] && f <= TL.prompt2[TL.prompt2.length - 1] + 1;
  const press = Math.max(0, 1 - Math.abs(f - (TL.send2 - 2)) / 4);
  const m = crit(f, TL.version, 16); // bar → version chip
  const x = lerp(BAR2.x, VERSION.x, m);
  const y = lerp(BAR2.y, VERSION.y, m);
  const w = lerp(BAR2.w, VERSION.w, m);
  const h = lerp(BAR2.h, VERSION.h, m);
  const textTop = (BAR2.h - 38) / 2;
  return (
    <Glass x={x} y={y} w={w} h={h} r={h / 2} kind="card" opacity={clamp01(a * 1.6) * (1 - out)} transform={`translateX(${(1 - a) * 90 + out * 40}px) scale(${1 - 0.02 * press})`}>
      <div style={{position: 'absolute', left: BAR2.padL, top: textTop, ...TYPE.prompt, fontSize: BAR2.size, lineHeight: '38px', whiteSpace: 'pre', opacity: 1 - clamp01(m * 2.2)}}>
        {TEXT.prompt2.slice(0, n)}
        {m < 0.05 && f >= TL.bar2In + 6 ? <Caret f={f} solid={typing} height={32} /> : null}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 16,
          top: (BAR2.h - BAR.send) / 2,
          width: BAR.send,
          height: BAR.send,
          borderRadius: BAR.send / 2,
          background: n > 0 ? C.maroon : rgba(C.maroon, 0.1),
          opacity: 1 - clamp01(m * 2.2),
          transform: `scale(${1 - 0.1 * press})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name="send" size={28} color={n > 0 ? C.cream : rgba(C.maroon, 0.35)} stroke={2.2} />
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: clamp01(m * 2 - 1)}}>
        <Glyph name="check" size={22} stroke={2.4} />
        <span style={{...TYPE.small, lineHeight: `${h}px`}}>{TEXT.version}</span>
      </div>
    </Glass>
  );
};

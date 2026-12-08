// Shots 5–7, right side of the frame: the tests replay and land on 40/40, the Go live tap, the first live
// conversation, and the second sentence that changes the system. Plus the measuring sweep, the rings, and the
// corner truth labels. These sit in screen space, under the shot camera (the tap punch and the dive move them too).
import React from 'react';
import {BEAT, TEST_COUNT, TESTS, TEXT, TL, testFrame} from './config';
import {BAR, BAR2, CHAT, GO_LIVE, LIVE_PILL, TAGS, TESTS_PANEL, VERSION} from './layout';
import {C, FONT, TYPE} from './theme';
import {Glass, paperShadow} from './Glass';
import {Glyph} from './Glyph';
import {Caret, Tag} from './ui';
import {Cam} from './camera';
import {D, EASE, clamp01, crit, ease, inOut, lerp} from './motion';

const count = (frames: number[], f: number) => {
  let n = 0;
  while (n < frames.length && frames[n] <= f) n++;
  return n;
};

/** One measuring sweep across the system (ink, 82 px tail). */
export const Sweep: React.FC<{f: number}> = ({f}) => {
  const p = ease(f, TL.sweep, 34, EASE.camera);
  if (f < TL.sweep || p >= 1) return null;
  const x = lerp(90, 1090, p);
  const o = Math.sin(p * Math.PI);
  return (
    <div style={{position: 'absolute', left: x - 82, top: 300, width: 84, height: 600, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(12,10,9,0) 0%, rgba(12,10,9,0.07) 100%)'}} />
      <div style={{position: 'absolute', right: 0, top: 0, width: 2, height: '100%', background: 'rgba(12,10,9,0.55)'}} />
    </div>
  );
};

const Check: React.FC<{p: number; size?: number}> = ({p, size = 28}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: `rgba(12,10,9,${0.06 * p})`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: p,
      transform: `scale(${0.6 + 0.4 * p})`,
      flex: 'none',
    }}
  >
    <Glyph name="check" size={size * 0.64} stroke={2.2} />
  </div>
);

export const TestsPanel: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.testsIn, D.enter);
  const out = ease(f, TL.testsOut, D.exit, EASE.exit);
  const o = a * (1 - out);
  if (o <= 0.001) return null;
  const passed = count(Array.from({length: TEST_COUNT}, (_, i) => testFrame(i)), f);
  const landed = ease(f, TL.landed, 10);
  const ROWH = 74;
  const VISIBLE = 6;
  const shown = TESTS.map((_, r) => testFrame(r * 5));
  const nShown = count(shown, f);
  const scroll = TESTS.reduce((acc, _, r) => acc + (r >= VISIBLE ? crit(f, shown[r], 10) : 0), 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: TESTS_PANEL.x,
        top: TESTS_PANEL.y,
        width: TESTS_PANEL.w,
        height: TESTS_PANEL.h,
        borderRadius: 28,
        background: C.surface,
        boxShadow: paperShadow(0.4),
        opacity: clamp01(a * 1.6) * (1 - out),
        transform: `translate(${(1 - a) * 70 + out * 40}px, 0px)`,
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', left: 36, top: 32, ...TYPE.ui, fontWeight: 600, fontSize: 30, lineHeight: 1}}>{TEXT.testsTitle}</div>
      <div style={{position: 'absolute', left: 36, right: 36, top: 86, height: 1, background: 'rgba(12,10,9,0.08)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 96, height: ROWH * VISIBLE, overflow: 'hidden'}}>
        {TESTS.map((t, r) => {
          if (r >= nShown) return null;
          const rin = ease(f + 1, shown[r], 10);
          const ok = crit(f, shown[r] + 6, 10);
          return (
            <div
              key={r}
              style={{
                position: 'absolute',
                left: 36,
                right: 36,
                top: r * ROWH - scroll * ROWH,
                height: ROWH,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                opacity: clamp01(rin * 2),
                transform: `translateY(${(1 - rin) * 30}px)`,
                borderBottom: '1px solid rgba(12,10,9,0.05)',
              }}
            >
              <Check p={ok} />
              <div style={{...TYPE.ui, fontSize: 27, lineHeight: 1, whiteSpace: 'nowrap', flex: 1}}>“{t.q}”</div>
              <div style={{...TYPE.small, fontSize: 22, whiteSpace: 'nowrap'}}>{t.a}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 36, right: 36, top: 568, height: 1, background: 'rgba(12,10,9,0.08)'}} />
      <div style={{position: 'absolute', left: 36, top: 596, display: 'flex', alignItems: 'baseline', gap: 18}}>
        <div style={{fontFamily: FONT.display, fontWeight: 500, fontSize: 88, lineHeight: 1, color: C.maroon, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em'}}>
          {passed}/{TEST_COUNT}
        </div>
        <div style={{...TYPE.ui, fontSize: 30, lineHeight: 1, color: landed > 0.5 ? C.ink : C.body}}>{TEXT.passed}</div>
      </div>
    </div>
  );
};

/** Go live: a maroon glass button, one tap, then it becomes the "Live" status pill, whose light beats with the music.
 *  In shot 8 the camera dives into this pill: its label goes, the glass flattens, and its maroon becomes the end card. */
export const GoLive: React.FC<{f: number}> = ({f}) => {
  const a = ease(f, TL.goLiveIn, D.enter);
  if (a <= 0.001) return null;
  const press = Math.max(0, 1 - Math.abs(f - (TL.tap - 1)) / 4);
  const m = crit(f, TL.tap + 4, 16); // button → pill
  const x = lerp(GO_LIVE.x, LIVE_PILL.x, m);
  const y = lerp(GO_LIVE.y, LIVE_PILL.y, m);
  const w = lerp(GO_LIVE.w, LIVE_PILL.w, m);
  const h = lerp(GO_LIVE.h, LIVE_PILL.h, m);
  // the light: one soft beat on every beat of the music (15 frames), from the tap
  const k = f - TL.tap;
  const beat = k > 0 ? Math.exp(-(((k % BEAT) + BEAT) % BEAT) / 3.5) : 0;
  const label = 1 - ease(f, TL.liveLabelOut, 10, EASE.exit);
  const flat = ease(f, TL.liveLabelOut, 16, EASE.camera);
  return (
    <Glass
      x={x}
      y={y}
      w={w}
      h={h}
      r={h / 2}
      kind="maroon"
      opacity={clamp01(a * 1.6)}
      flat={flat}
      transform={`translateY(${(1 - a) * 26}px) scale(${(1.08 - 0.08 * a) * (1 - 0.05 * press)})`}
    >
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.ui, fontWeight: 500, fontSize: 36, color: C.cream, opacity: 1 - clamp01(m * 2)}}>
        {TEXT.goLive}
      </div>
      {label > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            fontFamily: FONT.ui,
            fontWeight: 500,
            fontSize: 28,
            color: C.cream,
            opacity: clamp01(m * 2 - 1) * label,
          }}
        >
          <div style={{width: 12, height: 12, borderRadius: 6, background: C.cream, opacity: 0.62 + 0.38 * beat, transform: `scale(${1 + 0.22 * beat})`}} />
          {TEXT.isLive}
        </div>
      ) : null}
    </Glass>
  );
};

export const Chat: React.FC<{f: number}> = ({f}) => {
  const a = crit(f, TL.chatIn, 18);
  const out = ease(f, TL.chatOut, 10, EASE.exit);
  const o = a * (1 - out);
  if (o <= 0.001) return null;
  const u = crit(f, TL.msgUser, 10);
  const dots = inOut(f, TL.dots, 4, TL.msgAgent - 3, 3);
  const r = crit(f, TL.msgAgent, 10);
  return (
    <div
      style={{
        position: 'absolute',
        left: CHAT.x,
        top: CHAT.y,
        width: CHAT.w,
        height: CHAT.h,
        borderRadius: 30,
        background: C.surface,
        boxShadow: paperShadow(0.4),
        opacity: o,
        transform: `translate(${out * 30}px, ${(1 - a) * 30}px)`,
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 96, display: 'flex', alignItems: 'center', gap: 16, padding: '0 30px', borderBottom: '1px solid rgba(12,10,9,0.07)'}}>
        <div style={{width: 48, height: 48, borderRadius: 24, background: 'rgba(12,10,9,0.055)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Glyph name="bubble" size={26} />
        </div>
        <div>
          <div style={{...TYPE.ui, fontWeight: 500, fontSize: 28, lineHeight: 1}}>{TEXT.chatTitle}</div>
          <div style={{...TYPE.small, fontSize: 22, marginTop: 8}}>{TEXT.chatChannel}</div>
        </div>
      </div>
      {u > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: 30,
            top: 136,
            padding: '18px 24px',
            borderRadius: '24px 24px 24px 8px',
            background: '#F2EEEA',
            ...TYPE.ui,
            fontSize: 30,
            lineHeight: 1.2,
            opacity: clamp01(u * 1.4),
            transform: `scale(${0.9 + 0.1 * u})`,
            transformOrigin: '0% 100%',
            whiteSpace: 'nowrap',
          }}
        >
          {TEXT.chatUser}
        </div>
      ) : null}
      {dots > 0.001 ? (
        <div style={{position: 'absolute', right: 30, top: 262, padding: '20px 22px', borderRadius: '24px 24px 8px 24px', background: '#FBF5EE', boxShadow: '0 0 0 1px rgba(12,10,9,0.06)', display: 'flex', gap: 8, opacity: dots}}>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{width: 10, height: 10, borderRadius: 5, background: C.body, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(((f - TL.dots) / 12 - k / 3) * Math.PI * 2))}} />
          ))}
        </div>
      ) : null}
      {r > 0.001 ? (
        <div style={{position: 'absolute', right: 30, top: 232, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: clamp01(r * 1.4)}}>
          <div style={{...TYPE.small, fontSize: 22}}>{TEXT.chatAgentName}</div>
          <div
            style={{
              padding: '18px 24px',
              borderRadius: '24px 24px 8px 24px',
              background: '#FBF5EE',
              boxShadow: '0 0 0 1px rgba(12,10,9,0.06)',
              ...TYPE.ui,
              fontSize: 30,
              lineHeight: 1.2,
              transform: `scale(${0.9 + 0.1 * r})`,
              transformOrigin: '100% 100%',
              whiteSpace: 'nowrap',
            }}
          >
            {TEXT.chatAgent}
          </div>
        </div>
      ) : null}
    </div>
  );
};

/** Shot 7: the prompt bar slides back, the second sentence is typed and sent; it becomes the version chip.
 *  It is glass in screen space over the world's grid, so it is told how the world camera shows that grid. */
export const Bar2: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  const a = ease(f, TL.bar2In, D.enter);
  if (a <= 0.001) return null;
  const n = count(TL.prompt2, f);
  const typing = f >= TL.prompt2[0] && f <= TL.prompt2[TL.prompt2.length - 1] + 1;
  const press = Math.max(0, 1 - Math.abs(f - (TL.send2 - 2)) / 4);
  const m = crit(f, TL.version, 16); // bar → version chip
  const x = lerp(BAR2.x, VERSION.x, m);
  const y = lerp(BAR2.y, VERSION.y, m);
  const w = lerp(BAR2.w, VERSION.w, m);
  const h = lerp(BAR2.h, VERSION.h, m);
  return (
    <Glass
      x={x}
      y={y}
      w={w}
      h={h}
      r={h / 2}
      kind="card"
      grid={cam}
      opacity={clamp01(a * 1.6)}
      transform={`translateX(${(1 - a) * 90}px) scale(${1 - 0.02 * press})`}
    >
      <div style={{position: 'absolute', left: BAR.padL, top: BAR.padT, ...TYPE.prompt, whiteSpace: 'pre', opacity: 1 - clamp01(m * 2.2)}}>
        {TEXT.prompt2.slice(0, n)}
        {m < 0.05 && f >= TL.bar2In + 6 ? <Caret f={f} solid={typing} height={38} /> : null}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 20,
          top: (BAR2.h - BAR.send) / 2,
          width: BAR.send,
          height: BAR.send,
          borderRadius: BAR.send / 2,
          background: n > 0 ? C.ink : 'rgba(12,10,9,0.07)',
          opacity: 1 - clamp01(m * 2.2),
          transform: `scale(${1 - 0.1 * press})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Glyph name="send" size={28} color={n > 0 ? '#FFFFFF' : 'rgba(12,10,9,0.35)'} stroke={2.2} />
      </div>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, opacity: clamp01(m * 2 - 1)}}>
        <Glyph name="check" size={26} stroke={2.2} />
        <span style={{...TYPE.chip}}>{TEXT.version}</span>
      </div>
    </Glass>
  );
};

/** A crisp ring that runs out across the frame: the Go live tap (maroon), the change's ripple (white). */
export const Ring: React.FC<{f: number; at: number; x: number; y: number; color: string; dur?: number; reach?: number}> = ({f, at, x, y, color, dur = 26, reach = 1900}) => {
  const p = ease(f, at, dur, EASE.enter);
  if (f < at || p >= 0.999) return null;
  const R = 30 + reach * p;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - R,
        top: y - R,
        width: 2 * R,
        height: 2 * R,
        borderRadius: '50%',
        boxShadow: `0 0 0 2px ${color}`,
        opacity: 1 - p,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Tags: React.FC<{f: number; film: boolean}> = ({f, film}) => {
  const out = film ? ease(f, TL.tagsOut, D.exit, EASE.exit) : 0;
  if (out >= 0.999) return null;
  const pv = film ? ease(f + 1, 6, 12) : 1;
  const dm = film ? ease(f + 1, TL.planIn, 12) : 1;
  return (
    <div style={{position: 'absolute', right: 1920 - TAGS.right, top: TAGS.y, display: 'flex', gap: 10, opacity: 1 - out}}>
      <div style={{opacity: pv}}>
        <Tag text={TEXT.preview} />
      </div>
      <div style={{opacity: dm}}>
        <Tag text={TEXT.demo} />
      </div>
    </div>
  );
};

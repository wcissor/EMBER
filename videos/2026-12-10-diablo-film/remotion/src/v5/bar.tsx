// The glass bar where a sentence is typed: once for the whole system, once for the change. The bar grows a line at a
// time as the words wrap; its button lights up when the sentence is complete and is pressed on the send. Afterwards
// the bar either becomes the small pill that heads the system (toPill) or gathers, in one move, into a circle round
// its button at a spot of its own, which turns while the system is tested again and then shows a check (toButton).
import React from 'react';
import {FONT} from '../film/theme';
import {EASE, clamp01, crit, ease, hash, lerp} from '../film/motion';
import {Glyph} from '../film/Glyph';
import {serifW} from '../film/metrics';
import {Glass, skin, tint, wrap} from './aura';
import {CheckMark, Spinner} from './ring';

const PAD_X = 44;
const BTN = 64;
const HALO = BTN + 18; // the glass circle the bar gathers into, around its button

/** How many characters are typed at frame f: an even hand with small seeded hesitations, all typed at `to`. */
export const typedAt = (f: number, text: string, from: number, to: number) => {
  if (f <= from) return 0;
  if (f >= to) return text.length;
  const n = text.length;
  // per-character weights: a little longer after a space, longer after a comma or a colon
  const w = text.split('').map((ch, i) => 1 + 0.6 * hash(i * 7.3 + n) + (ch === ' ' ? 0.5 : 0) + (ch === ',' || ch === ':' ? 1.5 : 0));
  const total = w.reduce((a, b) => a + b, 0);
  const t = ((f - from) / (to - from)) * total;
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += w[i];
    if (acc > t) return i;
  }
  return n;
};

/** The bar's line height and its padding above the first line for a type size (one line: 104 px tall). */
const metrics = (size: number) => {
  const lineH = Math.round(size * 1.34);
  return {lineH, padY: Math.round((104 - lineH) / 2)};
};

/** The bar's height once its sentence is fully typed. */
export const barHeight = (text: string, size: number, w: number) => {
  const {lineH, padY} = metrics(size);
  return padY * 2 + lineH * wrap(text, size, w - PAD_X - (BTN + 44)).length;
};

export type BarProps = {
  f: number;
  x: number;
  y: number; // the bar's centre (anchor 'center') or its bottom edge (anchor 'bottom')
  w: number;
  size: number;
  text: string;
  placeholder?: string;
  inAt: number;
  typeFrom: number;
  typeTo: number;
  send: number;
  anchor?: 'center' | 'bottom';
  tone?: number; // 0 on the light grounds (maroon on white glass), 1 on maroon (cream on cream glass)
  toPill?: {at: number; x: number; y: number; w: number; h: number; text: string; size: number; outAt: number};
  toButton?: {at: number; x: number; y: number; check: number; outAt: number};
};

export const Bar: React.FC<BarProps> = (p) => {
  const {f, size, text} = p;
  const sk = skin(p.tone ?? 1);
  const {lineH, padY} = metrics(size);
  const lines = wrap(text, size, p.w - PAD_X - (BTN + 44), true);
  // the first character of each line (the space a line breaks at is typed once, at the end of the line before)
  const starts: number[] = [];
  let k = 0;
  for (const l of lines) {
    starts.push(k);
    k += l.length + 1;
  }
  const typed = typedAt(f, text, p.typeFrom, p.typeTo);
  // the frame each line's first character is typed (the schedule is monotonic: bisect it)
  const lineFrame = (li: number) => {
    let lo = p.typeFrom;
    let hi = p.typeTo;
    for (let it = 0; it < 18; it++) {
      const mid = (lo + hi) / 2;
      if (typedAt(mid, text, p.typeFrom, p.typeTo) > starts[li]) hi = mid;
      else lo = mid;
    }
    return hi;
  };
  let h = padY * 2 + lineH;
  for (let li = 1; li < lines.length; li++) h += lineH * crit(f, lineFrame(li) - 1, 9);

  // the entrance: up out of focus
  const enter = ease(f, p.inAt, 20, EASE.enter);
  let opacity = clamp01(enter * 1.3);
  let blur = (1 - enter) * 10;
  const rise = (1 - enter) * 30;
  let scale = 1;
  // the button lights when the sentence is complete; the send presses it
  const ready = ease(f, p.typeTo + 2, 6, EASE.linear);
  const pt = f - p.send;
  const press = pt >= 0 && pt < 10 ? 1 - 0.12 * Math.sin((pt / 10) * Math.PI) : 1;

  // the bar's rectangle, its corner radius and its button's centre
  const cy = p.anchor === 'bottom' ? p.y - h / 2 : p.y;
  let L = p.x - p.w / 2;
  let R = p.x + p.w / 2;
  let top = cy - h / 2;
  let B = cy + h / 2;
  let r = 40;
  let bx = R - 20 - BTN / 2;
  let by = B - 20 - BTN / 2;
  let textOp = 1;
  let pillOp = 0;
  let btnOp = 1;
  let btnScale = 1;
  let spin = 0;
  let check = 0;
  let halo = 0;

  if (p.toPill) {
    const P = p.toPill;
    const t = ease(f, P.at, 22, EASE.camera);
    textOp = 1 - ease(f, P.at, 8, EASE.linear); // the sentence and the pill's words cross, so the bar is never empty
    pillOp = ease(f, P.at + 6, 10, EASE.linear);
    btnOp = 1 - ease(f, P.at, 8, EASE.linear);
    btnScale = lerp(1, 0.6, t);
    L = lerp(L, P.x - P.w / 2, t);
    R = lerp(R, P.x + P.w / 2, t);
    top = lerp(top, P.y - P.h / 2, t);
    B = lerp(B, P.y + P.h / 2, t);
    r = lerp(40, P.h / 2, t);
    bx = R - 20 - BTN / 2;
    by = Math.min(B - 20 - BTN / 2, (top + B) / 2);
    const out = ease(f, P.outAt, 14, EASE.camera);
    opacity *= 1 - out;
    blur += out * 12;
    scale = lerp(1, 0.97, out);
  }
  if (p.toButton) {
    const Q = p.toButton;
    // one move: the bar gathers into a glass circle round its button, at the button's own spot
    const t = ease(f, Q.at, 24, EASE.camera);
    textOp = 1 - ease(f, Q.at - 2, 6, EASE.linear);
    L = lerp(L, Q.x - HALO / 2, t);
    R = lerp(R, Q.x + HALO / 2, t);
    top = lerp(top, Q.y - HALO / 2, t);
    B = lerp(B, Q.y + HALO / 2, t);
    r = lerp(40, HALO / 2, t);
    bx = lerp(bx, Q.x, t);
    by = lerp(by, Q.y, t);
    halo = t;
    spin = ease(f, Q.at + 8, 6, EASE.linear) * (1 - ease(f, Q.check - 3, 4, EASE.linear));
    check = ease(f, Q.check, 12, EASE.enter);
    const out = ease(f, Q.outAt, 14, EASE.camera);
    opacity *= 1 - out;
    blur += out * 12;
    scale = lerp(1, 0.97, out);
  }
  if (opacity <= 0.001) return null;

  const w = R - L;
  const hh = B - top;
  // the caret follows the last typed character; it blinks while the bar waits
  const caretOn = f < p.send && (f >= p.typeFrom && f <= p.typeTo + 1 ? true : Math.floor((f - p.inAt) / 15) % 2 === 0) && textOp > 0.5;
  let cl = 0;
  for (let li = 0; li < lines.length; li++) if (typed >= starts[li]) cl = li;
  const inLine = Math.max(0, Math.min(lines[cl].length, typed - starts[cl]));
  const caretX = typed === 0 ? PAD_X - 4 : PAD_X + serifW(lines[cl].slice(0, inLine), size) + 2;
  const pop = check > 0 ? lerp(0.82, 1, crit(f, p.toButton ? p.toButton.check : 0, 12)) : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1080,
        height: 1080,
        opacity,
        filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
        transform: `translateY(${rise}px) scale(${scale})`,
        transformOrigin: `${(L + R) / 2}px ${(top + B) / 2}px`,
      }}
    >
      <Glass x={(L + R) / 2} y={(top + B) / 2} w={w} h={hh} r={r} tone={p.tone ?? 1} emph={0.35 * halo} />
      {/* the typed sentence, or the placeholder */}
      {textOp > 0.001 ? (
        <div style={{position: 'absolute', left: L, top, width: w, height: hh, overflow: 'hidden', borderRadius: r, opacity: textOp}}>
          {typed === 0 && p.placeholder ? (
            <div style={{position: 'absolute', left: PAD_X, top: padY, fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: `${lineH}px`, color: sk.faint(0.42), whiteSpace: 'pre'}}>
              {p.placeholder}
            </div>
          ) : (
            lines.map((l, li) => {
              const shown = Math.max(0, Math.min(l.length, typed - starts[li]));
              if (shown <= 0) return null;
              return (
                <div key={li} style={{position: 'absolute', left: PAD_X, top: padY + li * lineH, fontFamily: FONT.serif, fontWeight: 500, fontSize: size, lineHeight: `${lineH}px`, color: sk.text, whiteSpace: 'pre'}}>
                  {l.slice(0, shown)}
                </div>
              );
            })
          )}
          {caretOn ? <div style={{position: 'absolute', left: caretX, top: padY + cl * lineH + lineH * 0.17, width: 2.5, height: lineH * 0.66, background: sk.text}} /> : null}
        </div>
      ) : null}
      {/* the pill's one line */}
      {p.toPill && pillOp > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: L,
            top,
            width: w,
            height: hh,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.serif,
            fontWeight: 500,
            fontSize: p.toPill.size,
            color: sk.text,
            whiteSpace: 'pre',
            opacity: pillOp,
          }}
        >
          {p.toPill.text}
        </div>
      ) : null}
      {/* the button: an arrow; after a send that is tested, a spinner and then a check */}
      {btnOp > 0.001 ? (
        <div
          style={{
            position: 'absolute',
            left: bx - BTN / 2,
            top: by - BTN / 2,
            width: BTN,
            height: BTN,
            borderRadius: BTN / 2,
            background: tint(sk.solid, lerp(sk.idleA, 1, ready)),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${press * btnScale * pop})`,
            opacity: btnOp,
          }}
        >
          {check > 0 ? (
            <CheckMark t={check} size={36} color={sk.onSolid} />
          ) : spin > 0 ? (
            <Spinner f={f} d={40} color={sk.onSolid} track={tint(sk.onSolid, 0.18)} opacity={spin} />
          ) : (
            <Glyph name="send" size={30} color={ready > 0.5 ? sk.onSolid : sk.idleFg} stroke={2.2} />
          )}
        </div>
      ) : null}
    </div>
  );
};

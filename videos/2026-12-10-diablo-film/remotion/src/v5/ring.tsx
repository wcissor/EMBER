// The two status marks the film uses wherever something is checked: a spinner while it runs, a check once it passes.
// No numbers, no counters: a ring that turns, then a check.
import React from 'react';

/** A spinner: a faint full ring and a 100° arc going round, one turn a second. */
export const Spinner: React.FC<{f: number; d: number; color: string; track: string; stroke?: number; phase?: number; opacity?: number}> = ({
  f,
  d,
  color,
  track,
  stroke = 3,
  phase = 0,
  opacity = 1,
}) => {
  if (opacity <= 0.001) return null;
  const c = d / 2;
  const r = c - stroke / 2 - 1;
  const end = (100 * Math.PI) / 180;
  const a = ((f / 30) * 360 + phase) % 360;
  return (
    <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} style={{display: 'block', opacity}}>
      <circle cx={c} cy={c} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <path
        d={`M${c} ${c - r} A${r} ${r} 0 0 1 ${c + r * Math.sin(end)} ${c - r * Math.cos(end)}`}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        transform={`rotate(${a} ${c} ${c})`}
      />
    </svg>
  );
};

/** A check, drawn from its short stroke into its long one as t goes 0 → 1. */
export const CheckMark: React.FC<{t: number; size: number; color: string; stroke?: number}> = ({t, size, color, stroke = 2.4}) => {
  if (t <= 0.001) return null; // a zero-length dash with round caps would show as a dot
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
      <path
        d="M5 12.5l4.5 4.5L19 7.5"
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - t}
      />
    </svg>
  );
};

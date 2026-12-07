// The room at night, drawn in the courtyard reels' style: flat shapes, silhouettes, a warm lamp and the laptop's
// cool glow. Screen units (1080×1920) unless noted.
import React from 'react';
import {C} from './theme';
import {mix, rgba} from './color';
import {noise1D, rand} from './motion';

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="lampPool">
      <stop offset="0%" stopColor={C.lampCore} stopOpacity={0.55} />
      <stop offset="35%" stopColor={C.lamp} stopOpacity={0.28} />
      <stop offset="100%" stopColor={C.lampEdge} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="screenPool">
      <stop offset="0%" stopColor={C.screen} stopOpacity={0.45} />
      <stop offset="45%" stopColor={C.screenEdge} stopOpacity={0.16} />
      <stop offset="100%" stopColor={C.screenEdge} stopOpacity={0} />
    </radialGradient>
    <radialGradient id="hallPool">
      <stop offset="0%" stopColor={C.hall} stopOpacity={0.5} />
      <stop offset="50%" stopColor={C.lamp} stopOpacity={0.16} />
      <stop offset="100%" stopColor={C.lampEdge} stopOpacity={0} />
    </radialGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.wallTop} />
      <stop offset="100%" stopColor={C.wallLow} />
    </linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={C.sky} />
      <stop offset="100%" stopColor={C.skyLow} />
    </linearGradient>
    <linearGradient id="hallLight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={mix(C.hall, '#FFFFFF', 0.15)} />
      <stop offset="100%" stopColor={C.lamp} />
    </linearGradient>
  </defs>
);

export const Wall: React.FC<{y1?: number}> = ({y1 = 1920}) => <rect x={0} y={0} width={1080} height={y1} fill="url(#wall)" />;

export const Pool: React.FC<{id: 'lampPool' | 'screenPool' | 'hallPool'; cx: number; cy: number; rx: number; ry: number; o?: number}> = ({id, cx, cy, rx, ry, o = 1}) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} opacity={o} />
);

/** A night window: sky, far blocks with lit windows (warm), a frame and a curtain edge. */
export const NightWindow: React.FC<{x: number; y: number; w: number; h: number; f: number}> = ({x, y, w, h, f}) => {
  const blocks = Array.from({length: 7}, (_, i) => {
    const bw = w / 5.2;
    const bx = x + (i - 0.5) * (w / 5.6) + rand(`bx${i}`, -10, 10);
    const bh = h * rand(`bh${i}`, 0.22, 0.55);
    return {bx, bw, bh};
  });
  return (
    <g>
      <clipPath id="winClip">
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath="url(#winClip)">
        <rect x={x} y={y} width={w} height={h} fill="url(#sky)" />
        {blocks.map((b, i) => (
          <g key={i}>
            <rect x={b.bx} y={y + h - b.bh} width={b.bw} height={b.bh} fill={mix(C.sky, '#000000', 0.35)} />
            {Array.from({length: 18}, (_, k) => {
              const cols = 3;
              const cx = b.bx + 8 + (k % cols) * ((b.bw - 16) / cols);
              const cy = y + h - b.bh + 10 + Math.floor(k / cols) * 22;
              if (cy > y + h - 8 || rand(`lit${i}-${k}`) < 0.55) return null;
              const flick = 0.75 + 0.25 * noise1D(`fl${i}-${k}`, f / 40);
              return <rect key={k} x={cx} y={cy} width={9} height={11} fill={C.cityAmber} opacity={0.55 * flick} />;
            })}
          </g>
        ))}
      </g>
      {/* frame */}
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} fill="none" stroke={mix(C.wallLow, '#000000', 0.3)} strokeWidth={20} />
      <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill={mix(C.wallLow, '#000000', 0.3)} />
      <rect x={x - 22} y={y + h + 6} width={w + 44} height={16} rx={3} fill={mix(C.wallLow, '#000000', 0.2)} />
    </g>
  );
};

/** A door in the back wall: frame, leaf swinging open (0..1) onto a warm hallway. */
export const Door: React.FC<{x: number; y: number; w: number; h: number; open: number; s?: number}> = ({x, y, w, h, open}) => {
  const leafW = w * (1 - 0.86 * open);
  return (
    <g>
      <rect x={x - 14} y={y - 14} width={w + 28} height={h + 14} fill={mix(C.wallLow, '#000000', 0.35)} />
      <rect x={x} y={y} width={w} height={h} fill={open > 0 ? 'url(#hallLight)' : mix(C.wallLow, '#000000', 0.2)} />
      {open > 0 && <rect x={x} y={y + h * 0.82} width={w} height={h * 0.18} fill={rgba(C.lampEdge, 0.35)} />}
      {/* the leaf, hinged on the left, foreshortened as it opens toward the room */}
      <path
        d={`M${x} ${y} L${x + leafW} ${y - 10 * open} L${x + leafW} ${y + h + 10 * open} L${x} ${y + h} Z`}
        fill={mix(C.wallTop, '#000000', 0.25 + 0.2 * open)}
      />
      <circle cx={x + leafW - 22 * (1 - open * 0.8)} cy={y + h * 0.52} r={6} fill={mix(C.wallTop, '#FFFFFF', 0.12)} opacity={1 - open} />
    </g>
  );
};

/** A desk lamp (shade, arm, base) with its warm pool. Origin = base centre on the desk. */
export const Lamp: React.FC<{x: number; y: number; s?: number; facing?: 1 | -1}> = ({x, y, s = 1, facing = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
    <ellipse cx={0} cy={-6} rx={46} ry={10} fill={C.shadow} />
    <path d="M-4 -8 L-26 -150 L-20 -152 L4 -10 Z" fill={C.shadow} />
    <path d="M-26 -150 L40 -212 L46 -204 L-20 -144 Z" fill={C.shadow} />
    <path d="M20 -236 L92 -186 L64 -150 L-4 -204 Z" fill={C.shadow} />
    <path d="M64 -150 L92 -186" stroke={C.lampCore} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/** Tea: an armudu glass on a saucer (screen px at s = 1, origin = saucer centre). */
export const Tea: React.FC<{s?: number; steam?: number; t?: number; saucer?: boolean}> = ({s = 1, steam = 1, t = 0, saucer = true}) => (
  <g transform={`scale(${s})`}>
    {saucer && <ellipse cx={0} cy={0} rx={30} ry={7} fill={mix(C.glass, '#000000', 0.15)} />}
    {saucer && <ellipse cx={0} cy={-2} rx={24} ry={4.5} fill={C.glass} opacity={0.85} />}
    <path d="M-12 -2 C-21 -14 -9 -24 -12 -38 L-14 -48 h28 L12 -38 C9 -24 21 -14 12 -2 Z" fill={mix(C.tea, C.lamp, 0.25)} opacity={0.95} />
    <path d="M-14 -48 h28 v-5 h-28 z" fill={rgba(C.glass, 0.6)} />
    <path d="M-8 -9 C-13 -17 -5 -25 -8 -35" stroke={rgba('#FFFFFF', 0.5)} strokeWidth={2.4} fill="none" />
    {steam > 0 &&
      [0, 1, 2].map((i) => {
        const ph = (((t * 0.02 + i / 3) % 1) + 1) % 1;
        const y = -56 - ph * 70;
        const x = noise1D(`st${i}`, t * 0.04 + i) * 9;
        return <path key={i} d={`M${x} ${y} q9 -9 0 -18 q-9 -9 0 -18`} stroke={C.glass} strokeWidth={3} strokeLinecap="round" fill="none" opacity={steam * 0.35 * Math.sin(ph * Math.PI)} />;
      })}
  </g>
);

/** A tray (held level), origin = centre of its top. */
export const Tray: React.FC<{w?: number}> = ({w = 120}) => (
  <g>
    <rect x={-w / 2} y={-4} width={w} height={8} rx={3} fill={mix(C.desk, '#000000', 0.2)} />
    <rect x={-w / 2 - 4} y={-8} width={8} height={10} rx={2} fill={mix(C.desk, '#000000', 0.2)} />
    <rect x={w / 2 - 4} y={-8} width={8} height={10} rx={2} fill={mix(C.desk, '#000000', 0.2)} />
  </g>
);

/** Mum's phone, screen glowing (origin = phone centre, px). */
export const PhoneLit: React.FC<{s?: number; angle?: number}> = ({s = 1, angle = 0}) => (
  <g transform={`rotate(${angle}) scale(${s})`}>
    <ellipse cx={0} cy={-6} rx={70} ry={60} fill="url(#screenPool)" opacity={0.6} />
    <rect x={-17} y={-30} width={34} height={60} rx={6} fill={C.shadow} />
    <rect x={-14} y={-26} width={28} height={52} rx={3} fill={mix(C.glass, C.screen, 0.4)} />
  </g>
);

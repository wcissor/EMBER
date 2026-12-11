// The v7 film's own glyphs, drawn for it in the same hand as film/Glyph (24 × 24, round 1.75–1.9 px strokes). The
// plane is drawn nose up and turned 45°, the way a flight is usually marked.
import React from 'react';
import {C} from '../film/theme';

const P: Record<string, {d: string; turn?: number}> = {
  plane: {
    d: 'M12 2.6c1 0 1.6 1 1.6 2.2v4.7l7.3 4.2v1.9l-7.3-2.2v4.1l2.4 1.8v1.5L12 19.8l-4 1v-1.5l2.4-1.8v-4.1l-7.3 2.2v-1.9l7.3-4.2V4.8c0-1.2.6-2.2 1.6-2.2z',
    turn: 45,
  },
  code: {d: 'M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.6 5.5l-3.2 13'},
  flower: {
    d: 'M12 21.5v-9M12 12.5c-3.3 0-5.5-2.4-5.5-5.8V4.2l2.9 2 2.6-3 2.6 3 2.9-2v2.5c0 3.4-2.2 5.8-5.5 5.8zM12 18.6c-1.4-2.3-3.7-3.3-6-3 .8 2.4 3.2 3.6 6 3z',
  },
  bolt: {d: 'M13.5 2.5 5.5 13.5h6l-1 8 8-11h-6z'},
  tooth: {
    d: 'M8 3.6c-2.6 0-4.4 2-4.4 4.8 0 3.1 1.6 4.6 2.1 7.6.5 2.8 1.1 4.9 2.4 4.9 1.7 0 1.6-4.4 3.9-4.4s2.2 4.4 3.9 4.4c1.3 0 1.9-2.1 2.4-4.9.5-3 2.1-4.5 2.1-7.6 0-2.8-1.8-4.8-4.4-4.8-1.6 0-2.6.9-4 .9s-2.4-.9-4-.9z',
  },
  pill: {d: 'M10.6 19.8a4.6 4.6 0 0 1-6.5-6.5l9.2-9.2a4.6 4.6 0 0 1 6.5 6.5zM8.7 8.7l6.6 6.6'},
  arrow: {d: 'M3.5 12h16M14 6.5l5.5 5.5-5.5 5.5'},
  file: {d: 'M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5'},
  check: {d: 'M5 12.5l4.5 4.5L19 7.5'},
  home: {d: 'M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z'},
};

export const G7: React.FC<{name: string; size?: number; color?: string; stroke?: number; fill?: string; style?: React.CSSProperties}> = ({
  name,
  size = 24,
  color = C.maroon,
  stroke = 1.8,
  fill = 'none',
  style,
}) => {
  const g = P[name];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none', overflow: 'visible', ...style}}>
      <path
        d={g?.d ?? ''}
        fill={fill}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform={g?.turn ? `rotate(${g.turn} 12 12)` : undefined}
      />
    </svg>
  );
};

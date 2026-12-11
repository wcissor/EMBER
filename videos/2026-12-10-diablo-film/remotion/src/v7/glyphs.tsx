// The v7 film's own glyphs, drawn for it in the same hand as film/Glyph (24 × 24, round 1.75–1.9 px strokes).
import React from 'react';
import {C} from '../film/theme';

const P: Record<string, string> = {
  // the team and its agents
  team: 'M9 11.2a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2zM2.6 20.2c0-3.6 2.8-6.2 6.4-6.2s6.4 2.6 6.4 6.2M15.9 4.3a3.6 3.6 0 0 1 0 6.7M18 14.5c2.1.7 3.4 2.9 3.4 5.7',
  chat: 'M5.2 5h13.6a1.7 1.7 0 0 1 1.7 1.7v8.6a1.7 1.7 0 0 1-1.7 1.7H10l-4.6 3.4V17H5.2a1.7 1.7 0 0 1-1.7-1.7V6.7A1.7 1.7 0 0 1 5.2 5z',
  bag: 'M5.4 8.2h13.2l-1.1 12.3H6.5zM9 8.2V6.8a3 3 0 0 1 6 0v1.4',
  box: 'M12 3.2 19.8 7.6v8.8L12 20.8l-7.8-4.4V7.6zM4.4 7.7 12 12l7.6-4.3M12 12v8.6',
  pill: 'M10.6 19.8a4.6 4.6 0 0 1-6.5-6.5l9.2-9.2a4.6 4.6 0 0 1 6.5 6.5zM8.7 8.7l6.6 6.6',
  // the time of day
  moon: 'M19.6 14.6A7.9 7.9 0 1 1 9.4 4.4a6.3 6.3 0 0 0 10.2 10.2z',
  sun: 'M12 16.3a4.3 4.3 0 1 0 0-8.6 4.3 4.3 0 0 0 0 8.6zM12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5',
  // the bar
  arrow: 'M3.5 12h16M14 6.5l5.5 5.5-5.5 5.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
};

export const G7: React.FC<{name: string; size?: number; color?: string; stroke?: number; fill?: string; style?: React.CSSProperties}> = ({
  name,
  size = 24,
  color = C.maroon,
  stroke = 1.8,
  fill = 'none',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none', overflow: 'visible', ...style}}>
    <path d={P[name] ?? ''} fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

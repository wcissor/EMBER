// v8's page: the same cream as v7, with soft light so the glass has something to frost: a warm glow from the top left,
// a faint rose and ochre further off, a whisper of maroon in the far corner. The light drifts slowly (a period of 12 s,
// so a loop of that length has no jump).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../film/theme';
import {wave} from '../film/motion';

export const Backdrop: React.FC<{f: number}> = ({f}) => {
  const d = (p: number, amp: number) => amp * wave(f, 360, p);
  const glow = `radial-gradient(circle at ${18 + d(0, 2)}% ${12 + d(0.25, 2)}%, rgba(255,251,243,0.95) 0%, rgba(255,251,243,0) 46%)`;
  const rose = `radial-gradient(circle at ${84 + d(0.5, 3)}% ${80 + d(0.75, 2)}%, rgba(226,164,166,0.34) 0%, rgba(226,164,166,0) 42%)`;
  const ochre = `radial-gradient(circle at ${72 + d(0.1, 3)}% ${16 + d(0.6, 2)}%, rgba(209,162,73,0.14) 0%, rgba(209,162,73,0) 34%)`;
  const deep = `radial-gradient(circle at ${8 + d(0.3, 2)}% ${96 + d(0.9, 1)}%, rgba(85,1,25,0.09) 0%, rgba(85,1,25,0) 40%)`;
  return <AbsoluteFill style={{background: `${glow}, ${rose}, ${ochre}, ${deep}, ${C.page}`}} />;
};

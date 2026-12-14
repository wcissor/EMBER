// Film-wide constants: canvas, frame rate, brand colours and the 9:16 safe zone for cross-posting.
export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Everything a viewer must read stays inside x 90–940, y 269–1248 (Reels, TikTok and Shorts at once). */
export const SAFE = {x0: 90, x1: 940, y0: 269, y1: 1248};

export const BRAND = {
  navy: '#0B1530',
  blue: '#1F5BC4',
  white: '#FFFFFF',
  ink: '#0B1530',
};

export type Hook = 'A' | 'B' | 'C';

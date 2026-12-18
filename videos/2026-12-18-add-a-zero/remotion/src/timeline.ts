// The film's clock: timeline.json is written by scripts/build_timeline.py from beats.json and the chosen voice takes.
// Everything on screen is timed from it (frames at 30 fps), so picture and voice stay locked.
import raw from './timeline.json';

export type Word = [string, number, number];
export type Line = {text: string; dur: number; words: Word[]};
export type Beat = {shot: string; start: number; dur: number; lines: {id: string; at: number; dur: number}[]};
export type Timeline = {fps: number; dur: number; beats: Beat[]; lines: Record<string, Line>};

export const TL = raw as unknown as Timeline;
export const TOTAL = TL.dur;

export const beat = (shot: string): Beat => {
  const b = TL.beats.find((x) => x.shot === shot);
  if (!b) throw new Error(`no beat ${shot}`);
  return b;
};
/** Absolute frame where a line starts. */
export const lineAt = (id: string): number => {
  for (const b of TL.beats) for (const l of b.lines) if (l.id === id) return b.start + l.at;
  throw new Error(`no line ${id}`);
};
export const lineEnd = (id: string): number => lineAt(id) + TL.lines[id].dur;
/** Absolute frame where word i of a line starts (or ends). */
export const wordAt = (id: string, i: number): number => lineAt(id) + TL.lines[id].words[i][1];
export const wordEnd = (id: string, i: number): number => lineAt(id) + TL.lines[id].words[i][2];

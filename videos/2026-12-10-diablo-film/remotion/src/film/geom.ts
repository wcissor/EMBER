// Shared geometry between scenes that hand pieces to each other (the plan's first agent lands on the tree's root).
// The world of scenes G–J: the tree, the tools, the tests and the channels hang on one line, top to bottom.
export const ROOT = {x: 540, y: 250};
export const MESSAGE = {x: 540, y: 112};
export const CHILD_Y = 470;
export const CHILD_X = [230, 540, 850];
export const TOOL_Y = [640, 745, 850];
export const TEST_Y0 = 1010;
export const TEST_PITCH = 130;
export const CHANNEL = {bar: 2110, y: 2215, size: 116, r: 34, xs: [210, 430, 650, 870], label: 2300};
/** Scene G's camera at its first frame (the plan's node lands where this camera shows the root). */
export const G_CAM0 = {x: 540, y: 430, s: 1.12};
/** The screen row where the active test sits (the counter beside it). */
export const ACTIVE_Y = 470;

// ---- Scenes K–L: the topics from the logs, as circles whose areas follow their counts (Bookings 412 is the largest).
// Each circle touches Bookings and the one before it, spiralling clockwise from the top right; the cluster is centred
// at (540, 500). Scene K's phone card collapses into the first circle.
export const TOPIC_D0 = 500; // Bookings' diameter: large enough that the smallest circle holds its name at 28 px
const packTopics = (counts: number[]) => {
  const k = TOPIC_D0 / Math.sqrt(counts[0]);
  const r = counts.map((n) => (k * Math.sqrt(n)) / 2);
  const g = 10;
  const c: {x: number; y: number}[] = [{x: 0, y: 0}];
  const a0 = (-38 * Math.PI) / 180;
  c.push({x: (r[0] + r[1] + g) * Math.cos(a0), y: (r[0] + r[1] + g) * Math.sin(a0)});
  for (let i = 2; i < counts.length; i++) {
    // tangent to circle 0 and circle i − 1, on the clockwise side
    const A = c[0];
    const B = c[i - 1];
    const da = r[0] + r[i] + g;
    const db = r[i - 1] + r[i] + g;
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const dd = Math.hypot(dx, dy);
    const a = (da * da - db * db + dd * dd) / (2 * dd);
    const h = Math.sqrt(Math.max(0, da * da - a * a));
    const px = A.x + (a * dx) / dd;
    const py = A.y + (a * dy) / dd;
    c.push({x: px - (h * dy) / dd, y: py + (h * dx) / dd});
  }
  const x0 = Math.min(...c.map((p, i) => p.x - r[i]));
  const x1 = Math.max(...c.map((p, i) => p.x + r[i]));
  const y0 = Math.min(...c.map((p, i) => p.y - r[i]));
  const y1 = Math.max(...c.map((p, i) => p.y + r[i]));
  return c.map((p, i) => ({x: p.x - (x0 + x1) / 2 + 540, y: p.y - (y0 + y1) / 2 + 500, d: 2 * r[i]}));
};
export const TOPIC_LAYOUT = packTopics([412, 138, 96, 46, 31]);

// ---- Scene M: the chart of Saturday requests, week by week (demo values). Zero sits on the baseline.
export const CHART_GEOM = {xs: [210, 430, 650, 870], base: 720, top: 300, max: 50};
export const chartY = (v: number) => CHART_GEOM.base - (v / CHART_GEOM.max) * (CHART_GEOM.base - CHART_GEOM.top);

// Scenes E, N and U: the prompt bar (two lines of 33 px) and its send button, inside its right end.
export const BAR = {x: 540, y: 470, w: 920, h: 140, r: 46, pad: 44};
export const BTN = {x: BAR.x + BAR.w / 2 - 34 - 22, y: BAR.y, d: 68};

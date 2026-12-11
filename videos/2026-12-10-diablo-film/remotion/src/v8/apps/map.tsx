// A city map for the courier app, drawn for the film: blocks of pale land, two parks, the sea along the bottom (the
// bay of a city on the sea), a grid of side streets and two yellow main roads, the route between the pick-up and the
// drop-off, and their markers. Its own geometry: no map tiles, no place names.
import React from 'react';

/** The map's drawing box; the map fills its container and is cropped to it (cover). */
export const MAP = {w: 430, h: 300};
/** The pick-up and the drop-off, and the route between them along the streets, in the map's box. */
export const ROUTE = {
  from: {x: 116, y: 190},
  to: {x: 334, y: 84},
  d: 'M116 190 L162 184 C204 179 232 172 236 148 L240 104 C241 96 246 93 254 92 L334 84',
};

const SIDE = [
  'M-10 58 L440 38',
  'M-10 136 L440 114',
  'M-10 222 L440 204',
  'M58 -10 L84 320',
  'M168 -10 L184 320',
  'M300 -10 L308 320',
  'M396 -10 L386 320',
];
const MAIN = ['M-10 186 C120 176 250 158 440 166', 'M244 -10 C234 96 252 180 238 320'];

/** A point a share `t` (0–1) of the way along the route, for the courier's marker. */
export const routeAt = (t: number) => {
  // the route's corners, in order; the curves are close enough to straight at this size
  const pts = [
    [116, 190],
    [162, 184],
    [236, 160],
    [240, 104],
    [254, 92],
    [334, 84],
  ];
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] === 0 ? 0 : Math.min(1, d / segs[i]);
      return {x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k};
    }
    d -= segs[i];
  }
  return {x: pts[pts.length - 1][0], y: pts[pts.length - 1][1]};
};

/** `top` picks the band of the map a short container shows (the map's y at its top edge); by default the middle. */
export const CityMap: React.FC<{width: number; height: number; route?: boolean; top?: number; children?: React.ReactNode}> = ({width, height, route = true, top, children}) => (
  <svg
    width={width}
    height={height}
    viewBox={top === undefined ? `0 0 ${MAP.w} ${MAP.h}` : `0 ${top} ${MAP.w} ${(MAP.w * height) / width}`}
    preserveAspectRatio="xMidYMid slice"
    style={{display: 'block'}}
  >
    <rect x={0} y={0} width={MAP.w} height={MAP.h} fill="#F2EFE9" />
    {/* parks */}
    <ellipse cx={70} cy={92} rx={48} ry={30} transform="rotate(-12 70 92)" fill="#D9EDCB" />
    <ellipse cx={364} cy={150} rx={38} ry={24} transform="rotate(8 364 150)" fill="#D9EDCB" />
    {/* the sea */}
    <path d="M0 262 C90 244 170 274 250 252 S380 222 430 238 L430 300 L0 300 Z" fill="#C3E3F3" />
    {/* side streets: a white road on a faint casing */}
    {SIDE.map((d) => (
      <path key={`c${d}`} d={d} stroke="#E4DED4" strokeWidth={10} fill="none" />
    ))}
    {SIDE.map((d) => (
      <path key={d} d={d} stroke="#FFFFFF" strokeWidth={7} fill="none" />
    ))}
    {/* main roads */}
    {MAIN.map((d) => (
      <path key={`c${d}`} d={d} stroke="#E8C979" strokeWidth={13} fill="none" />
    ))}
    {MAIN.map((d) => (
      <path key={d} d={d} stroke="#FFE7A4" strokeWidth={10} fill="none" />
    ))}
    {route ? (
      <>
        <path d={ROUTE.d} stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={ROUTE.d} stroke="#4E5054" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ) : null}
    {/* the pick-up: a green dot; the drop-off: a blue pin */}
    <circle cx={ROUTE.from.x} cy={ROUTE.from.y} r={11} fill="#2FD716" stroke="#FFFFFF" strokeWidth={4} />
    <g transform={`translate(${ROUTE.to.x} ${ROUTE.to.y})`}>
      <path d="M0 0 C-4 -8 -15 -14 -15 -27 A15 15 0 0 1 15 -27 C15 -14 4 -8 0 0 Z" fill="#009DE0" stroke="#FFFFFF" strokeWidth={3} />
      <circle cx={0} cy={-27} r={5.5} fill="#FFFFFF" />
    </g>
    {children}
  </svg>
);

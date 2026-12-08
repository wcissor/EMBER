// The shots (section 7 rows), drawn in the series' silhouette style: flat shapes, a 2 px rim light, two eye dots,
// no mouths. Each shot takes the global frame. Positions are screen px (1080×1920); figures use the rig's units.
import React from 'react';
import {C, VT} from './theme';
import {mix, rgba} from './color';
import {clamp01, ease, EASE, lerp, noise1D, springAt, T} from './motion';
import {ANA, BASE, Figure, handAt, joints, makeKid, secondary, withBlink, type Build, type Pose, type Rim, type Secondary} from './chars/rig';
import {Defs, Door, Lamp, NightWindow, Pool, Tea} from './room';
import {Screen, cursorFor} from './ui';
import {END, SCREEN} from './layout';
import {APPLY_CLICKS, CHIP_CLICKS, DOOR_OPENS, FRENZY_CLICKS, GLASS_DOWN, HITS, LINE_CUES, MUM_ENTERS, SHOW_CLICK} from './grid';
import {LOGO, LOGO_DIAMONDS, LOGO_MONOGRAM, LOGO_POINTS} from './logoData';

export const KID = makeKid(() => true, {id: 'husser'}); // a plain hoodie, hood up

const pose = (p: Partial<Pose>): Pose => ({...BASE, ...p});

/** A figure placed at screen (x, y) = its origin (feet when standing), u screen px per figure unit. */
const Actor: React.FC<{
  b: Build; p: Pose; x: number; y: number; u: number; rim: Rim; sec?: Secondary;
  holdL?: React.ReactNode; holdR?: React.ReactNode; overlay?: React.ReactNode;
}> = ({b, p, x, y, u, rim, sec, holdL, holdR, overlay}) => (
  <g transform={`translate(${x} ${y}) scale(${u})`}>
    <Figure b={b} p={p} rim={rim} unitPx={u} sec={sec} holdL={holdL} holdR={holdR} overlay={overlay} />
  </g>
);

/** «huss»: one short, sharp exhale. 0 → 1 in 2 frames, then back over ~8. */
export const hussEnv = (f: number, hits: number[]) =>
  Math.max(0, ...hits.map((h) => {
    const t = f - h;
    if (t < 0) return 0;
    if (t < 2) return t / 2;
    return Math.exp(-(t - 2) / 4);
  }));
const ALL_HUSS = [...HITS.calm, ...HITS.reply, ...HITS.frenzy, ...HITS.both];
/** Apply the breath to a pose: the torso drops forward, the head nods, the lids narrow. */
const breathe = (p: Pose, k: number, dir = 1): Pose => ({
  ...p,
  lean: p.lean + dir * -3.2 * k,
  headTilt: p.headTilt + dir * -2.4 * k,
  sy: p.sy * (1 - 0.018 * k),
  eyeOpen: p.eyeOpen * (1 - 0.45 * k),
});

const SVG: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, ...style}}>
    <Defs />
    {children}
  </svg>
);

// ───────────────────────────── S1 · POV over his hands ─────────────────────────────
const LID = {x: SCREEN.x - 16, y: SCREEN.y - 16, w: SCREEN.w + 32, h: SCREEN.h + 40};
const DECK = {y0: LID.y + LID.h + 4, y1: 1372, x0a: LID.x, x1a: LID.x + LID.w, x0b: -60, x1b: 1140};
const deckX = (t: number, y: number) => {
  const k = (y - DECK.y0) / (DECK.y1 - DECK.y0);
  const a = lerp(DECK.x0a, DECK.x0b, k);
  const b = lerp(DECK.x1a, DECK.x1b, k);
  return lerp(a, b, t);
};

/** The back of a hand lying on the deck, seen from his eye height: fingers together and short (foreshortened), the
 *  thumb tucked on the inside. Local units: knuckles 100 wide, wrist at 0,0, fingers toward −y. side 1 = right hand
 *  (thumb on the left), −1 = left hand. `tap` presses the index fingertip down. */
const HandShape: React.FC<{side: 1 | -1; tap?: number; point?: boolean}> = ({side, tap = 0, point = false}) => (
  <g transform={`scale(${side} 1)`}>
    <path d="M-36 8 C-40 -8 -46 -20 -48 -34 L50 -32 C46 -18 40 -6 36 8 Z" />
    <path d="M-38 -2 C-50 -10 -60 -22 -62 -32 C-63 -40 -56 -45 -49 -39 L-40 -24 Z" />
    {point ? (
      // on the trackpad: the index finger out flat, the other three curled under (only their knuckles show)
      <>
        <rect x={-47} y={-92 + 8 * tap} width={22} height={62 - 8 * tap} rx={11} />
        <rect x={-24} y={-52} width={25} height={24} rx={12} />
        <rect x={0} y={-50} width={25} height={22} rx={12} />
        <rect x={25} y={-45} width={24} height={18} rx={11} />
      </>
    ) : (
      <>
        <rect x={-48} y={-62} width={25} height={34} rx={12.5} />
        <rect x={-24} y={-68} width={25} height={40} rx={12.5} />
        <rect x={0} y={-64} width={25} height={36} rx={12.5} />
        <rect x={25} y={-55} width={24} height={27} rx={12} />
      </>
    )}
  </g>
);
/** The hoodie sleeve from the wrist down out of frame, widening toward the lens (same local units). */
const SleeveShape: React.FC = () => <path d="M-52 2 Q0 -8 52 2 L80 420 L-80 420 Z" />;

/** One forearm and hand, lit on its top edges by the screen. Placed with translate · rotate · scale(s). The hand
 *  catches a little of the screen's light, the sleeve stays dark. */
const ArmPOV: React.FC<{side: 1 | -1; s: number; tap?: number; point?: boolean}> = ({side, s, tap, point}) => {
  const lift = 3.2 / s; // the rim's width in local units: ~3 px on screen
  return (
    <g>
      <g transform={`translate(0 ${-lift})`} fill={rgba(C.rimCool, 0.6)}>
        <HandShape side={side} tap={tap} point={point} />
      </g>
      <g fill={mix(C.shadow, C.screenEdge, 0.16)}>
        <HandShape side={side} tap={tap} point={point} />
      </g>
      <g transform={`translate(0 ${-lift})`} fill={rgba(C.rimCool, 0.4)}>
        <SleeveShape />
      </g>
      <g fill={mix(C.shadow, '#000000', 0.2)}>
        <SleeveShape />
      </g>
    </g>
  );
};

export const S1: React.FC<{f: number; mode: 'roles' | 'filters'; zoom?: {s: number; ox: number; oy: number}}> = ({f, mode, zoom}) => {
  const cur = cursorFor(f, mode);
  const clicks = mode === 'roles' ? APPLY_CLICKS : [...CHIP_CLICKS, SHOW_CLICK];
  const tapK = Math.max(0, ...clicks.map((c) => (f >= c && f < c + 2 ? 1 : f === c - 1 ? 0.5 : 0)));
  // the right hand rides the trackpad and follows the cursor a little (trackpad strokes are short)
  const hx = 720 + (cur.x - 700) * 0.14 + (mode === 'filters' ? noise1D('jit', f * 0.9) * 3 : 0);
  const hy = 1440 + (cur.y - 430) * 0.05;
  const frantic = mode === 'filters';
  const z = zoom ?? {s: 1, ox: 540, oy: 960};
  const lampFlicker = 1 + 0.015 * noise1D('lamp', f / 20);
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${z.s})`, transformOrigin: `${z.ox}px ${z.oy}px`}}>
      <SVG>
        <defs>
          <linearGradient id="deck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262B3A" />
            <stop offset="100%" stopColor="#151925" />
          </linearGradient>
          <linearGradient id="deskTop" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={mix(C.deskTop, C.lamp, 0.25)} />
            <stop offset="55%" stopColor={C.deskTop} />
            <stop offset="100%" stopColor={C.desk} />
          </linearGradient>
          <radialGradient id="spill" cx="50%" cy="0%" r="70%">
            <stop offset="0%" stopColor={C.screen} stopOpacity={0.34} />
            <stop offset="100%" stopColor={C.screen} stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
        <Pool id="lampPool" cx={-40} cy={760} rx={560} ry={700} o={0.75 * lampFlicker} />
        {/* the desk, receding to the wall */}
        <rect x={0} y={1070} width={1080} height={850} fill="url(#deskTop)" />
        <rect x={0} y={1066} width={1080} height={6} fill={mix(C.desk, '#000000', 0.4)} />
        <Pool id="lampPool" cx={60} cy={1500} rx={520} ry={360} o={0.55 * lampFlicker} />
        {/* laptop lid and bezel */}
        <rect x={LID.x - 4} y={LID.y - 4} width={LID.w + 8} height={LID.h + 10} rx={26} fill="#07090F" />
        <rect x={LID.x} y={LID.y} width={LID.w} height={LID.h} rx={22} fill="#0E1119" />
        <circle cx={540} cy={LID.y + 9} r={3.2} fill="#1E2433" />
        <rect x={LID.x + 2} y={LID.y + 1} width={LID.w - 4} height={2} rx={1} fill={rgba(C.lampCore, 0.16)} />
        {/* the keyboard deck in perspective */}
        <path d={`M${DECK.x0a} ${DECK.y0} L${DECK.x1a} ${DECK.y0} L${DECK.x1b} ${DECK.y1} L${DECK.x0b} ${DECK.y1} Z`} fill="url(#deck)" />
        <rect x={DECK.x0a + 40} y={DECK.y0 - 4} width={DECK.x1a - DECK.x0a - 80} height={6} rx={3} fill="#0A0C12" />
        {Array.from({length: 5}, (_, r) => {
          const y0 = DECK.y0 + 12 + r * 19.5;
          const y1 = y0 + 15.5;
          const n = 14;
          return Array.from({length: n}, (_, i) => {
            const t0 = 0.07 + (i / n) * 0.86;
            const t1 = t0 + 0.86 / n - 0.006;
            const pts = [[deckX(t0, y0), y0], [deckX(t1, y0), y0], [deckX(t1, y1), y1], [deckX(t0, y1), y1]];
            return <path key={`${r}-${i}`} d={`M${pts.map((q) => q.join(' ')).join(' L')} Z`} fill="#0B0D14" stroke={rgba(C.screen, 0.07)} strokeWidth={1} />;
          });
        })}
        {(() => {
          const y0 = DECK.y0 + 116;
          const y1 = DECK.y1 - 12;
          const pts = [[deckX(0.33, y0), y0], [deckX(0.67, y0), y0], [deckX(0.66, y1), y1], [deckX(0.34, y1), y1]];
          return <path d={`M${pts.map((q) => q.join(' ')).join(' L')} Z`} fill="#202536" stroke={rgba(C.screen, 0.16)} strokeWidth={1.5} />;
        })()}
        <rect x={0} y={DECK.y0} width={1080} height={DECK.y1 - DECK.y0 + 400} fill="url(#spill)" opacity={0.9} />
      </SVG>
      {/* the screen: the site, composited square into the lid */}
      <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, overflow: 'hidden', borderRadius: 4}}>
        <Screen f={f} mode={mode} />
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 40%)'}} />
      </div>
      <SVG>
        {/* his hands: the left on the keys, the right on the trackpad; hoodie sleeves run out of frame */}
        <g transform={`translate(${300 + (frantic ? noise1D('lh', f * 0.7) * 2 : 0)} 1404) rotate(28) scale(1.6)`}>
          <ArmPOV side={-1} s={1.6} />
        </g>
        <g transform={`translate(${hx} ${hy + tapK * 2}) rotate(-24) scale(1.8)`}>
          <ArmPOV side={1} s={1.8} tap={tapK} point />
        </g>
      </SVG>
    </div>
  );
};

// ───────────────────────────── S2 · side profile, window behind ─────────────────────────────
const SIDE = {x: 720, y: 1674, u: 11.5, floor: 1700, deskY: 1232};

export const S2: React.FC<{f: number; frantic?: boolean}> = ({f, frantic = false}) => {
  // ×1.5 picture speed for the frantic take
  const t = frantic ? f * 1.5 : f;
  const per = frantic ? 4.2 : 7;
  const bounce = Math.sin((2 * Math.PI * t) / per);
  const hits = frantic ? HITS.frenzy : HITS.calm;
  const taps = frantic ? FRENZY_CLICKS : HITS.calm;
  const k = hussEnv(f, hits);
  const tap = Math.max(0, ...taps.map((c) => (f >= c && f < c + 2 ? 1 : 0)));
  let p = pose({
    profile: 1, facing: -1, headTurn: -1, y: 24, lean: frantic ? -19 : -14, headTilt: frantic ? 8 : 6,
    legL: [90, -90], legR: [86 + bounce * (frantic ? 7 : 4), -86 - bounce * (frantic ? 7 : 4) + 3],
    armL: [33, 78 + tap * 6], armR: [36, 74 + tap * 6], lookY: 0.35, eyes: 'open', eyeOpen: 0.55,
  });
  if (frantic) p = {...p, headTilt: p.headTilt + noise1D('fh', t / 3) * 3};
  p = breathe(p, k);
  p = withBlink(p, 'side', f);
  const sec: Secondary = {swing: frantic ? noise1D('fs', t / 2) * 8 : 0, breathe: 1 + 0.01 * Math.sin((2 * Math.PI * f) / 60), t: f / 30};
  const glow = 0.82 + 0.18 * (frantic ? Math.abs(noise1D('sg', t / 2)) : 0.5);
  return (
    <SVG>
      <defs>
        <linearGradient id="wedge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={C.screen} stopOpacity={0.2} />
          <stop offset="100%" stopColor={C.screen} stopOpacity={0} />
        </linearGradient>
        <filter id="wedgeBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={22} />
        </filter>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
      <NightWindow x={460} y={500} w={500} h={600} f={f} />
      <Pool id="lampPool" cx={60} cy={1100} rx={460} ry={520} o={0.85} />
      {/* floor */}
      <rect x={0} y={SIDE.floor} width={1080} height={220} fill={C.floor} />
      <rect x={0} y={SIDE.floor - 4} width={1080} height={6} fill={mix(C.wallLow, '#000000', 0.4)} />
      {/* desk and lamp */}
      <rect x={-20} y={SIDE.deskY} width={520} height={30} fill={C.desk} />
      <rect x={-20} y={SIDE.deskY} width={520} height={5} fill={mix(C.deskTop, C.lamp, 0.35)} />
      <rect x={30} y={SIDE.deskY + 30} width={24} height={SIDE.floor - SIDE.deskY - 30} fill={C.desk} />
      <rect x={440} y={SIDE.deskY + 30} width={24} height={SIDE.floor - SIDE.deskY - 30} fill={C.desk} />
      <Lamp x={70} y={SIDE.deskY} s={1.25} />
      {/* laptop, side on: the lid's screen faces him */}
      <rect x={176} y={SIDE.deskY - 13} width={262} height={13} rx={4} fill="#0E1119" />
      <path d={`M180 ${SIDE.deskY - 12} L150 ${SIDE.deskY - 300} L162 ${SIDE.deskY - 302} L192 ${SIDE.deskY - 13} Z`} fill="#0E1119" />
      <path d={`M170 ${SIDE.deskY - 280} L193 ${SIDE.deskY - 30} L700 ${SIDE.deskY - 150} L700 ${SIDE.deskY - 400} Z`} fill="url(#wedge)" opacity={glow} filter="url(#wedgeBlur)" />
      <path d={`M163 ${SIDE.deskY - 296} L191 ${SIDE.deskY - 16}`} stroke={C.screenEdge} strokeWidth={3} opacity={0.9} />
      {/* chair */}
      <rect x={822} y={1030} width={40} height={400} rx={14} fill={mix(C.shadow, '#1A2035', 0.5)} />
      <rect x={600} y={1404} width={262} height={36} rx={14} fill={mix(C.shadow, '#1A2035', 0.5)} />
      <rect x={716} y={1440} width={22} height={170} fill={mix(C.shadow, '#1A2035', 0.4)} />
      <path d={`M600 1652 L860 1652 L846 1640 L614 1640 Z`} fill={mix(C.shadow, '#1A2035', 0.4)} />
      <circle cx={612} cy={1672} r={14} fill={C.shadow} />
      <circle cx={850} cy={1672} r={14} fill={C.shadow} />
      <circle cx={727} cy={1676} r={14} fill={C.shadow} />
      <Actor b={KID} p={p} x={SIDE.x} y={SIDE.y} u={SIDE.u} rim={{color: C.rimCool, dx: -1.3, dy: -0.2}} sec={sec} />
      {/* the screen's light on his face and hands */}
      <ellipse cx={520} cy={1080} rx={260} ry={300} fill="url(#screenPool)" opacity={0.45 * glow} />
    </SVG>
  );
};

// ───────────────────────────── S3 · front, from behind the laptop ─────────────────────────────
const FRONT = {kidX: 330, kidHeadY: 1060, u: 11, deskY: 1380, door: {x: 590, y: 548, w: 290, h: 812}};
const KID_HEAD_FU = 66; // seated: head centre above the figure origin (fu)
const ANA_HEAD_FU = 81.7; // standing

const kidFront = (f: number, extra: Partial<Pose> = {}): Pose => {
  let p = pose({profile: 0, facing: 1, y: 24, armL: [16, -78], armR: [16, -78], lookY: 0.55, eyes: 'open', eyeOpen: 0.55, headTilt: idleTilt(f), ...extra});
  p = breathe(p, hussEnv(f, ALL_HUSS));
  return withBlink(p, 'kid', f);
};
const idleTilt = (f: number) => noise1D('kid-idle', f / 50) * 1.6;

/** The back wall of the room as seen from the desk: shelf, door, the lamp's warm pool. */
const BackWall: React.FC<{f: number; open: number; door?: typeof FRONT.door; lamp?: {x: number; y: number}}> = ({f, open, door = FRONT.door, lamp}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
    {/* a shelf with books */}
    <rect x={70} y={782} width={280} height={12} fill={mix(C.wallLow, '#000000', 0.25)} />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={i} x={84 + i * 26 + (i > 3 ? 22 : 0)} y={782 - (52 + ((i * 17) % 23))} width={20} height={52 + ((i * 17) % 23)} fill={mix(C.wallLow, '#000000', 0.15 + (i % 3) * 0.08)} />
    ))}
    <Door x={door.x} y={door.y} w={door.w} h={door.h} open={open} />
    {open > 0 && <Pool id="hallPool" cx={door.x + door.w * 0.6} cy={door.y + door.h} rx={360} ry={180} o={open} />}
    {lamp && <Pool id="lampPool" cx={lamp.x} cy={lamp.y} rx={420} ry={520} o={0.9 + 0.03 * noise1D('l3', f / 20)} />}
  </g>
);

const LidBack: React.FC<{x: number; y: number; w: number; h: number; f: number}> = ({x, y, w, h, f}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={26} fill="#11141D" />
    <rect x={x + 8} y={y + 6} width={w - 16} height={h} rx={22} fill="#151925" />
    <path d={`M${x + 22} ${y + 1.5} L${x + w - 22} ${y + 1.5}`} stroke={C.screenEdge} strokeWidth={3} opacity={0.75 + 0.1 * noise1D('lid', f / 15)} />
    <rect x={x} y={y} width={w * 0.35} height={h} rx={26} fill={rgba(C.lamp, 0.05)} />
  </g>
);

/** The tray mum carries in: a glass on its saucer and a bowl of mürəbbə (fu, origin = tray centre). */
const TrayFu: React.FC<{glass: boolean}> = ({glass}) => (
  <g>
    <rect x={-14} y={-1} width={28} height={2.2} rx={0.8} fill={mix(C.desk, C.lamp, 0.15)} />
    {glass && (
      <g transform="translate(-5 -1) scale(0.11)">
        <Tea steam={0} />
      </g>
    )}
    <ellipse cx={7} cy={-2.2} rx={4.2} ry={1.6} fill={C.glass} opacity={0.85} />
    <ellipse cx={7} cy={-2.6} rx={3.4} ry={0.9} fill={mix(C.tea, '#7A1E1E', 0.5)} />
  </g>
);

/** Row 5's glass: lowered onto its saucer on the desk, landing on GLASS_DOWN. */
const GLASS_AT = {x: 700, y: 1404, s: 1.3};
const glassY = (f: number) => lerp(GLASS_AT.y - 40, GLASS_AT.y - 3, ease(f, 167, GLASS_DOWN - 167, EASE.inOut));
/** Her hand pinches the glass's rim until it is down, then lifts away into her silhouette. */
const handOnGlass = (f: number) => {
  if (f > GLASS_DOWN + 7) return null;
  const top = glassY(Math.min(f, GLASS_DOWN)) - 53 * GLASS_AT.s;
  const lift = ease(f, GLASS_DOWN + 1, 6, EASE.in);
  return {x: GLASS_AT.x + 6 + 40 * lift, y: top - 22 - 140 * lift};
};
/** Two-bone IK in screen px: the elbow for shoulder S, hand Hd; side −1 bends the elbow out to screen left. */
const elbow = (S: {x: number; y: number}, Hd: {x: number; y: number}, l1: number, l2: number, side: 1 | -1) => {
  const dx = Hd.x - S.x;
  const dy = Hd.y - S.y;
  const d = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, Math.hypot(dx, dy)));
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const base = Math.atan2(dy, dx);
  const ang = base + side * -a;
  return {x: S.x + Math.cos(ang) * l1, y: S.y + Math.sin(ang) * l1};
};

export const S3: React.FC<{f: number; take: 'a' | 'b'}> = ({f, take}) => {
  const open = take === 'a' ? ease(f, DOOR_OPENS, 9, EASE.out) : 1;
  const kid = kidFront(f);
  const kidY = FRONT.kidHeadY + KID_HEAD_FU * FRONT.u;
  const lampAt = {x: 110, y: FRONT.deskY};
  let mum: React.ReactNode = null;
  if (take === 'a' && f >= MUM_ENTERS - 2) {
    // in from the hall: two steps toward him
    const w = ease(f, MUM_ENTERS - 2, 167 - MUM_ENTERS + 2, (x) => x);
    const u = lerp(6.3, 7.4, w);
    const x = lerp(FRONT.door.x + FRONT.door.w + 30, FRONT.door.x + 150, ease(f, MUM_ENTERS - 2, 20, EASE.out)) - 60 * w;
    const footY = lerp(FRONT.door.y + FRONT.door.h, FRONT.door.y + FRONT.door.h + 24, w);
    const step = Math.sin(((f - MUM_ENTERS) / 10) * Math.PI);
    let p = pose({profile: 0.15, facing: -1, armL: [22, -98], armR: [22, -98], legL: [6 * step, 0], legR: [-6 * step, 0], y: -Math.abs(step) * 0.8, lookX: -0.5, headTurn: -0.25});
    p = withBlink(p, 'mum', f);
    const sec = secondary(p, [], f);
    const hands = handAt(ANA, p, 'L');
    const hands2 = handAt(ANA, p, 'R');
    const tray = (
      <g transform={`translate(${(hands.x + hands2.x) / 2} ${(hands.y + hands2.y) / 2 - 2})`}>
        <TrayFu glass />
      </g>
    );
    mum = (
      <g transform={`translate(${x} ${footY}) scale(${u})`}>
        <Figure b={ANA} p={p} rim={{color: C.rimWarm, dx: 1.2, dy: -0.4}} unitPx={u} sec={sec} overlay={tray} />
      </g>
    );
  }
  let arm: React.ReactNode = null;
  if (take === 'b') {
    // beside him, a little nearer the lens: lowers the glass onto its saucer (f GLASS_DOWN), straightens fast, speaks
    const u = 13;
    const bend = 1 - ease(f, GLASS_DOWN, 4, EASE.inOut);
    const talk = f >= LINE_CUES.tea.start && f < LINE_CUES.tea.end;
    let p = pose({
      profile: 0, facing: -1, y: 4.5 * bend, sy: 1 - 0.03 * bend, lean: -6 * bend, armL: [12, 8], armR: [10, 24],
      headTurn: -0.35, lookX: -0.7, lookY: lerp(0.15, 0.65, bend), headTilt: talk ? -3 + noise1D('mt', f / 6) * 1.5 : -2,
    });
    p = withBlink(p, 'mum3', f);
    const sec = secondary(p, [], f);
    const ox = 790;
    const oy = 720 + ANA_HEAD_FU * u;
    mum = (
      <g transform={`translate(${ox} ${oy}) scale(${u})`}>
        <Figure b={ANA} p={p} rim={{color: C.rimWarm, dx: 1.4, dy: -0.5}} unitPx={u} sec={sec} />
      </g>
    );
    // the arm that holds the glass: shoulder from the rig, hand on the glass's rim, elbow by two-bone IK
    const j = joints(ANA, p, sec.breathe);
    const S = {x: ox + u * (p.x + p.sx * j.sL.x), y: oy + u * (p.y + p.sy * j.sL.y)};
    const hand = handOnGlass(f);
    if (hand) {
      const E = elbow(S, hand, ANA.upperArm * u, ANA.foreArm * u, -1);
      const w = ANA.armW * u;
      const limb = (fill: string) => (
        <g>
          <path d={`M${S.x} ${S.y} L${E.x} ${E.y} L${hand.x} ${hand.y}`} stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx={hand.x} cy={hand.y} r={ANA.handR * u * 0.8} fill={fill} />
        </g>
      );
      arm = (
        <g>
          <g transform="translate(-5 -2.5)">{limb(C.rimWarm)}</g>
          {limb(C.shadow)}
        </g>
      );
    }
  }
  const glassOn = take === 'b';
  return (
    <SVG>
      <BackWall f={f} open={open} lamp={lampAt} />
      {take === 'a' && mum}
      <Actor b={KID} p={kid} x={FRONT.kidX} y={kidY} u={FRONT.u} rim={{color: C.rimWarm, dx: -1.2, dy: -0.5}} />
      <ellipse cx={FRONT.kidX} cy={1300} rx={340} ry={300} fill="url(#screenPool)" opacity={0.8} />
      {take === 'b' && mum}
      {/* the desk surface between the lens and him */}
      <rect x={0} y={FRONT.deskY} width={1080} height={600} fill={C.deskTop} />
      <rect x={0} y={FRONT.deskY} width={1080} height={5} fill={mix(C.deskTop, C.lamp, 0.4)} />
      <Pool id="lampPool" cx={lampAt.x} cy={FRONT.deskY + 120} rx={520} ry={260} o={0.9} />
      <Lamp x={lampAt.x} y={FRONT.deskY + 70} s={1.3} facing={1} />
      {glassOn && (
        <g>
          <g transform={`translate(${GLASS_AT.x} ${GLASS_AT.y})`}>
            <ellipse cx={0} cy={0} rx={40} ry={9} fill={mix(C.glass, '#000000', 0.15)} />
            <ellipse cx={0} cy={-2.4} rx={32} ry={5.6} fill={C.glass} opacity={0.85} />
          </g>
          <g transform={`translate(${GLASS_AT.x} ${glassY(f)})`}>
            <Tea s={GLASS_AT.s} steam={f >= GLASS_DOWN ? 1 : 0} t={f} saucer={false} />
          </g>
          {arm}
        </g>
      )}
      <LidBack x={40} y={1440} w={600} h={560} f={f} />
    </SVG>
  );
};

// ───────────────────────────── S4 · mum, close ─────────────────────────────
export const MUM_CLOSE = {x: 540, headY: 690, u: 30};
export const S4: React.FC<{f: number; mood: 'worried' | 'serious'}> = ({f, mood}) => {
  const u = MUM_CLOSE.u;
  const line = mood === 'worried' ? LINE_CUES.sleep : LINE_CUES.neighbour;
  const talk = f >= line.start && f < line.end;
  const lean = mood === 'serious' ? ease(f, 276, 70, EASE.inOut) : 0;
  let p = pose({
    profile: 0, facing: -1, headTurn: -0.18, lookX: -0.42, lookY: mood === 'worried' ? 0.25 : 0.05,
    headTilt: mood === 'worried' ? -7 + noise1D('w', f / 30) * 1.5 : -1.5 + (talk ? noise1D('s', f / 7) * 0.8 : 0),
    eyes: 'open', eyeOpen: mood === 'worried' ? 1 : lerp(0.85, 0.62, ease(f, 290, 20, EASE.inOut)),
    sx: 1 + 0.03 * lean, sy: 1 + 0.03 * lean,
  });
  if (mood === 'worried') p = withBlink(p, 'mum4', f);
  const sec = secondary(p, [], f);
  return (
    <SVG>
      <defs>
        <filter id="bokeh" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={28} />
        </filter>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
      <g filter="url(#bokeh)">
        <rect x={760} y={260} width={300} height={1100} fill={C.hall} opacity={0.34} />
        <circle cx={150} cy={1180} r={180} fill={C.lamp} opacity={0.4} />
        <circle cx={230} cy={420} r={46} fill={C.cityAmber} opacity={0.25} />
        <circle cx={120} cy={560} r={30} fill={C.cityAmber} opacity={0.2} />
      </g>
      <Pool id="lampPool" cx={60} cy={1100} rx={600} ry={800} o={0.6} />
      <g transform={`translate(${MUM_CLOSE.x} ${MUM_CLOSE.headY + ANA_HEAD_FU * u}) scale(${u})`}>
        <Figure b={ANA} p={p} rim={{color: C.rimWarm, dx: -2.4, dy: -0.8}} unitPx={u} sec={sec} />
      </g>
    </SVG>
  );
};

// ───────────────────────────── S5 · him, close / extra close ─────────────────────────────
export const S5: React.FC<{f: number; extra: boolean; from: number; to: number}> = ({f, extra, from, to}) => {
  const u = extra ? 36 : 26;
  const headY = extra ? 668 : 740;
  const narrow = extra ? ease(f, from + 4, to - from - 6, EASE.inOut) : 0;
  // the stare: eyes into the lens, no blink
  const p = pose({profile: 0, facing: 1, y: 24, armL: [10, 0], armR: [10, 0], eyes: 'open', eyeOpen: lerp(0.5, 0.26, narrow), headTilt: idleTilt(f) * 0.4});
  const push = extra ? 1 + 0.12 * ease(f, from, to - from, EASE.push) : 1;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '540px 990px'}}>
      <SVG>
        <defs>
          <filter id="bokeh5" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={30} />
          </filter>
          <linearGradient id="fromBelow" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={C.screen} stopOpacity={0.3} />
            <stop offset="100%" stopColor={C.screen} stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#wall)" />
        <g filter="url(#bokeh5)">
          <rect x={800} y={300} width={260} height={1200} fill={C.hall} opacity={0.3} />
          <rect x={40} y={760} width={300} height={40} fill={mix(C.wallLow, '#000000', 0.2)} />
          <circle cx={80} cy={1400} r={200} fill={C.lamp} opacity={0.3} />
        </g>
        <g transform={`translate(540 ${headY + KID_HEAD_FU * u}) scale(${u})`}>
          <Figure b={KID} p={p} rim={{color: C.rimWarm, dx: -2.2, dy: -0.6}} unitPx={u} />
        </g>
        <rect x={0} y={headY} width={1080} height={1920 - headY} fill="url(#fromBelow)" opacity={0.8} />
      </SVG>
    </div>
  );
};

// ───────────────────────────── S6 · the two-shot ─────────────────────────────
const TWO = {u: 8.6, kidX: 320, kidHeadY: 985, mumX: 760, mumHeadY: 958, deskY: 1250, door: {x: 520, y: 520, w: 250, h: 700}};
export const PHONE_AT = {x: 760, y: 1150};

export const S6: React.FC<{f: number}> = ({f}) => {
  const u = TWO.u;
  const huss = hussEnv(f, HITS.both);
  const look = ease(f, HITS.both[0] - 5, 5, EASE.out); // both look into the lens for the «huss»
  // him: eyes on the laptop, then into the lens
  let kid = pose({profile: 0, facing: 1, y: 24, armL: [16, -78], armR: [16, -78], lookY: lerp(0.55, 0, look), eyes: 'open', eyeOpen: 0.5, headTilt: idleTilt(f)});
  kid = breathe(kid, huss);
  kid = withBlink(kid, 'kid6', f);
  // mum: cut mid-sit (settles by ~f447), types fast, then the stare
  const sit = springAt(f, 437, 'settle');
  const typing = f >= 441 && f < HITS.both[0] - 3;
  const thumb = typing ? Math.sin(f * 2.1) * 3 : 0;
  let mum = pose({
    profile: 0, facing: 1, y: lerp(10, 19, clamp01(sit)), lean: lerp(-6, 0, clamp01(sit)),
    armL: [20 + thumb * 0.3, -112], armR: [20 - thumb * 0.3, -112],
    lookY: lerp(0.65, 0, look), lookX: lerp(-0.1, 0, look), eyes: 'open', eyeOpen: lerp(0.8, 0.5, look), headTilt: lerp(-4, 0, look),
  });
  mum = breathe(mum, huss);
  mum = withBlink(mum, 'mum6', f);
  const msec = secondary(mum, [], f);
  const kidY = TWO.kidHeadY + KID_HEAD_FU * u;
  const mumY = TWO.mumHeadY + (ANA_HEAD_FU - 19) * u;
  const hL = handAt(ANA, mum, 'L');
  const hR = handAt(ANA, mum, 'R');
  const phone = (
    <g transform={`translate(${(hL.x + hR.x) / 2} ${(hL.y + hR.y) / 2 - 2})`}>
      <rect x={-3.2} y={-5.6} width={6.4} height={11.2} rx={1.1} fill={C.shadow} />
      <rect x={-2.6} y={-5} width={5.2} height={10} rx={0.7} fill={mix(C.glass, C.screen, 0.4)} opacity={0.95} />
    </g>
  );
  return (
    <SVG>
      <BackWall f={f} open={1} door={TWO.door} lamp={{x: 80, y: TWO.deskY}} />
      <Actor b={KID} p={kid} x={TWO.kidX} y={kidY} u={u} rim={{color: C.rimWarm, dx: -1.1, dy: -0.5}} />
      <g transform={`translate(${TWO.mumX} ${mumY}) scale(${u})`}>
        <Figure b={ANA} p={mum} rim={{color: C.rimWarm, dx: 1.2, dy: -0.5}} unitPx={u} sec={msec} overlay={phone} />
      </g>
      {/* the phone's light on her, the screen's on him */}
      <ellipse cx={TWO.mumX} cy={TWO.mumHeadY + 120} rx={150} ry={200} fill="url(#screenPool)" opacity={0.55} />
      <ellipse cx={TWO.kidX} cy={1200} rx={260} ry={240} fill="url(#screenPool)" opacity={0.7} />
      <rect x={0} y={TWO.deskY} width={1080} height={700} fill={C.deskTop} />
      <rect x={0} y={TWO.deskY} width={1080} height={5} fill={mix(C.deskTop, C.lamp, 0.4)} />
      <Pool id="lampPool" cx={80} cy={TWO.deskY + 120} rx={480} ry={240} o={0.85} />
      <Lamp x={90} y={TWO.deskY + 60} s={1.05} />
      <g transform="translate(905 1290)">
        <ellipse cx={0} cy={0} rx={28} ry={7} fill={mix(C.glass, '#000000', 0.2)} />
        <g transform="translate(0 -4)">
          <Tea s={0.85} steam={0.6} t={f} />
        </g>
      </g>
      {/* his laptop from behind: the lid and the base */}
      <path d="M128 1572 L572 1572 L596 1600 L104 1600 Z" fill="#0C0F16" />
      <LidBack x={150} y={1310} w={400} h={264} f={f} />
    </SVG>
  );
};

// ───────────────────────────── End card ─────────────────────────────
export const LOGO_AT = END.logo; // higher than before, to make room for the QR code under it
export const EndLogo: React.FC<{f: number; at: number}> = ({f, at}) => {
  const t = ease(f + 1, at, T.logoIn, EASE.ui); // visible from the cut's own frame
  const k = (LOGO_AT.r / 100) * (0.96 + 0.04 * t);
  const mid = (LOGO.ringIn + LOGO.ringOut) / 2;
  return (
    <g transform={`translate(${LOGO_AT.cx} ${LOGO_AT.cy}) scale(${k})`} opacity={t}>
      <path d={LOGO_POINTS} fill="#FFFFFF" />
      <circle r={mid} fill="none" stroke="#FFFFFF" strokeWidth={LOGO.ringOut - LOGO.ringIn} />
      <circle r={LOGO.ringIn} fill={VT.navy} />
      {LOGO_DIAMONDS.map((d, i) => (
        <path key={i} d={d} fill="#FFFFFF" fillRule="evenodd" />
      ))}
      <path d={LOGO_MONOGRAM} fill="#FFFFFF" fillRule="evenodd" />
    </g>
  );
};

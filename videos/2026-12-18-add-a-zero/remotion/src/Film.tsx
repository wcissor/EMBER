// The reel «Add a zero», one composition. Every cue comes from the voice timeline (timeline.json): the hook CV and
// its zero, the dive through that zero into the planet, the steps and the confirmed hours, the certificate on the
// light sheet, the real verify page, the dare, and the end card where the rejected zero closes the logo's ring.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {E, lerp, prog} from './anim';
import {C} from './config';
import {FONT, ensureFonts} from './fonts';
import {Statement, fromLine} from './Statement';
import {CVCard, counterAt} from './scenes/CV';
import {PlanetBody, PlanetOverlay, PL} from './scenes/Planet';
import {CertMorph, SHEET_TOP, Sheet} from './scenes/Certificate';
import {RecordCard, VerifyWindow} from './scenes/Verify';
import {EndCard, type EndCues} from './scenes/End';
import {lineAt} from './timeline';
import {CERT_IN, CERT_MORPH, DARE, DIVE, EC_BASE, HOOK, L4, L5, LIFT, MARK, PC, SETTLE, SHEET_RISE, VC} from './cues';

/* ---------- cues (src/cues.ts, shared with the sound mix) ---------- */
/** The hook's first word is already on screen at frame 0. */
const HOOK_WORDS = fromLine('L1', 0, 6, {accent: [3], br: [2, 3]}).map((w, i) => (i === 0 ? {...w, at: -6} : w));
const PIVOT = counterAt('300', 2);
/** The end card picks the dare's zero up where it leaves the frame. */
const EC: EndCues = (() => {
  const t = EC_BASE.enter - DARE.drop;
  const z = counterAt('160', 2);
  return {...EC_BASE, zeroX0: z.x + 2.2 * t, rot0: 2.6 * t};
})();

/* ---------- the steps list (L4): the site's numbered steps ---------- */
const Steps: React.FC<{f: number}> = ({f}) => {
  const rows = [
    {n: '1', text: 'PICK A ROLE', at: L4(1)},
    {n: '2', text: 'APPLY', at: L4(4)},
    {n: '3', text: 'SHOW UP', at: L4(6)},
  ];
  const exit = prog(f, lineAt('L5') - 6, 8, E.in);
  if (f < rows[0].at - 3 || exit >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 96, top: 296, fontFamily: FONT, opacity: 1 - exit, transform: `translateY(${-24 * exit}px)`}}>
      {rows.map((r, i) => {
        const t = prog(f, r.at - 2, 8, E.expo);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 26, height: 96, opacity: t, transform: `translateY(${(1 - t) * 18}px)`}}>
            <span style={{fontWeight: 800, fontSize: 92, lineHeight: 1, color: C.bright, width: 58, letterSpacing: '-0.03em'}}>{r.n}</span>
            <span style={{fontWeight: 700, fontSize: 72, lineHeight: 1, color: C.white, letterSpacing: '-0.03em'}}>{r.text}</span>
          </div>
        );
      })}
    </div>
  );
};

export const Film: React.FC = () => {
  ensureFonts();
  const f = useCurrentFrame();

  /* camera: a slow push on the hook CV, then the dive through the added zero */
  const dv = prog(f, DIVE.start, DIVE.dur, E.linear);
  const push = 1 + 0.035 * prog(f, 0, DIVE.start, E.soft);
  const sCV = Math.exp(lerp(Math.log(push), Math.log(90), Math.pow(dv, 2.2)));
  const pe = E.inOut(dv);
  const sP = Math.exp(lerp(Math.log(0.07), 0, pe)) * (1 + 0.04 * (1 - prog(f, SETTLE, 24, E.out)) * (dv >= 1 ? 1 : 0));
  const pX = lerp(PIVOT.x, PL.cx, pe), pY = lerp(PIVOT.y, PL.cy, pe);
  const yaw = lerp(-1.25, 0, prog(f, DIVE.portal, 70, E.out));
  const planetOn = f >= DIVE.portal && f < PC.hideAt;
  const hookOn = f < DIVE.start + DIVE.dur - 2;

  /* sheet: rises with the certificate, then lifts off to reveal the verify page */
  const rise = prog(f, CERT_IN, SHEET_RISE, E.out);
  const lift = prog(f, LIFT.at, LIFT.dur, E.inOut);
  const sheetTop = lerp(1920, SHEET_TOP, rise) - 2000 * lift;
  const sheetOn = f >= CERT_IN && f < LIFT.at + LIFT.dur;
  const verifyOn = f >= LIFT.at && f < DARE.start;
  const dareOn = f >= DARE.start && f < EC.enter;
  const endOn = f >= EC.enter;
  const darePush = 1 + 0.03 * prog(f, DARE.start, EC.enter - DARE.start, E.soft);
  const darePivot = counterAt('160', 2);

  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {planetOn ? (
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: `translate(${pX}px, ${pY}px) scale(${sP}) translate(${-PL.cx}px, ${-PL.cy}px)`}}>
          <PlanetBody yaw={yaw} />
          {f >= SETTLE ? <PlanetOverlay f={f} cues={PC} /> : null}
        </div>
      ) : null}

      {hookOn ? (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${PIVOT.x}px ${PIVOT.y}px`, transform: `scale(${sCV})`}}>
          <CVCard f={f} roleType={HOOK.roleType} caretFrom={HOOK.caretToHours} digits="" typeDigits={{text: '300', at: HOOK.digits}} newZeroIndex={2} portal={prog(f, DIVE.portal, 5, E.out)} />
        </div>
      ) : null}

      {verifyOn ? (
        <>
          <VerifyWindow f={f} c={VC} />
          <RecordCard f={f} at={VC.result} />
        </>
      ) : null}

      {sheetOn ? (
        <>
          <Sheet top={sheetTop} />
          <CertMorph f={f} at={CERT_IN} dur={CERT_MORPH} mark={prog(f, MARK.at, MARK.dur, E.out)} offsetY={-2000 * lift} />
        </>
      ) : null}

      {dareOn ? (
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${darePivot.x}px ${darePivot.y}px`, transform: `scale(${darePush})`}}>
          <CVCard f={f} digits="16" typeDigits={{text: '0', at: [DARE.zero]}} newZeroIndex={2} certLine record={{at: DARE.record}} reject={{at: DARE.reject, dropAt: DARE.drop}} />
        </div>
      ) : null}

      {endOn ? <EndCard f={f} c={EC} /> : null}

      {/* statements, timed to the voice */}
      <Statement f={f} words={HOOK_WORDS} exit={lineAt('L2') - 6} />
      <Statement f={f} words={fromLine('L2', 0, 3, {accent: [3]})} exit={DIVE.start} />
      <Statement f={f} words={fromLine('L3', 0, 6, {accent: [3, 4], br: [1, 4]})} exit={lineAt('L4') - 6} />
      <Steps f={f} />
      <Statement f={f} words={fromLine('L5', 0, 4, {accent: [2], br: [1]})} exit={L5(5) - 2} />
      <Statement f={f} words={fromLine('L5', 6, 11, {accent: [11], br: [9]})} exit={CERT_IN - 6} />
      <Statement
        f={f}
        words={fromLine('L6', 0, 5, {accent: [5], br: [1]})}
        exit={LIFT.at - 2}
        color={C.ink}
        accent={C.accent}
        y={300 + (sheetTop - SHEET_TOP)}
      />
      <Statement f={f} words={fromLine('L8', 0, 6, {accent: [5], br: [2]})} exit={EC.enter - 8} />
      <Statement f={f} words={fromLine('L9', 1, 4, {accent: [3, 4], br: [2]})} exit={1e9} align="center" x={90} w={900} y={620} size={100} />
    </AbsoluteFill>
  );
};

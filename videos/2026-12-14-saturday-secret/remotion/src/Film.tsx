// The whole reel: one of three hooks, then the shared body, then the end card. Shots are picked from the timeline
// (timeline.json); captions, screen cards and the two whole-frame hits are drawn over the 3D frame.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, ramp} from './anim';
import type {Hook} from './config';
import {ensureFonts} from './fonts';
import {BODY, hookBeats, hookDur, type BeatT} from './timeline';
import {BeatCaptions} from './ui/Captions';
import {CatalogScreen, CVScreen, EndCard, JobsScreen, ScreenCard} from './ui/Screens';
import {HookA, HookB, HookC, Shades, shadesHit, Sneak} from './shots/Home';
import {
  bagRect, Boulevard, Jobs, jobsCam, jobsPose, jobsTimes, Mums, NotTrash, notTrashCam, notTrashPose, notTrashTimes, Pay1, Pay2, Pay3, pay3Hit,
  phoneRect, Pickup, Spotted, Vt, vtCam, vtPose, vtTimes, Where,
} from './shots/Beach';

type P = {b: BeatT; f: number; gf: number};

const SHOTS: Record<string, React.FC<P>> = {
  hookA: HookA, hookB: HookB, hookC: HookC,
  sneak: Sneak, shades: Shades,
  boulevard: Boulevard, pickup: Pickup, spotted: Spotted, pay1: Pay1, pay2: Pay2, pay3: Pay3,
  jobs: Jobs, notTrash: NotTrash, where: Where, vt: Vt, mums: Mums,
};

/** A short scale pump on the whole frame (used twice: the sunglasses landing, and "Nothing?"). */
const hit = (f: number, at: number, amt: number) => 1 + amt * Math.sin(Math.PI * ramp(f, at, at + 7, EASE.linear));

const Overlay: React.FC<P> = ({b, f, gf}) => {
  if (b.shot === 'jobs') {
    const T = jobsTimes(b);
    const from = phoneRect(jobsPose(b, T.open, gf - f + T.open), jobsCam(b, T.open));
    return (
      <ScreenCard f={f} open={T.open} close={T.close} from={from}>
        <JobsScreen f={f} ins={T.ins} stamp={T.stamp} />
      </ScreenCard>
    );
  }
  if (b.shot === 'notTrash') {
    const T = notTrashTimes(b);
    const from = bagRect(notTrashPose(b, T.open, gf - f + T.open), notTrashCam(b, T.open));
    return (
      <ScreenCard f={f} open={T.open} close={T.close} from={from}>
        <CVScreen f={f} add={T.add} />
      </ScreenCard>
    );
  }
  if (b.shot === 'vt') {
    const T = vtTimes(b);
    const from = phoneRect(vtPose(b, T.open, gf - f + T.open), vtCam(b, T.open));
    return (
      <ScreenCard f={f} open={T.open} close={T.close} from={from}>
        <CatalogScreen f={f} rise={T.rise} scroll={ramp(f, T.scroll[0], T.scroll[1])} />
      </ScreenCard>
    );
  }
  return null;
};

export const Film: React.FC<{hook: Hook; clean?: boolean}> = ({hook, clean}) => {
  ensureFonts();
  const gf = useCurrentFrame();
  const hd = hookDur(hook);
  let b: BeatT;
  let f: number;
  if (gf < hd) {
    const hb = hookBeats(hook);
    b = hb.find((x) => gf >= x.start && gf < x.start + x.dur) ?? hb[hb.length - 1];
    f = gf - b.start;
  } else {
    const bf = gf - hd;
    b = BODY.beats.find((x) => bf >= x.start && bf < x.start + x.dur) ?? BODY.beats[BODY.beats.length - 1];
    f = bf - b.start;
  }
  if (b.shot === 'end') {
    return (
      <AbsoluteFill>
        <EndCard f={f} />
      </AbsoluteFill>
    );
  }
  const Shot = SHOTS[b.shot];
  const scale = b.shot === 'shades' ? hit(f, shadesHit(b), 0.035) : b.shot === 'pay3' ? hit(f, pay3Hit(b), 0.03) : 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${scale})`}}>
        <Shot b={b} f={f} gf={gf} />
      </AbsoluteFill>
      {clean ? null : (
        <>
          <Overlay b={b} f={f} gf={gf} />
          {/* in the last shot the caption leaves before the son turns to camera, so it never crosses his face */}
          <BeatCaptions f={f} b={b} hold={b.shot === 'mums' ? 6 : undefined} />
        </>
      )}
    </AbsoluteFill>
  );
};

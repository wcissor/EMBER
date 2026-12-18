// The whole reel: the hook, the interview, the end card. Shots are picked from the timeline (timeline.json);
// captions, the POV title and the verify page are drawn over the 3D frame.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Hook as HookId} from './config';
import {useFontsReady} from './fonts';
import {BODY, hookBeats, hookDur, type BeatT} from './timeline';
import {BeatCaptions} from './ui/Captions';
import {EndCard, PovTitle, ScreenCard, VerifyScreen} from './ui/Screens';
import {AskId, CallMe, Check, checkCam, checkPose, Excuse, Fall, Hook, phoneRect, Smug, Sweat} from './shots/Interview';
import {checkTimes, lineEnd} from './shots/times';

type P = {b: BeatT; f: number; gf: number};

const SHOTS: Record<string, React.FC<P>> = {hook: Hook, smug: Smug, askId: AskId, sweat: Sweat, check: Check, excuse: Excuse, fall: Fall, callme: CallMe};

/** Which beat a film frame falls in, and the frame within it. */
export const beatAt = (hook: HookId, gf: number): {b: BeatT; f: number} => {
  const hd = hookDur(hook);
  if (gf < hd) {
    const hb = hookBeats(hook);
    const b = hb.find((x) => gf >= x.start && gf < x.start + x.dur) ?? hb[hb.length - 1];
    return {b, f: gf - b.start};
  }
  const bf = gf - hd;
  const b = BODY.beats.find((x) => bf >= x.start && bf < x.start + x.dur) ?? BODY.beats[BODY.beats.length - 1];
  return {b, f: bf - b.start};
};

const Overlay: React.FC<P & {hook: HookId}> = ({b, f, gf, hook}) => {
  if (b.shot === 'hook' || b.shot === 'smug') {
    // the POV title holds through the hook and the smug reply (about 2.3 s to read 5 words)
    const smug = BODY.beats.find((x) => x.shot === 'smug')!;
    const t = b.shot === 'hook' ? f : f + hookDur(hook);
    return <PovTitle f={t} out={hookDur(hook) + smug.dur - 8} />;
  }
  if (b.shot === 'check') {
    const T = checkTimes(b);
    const from = phoneRect(checkPose(b, T.open, gf - f + T.open), checkCam(b, T.open));
    return (
      <ScreenCard f={f} open={T.open} from={from}>
        <VerifyScreen f={f} T={T} />
      </ScreenCard>
    );
  }
  return null;
};

export const Film: React.FC<{hook: HookId; clean?: boolean}> = ({hook, clean}) => {
  const ready = useFontsReady();
  const gf = useCurrentFrame();
  if (!ready) return null;
  const {b, f} = beatAt(hook, gf);
  if (b.shot === 'end') {
    return (
      <AbsoluteFill>
        <EndCard f={f} />
      </AbsoluteFill>
    );
  }
  const Shot = SHOTS[b.shot];
  // in the check, "Yoxlama pulsuzdur." is gone by the time the page opens (it would draw over the card); "Otuz." needs no
  // caption (the page shows 30 saat)
  const hide = (id: string) => id === 'b4';
  const hold = b.shot === 'check' ? checkTimes(b).open - lineEnd(b, 'b3') : undefined;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Shot b={b} f={f} gf={gf} />
      {clean ? null : (
        <>
          <Overlay b={b} f={f} gf={gf} hook={hook} />
          <BeatCaptions f={f} b={b} hold={hold} hide={hide} />
        </>
      )}
    </AbsoluteFill>
  );
};

// The film: one continuous timeline (shots are frame ranges of it), plus the poster and the 8 s idle loop.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT, TL} from './config';
import {BAR, GO_LIVE, HOOK_TOP} from './layout';
import {C, rgba} from './theme';
import {ensureFonts} from './fonts';
import {Field} from './Field';
import {Grain} from './Grain';
import {Plan, Sentence} from './Prompt';
import {Diagram} from './Diagram';
import {Bar2, Chat, GoLive, Ring, Sweep, Tags, TestsPanel} from './Right';
import {End, EndDrop} from './End';
import {SafeArea, Statement} from './ui';
import {Mode, camAt, pumpAt} from './state';

export type FilmProps = {mode?: Mode; safe?: boolean; frameOffset?: number};

export const Film: React.FC<FilmProps> = ({mode = 'film', safe = false, frameOffset = 0}) => {
  ensureFonts();
  const f = useCurrentFrame() + frameOffset;
  const film = mode === 'film';
  const cam = camAt(f, mode);
  const pump = film ? pumpAt(f) : 1;
  const grain = 0.055;
  return (
    <AbsoluteFill style={{background: C.stone, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${pump})`}}>
        <Field f={f} />
        {film ? <EndDrop f={f} /> : null}
        <AbsoluteFill style={{transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`, transformOrigin: '0 0'}}>
          <Plan f={f} mode={mode} />
          <Sentence f={f} mode={mode} />
          <Diagram f={f} mode={mode} />
        </AbsoluteFill>
        {film ? (
          <>
            <Statement f={f} kind="hook" top={HOOK_TOP} text={TEXT.hook} inAt={TL.hookIn} outAt={TL.hookOut} />
            <Statement f={f} text={TEXT.builds} inAt={TL.buildsIn} outAt={TL.buildsOut} />
            <Statement f={f} text={TEXT.layers} inAt={TL.layersIn} outAt={TL.layersOut} />
            <Statement f={f} text={TEXT.code} inAt={TL.codeIn} outAt={TL.codeOut} />
            <Statement f={f} text={TEXT.tested} inAt={TL.testedIn} outAt={TL.testedOut} />
            <Statement f={f} text={TEXT.live} inAt={TL.liveIn} outAt={TL.liveOut} />
            <Statement f={f} text={TEXT.change} inAt={TL.changeIn} outAt={TL.changeOut} />
            <Sweep f={f} />
            <TestsPanel f={f} />
            <GoLive f={f} />
            <Chat f={f} />
            <Bar2 f={f} />
            <Ring f={f} at={TL.send} x={BAR.x + BAR.w - 50} y={BAR.y + BAR.h2 - 48} color="rgba(255,255,255,0.9)" />
            <Ring f={f} at={TL.tap} x={GO_LIVE.x + GO_LIVE.w / 2} y={GO_LIVE.y + GO_LIVE.h / 2} color={rgba(C.maroon, 0.45)} />
            <Ring f={f} at={TL.ripple} x={1190} y={600} color="rgba(255,255,255,0.8)" dur={30} reach={1300} />
            <End f={f} />
          </>
        ) : null}
        {mode === 'poster' ? <Statement f={f} text={TEXT.builds} inAt={-100} outAt={100000} /> : null}
        <Tags f={f} film={film} />
      </AbsoluteFill>
      <Grain f={f} amount={grain} />
      {safe ? <SafeArea /> : null}
    </AbsoluteFill>
  );
};

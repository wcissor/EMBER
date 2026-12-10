// Scenes K–W, in order: the chat (K), the logs, the chart and the change (L–N), the versions, the infrastructure and
// the files (O–Q), the folder, the saved versions, the promise, the empty bar and the lockup (R–W).
import React from 'react';
import {SceneK} from './chat';
import {Marked, SceneL, SceneM, SceneN} from './logs';
import {ShipWorld} from './ship';
import {SceneR, SceneS, SceneTU, SceneVW} from './end';

export const Scenes2: React.FC<{f: number}> = ({f}) => (
  <>
    <SceneK f={f} />
    <SceneL f={f} />
    <SceneM f={f} />
    <SceneN f={f} />
    <Marked f={f} />
    <ShipWorld f={f} />
    <SceneR f={f} />
    <SceneS f={f} />
    <SceneTU f={f} />
    <SceneVW f={f} />
  </>
);

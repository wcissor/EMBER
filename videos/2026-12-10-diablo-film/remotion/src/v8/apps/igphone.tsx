// The shop's chat with the refunded customer, on the phone (script/beats8.md, scene E), drawn for the film after the
// layout of Instagram's direct messages on a phone as public tutorial videos show it: the back arrow, the customer's
// picture, name and handle, the call and video icons; her grey bubble with her picture beside it; the message field
// at the foot with the blue camera button and, while there is text, a round send button. The icons are the film's own
// (icons.tsx), the customer is made up and has a drawn picture (avatars.tsx); no logo or artwork is copied. Diablo
// works it: a click in the field, the answer types fast, the send button, and it lands as a blue-violet bubble.
import React from 'react';
import {EASE, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {PHONE, HomeBar, StatusBar} from '../phone';
import {Icon, SendGlyph} from './icons';
import {ProfilePic} from './avatars';
import {withManat} from './money';

/** The same light theme as the inbox. */
const UI = {
  ink: '#0C1014',
  sub: '#666666', // 5.7:1 on white
  line: '#DBDBDB',
  fill: '#EFF2F5',
  incoming: '#EFEFEF',
  accent: '#5154EF', // white on it is 5.4:1; as text on white, 5.3:1
};

const HEAD = {top: PHONE.status, h: 84};
const FOOT = 40; // the home indicator's strip
const FIELD = {x: 12, h: 60, bottom: PHONE.h - FOOT};

/** The places the cursor goes, in screen pixels. */
export const IGM = {
  field: {x: 190, y: FIELD.bottom - FIELD.h / 2},
  send: {x: PHONE.w - FIELD.x - 7 - 23, y: FIELD.bottom - FIELD.h / 2},
};

/** The field is clicked on `fieldAt`, the answer types over `type`, and is sent on `sentAt`. */
export type IgmState = {fieldAt: number; type: [number, number]; sentAt: number};

const text = (size: number, weight: 400 | 600, color: string, lh = 32): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: `${lh}px`,
  color,
});

const Bubble: React.FC<{out?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({out, style, children}) => (
  <div
    style={{
      maxWidth: 300,
      padding: '12px 18px',
      textWrap: 'pretty',
      borderRadius: 24,
      background: out ? UI.accent : UI.incoming,
      ...text(26, 400, out ? '#FFFFFF' : UI.ink, 34),
      ...style,
    }}
  >
    {children}
  </div>
);

export const IgPhone: React.FC<{f: number; st: IgmState; T: Copy8['igm']}> = ({f, st, T}) => {
  const answer = Array.from(T.reply);
  // what is typed and sent changes on whole frames only: inside one frame's shutter the field never has two heights
  const fr = Math.round(f);
  const sent = fr >= st.sentAt;
  const typed = Math.max(0, Math.min(1, (fr - st.type[0]) / (st.type[1] - st.type[0])));
  const draft = sent || fr < st.type[0] ? '' : answer.slice(0, Math.max(1, Math.round(typed * answer.length))).join('');
  const active = fr >= st.fieldAt && !sent;
  const typing = draft.length > 0 && draft.length < answer.length;
  const caretOn = active && (typing || (fr - st.fieldAt) % 16 < 9);
  const grow = sent ? ease(f, st.sentAt, 5, EASE.enter) : 0;
  const pop = sent ? ease(f, st.sentAt, 8, EASE.enter) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <StatusBar time={T.time} color={UI.ink} />
      {/* the header: back, her picture, name and handle, call and video */}
      <div style={{position: 'absolute', left: 0, top: HEAD.top, width: PHONE.w, height: HEAD.h}}>
        <Icon name="back" size={30} color={UI.ink} style={{position: 'absolute', left: 14, top: HEAD.h / 2 - 15}} />
        <ProfilePic pic={T.pic} size={48} style={{position: 'absolute', left: 54, top: HEAD.h / 2 - 24}} />
        <div style={{position: 'absolute', left: 116, top: HEAD.h / 2 - 31, whiteSpace: 'nowrap'}}>
          <div style={text(26, 600, UI.ink, 32)}>{T.name}</div>
          <div style={text(24, 400, UI.sub, 30)}>{T.handle}</div>
        </div>
        <Icon name="phone" size={30} color={UI.ink} style={{position: 'absolute', right: 70, top: HEAD.h / 2 - 15}} />
        <Icon name="video" size={32} color={UI.ink} style={{position: 'absolute', right: 18, top: HEAD.h / 2 - 16}} />
      </div>
      <div style={{position: 'absolute', left: 0, top: HEAD.top + HEAD.h, width: PHONE.w, height: 1, background: UI.line}} />
      {/* the chat over the field, as one column from the header to the foot: when the answer takes more lines, the
          field takes its room from the chat, which scrolls up, so her message stays in view above the field */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: HEAD.top + HEAD.h + 1,
          bottom: PHONE.h - FIELD.bottom,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* the chat, from the foot up: the day, her message, and the answer once it is sent */}
        <div style={{flex: '1 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 10, padding: '0 14px 18px'}}>
          <div style={{alignSelf: 'center', marginBottom: 8, ...text(24, 400, UI.sub)}}>{T.day}</div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 10}}>
            <ProfilePic pic={T.pic} size={34} />
            <Bubble>{T.text}</Bubble>
          </div>
          {sent ? (
            <div style={{display: 'grid', gridTemplateRows: `${grow.toFixed(4)}fr`, justifyItems: 'end'}}>
              <div style={{minHeight: 0}}>
                <Bubble out style={{opacity: Math.min(1, 1.5 * pop), transform: `scale(${lerp(0.7, 1, pop).toFixed(4)})`, transformOrigin: '100% 100%'}}>
                  {withManat(T.reply, 26, '#FFFFFF')}
                </Bubble>
              </div>
            </div>
          ) : null}
        </div>
        {/* the field: the camera button, the words or the placeholder, and the icons, or the round send button while
            there is text */}
        <div
          style={{
            flex: 'none',
            margin: `0 ${FIELD.x}px`,
            minHeight: FIELD.h,
            boxSizing: 'border-box',
            padding: 7,
            borderRadius: 30,
            background: UI.fill,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 12,
          }}
        >
          <div style={{flex: 'none', width: 46, height: 46, borderRadius: 23, background: UI.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="camera" size={26} color="#FFFFFF" stroke={2.2} />
          </div>
          <div style={{flex: '1 1 auto', minWidth: 0, padding: '7px 0', ...text(26, 400, UI.ink, 32), overflowWrap: 'break-word'}}>
            {draft ? withManat(draft, 26, UI.ink) : <span style={{color: UI.sub}}>{active ? '' : T.placeholder}</span>}
            <span style={{display: 'inline-block', width: 2.5, height: 30, marginLeft: 1, verticalAlign: -7, background: caretOn ? UI.ink : 'transparent'}} />
          </div>
          {draft ? (
            <div style={{flex: 'none', width: 46, height: 46, borderRadius: 23, background: UI.accent, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <SendGlyph size={24} color="#FFFFFF" />
            </div>
          ) : (
            <div style={{flex: 'none', height: 46, display: 'flex', alignItems: 'center', gap: 14, marginRight: 5}}>
              <Icon name="mic" size={28} color={UI.ink} />
              <Icon name="image" size={28} color={UI.ink} />
              <Icon name="sticker" size={28} color={UI.ink} />
            </div>
          )}
        </div>
      </div>
      <HomeBar color={UI.ink} />
    </div>
  );
};

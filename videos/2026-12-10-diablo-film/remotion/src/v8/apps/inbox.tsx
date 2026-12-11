// The shop's inbox, drawn for the film after the layout of Instagram's direct messages in a desktop browser as public
// tutorial videos showed it in 2026: the icon rail on the left; the conversations under the shop's name, with search,
// the Primary / General / Requests tabs and unread dots; the open conversation, with the customer's profile at the top
// of a new chat, grey bubbles for them and blue-violet ones for the shop; and the message field at the foot, where
// the word Send shows while there is text. It is drawn in code: the icons are the film's own (icons.tsx), the customers
// are made up and use drawn pictures (avatars.tsx), and no logo or artwork is copied. Diablo works it: a row opens,
// the answer types fast, send, the answer lands as a bubble and the row reads "You: …". Everything else is ordinary
// page layout, so the field grows with a long answer and the thread moves up as it would.
import React from 'react';
import {EASE, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {Icon, IconName} from './icons';
import {ProfilePic} from './avatars';

/** The inbox's layout in screen pixels (the screen is 980 × 650), and the places the cursor goes. */
export const INBOX = {
  w: 980,
  h: 650,
  railW: 76,
  listW: 380,
  rowTop: 190,
  rowH: 84,
  /** A row's centre. */
  rowY: (i: number) => 190 + i * 84 + 42,
  headH: 80,
  /** The send button, on the field's last line however many lines the answer takes. */
  send: {x: 949, y: 616}, // the word's lower right corner: the arrow leaves the word readable as it waits
};

/** What the inbox shows: the open conversation (-1: none) and the frame it opened, how much of its answer is typed
 *  (0–1), and whether, and on which frame, the answer was sent. Rows above the open one have been answered. */
export type InboxState = {sel: number; selAt: number; typed: number; sent: boolean; sentAt: number};

/** The app's light theme: neutral greys and one blue-violet accent. */
const UI = {
  ink: '#0C1014',
  sub: '#666666', // secondary text: 5.0:1 on the grey fills, 5.7:1 on white
  line: '#DBDBDB',
  fill: '#EFF2F5', // the search field and the open conversation's row
  incoming: '#EFEFEF', // the customer's bubbles and the grey buttons
  accent: '#5154EF', // the shop's bubbles, the unread dots, the send button: white on it is 5.4:1
  badge: '#E4163A', // the unread count: white on it is 4.7:1
};
const UNREAD = 3; // the first three conversations are new
const L = INBOX.railW; // the list's left edge
const P = INBOX.railW + INBOX.listW; // the conversation's left edge
const PAD = 20;

const text = (size: number, weight: 400 | 600, color: string, lh = 30): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: `${lh}px`,
  color,
});

// the rail, top to bottom, as in the app (its own logo, at the top, is left out)
const RAIL: {name: IconName; y: number}[] = [
  {name: 'home', y: 46},
  {name: 'reels', y: 106},
  {name: 'plane', y: 166},
  {name: 'search', y: 226},
  {name: 'heart', y: 286},
  {name: 'create', y: 346},
];
const ICON = 32;

const Bubble: React.FC<{out?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({out, style, children}) => (
  <div
    style={{
      maxWidth: 380,
      padding: '12px 18px',
      textWrap: 'pretty', // no single word left on a last line
      borderRadius: 24,
      background: out ? UI.accent : UI.incoming,
      ...text(24, 400, out ? '#FFFFFF' : UI.ink),
      ...style,
    }}
  >
    {children}
  </div>
);

/** Minutes after midnight of a clock time; the evening before counts back from it ('23:58' is -2). */
const minutesOf = (hhmm: string) => {
  const v = Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
  return v >= 12 * 60 ? v - 24 * 60 : v;
};

/** The list's age of a message `mins` old: now, then minutes, then hours. */
const ageText = (mins: number, T: Copy8['inbox']) =>
  mins < 1 ? T.now : mins < 60 ? T.age.m.replace('{n}', String(mins)) : T.age.h.replace('{n}', String(Math.floor(mins / 60)));

/** The clock the list's ages count from: minutes after midnight now, and when each row was answered (by row). */
export type InboxClock = {now: number; answered: (number | undefined)[]};

export const Inbox: React.FC<{f: number; st: InboxState; T: Copy8['inbox']; clock?: InboxClock}> = ({f, st, T, clock = {now: 0, answered: []}}) => {
  const thread = st.sel >= 0 ? T.threads[st.sel] : null;
  const paneIn = ease(f, st.selAt, 4, EASE.linear);
  const answer = Array.from(thread?.reply ?? '');
  const draft = st.sent ? '' : answer.slice(0, Math.round(st.typed * answer.length)).join('');
  // the answer's row opens a little ahead of the bubble's pop, so the bubble never lands on the message above it
  const grow = st.sent ? ease(f, st.sentAt, 5, EASE.enter) : 0;
  const pop = st.sent ? ease(f, st.sentAt, 8, EASE.enter) : 0;
  // the caret holds while the answer types and blinks while it waits
  const typing = st.typed > 0 && st.typed < 1;
  const caretOn = thread && !st.sent && (typing || (Math.round(f) - st.selAt) % 16 < 9);
  const caret = <span style={{display: 'inline-block', width: 2.5, height: 28, marginLeft: 1, verticalAlign: -6, background: caretOn ? UI.ink : 'transparent'}} />;
  // opening a conversation reads it: the count on the rail goes down
  const unread = Math.min(UNREAD, T.threads.length) - (st.sel + 1);

  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      {/* the rail */}
      {RAIL.map((r) => (
        <Icon key={r.name} name={r.name} size={ICON} color={UI.ink} fill={r.name === 'plane'} style={{position: 'absolute', left: (L - ICON) / 2, top: r.y - ICON / 2}} />
      ))}
      {unread > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 38,
            top: 166,
            width: 30,
            height: 30,
            borderRadius: 15,
            background: UI.badge,
            textAlign: 'center',
            ...text(24, 600, '#FFFFFF', 30),
          }}
        >
          {unread}
        </div>
      ) : null}
      <ProfilePic pic="fig" size={ICON} style={{position: 'absolute', left: (L - ICON) / 2, top: 406 - ICON / 2}} />
      <Icon name="more" size={ICON} color={UI.ink} style={{position: 'absolute', left: (L - ICON) / 2, top: 604 - ICON / 2}} />

      {/* the conversations: the shop's name, search, the tabs, the rows */}
      <div style={{position: 'absolute', left: L + PAD, top: 22, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap'}}>
        <span style={text(28, 600, UI.ink, 36)}>{T.handle}</span>
        <Icon name="chevron" size={22} color={UI.ink} stroke={2.4} />
      </div>
      <Icon name="compose" size={30} color={UI.ink} style={{position: 'absolute', left: P - PAD - 30, top: 25}} />
      <div
        style={{
          position: 'absolute',
          left: L + PAD,
          top: 80,
          width: INBOX.listW - 2 * PAD,
          height: 46,
          boxSizing: 'border-box',
          paddingLeft: 16,
          borderRadius: 23,
          background: UI.fill,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <Icon name="search" size={22} color={UI.sub} stroke={2.2} />
        <span style={text(24, 400, UI.sub)}>{T.search}</span>
      </div>
      {T.tabs.map((tab, k) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            left: L + (k * INBOX.listW) / 3,
            top: 136,
            width: INBOX.listW / 3,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            whiteSpace: 'nowrap',
            ...text(24, 600, k === 0 ? UI.ink : UI.sub),
          }}
        >
          {tab}
        </div>
      ))}
      <div style={{position: 'absolute', left: L, top: 184, width: INBOX.listW, height: 1, background: UI.line}} />
      <div style={{position: 'absolute', left: L, top: 183, width: INBOX.listW / 3, height: 2, background: UI.ink}} />
      {T.threads.map((t, i) => {
        const on = i === st.sel;
        const isNew = i < UNREAD && i > st.sel;
        const answered = !!t.reply && (i < st.sel || (on && st.sent));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: L,
              top: INBOX.rowTop + i * INBOX.rowH,
              width: INBOX.listW,
              height: INBOX.rowH,
              background: on ? UI.fill : 'transparent',
            }}
          >
            <ProfilePic pic={t.pic} size={60} style={{position: 'absolute', left: PAD, top: (INBOX.rowH - 60) / 2}} />
            <div style={{position: 'absolute', left: PAD + 60 + 16, right: isNew ? 44 : PAD, top: 12, whiteSpace: 'nowrap'}}>
              <div style={{...text(24, isNew ? 600 : 400, UI.ink), overflow: 'hidden', textOverflow: 'ellipsis'}}>{t.name}</div>
              <div style={{display: 'flex', ...text(24, 400, UI.sub)}}>
                <span style={{flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', ...(isNew ? {fontWeight: 600, color: UI.ink} : null)}}>
                  {answered ? `${T.you}${t.reply}` : t.text}
                </span>
                {/* no-break spaces: a flex item drops a leading space */}
                <span style={{flex: 'none'}}>{`\u00A0·\u00A0${ageText(clock.now - (answered ? (clock.answered[i] ?? clock.now) : minutesOf(t.time)), T)}`}</span>
              </div>
            </div>
            {isNew ? <div style={{position: 'absolute', right: PAD + 2, top: INBOX.rowH / 2 - 6, width: 12, height: 12, borderRadius: 6, background: UI.accent}} /> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: P, top: 0, width: 1, height: INBOX.h, background: UI.line}} />

      {/* the open conversation */}
      <div style={{position: 'absolute', left: P + 1, top: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column'}}>
        {thread ? (
          <>
            <div
              style={{
                height: INBOX.headH,
                flex: 'none',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: `0 ${PAD}px`,
                borderBottom: `1px solid ${UI.line}`,
                opacity: paneIn,
              }}
            >
              <ProfilePic pic={thread.pic} size={48} />
              <div style={{flex: 1, minWidth: 0, whiteSpace: 'nowrap'}}>
                <div style={text(24, 600, UI.ink)}>{thread.name}</div>
                <div style={text(24, 400, UI.sub)}>{T.active}</div>
              </div>
              <div style={{flex: 'none', display: 'flex', gap: 18}}>
                <Icon name="phone" size={30} color={UI.ink} />
                <Icon name="video" size={30} color={UI.ink} />
                <Icon name="info" size={30} color={UI.ink} />
              </div>
            </div>
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: `16px ${PAD}px 12px`,
                opacity: paneIn,
              }}
            >
              {/* a new conversation starts with the customer's profile */}
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
                <ProfilePic pic={thread.pic} size={96} />
                <div style={text(26, 600, UI.ink, 32)}>{thread.name}</div>
                <div style={{padding: '6px 16px', borderRadius: 10, background: UI.incoming, ...text(24, 600, UI.ink)}}>{T.viewProfile}</div>
              </div>
              <div style={{alignSelf: 'center', margin: '22px 0 10px', ...text(24, 400, UI.sub)}}>{thread.time}</div>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 10}}>
                <ProfilePic pic={thread.pic} size={32} />
                <Bubble>{thread.text}</Bubble>
              </div>
              {st.sent && thread.reply ? (
                // the answer's row opens to the bubble's height and lifts the thread; the bubble pops out of the
                // corner by the send button, sitting on the row's foot
                <div style={{display: 'grid', gridTemplateRows: `${grow.toFixed(4)}fr`, marginTop: 12 * grow}}>
                  <div style={{minHeight: 0, alignSelf: 'end', display: 'flex', justifyContent: 'flex-end'}}>
                    <Bubble out style={{opacity: Math.min(1, 1.5 * pop), transform: `scale(${lerp(0.7, 1, pop).toFixed(4)})`, transformOrigin: '100% 100%'}}>
                      {thread.reply}
                    </Bubble>
                  </div>
                </div>
              ) : null}
            </div>
            {/* the message field: emoji at the left; voice, picture and sticker at the right, or the word Send while
                there is text */}
            <div style={{flex: 'none', padding: `0 ${PAD}px ${PAD}px`, opacity: paneIn}}>
              <div
                style={{
                  boxSizing: 'border-box',
                  minHeight: 56,
                  padding: '5.5px 8px 5.5px 16px',
                  borderRadius: 28,
                  border: `1.5px solid ${UI.line}`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 12,
                }}
              >
                <Icon name="emoji" size={28} color={UI.ink} style={{marginBottom: 7}} />
                <div style={{flex: 1, minWidth: 0, padding: '6px 0', overflowWrap: 'break-word', ...text(24, 400, UI.ink)}}>
                  {draft ? (
                    <>
                      {draft}
                      {caret}
                    </>
                  ) : (
                    <>
                      {caret}
                      <span style={{color: UI.sub}}>{T.placeholder}</span>
                    </>
                  )}
                </div>
                {draft ? (
                  <div style={{flex: 'none', height: 42, padding: '0 10px', display: 'flex', alignItems: 'center', ...text(24, 600, UI.accent, 42)}}>{T.send}</div>
                ) : (
                  <div style={{flex: 'none', display: 'flex', gap: 14, margin: '0 8px 7px 0'}}>
                    <Icon name="mic" size={28} color={UI.ink} />
                    <Icon name="image" size={28} color={UI.ink} />
                    <Icon name="sticker" size={28} color={UI.ink} />
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: `0 ${PAD}px`}}>
            <div style={{width: 96, height: 96, borderRadius: 48, border: `2.5px solid ${UI.ink}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 6}}>
              <Icon name="plane" size={46} color={UI.ink} stroke={1.6} />
            </div>
            <div style={text(26, 600, UI.ink, 32)}>{T.empty.title}</div>
            <div style={{maxWidth: 480, textAlign: 'center', textWrap: 'balance', ...text(24, 400, UI.sub)}}>{T.empty.text}</div>
            <div style={{marginTop: 10, padding: '7px 18px', borderRadius: 10, background: UI.accent, ...text(24, 600, '#FFFFFF')}}>{T.empty.button}</div>
          </div>
        )}
      </div>
    </div>
  );
};

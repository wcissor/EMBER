// An inbox drawn for the film in the general layout of a direct-messages screen: the conversations on the left, the
// open one on the right with the reply field at its foot. It is drawn in the film's own colours and type; no app's
// logo, icons, colours or artwork are copied, and the customers are made up and wear initials, not photos. Diablo
// works it: a row opens, the answer types fast, Send, the answer lands as a bubble and the row reads "You: …".
// Everything else is ordinary page layout, so the field grows with a long answer and the thread moves up as it would.
import React from 'react';
import {C, rgba} from '../../film/theme';
import {EASE, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';

/** The inbox's layout in screen pixels (the screen is 920 × 594), and the places the cursor goes. */
export const INBOX = {
  w: 920,
  h: 594,
  listW: 336,
  rowTop: 78,
  rowH: 78,
  /** A row's centre. */
  rowY: (i: number) => 78 + i * 78 + 39,
  headH: 76,
  /** The Send button, while one line is typed or several (the field grows upwards; Send stays on its last line). It
   *  sits inside both "Send" and "Göndər". */
  send: {x: 844, y: 546},
};

/** What the inbox shows: the open conversation (-1: none) and the frame it opened, how much of its answer is typed
 *  (0–1), and whether, and on which frame, the answer was sent. Rows above the open one have been answered. */
export type InboxState = {sel: number; selAt: number; typed: number; sent: boolean; sentAt: number};

const TINTS = [rgba(C.pink, 0.42), rgba(C.ochre, 0.3), rgba(C.rose, 0.18), rgba(C.muted, 0.14), rgba(C.pink, 0.26), rgba(C.ochre, 0.18)];
const INCOMING = '#F3EEE8'; // the customer's bubble: a warm grey, maroon text on it is 14:1
const HAIR = rgba(C.maroon, 0.08);
const UNREAD = 3; // the first three conversations are new

const text = (size: number, weight: 400 | 600, color: string): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: '30px',
  color,
});

const Avatar: React.FC<{size: number; i: number; initials: string}> = ({size, i, initials}) => (
  <div
    style={{
      width: size,
      height: size,
      flex: 'none',
      borderRadius: size / 2,
      background: TINTS[i % TINTS.length],
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...text(24, 600, C.maroon),
    }}
  >
    {initials}
  </div>
);

const Bubble: React.FC<{out?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({out, style, children}) => (
  <div
    style={{
      maxWidth: 480,
      padding: '13px 20px',
      textWrap: 'pretty', // no single word left on a last line
      borderRadius: 26,
      background: out ? C.maroon : INCOMING,
      ...text(24, 400, out ? C.cream : C.maroon),
      ...style,
    }}
  >
    {children}
  </div>
);

export const Inbox: React.FC<{f: number; st: InboxState; T: Copy8['inbox']}> = ({f, st, T}) => {
  const thread = st.sel >= 0 ? T.threads[st.sel] : null;
  const paneIn = ease(f, st.selAt, 4, EASE.linear);
  const answer = Array.from(thread?.reply ?? '');
  const draft = st.sent ? '' : answer.slice(0, Math.round(st.typed * answer.length)).join('');
  // the answer's row opens a little ahead of the bubble's pop, so the bubble never lands on the message above it
  const grow = st.sent ? ease(f, st.sentAt, 5, EASE.enter) : 0;
  const pop = st.sent ? ease(f, st.sentAt, 8, EASE.enter) : 0;
  // the caret holds while the answer types and blinks while it waits
  const typing = st.typed > 0 && st.typed < 1;
  const caretOn = thread && !st.sent && (typing || (f - st.selAt) % 16 < 9);
  const caret = <span style={{display: 'inline-block', width: 2.5, height: 28, marginLeft: 1, verticalAlign: -6, background: caretOn ? C.maroon : 'transparent'}} />;

  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      {/* the conversations */}
      <div style={{position: 'absolute', left: 26, top: 18, ...text(28, 600, C.maroon), lineHeight: '40px'}}>{T.title}</div>
      {T.threads.map((t, i) => {
        const on = i === st.sel;
        const unread = i < UNREAD && i > st.sel;
        const answered = !!t.reply && (i < st.sel || (on && st.sent));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 8,
              top: INBOX.rowTop + i * INBOX.rowH + 3,
              width: INBOX.listW - 16,
              height: INBOX.rowH - 6,
              borderRadius: 16,
              background: on ? rgba(C.maroon, 0.06) : 'transparent',
            }}
          >
            <div style={{position: 'absolute', left: 12, top: (INBOX.rowH - 6 - 54) / 2}}>
              <Avatar size={54} i={i} initials={t.initials} />
            </div>
            <div style={{position: 'absolute', left: 80, right: 14, top: 6, display: 'flex', justifyContent: 'space-between', whiteSpace: 'nowrap'}}>
              <span style={text(24, 600, C.maroon)}>{t.name}</span>
              <span style={text(24, 400, C.muted)}>{t.time}</span>
            </div>
            <div
              style={{
                position: 'absolute',
                left: 80,
                right: unread ? 40 : 14,
                top: 36,
                ...text(24, unread ? 600 : 400, unread ? C.maroon : C.muted),
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {answered ? `${T.you}${t.reply}` : t.text}
            </div>
            {unread ? <div style={{position: 'absolute', right: 16, top: 45, width: 12, height: 12, borderRadius: 6, background: C.maroon}} /> : null}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: INBOX.listW, top: 0, width: 1, height: INBOX.h, background: HAIR}} />

      {/* the open conversation */}
      <div style={{position: 'absolute', left: INBOX.listW + 1, top: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column'}}>
        {thread ? (
          <>
            <div
              style={{
                height: INBOX.headH,
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '0 24px',
                borderBottom: `1px solid ${HAIR}`,
                opacity: paneIn,
              }}
            >
              <Avatar size={44} i={st.sel} initials={thread.initials} />
              <span style={text(26, 600, C.maroon)}>{thread.name}</span>
            </div>
            <div
              style={{
                flex: 1,
                minHeight: 0,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                gap: 10,
                padding: '16px 24px 14px',
                opacity: paneIn,
              }}
            >
              <div style={{alignSelf: 'center', marginBottom: 4, ...text(24, 400, C.muted)}}>{thread.time}</div>
              <Bubble style={{alignSelf: 'flex-start'}}>{thread.text}</Bubble>
              {st.sent && thread.reply ? (
                // the answer's row opens to the bubble's height and lifts the thread; the bubble pops out of the
                // corner by Send, sitting on the row's foot (the row's gap opens with it, so nothing jumps)
                <div style={{display: 'grid', gridTemplateRows: `${grow.toFixed(4)}fr`, marginTop: -10 * (1 - grow)}}>
                  <div style={{minHeight: 0, alignSelf: 'end', display: 'flex', justifyContent: 'flex-end'}}>
                    <Bubble out style={{opacity: Math.min(1, 1.5 * pop), transform: `scale(${lerp(0.7, 1, pop).toFixed(4)})`, transformOrigin: '100% 100%'}}>
                      {thread.reply}
                    </Bubble>
                  </div>
                </div>
              ) : null}
            </div>
            {/* the reply field: the answer types here, and Send shows while there is something to send */}
            <div style={{flex: 'none', padding: '0 20px 20px', opacity: paneIn}}>
              <div
                style={{
                  boxSizing: 'border-box',
                  minHeight: 56,
                  padding: '11px 22px',
                  borderRadius: 28,
                  border: `1.5px solid ${rgba(C.maroon, 0.14)}`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 16,
                }}
              >
                <div style={{flex: 1, minWidth: 0, overflowWrap: 'break-word', ...text(24, 400, C.maroon)}}>
                  {draft ? (
                    <>
                      {draft}
                      {caret}
                    </>
                  ) : (
                    <>
                      {caret}
                      <span style={{color: C.muted}}>{T.placeholder}</span>
                    </>
                  )}
                </div>
                {draft ? <span style={{flex: 'none', ...text(24, 600, C.maroon)}}>{T.send}</span> : null}
              </div>
            </div>
          </>
        ) : (
          <div style={{flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', ...text(26, 400, C.muted)}}>{T.empty}</div>
        )}
      </div>
    </div>
  );
};

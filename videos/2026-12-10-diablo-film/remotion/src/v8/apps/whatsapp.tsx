// The owner's messaging app on the computer, drawn for the film after the layout of WhatsApp's desktop app for
// Windows as the owner's screenshot of it shows it (2026): the narrow grey rail on the left (the menu, chats with
// its green mark and unread count, calls, updates; starred, archived, settings and the profile at the foot); the
// chats under their title with the new-chat and filter buttons, the search field with its green underline, and
// rows with a picture, the name, the time (green while unread) and the last message, the open chat's row grey; the
// open chat on its light background, with the day written plainly, white bubbles for the other person and pale
// green ones for the owner, the time and ticks in each bubble's corner, no tails; and the white message bar across
// the foot with the emoji and attach buttons and the mic. The window's title and its three buttons are the glass
// window's (glass.tsx). Nothing is copied: the icons, the background's doodles and the pictures are the film's own,
// and the app's logo is not drawn. Diablo works it at 20:00: the reminder types and goes, its ticks turn blue, Mom
// is typing, and her answer comes.
import React from 'react';
import {EASE, clamp01, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {Icon, IconName, SendGlyph} from './icons';
import {ProfilePic, Pic} from './avatars';

/** The app's layout in screen pixels (the screen is 980 × 650), and the places the cursor goes. */
export const WA = {
  w: 980,
  h: 650,
  railW: 56,
  listW: 380,
  rowTop: 132,
  rowH: 86,
  headH: 72,
  barH: 62,
  /** The message bar and its send button. */
  field: {x: 700, y: 619},
  send: {x: 946, y: 619},
};

/** The desktop app's light theme, measured from the owner's screenshot (text greys darkened where needed for 4.5:1). */
const UI = {
  ink: '#111111',
  sub: '#5A5A5A', // the last messages: 6.7:1 on the list, 5.7:1 on the open row
  time: '#636363', // times and the placeholder: 5.9:1 on the list, 5.2:1 on the chat's background
  icon: '#2B2B2B',
  line: '#E5E5E3',
  frame: '#F3F3F3', // the rail
  panel: '#FCFCFC', // the list, the chat's header, the message bar
  row: '#E9E9E9', // the open chat's row, the rail's chosen button
  bg: '#F0EFEB', // the chat's background
  doodle: '#E1DFD9',
  out: '#E2FCD6', // the owner's bubbles
  outTime: '#55684A', // the time in them: 5.5:1
  green: '#0C7D47', // unread times: 5.1:1 on the list
  badge: '#178045', // unread counts, white on it 5.0:1
  underline: '#008560', // the search field's
  typing: '#0A6E45', // "typing…": 5.2:1 on the open row
  tick: '#8696A0',
  read: '#53BDEB',
};

/** What the chat shows at frame f: the reminder typing (frames), sent, delivered and read; Mom typing; her answer. */
/** `heartAt` (optional): the frame Mom's heart lands on the reminder as a reaction. */
export type WaState = {type: [number, number]; sentAt: number; readAt: number; typing: [number, number]; replyAt: number; heartAt?: number};

/** A heart, drawn for the film (no emoji): two lobes and a point, in a 24 × 24 box. */
const HEART = 'M12 20.6c-.4 0-.8-.15-1.1-.42C6.2 16.06 3 13.2 3 9.4 3 6.62 5.12 4.5 7.8 4.5c1.6 0 3.12.78 4.2 2.04C13.08 5.28 14.6 4.5 16.2 4.5 18.88 4.5 21 6.62 21 9.4c0 3.8-3.2 6.66-7.9 10.78-.3.27-.7.42-1.1.42z';

/** A reaction under a message, as the app shows one: a small white badge overlapping the bubble's foot, holding the
 *  heart. It pops in, a little past its size and back. */
const Reaction: React.FC<{f: number; at: number}> = ({f, at}) => {
  const t = f - at;
  if (t < 0) return null;
  const k = ease(f, at, 7, EASE.enter);
  const s = lerp(0.3, 1, k) + 0.18 * Math.sin(clamp01(t / 12) * Math.PI) * (1 - clamp01((t - 6) / 10));
  return (
    <div
      style={{
        position: 'absolute',
        left: 14,
        bottom: -28,
        height: 36,
        padding: '0 9px',
        borderRadius: 18,
        background: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.04)',
        display: 'flex',
        alignItems: 'center',
        opacity: Math.min(1, 2 * k),
        transform: `scale(${s.toFixed(4)})`,
        transformOrigin: '50% 50%',
      }}
    >
      <svg width={24} height={24} viewBox="0 0 24 24" style={{display: 'block'}}>
        <path d={HEART} fill="#E8384F" />
        <path d="M7.6 7.4c-1.2.3-2 1.3-2.1 2.5" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={1.4} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const text = (size: number, weight: 400 | 600 | 700, color: string, lh = 30): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: `${lh}px`,
  color,
  whiteSpace: 'nowrap',
});

/** Ticks: one grey (sent), two grey (delivered), two blue (read). */
const Ticks: React.FC<{n: 1 | 2; read: boolean}> = ({n, read}) => (
  <svg width={22} height={14} viewBox="0 0 22 14" style={{display: 'inline-block', flex: 'none'}}>
    <path d={n === 2 ? 'M1.5 7.6 5.4 11.4 13.6 2.6M8.6 11.4 9.4 12.2 17.6 3.4' : 'M4.5 7.6 8.4 11.4 16.6 2.6'} fill="none" stroke={read ? UI.read : UI.tick} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The chat's background: the beige and a scatter of small line doodles, drawn for the film. */
const Doodles: React.FC = () => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    <defs>
      <pattern id="wa-doodles" width="150" height="150" patternUnits="userSpaceOnUse">
        <g fill="none" stroke={UI.doodle} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 30c-6-5-12-9-12-15a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 6-6 10-12 15z" />
          <path d="M96 14l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" />
          <circle cx="132" cy="64" r="8" />
          <path d="M40 96a12 12 0 1 0 9-17 9 9 0 0 1-9 17z" />
          <path d="M98 104c10-10 22-10 28-4-6 10-18 12-28 4zM98 104l28-4" />
          <path d="M14 128h18v10a9 9 0 0 1-18 0zM32 131h4a3 3 0 0 1 0 6h-4" />
          <path d="M70 58l6 6M76 58l-6 6" />
          <path d="M140 132a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM134 126v-8" />
        </g>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={UI.bg} />
    <rect width="100%" height="100%" fill="url(#wa-doodles)" />
  </svg>
);

/** A bubble: the words, then the time (and ticks) in the corner, in a space kept at the end of the last line. The
 *  desktop app draws them without tails. */
const Bubble: React.FC<{out?: boolean; time: string; ticks?: React.ReactNode; style?: React.CSSProperties; children: React.ReactNode}> = ({
  out,
  time,
  ticks,
  style,
  children,
}) => {
  const metaW = 66 + (ticks ? 28 : 0);
  return (
    <div style={{position: 'relative', maxWidth: 400, ...style}}>
      <div
        style={{
          position: 'relative',
          padding: '7px 12px 8px 13px',
          borderRadius: 9,
          background: out ? UI.out : '#FFFFFF',
          boxShadow: '0 1px 1.5px rgba(0,0,0,0.10)',
          ...text(26, 400, UI.ink, 34),
          whiteSpace: 'normal',
          textWrap: 'pretty',
        }}
      >
        {children}
        <span style={{display: 'inline-block', width: metaW}} />
        <span style={{position: 'absolute', right: 10, bottom: 5, display: 'flex', alignItems: 'center', gap: 5, ...text(24, 400, out ? UI.outTime : UI.time, 26)}}>
          {time}
          {ticks}
        </span>
      </div>
    </div>
  );
};

/** The day, written plainly in the middle of the chat. */
const Day: React.FC<{label: string}> = ({label}) => <div style={{alignSelf: 'center', margin: '10px 0 4px', ...text(24, 400, UI.sub)}}>{label}</div>;

/** A new item opening its place in the chat and popping in from its side. */
const Arrive: React.FC<{f: number; at: number; out?: boolean; children: React.ReactNode}> = ({f, at, out, children}) => {
  const grow = ease(f, at, 5, EASE.enter);
  const pop = ease(f, at, 8, EASE.enter);
  return (
    <div style={{display: 'grid', gridTemplateRows: `${grow.toFixed(4)}fr`}}>
      <div style={{minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: out ? 'flex-end' : 'flex-start', paddingTop: 6 * grow}}>
        <div style={{opacity: Math.min(1, 1.5 * pop), transform: `scale(${lerp(0.8, 1, pop).toFixed(4)})`, transformOrigin: out ? '100% 100%' : '0% 100%'}}>{children}</div>
      </div>
    </div>
  );
};

const RAIL: {name: IconName; y: number}[] = [
  {name: 'menu', y: 30},
  {name: 'chats', y: 84},
  {name: 'phone', y: 136},
  {name: 'status', y: 188},
];
const RAIL_FOOT: {name: IconName; y: number}[] = [
  {name: 'star', y: WA.h - 214},
  {name: 'archive', y: WA.h - 164},
  {name: 'gear', y: WA.h - 100},
];

/** An unread count: white on a green disc. */
const Badge: React.FC<{n: number; style?: React.CSSProperties}> = ({n, style}) => (
  <div style={{width: 30, height: 30, borderRadius: 15, background: UI.badge, display: 'flex', alignItems: 'center', justifyContent: 'center', ...text(24, 600, '#FFFFFF', 30), ...style}}>{n}</div>
);

export const WhatsApp: React.FC<{f: number; st: WaState; T: Copy8['wa']; mom: {name: string; reply: string; pic: Pic}}> = ({f, st, T, mom}) => {
  const L = WA.railW;
  const PAD = 16;
  const reminder = Array.from(T.reminder);
  // what is typed, sent and read changes on whole frames only: inside one frame's shutter the field never has two
  // heights (the bubbles still arrive smoothly, on f)
  const fr = Math.round(f);
  const sent = fr >= st.sentAt;
  const typedN = sent ? 0 : Math.round(clamp01((fr - st.type[0]) / (st.type[1] - st.type[0])) * reminder.length);
  const draft = reminder.slice(0, typedN).join('');
  const delivered = fr >= st.sentAt + 5;
  const read = fr >= st.readAt;
  const typing = fr >= st.typing[0] && fr < st.typing[1];
  const replied = fr >= st.replyAt;
  const status = typing ? T.typing : read ? T.online : T.lastSeen;
  const caretOn = !sent && (typedN > 0 ? typedN < reminder.length || fr % 16 < 9 : fr >= st.type[0] - 4 && fr % 16 < 9);
  const ticks = <Ticks n={delivered ? 2 : 1} read={read} />;
  const unread = T.rows.reduce((n, r) => n + (r.unread ?? 0), 0);

  // Mom's row: her last message until the reminder goes; then the reminder with its ticks; then "typing…"; then her answer
  const momRow = replied
    ? {time: T.replyAt, body: <span>{mom.reply}</span>}
    : typing
      ? {time: T.sentAt, body: <span style={{color: UI.typing}}>{T.typing}</span>}
      : sent
        ? {
            time: T.sentAt,
            body: (
              <>
                <span style={{display: 'inline-block', verticalAlign: -1, marginRight: 4}}>{ticks}</span>
                {T.reminder}
              </>
            ),
          }
        : {time: T.momWhen, body: <span>{T.momPreview}</span>};
  const rows = [
    {name: mom.name, pic: mom.pic, time: momRow.time, body: momRow.body, unread: 0},
    ...T.rows.map((r) => ({name: r.name, pic: r.pic, time: r.time, body: <span>{r.text}</span>, unread: r.unread ?? 0})),
  ];

  return (
    <div style={{position: 'absolute', inset: 0, background: UI.frame, overflow: 'hidden'}}>
      {/* the rail */}
      <div style={{position: 'absolute', left: 6, top: RAIL[1].y - 21, width: L - 12, height: 42, borderRadius: 7, background: UI.row}} />
      <div style={{position: 'absolute', left: 3, top: RAIL[1].y - 10, width: 4, height: 20, borderRadius: 2, background: UI.underline}} />
      {RAIL.map((r) => (
        <Icon key={r.name} name={r.name} size={26} color={UI.icon} stroke={1.7} style={{position: 'absolute', left: (L - 26) / 2, top: r.y - 13}} />
      ))}
      {unread > 0 ? <Badge n={unread} style={{position: 'absolute', left: L / 2 + 2, top: RAIL[1].y - 31, width: 26, height: 26, borderRadius: 13, ...text(24, 600, '#FFFFFF', 26), boxShadow: `0 0 0 2px ${UI.row}`}} /> : null}
      {RAIL_FOOT.map((r) => (
        <Icon key={r.name} name={r.name} size={26} color={UI.icon} stroke={1.7} style={{position: 'absolute', left: (L - 26) / 2, top: r.y - 13}} />
      ))}
      <div style={{position: 'absolute', left: 12, width: L - 24, top: WA.h - 132, height: 1, background: '#DADAD8'}} />
      <ProfilePic pic="fig" size={34} style={{position: 'absolute', left: (L - 34) / 2, top: WA.h - 52}} />

      {/* the chats and the chat sit on one white panel with a rounded corner, as the app's do inside its frame */}
      <div style={{position: 'absolute', left: L, top: 0, right: 0, bottom: 0, background: UI.panel, borderTopLeftRadius: 10, boxShadow: `inset 1px 1px 0 ${UI.line}`, overflow: 'hidden'}}>
        {/* the chats */}
        <div style={{position: 'absolute', left: 0, top: 0, width: WA.listW, height: WA.h, overflow: 'hidden', borderRight: `1px solid ${UI.line}`}}>
          <div style={{position: 'absolute', left: PAD + 4, top: 18, ...text(30, 600, UI.ink, 38)}}>{T.chats}</div>
          <Icon name="compose" size={26} color={UI.icon} stroke={1.7} style={{position: 'absolute', right: PAD + 46, top: 24}} />
          <Icon name="filter" size={26} color={UI.icon} stroke={1.7} style={{position: 'absolute', right: PAD + 4, top: 24}} />
          <div
            style={{
              position: 'absolute',
              left: PAD,
              top: 70,
              width: WA.listW - 2 * PAD,
              height: 44,
              boxSizing: 'border-box',
              padding: '0 12px 0 14px',
              borderRadius: 6,
              background: '#FFFFFF',
              boxShadow: `inset 0 0 0 1px ${UI.line}, inset 0 -2px 0 ${UI.underline}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span style={{...text(24, 400, UI.time), overflow: 'hidden', textOverflow: 'ellipsis'}}>{T.search}</span>
            <Icon name="search" size={22} color={UI.icon} stroke={1.9} />
          </div>
          {rows.map((r, i) => (
            <div key={i} style={{position: 'absolute', left: 8, top: WA.rowTop + i * WA.rowH, width: WA.listW - 16, height: WA.rowH - 4, borderRadius: 8, background: i === 0 ? UI.row : 'transparent'}}>
              <ProfilePic pic={r.pic} size={54} style={{position: 'absolute', left: 10, top: (WA.rowH - 4 - 54) / 2}} />
              <div style={{position: 'absolute', left: 78, right: 12, top: 10}}>
                <div style={{display: 'flex', justifyContent: 'space-between', gap: 8}}>
                  <span style={{...text(26, 600, UI.ink, 32), overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.name}</span>
                  <span style={{flex: 'none', ...text(24, r.unread ? 600 : 400, r.unread ? UI.green : UI.time, 32)}}>{r.time}</span>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                  <div style={{flex: 1, minWidth: 0, ...text(24, 400, UI.sub, 32), overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.body}</div>
                  {r.unread ? <Badge n={r.unread} /> : null}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* the chat with Mom */}
        <div style={{position: 'absolute', left: WA.listW, top: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column'}}>
          <div style={{position: 'absolute', inset: 0}}>
            <Doodles />
          </div>
          <div
            style={{
              position: 'relative',
              height: WA.headH,
              flex: 'none',
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: `0 ${PAD + 4}px`,
              background: UI.panel,
              borderBottom: `1px solid ${UI.line}`,
            }}
          >
            <ProfilePic pic={mom.pic} size={46} />
            <div style={{flex: 1, minWidth: 0}}>
              <div style={text(26, 600, UI.ink, 30)}>{mom.name}</div>
              <div style={{...text(24, 400, typing ? UI.typing : UI.sub, 28), overflow: 'hidden', textOverflow: 'ellipsis'}}>{status}</div>
            </div>
            <div style={{flex: 'none', display: 'flex', alignItems: 'center', gap: 22}}>
              <Icon name="video" size={26} color={UI.icon} stroke={1.7} />
              <Icon name="phone" size={26} color={UI.icon} stroke={1.7} />
              <div style={{width: 1, height: 26, background: UI.line}} />
              <Icon name="search" size={26} color={UI.icon} stroke={1.7} />
            </div>
          </div>
          <div
            style={{
              position: 'relative',
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '10px 26px 12px',
            }}
          >
            <Day label={T.yesterday} />
            {T.history.map((m, i) => (
              <div key={i} style={{display: 'flex', justifyContent: m.out ? 'flex-end' : 'flex-start', marginTop: 6}}>
                <Bubble out={m.out} time={m.time} ticks={m.out ? <Ticks n={2} read /> : undefined}>
                  {m.text}
                </Bubble>
              </div>
            ))}
            <Day label={T.today} />
            {sent ? (
              <Arrive f={f} at={st.sentAt} out>
                {/* with a reaction, the bubble makes room under it for the badge, as the app does */}
                <div style={{position: 'relative', marginBottom: st.heartAt !== undefined ? 26 * ease(f, st.heartAt, 6, EASE.enter) : 0}}>
                  <Bubble out time={T.sentAt} ticks={ticks}>
                    {T.reminder}
                  </Bubble>
                  {st.heartAt !== undefined ? <Reaction f={f} at={st.heartAt} /> : null}
                </div>
              </Arrive>
            ) : null}
            {replied ? (
              <Arrive f={f} at={st.replyAt}>
                <Bubble time={T.replyAt}>{mom.reply}</Bubble>
              </Arrive>
            ) : null}
          </div>
          {/* the message bar across the foot: emoji and attach at the left, the mic at the right, or send while there is text */}
          <div
            style={{
              position: 'relative',
              flex: 'none',
              boxSizing: 'border-box',
              minHeight: WA.barH,
              padding: '0 16px 0 18px',
              background: UI.panel,
              borderTop: `1px solid ${UI.line}`,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 18,
            }}
          >
            <Icon name="emoji" size={26} color={UI.icon} stroke={1.7} style={{marginBottom: 18}} />
            <Icon name="clip" size={26} color={UI.icon} stroke={1.7} style={{marginBottom: 18}} />
            <div style={{flex: 1, minWidth: 0, padding: '15px 0 15px 8px', ...text(24, 400, UI.ink, 30), whiteSpace: 'normal', overflowWrap: 'break-word'}}>
              {draft ? draft : null}
              <span style={{display: 'inline-block', width: 2.5, height: 28, marginLeft: 1, verticalAlign: -6, background: caretOn ? UI.ink : 'transparent'}} />
              {draft ? null : <span style={{color: UI.time}}>{T.placeholder}</span>}
            </div>
            {draft ? (
              <div style={{flex: 'none', marginBottom: 15, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <SendGlyph size={28} color={UI.underline} />
              </div>
            ) : (
              <Icon name="mic" size={26} color={UI.icon} stroke={1.7} style={{marginBottom: 18, marginRight: 4}} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

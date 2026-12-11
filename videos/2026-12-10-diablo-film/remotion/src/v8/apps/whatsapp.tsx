// The owner's messaging app on the computer, drawn for the film after the layout of WhatsApp in a desktop browser as
// public tutorial videos showed it in 2025–26: the thin icon rail on the left (chats, updates, channels, communities;
// settings and the profile at the foot); the chats under their title, with search, the filter chips (the chosen one
// pale green) and rows with a picture, the name, the time and the last message; the open chat on the beige
// background, with the day pills, white bubbles for the other person and pale green ones for the owner, the time and
// the ticks in each bubble's corner; and the message bar at the foot. Nothing is copied: the icons, the background's
// doodles and the pictures are the film's own, and the app's name and logo are not drawn. Diablo works it at 20:00:
// the reminder types and goes, its ticks turn blue, Mom is typing, and her answer comes.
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
  railW: 64,
  listW: 360,
  rowTop: 196,
  rowH: 88,
  headH: 72,
  /** The message bar and its send button. */
  field: {x: 720, y: 610},
  send: {x: 938, y: 610},
};

/** The app's light theme. Secondary text is #5E6E77: 4.8:1 on the owner's green bubbles, 5.3:1 on white. */
const UI = {
  ink: '#111B21',
  sub: '#5E6E77',
  icon: '#54656F',
  line: '#E9EDEF',
  fill: '#F0F2F5', // search, the open chat's row
  rail: '#F7F5F3',
  bg: '#EFEAE2', // the chat's background
  doodle: '#E3DACB',
  out: '#D9FDD3', // the owner's bubbles, the chosen chip
  chipText: '#15603E', // 6.8:1 on the pale green
  typing: '#0A7C55', // "typing…" in the list: 4.6:1 on the open row
  tick: '#8696A0',
  read: '#53BDEB',
  green: '#1DAA61', // the send button
};

/** What the chat shows at frame f: the reminder typing (frames), sent, delivered and read; Mom typing; her answer. */
export type WaState = {type: [number, number]; sentAt: number; readAt: number; typing: [number, number]; replyAt: number};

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

/** A bubble: the words, then the time (and ticks) in the corner, in a space kept at the end of the last line. */
const Bubble: React.FC<{out?: boolean; time: string; ticks?: React.ReactNode; tail?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({
  out,
  time,
  ticks,
  tail,
  style,
  children,
}) => {
  const metaW = 66 + (ticks ? 28 : 0);
  const bg = out ? UI.out : '#FFFFFF';
  return (
    <div style={{position: 'relative', maxWidth: 410, ...style}}>
      {tail ? (
        <svg width={12} height={16} viewBox="0 0 12 16" style={{position: 'absolute', top: 0, [out ? 'right' : 'left']: -10}}>
          <path d={out ? 'M0 0h12L0 14z' : 'M12 0H0l12 14z'} fill={bg} />
        </svg>
      ) : null}
      <div
        style={{
          position: 'relative',
          padding: '8px 12px 9px 14px',
          borderRadius: 12,
          [out ? 'borderTopRightRadius' : 'borderTopLeftRadius']: tail ? 0 : 12,
          background: bg,
          boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
          ...text(26, 400, UI.ink, 34),
          whiteSpace: 'normal',
          textWrap: 'pretty',
        }}
      >
        {children}
        <span style={{display: 'inline-block', width: metaW}} />
        <span style={{position: 'absolute', right: 10, bottom: 5, display: 'flex', alignItems: 'center', gap: 5, ...text(24, 400, UI.sub, 26)}}>
          {time}
          {ticks}
        </span>
      </div>
    </div>
  );
};

/** A day pill in the middle of the chat. */
const Day: React.FC<{label: string}> = ({label}) => (
  <div style={{alignSelf: 'center', margin: '8px 0', padding: '4px 14px', borderRadius: 10, background: '#FFFFFF', boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)', ...text(24, 400, UI.sub)}}>
    {label}
  </div>
);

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
  {name: 'chats', y: 40},
  {name: 'status', y: 98},
  {name: 'channels', y: 156},
  {name: 'people', y: 214},
];

export const WhatsApp: React.FC<{f: number; st: WaState; T: Copy8['wa']; mom: {name: string; reply: string; pic: Pic}}> = ({f, st, T, mom}) => {
  const L = WA.railW;
  const P = WA.railW + WA.listW;
  const PAD = 16;
  const reminder = Array.from(T.reminder);
  const sent = f >= st.sentAt;
  const typedN = sent ? 0 : Math.round(clamp01((f - st.type[0]) / (st.type[1] - st.type[0])) * reminder.length);
  const draft = reminder.slice(0, typedN).join('');
  const delivered = f >= st.sentAt + 5;
  const read = f >= st.readAt;
  const typing = f >= st.typing[0] && f < st.typing[1];
  const replied = f >= st.replyAt;
  const status = typing ? T.typing : read ? T.online : T.lastSeen;
  const caretOn = !sent && (typedN > 0 ? typedN < reminder.length || f % 16 < 9 : f >= st.type[0] - 4 && f % 16 < 9);
  const ticks = <Ticks n={delivered ? 2 : 1} read={read} />;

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
  const rows = [{name: mom.name, pic: mom.pic, time: momRow.time, body: momRow.body}, ...T.rows.map((r) => ({name: r.name, pic: r.pic, time: r.time, body: <span>{r.text}</span>}))];

  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF', overflow: 'hidden'}}>
      {/* the rail */}
      <div style={{position: 'absolute', left: 0, top: 0, width: L, height: WA.h, background: UI.rail, borderRight: `1px solid ${UI.line}`}} />
      <div style={{position: 'absolute', left: (L - 46) / 2, top: RAIL[0].y - 23, width: 46, height: 46, borderRadius: 23, background: '#E6E5E1'}} />
      {RAIL.map((r, i) => (
        <Icon key={r.name} name={r.name} size={28} color={i === 0 ? UI.ink : UI.icon} stroke={i === 0 ? 2.2 : 1.9} style={{position: 'absolute', left: (L - 28) / 2, top: r.y - 14}} />
      ))}
      <Icon name="gear" size={28} color={UI.icon} style={{position: 'absolute', left: (L - 28) / 2, top: WA.h - 104}} />
      <ProfilePic pic="fig" size={36} style={{position: 'absolute', left: (L - 36) / 2, top: WA.h - 56}} />

      {/* the chats */}
      <div style={{position: 'absolute', left: L, top: 0, width: WA.listW, height: WA.h, overflow: 'hidden', borderRight: `1px solid ${UI.line}`}}>
        <div style={{position: 'absolute', left: PAD + 4, top: 18, ...text(30, 700, UI.ink, 38)}}>{T.chats}</div>
        <Icon name="newchat" size={28} color={UI.icon} style={{position: 'absolute', right: PAD + 44, top: 23}} />
        <Icon name="dots" size={28} color={UI.icon} stroke={2.6} style={{position: 'absolute', right: PAD, top: 23}} />
        <div
          style={{
            position: 'absolute',
            left: PAD - 2,
            top: 72,
            width: WA.listW - 2 * PAD + 4,
            height: 48,
            boxSizing: 'border-box',
            paddingLeft: 16,
            borderRadius: 24,
            background: UI.fill,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Icon name="search" size={22} color={UI.sub} stroke={2.2} />
          <span style={text(24, 400, UI.sub)}>{T.search}</span>
        </div>
        <div
          style={{
            position: 'absolute',
            left: PAD - 2,
            top: 134,
            width: WA.listW - PAD + 2,
            display: 'flex',
            gap: 8,
            overflow: 'hidden',
            maskImage: 'linear-gradient(90deg, #000 0, #000 calc(100% - 56px), transparent 100%)',
            WebkitMaskImage: 'linear-gradient(90deg, #000 0, #000 calc(100% - 56px), transparent 100%)',
          }}
        >
          {T.chips.map((c, i) => (
            <div
              key={c}
              style={{
                flex: 'none',
                height: 40,
                boxSizing: 'border-box',
                padding: '0 15px',
                borderRadius: 20,
                display: 'flex',
                alignItems: 'center',
                background: i === 0 ? UI.out : '#FFFFFF',
                border: i === 0 ? 'none' : `1.5px solid ${UI.line}`,
                ...text(24, i === 0 ? 600 : 400, i === 0 ? UI.chipText : UI.icon),
              }}
            >
              {c}
            </div>
          ))}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{position: 'absolute', left: 0, top: WA.rowTop + i * WA.rowH, width: WA.listW, height: WA.rowH, background: i === 0 ? UI.fill : 'transparent'}}>
            <ProfilePic pic={r.pic} size={54} style={{position: 'absolute', left: PAD - 2, top: (WA.rowH - 54) / 2}} />
            <div style={{position: 'absolute', left: PAD + 66, right: PAD, top: 13}}>
              <div style={{display: 'flex', justifyContent: 'space-between', gap: 8}}>
                <span style={{...text(26, 600, UI.ink, 32), overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.name}</span>
                <span style={{flex: 'none', ...text(24, 400, UI.sub, 32)}}>{r.time}</span>
              </div>
              <div style={{...text(24, 400, UI.sub, 30), overflow: 'hidden', textOverflow: 'ellipsis'}}>{r.body}</div>
            </div>
            {i > 0 ? <div style={{position: 'absolute', left: PAD + 66, right: 0, top: 0, height: 1, background: UI.line}} /> : null}
          </div>
        ))}
      </div>

      {/* the chat with Mom */}
      <div style={{position: 'absolute', left: P, top: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column'}}>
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
            background: '#FFFFFF',
            borderBottom: `1px solid ${UI.line}`,
          }}
        >
          <ProfilePic pic={mom.pic} size={46} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={text(26, 600, UI.ink, 30)}>{mom.name}</div>
            <div style={text(24, 400, UI.sub, 28)}>{status}</div>
          </div>
          <div style={{flex: 'none', display: 'flex', gap: 20}}>
            <Icon name="video" size={28} color={UI.icon} />
            <Icon name="search" size={28} color={UI.icon} />
            <Icon name="dots" size={28} color={UI.icon} stroke={2.6} />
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
            padding: '10px 30px 10px',
          }}
        >
          <Day label={T.yesterday} />
          {T.history.map((m, i) => (
            <div key={i} style={{display: 'flex', justifyContent: m.out ? 'flex-end' : 'flex-start', marginTop: 6}}>
              <Bubble out={m.out} time={m.time} ticks={m.out ? <Ticks n={2} read /> : undefined} tail>
                {m.text}
              </Bubble>
            </div>
          ))}
          <Day label={T.today} />
          {sent ? (
            <Arrive f={f} at={st.sentAt} out>
              <Bubble out time={T.sentAt} ticks={ticks} tail>
                {T.reminder}
              </Bubble>
            </Arrive>
          ) : null}
          {replied ? (
            <Arrive f={f} at={st.replyAt}>
              <Bubble time={T.replyAt} tail>
                {mom.reply}
              </Bubble>
            </Arrive>
          ) : null}
        </div>
        {/* the message bar: + and stickers at the left, the mic at the right, or the send button while there is text */}
        <div style={{position: 'relative', flex: 'none', padding: '0 14px 12px'}}>
          <div
            style={{
              boxSizing: 'border-box',
              minHeight: 56,
              padding: '6px 6px 6px 14px',
              borderRadius: 28,
              background: '#FFFFFF',
              boxShadow: '0 1px 2px rgba(11,20,26,0.12)',
              display: 'flex',
              alignItems: 'flex-end',
              gap: 12,
            }}
          >
            <Icon name="plus" size={28} color={UI.icon} stroke={2.2} style={{marginBottom: 8}} />
            <Icon name="sticker" size={28} color={UI.icon} style={{marginBottom: 8}} />
            <div style={{flex: 1, minWidth: 0, padding: '7px 0', ...text(24, 400, UI.ink, 30), whiteSpace: 'normal', overflowWrap: 'break-word'}}>
              {draft ? draft : null}
              <span style={{display: 'inline-block', width: 2.5, height: 28, marginLeft: 1, verticalAlign: -6, background: caretOn ? UI.ink : 'transparent'}} />
              {draft ? null : <span style={{color: UI.sub}}>{T.placeholder}</span>}
            </div>
            {draft ? (
              <div style={{flex: 'none', width: 44, height: 44, borderRadius: 22, background: UI.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <SendGlyph size={22} color="#FFFFFF" />
              </div>
            ) : (
              <Icon name="mic" size={28} color={UI.icon} style={{margin: '0 8px 8px 0'}} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

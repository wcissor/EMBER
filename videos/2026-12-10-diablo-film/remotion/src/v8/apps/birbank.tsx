// The bank app on the phone, drawn for the film: the owner's bank, where Diablo refunds the customer by a transfer
// to her phone number. The layout follows the app's own screens as public tutorial videos showed them in 2025–26:
// - home: the profile picture, the eye that hides balances, search, messages and the bell in red line; story tiles
//   with red rims; small balance pills; three white tiles for transfer, payments and history; the cards and accounts
//   with their balances and card pictures; the tab bar, its first tab red;
// - the transfer to a number: a red back arrow and info button, the bold title, the person, the card to pay from,
//   the amount with its currency, quick amounts, send as a gift, a comment, and the button that turns red once there
//   is an amount;
// - the receipt: the date and the transaction number, a round mark with a green tick, the kind of transfer, the
//   amount large, the number it went to, and Close in red.
// Nothing is copied: the icons and pictures are the film's own, and the bank's logo is not drawn (the receipt's
// round mark is a transfer glyph, not the logo). The cards, balances and numbers are made up.
import React from 'react';
import {EASE, clamp01, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {PHONE, HomeBar, StatusBar} from '../phone';
import {Icon, IconName} from './icons';
import {ProfilePic} from './avatars';
import {withManat} from './money';

/** The app's colours: one red, greys, white. White on the red is 5.4:1. */
export const BANK_UI = {
  red: '#D40533',
  ink: '#1C1C1E',
  sub: '#6C6C70', // 5.3:1 on white, 4.8:1 on the field grey
  field: '#F2F2F4',
  line: '#E6E6EA',
  tab: '#8E8E93',
  green: '#30C25A',
};

const W = PHONE.w;
const TILE = {top: 324, h: 114, w: 124, gap: 9, left: 18};
const FIELD = {recipient: 176, card: 304, amount: 426, quick: 512, gift: 580, note: 664};
const BTN = {top: 820, h: 64};

/** Where the cursor goes, in screen pixels. */
export const BANK = {
  tile: {x: TILE.left + TILE.w / 2, y: TILE.top + TILE.h / 2},
  amount: {x: 150, y: FIELD.amount + 34},
  note: {x: 180, y: FIELD.note + 32},
  next: {x: W / 2, y: BTN.top + BTN.h / 2},
};

/** The frames Diablo taps the transfer tile, the amount, the comment and Continue, and the receipt comes up
 *  (-1: not yet). */
export type BankState = {tileAt: number; amountAt: number; noteAt: number; nextAt: number; doneAt: number};

const text = (size: number, weight: number, color: string, lh = 30): React.CSSProperties => ({
  fontFamily: SANS,
  fontSize: size,
  fontWeight: weight,
  lineHeight: `${lh}px`,
  color,
  whiteSpace: 'nowrap',
});

/** A small card picture: dark, with a red band. */
const CardThumb: React.FC<{x: number; y: number; w: number; h: number; tone?: string}> = ({x, y, w, h, tone = '#2A2A2E'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h * 0.18, background: tone, overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.18)'}}>
    <div style={{position: 'absolute', left: w * 0.3, top: -h * 0.4, width: w * 0.22, height: h * 1.8, background: BANK_UI.red, transform: 'rotate(28deg)'}} />
    <div style={{position: 'absolute', left: w * 0.1, top: h * 0.24, width: w * 0.16, height: h * 0.22, borderRadius: 2, background: '#D9C58F'}} />
  </div>
);

/** Story tiles: soft pictures drawn for the film, with the app's red rim. */
const STORIES: {bg: string; art: React.ReactNode}[] = [
  {bg: 'linear-gradient(150deg, #FFE1E6 0%, #FBC3CD 100%)', art: <><rect x="34" y="44" width="52" height="40" rx="6" fill="#E8475F" /><rect x="30" y="36" width="60" height="12" rx="4" fill="#F06A7F" /><path d="M60 36v48" stroke="#FFE1E6" strokeWidth="5" /></>},
  {bg: 'linear-gradient(150deg, #E6E4FA 0%, #CFCBF3 100%)', art: <><rect x="40" y="22" width="40" height="72" rx="9" fill="#4B4F6E" /><rect x="45" y="30" width="30" height="54" rx="4" fill="#9FA6E8" /></>},
  {bg: 'linear-gradient(150deg, #FFEBD6 0%, #FAD3A8 100%)', art: <><ellipse cx="60" cy="80" rx="26" ry="8" fill="#E0A04E" /><ellipse cx="60" cy="70" rx="26" ry="8" fill="#EDB563" /><ellipse cx="60" cy="60" rx="26" ry="8" fill="#F6C878" /></>},
  {bg: 'linear-gradient(150deg, #DDF3E8 0%, #BFE6D2 100%)', art: <circle cx="60" cy="60" r="24" fill="#5CB98A" />},
];

const Home: React.FC<{f: number; st: BankState; T: Copy8['bank']}> = ({f, st, T}) => {
  const press = st.tileAt >= 0 && f >= st.tileAt ? Math.sin(clamp01((f - st.tileAt) / 6) * Math.PI) : 0;
  const tabs: IconName[] = ['home', 'ticket', 'qr', 'receipt', 'grid'];
  const tileIcons: IconName[] = ['transfer', 'receipt', 'history'];
  const amount = (a: {int: string; dec: string}) => (
    <span>
      <span style={text(30, 700, BANK_UI.ink, 36)}>{a.int}</span>
      <span style={text(24, 700, BANK_UI.ink, 36)}>{a.dec}</span>
      <span style={text(24, 700, BANK_UI.ink, 36)}>{' '}{withManat(T.cur, 24, BANK_UI.ink, 700)}</span>
    </span>
  );
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <StatusBar time={T.time} color={BANK_UI.ink} />
      {/* top row */}
      <ProfilePic pic="blank" size={44} style={{position: 'absolute', left: 18, top: 66}} />
      <Icon name="eye" size={30} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: 78, top: 73}} />
      <div style={{position: 'absolute', left: 124, top: 66, width: 178, height: 44, borderRadius: 22, background: BANK_UI.field, display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 16, boxSizing: 'border-box'}}>
        <Icon name="search" size={24} color={BANK_UI.sub} stroke={2.2} />
        <span style={text(24, 400, BANK_UI.sub)}>{T.search}</span>
      </div>
      <Icon name="chat" size={30} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: 324, top: 73}} />
      <Icon name="bell" size={30} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: 374, top: 73}} />
      {/* stories */}
      {STORIES.map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 18 + i * 128, top: 128, width: 116, height: 116, borderRadius: 20, border: '2.5px solid #F1A3B3', boxSizing: 'border-box', padding: 4}}>
          <div style={{width: '100%', height: '100%', borderRadius: 15, background: s.bg, overflow: 'hidden'}}>
            <svg width="100%" height="100%" viewBox="0 0 120 120">{s.art}</svg>
          </div>
        </div>
      ))}
      {/* balance pills */}
      {[
        {c: '#2E6BE6', v: '0.31'},
        {c: '#1C1C1E', v: '0.00'},
        {c: BANK_UI.red, v: '0.00'},
      ].map((p, i) => (
        <div key={i} style={{position: 'absolute', left: 18 + i * 122, top: 264, width: 112, height: 44, borderRadius: 22, border: `1.5px solid ${BANK_UI.line}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 10}}>
          <div style={{width: 24, height: 24, borderRadius: 12, background: p.c}} />
          <span style={text(24, 600, BANK_UI.ink)}>{p.v}</span>
        </div>
      ))}
      {/* tiles */}
      {T.tiles.map((t, i) => (
        <div
          key={t}
          style={{
            position: 'absolute',
            left: TILE.left + i * (TILE.w + TILE.gap),
            top: TILE.top,
            width: TILE.w,
            height: TILE.h,
            borderRadius: 16,
            background: i === 0 && press > 0 ? `rgba(212,5,51,${(0.06 * press).toFixed(3)})` : '#FFFFFF',
            border: `1.5px solid ${BANK_UI.line}`,
            boxSizing: 'border-box',
            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            transform: i === 0 ? `scale(${(1 - 0.04 * press).toFixed(4)})` : undefined,
          }}
        >
          <Icon name={tileIcons[i]} size={36} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: (TILE.w - 36) / 2 - 1.5, top: 20}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 68, textAlign: 'center', ...text(24, 400, BANK_UI.ink)}}>{t}</div>
        </div>
      ))}
      {/* cards and accounts */}
      <div style={{position: 'absolute', left: 24, top: 460, ...text(24, 400, BANK_UI.sub)}}>{T.cards}</div>
      <Icon name="plus" size={28} color={BANK_UI.red} stroke={2.2} style={{position: 'absolute', left: 384, top: 461}} />
      <div style={{position: 'absolute', left: 18, top: 500, width: W - 36, height: 226, borderRadius: 18, border: `1.5px solid ${BANK_UI.line}`, boxSizing: 'border-box', background: '#FFFFFF'}}>
        {T.accounts.map((a, i) => (
          <div key={a.name} style={{position: 'absolute', left: 0, top: i * 90, width: W - 36, height: 90}}>
            <div style={{position: 'absolute', left: 20, top: 12}}>{amount(a)}</div>
            <div style={{position: 'absolute', left: 20, top: 50, ...text(24, 400, BANK_UI.sub)}}>{a.name}</div>
            <CardThumb x={W - 36 - 20 - 70} y={22} w={70} h={46} tone={i === 0 ? '#2A2A2E' : '#5B0B1E'} />
            {i === 0 ? <div style={{position: 'absolute', left: 20, right: 20, bottom: 0, height: 1.5, background: BANK_UI.line}} /> : null}
          </div>
        ))}
        <div style={{position: 'absolute', left: 0, right: 0, top: 186, textAlign: 'center', ...text(24, 400, BANK_UI.sub)}}>{T.all}</div>
      </div>
      <div style={{position: 'absolute', left: 24, top: 748, ...text(24, 400, BANK_UI.sub)}}>{T.loans}</div>
      <Icon name="plus" size={28} color={BANK_UI.red} stroke={2.2} style={{position: 'absolute', left: 384, top: 749}} />
      <div style={{position: 'absolute', left: 18, top: 788, width: W - 36, height: 120, borderRadius: 18, border: `1.5px solid ${BANK_UI.line}`, boxSizing: 'border-box'}} />
      {/* tab bar */}
      <div style={{position: 'absolute', left: 0, top: 836, width: W, height: PHONE.h - 836, background: '#FFFFFF', borderTop: `1.5px solid ${BANK_UI.line}`}}>
        {tabs.map((t, i) => (
          <Icon key={t} name={t} size={32} color={i === 0 ? BANK_UI.red : BANK_UI.tab} stroke={2} fill={false} style={{position: 'absolute', left: 43 + i * 86 - 16, top: 18}} />
        ))}
      </div>
      <HomeBar color={BANK_UI.ink} />
    </div>
  );
};

const Field: React.FC<{left: number; top: number; w: number; h: number; children?: React.ReactNode}> = ({left, top, w, h, children}) => (
  <div style={{position: 'absolute', left, top, width: w, height: h, borderRadius: 14, background: BANK_UI.field}}>{children}</div>
);

const Transfer: React.FC<{f: number; st: BankState; T: Copy8['bank']}> = ({f, st, T}) => {
  const amountChars = st.amountAt >= 0 ? Math.max(0, Math.min(T.value.length, Math.floor((f - st.amountAt - 1) / 2))) : 0;
  const noteChars = st.noteAt >= 0 ? Math.max(0, Math.min(T.note.length, f - st.noteAt - 1)) : 0;
  const value = T.value.slice(0, amountChars);
  const note = T.note.slice(0, noteChars);
  const ready = amountChars > 0;
  const readyA = ready ? ease(f, st.amountAt + 3, 6, EASE.enter) : 0;
  const press = st.nextAt >= 0 && f >= st.nextAt ? Math.sin(clamp01((f - st.nextAt) / 6) * Math.PI) : 0;
  // the caret: in the amount while it types, then in the comment
  const inNote = st.noteAt >= 0 && f >= st.noteAt;
  const inAmount = !inNote && st.amountAt >= 0 && f >= st.amountAt;
  const caretOn = (f % 16) < 9 || (inAmount && amountChars < T.value.length) || (inNote && noteChars < T.note.length);
  const caret = (h: number) => <span style={{display: 'inline-block', width: 2.5, height: h, marginLeft: 2, verticalAlign: 'middle', background: caretOn ? BANK_UI.red : 'transparent'}} />;
  const btnBg = `rgb(${Math.round(lerp(237, 212, readyA))},${Math.round(lerp(237, 5, readyA))},${Math.round(lerp(240, 51, readyA))})`;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <StatusBar time={T.time} color={BANK_UI.ink} />
      <Icon name="left" size={32} color={BANK_UI.red} stroke={2.4} style={{position: 'absolute', left: 14, top: 64}} />
      <Icon name="info" size={30} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: W - 18 - 30, top: 65}} />
      <div style={{position: 'absolute', left: 22, top: 114, ...text(34, 700, BANK_UI.ink, 42)}}>{T.title}</div>
      {/* the person */}
      <Field left={18} top={FIELD.recipient} w={W - 36} h={72}>
        <div style={{position: 'absolute', left: 14, top: 13, width: 46, height: 46, borderRadius: 23, background: '#E4E4E9', display: 'flex', alignItems: 'center', justifyContent: 'center', ...text(24, 600, '#55555A')}}>
          {T.recipient.initials}
        </div>
        <div style={{position: 'absolute', left: 74, top: 8, ...text(24, 600, BANK_UI.ink, 28)}}>{T.recipient.name}</div>
        <div style={{position: 'absolute', left: 74, top: 36, ...text(24, 400, BANK_UI.sub, 28)}}>{T.recipient.phone}</div>
        <Icon name="right" size={26} color={BANK_UI.sub} stroke={2.2} style={{position: 'absolute', right: 12, top: 23}} />
      </Field>
      {/* pay from */}
      <div style={{position: 'absolute', left: 22, top: 266, ...text(24, 400, BANK_UI.sub)}}>{T.payFrom}</div>
      <Field left={18} top={FIELD.card} w={W - 36} h={64}>
        <CardThumb x={14} y={16} w={50} h={32} />
        <div style={{position: 'absolute', left: 76, top: 17, ...text(24, 400, BANK_UI.ink)}}>{T.card}</div>
        <Icon name="chevron" size={26} color={BANK_UI.sub} stroke={2.2} style={{position: 'absolute', right: 12, top: 19}} />
      </Field>
      {/* the details */}
      <div style={{position: 'absolute', left: 22, top: 388, ...text(24, 400, BANK_UI.sub)}}>{T.details}</div>
      <Field left={18} top={FIELD.amount} w={270} h={68}>
        <div style={{position: 'absolute', left: 16, top: 0, height: 68, display: 'flex', alignItems: 'center'}}>
          {value ? <span style={text(32, 600, BANK_UI.ink, 40)}>{value}</span> : <span style={text(24, 400, BANK_UI.sub)}>{inAmount ? '' : T.amount}</span>}
          {inAmount ? caret(32) : null}
        </div>
      </Field>
      <Field left={298} top={FIELD.amount} w={W - 18 - 298} h={68}>
        <div style={{position: 'absolute', left: 16, top: 19, ...text(24, 600, BANK_UI.ink)}}>{T.currency}</div>
        <Icon name="chevron" size={24} color={BANK_UI.sub} stroke={2.2} style={{position: 'absolute', right: 10, top: 22}} />
      </Field>
      {T.quick.map((q, i) => (
        <Field key={q} left={18 + i * 133} top={FIELD.quick} w={124} h={48}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 9, textAlign: 'center', ...text(24, 400, BANK_UI.ink)}}>{q}</div>
        </Field>
      ))}
      <Field left={18} top={FIELD.gift} w={W - 36} h={64}>
        <Icon name="gift" size={28} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: 16, top: 18}} />
        <div style={{position: 'absolute', left: 58, top: 17, ...text(24, 400, BANK_UI.ink)}}>{T.gift}</div>
        <div style={{position: 'absolute', right: 14, top: 16, width: 54, height: 32, borderRadius: 16, background: '#DCDCE1'}}>
          <div style={{position: 'absolute', left: 2.5, top: 2.5, width: 27, height: 27, borderRadius: 14, background: '#FFFFFF', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'}} />
        </div>
      </Field>
      <Field left={18} top={FIELD.note} w={330} h={64}>
        <div style={{position: 'absolute', left: 16, top: 0, height: 64, display: 'flex', alignItems: 'center'}}>
          {note ? <span style={text(24, 400, BANK_UI.ink)}>{note}</span> : <span style={text(24, 400, BANK_UI.sub)}>{inNote ? '' : T.comment}</span>}
          {inNote ? caret(28) : null}
        </div>
      </Field>
      <Field left={358} top={FIELD.note} w={W - 18 - 358} h={64}>
        <Icon name="camera" size={28} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: (W - 18 - 358 - 28) / 2, top: 18}} />
      </Field>
      {/* continue */}
      <div
        style={{
          position: 'absolute',
          left: 18,
          top: BTN.top,
          width: W - 36,
          height: BTN.h,
          borderRadius: 14,
          background: btnBg,
          transform: `scale(${(1 - 0.03 * press).toFixed(4)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...text(26, 600, readyA > 0.5 ? '#FFFFFF' : '#9C9CA2'),
        }}
      >
        {T.next}
      </div>
      <HomeBar color={BANK_UI.ink} />
    </div>
  );
};

const Receipt: React.FC<{f: number; at: number; T: Copy8['bank']}> = ({f, at, T}) => {
  const mark = ease(f, at + 2, 12, EASE.enter);
  const tick = ease(f, at + 10, 8, EASE.enter);
  const words = ease(f, at + 4, 10, EASE.enter);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#FFFFFF'}}>
      <StatusBar time={T.time} color={BANK_UI.ink} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', opacity: words}}>
        <div style={text(26, 600, BANK_UI.ink, 32)}>{T.date}</div>
        <div style={{...text(24, 400, BANK_UI.sub), marginTop: 4}}>{T.txid}</div>
      </div>
      {/* the round mark: a transfer glyph on red, and the green tick */}
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 62,
          top: 190,
          width: 124,
          height: 124,
          borderRadius: 62,
          background: BANK_UI.red,
          transform: `scale(${lerp(0.6, 1, mark).toFixed(4)})`,
          opacity: mark,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="transfer" size={60} color="#FFFFFF" stroke={2.4} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: W / 2 + 26,
          top: 276,
          width: 46,
          height: 46,
          borderRadius: 23,
          background: BANK_UI.green,
          border: '4px solid #FFFFFF',
          boxSizing: 'border-box',
          transform: `scale(${tick.toFixed(4)})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="check" size={26} color="#FFFFFF" stroke={3} />
      </div>
      <div style={{position: 'absolute', left: 20, right: 20, top: 342, textAlign: 'center', opacity: words}}>
        <div style={text(28, 700, BANK_UI.ink, 34)}>{T.title}</div>
        <div style={{...text(24, 400, BANK_UI.sub), marginTop: 6}}>{T.recipient.name}</div>
        <div style={{...text(64, 700, BANK_UI.ink, 76), marginTop: 26}}>
          {T.value}
          {' '}
          {withManat(T.cur, 64, BANK_UI.ink, 700)}
        </div>
        <div style={{...text(24, 400, BANK_UI.sub), marginTop: 8}}>{T.recipient.phone}</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 18,
          top: BTN.top,
          width: W - 36,
          height: BTN.h,
          borderRadius: 14,
          border: `1.5px solid ${BANK_UI.line}`,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...text(26, 700, BANK_UI.red),
        }}
      >
        {T.close}
      </div>
      <HomeBar color={BANK_UI.ink} />
    </div>
  );
};

export const Birbank: React.FC<{f: number; st: BankState; T: Copy8['bank']}> = ({f, st, T}) => {
  // the transfer pushes in from the right over 10 frames, the home screen sliding a third of the way out under it
  const push = st.tileAt >= 0 ? ease(f, st.tileAt + 3, 10, EASE.camera) : 0;
  const done = st.doneAt >= 0 ? ease(f, st.doneAt, 8, EASE.enter) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#FFFFFF'}}>
      {push < 1 ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${(-0.3 * W * push).toFixed(2)}px)`}}>
          <Home f={f} st={st} T={T} />
          <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${(0.08 * push).toFixed(3)})`}} />
        </div>
      ) : null}
      {push > 0 && done < 1 ? (
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${((1 - push) * W).toFixed(2)}px)`, boxShadow: '-8px 0 24px rgba(0,0,0,0.08)'}}>
          <Transfer f={f} st={st} T={T} />
        </div>
      ) : null}
      {done > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: done, transform: `scale(${lerp(0.97, 1, done).toFixed(4)})`}}>
          <Receipt f={f} at={st.doneAt} T={T} />
        </div>
      ) : null}
    </div>
  );
};

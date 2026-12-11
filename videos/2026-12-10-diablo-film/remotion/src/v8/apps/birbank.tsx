// The bank app on the phone, drawn for the film: the owner's bank, where Diablo refunds the customer by a transfer
// to her phone number. The layout follows the app's own screens, the home screen as the owner's screenshot of it
// shows it (2026), the transfer and the receipt as public tutorial videos showed them in 2025–26:
// - home: a light grey page under white pills and tiles; the profile picture, the eye that hides balances, a wide
//   white search pill, the bell and messages in grey line; round stories in pink rims with a word under each; two
//   bonus balances in pills; three white tiles for transfers, payments and history with red line icons; "Cards and
//   accounts" in large grey with a red plus, each card a small picture with its balance and name; the mobile
//   numbers the same way; the tab bar, its first tab red (icons only: the app's labels there would be under 24 px);
// - the transfer to a number: a red back arrow and info button, the bold title, the person, the card to pay from,
//   the amount with its currency, quick amounts, send as a gift, a comment, and the button that turns red once there
//   is an amount;
// - the receipt: the date and the transaction number, a round mark with a green tick, the kind of transfer, the
//   amount large, the number it went to, and Close in red.
// Nothing is copied: the icons and pictures are the film's own (the stories are drawn objects, not the app's photos),
// and no logo is drawn: not the bank's, the card network's, the partners' by the bonus balances, or the mobile
// operator's (a SIM card stands in). The cards, balances and numbers are made up.
import React from 'react';
import {EASE, clamp01, ease, lerp} from '../../film/motion';
import {SANS} from '../fonts8';
import {Copy8} from '../copy8';
import {PHONE, HomeBar, StatusBar} from '../phone';
import {Icon, IconName} from './icons';
import {withManat} from './money';

/** The app's colours: one red, greys, white. White on the red is 5.4:1. */
export const BANK_UI = {
  red: '#E10B2A', // the app's bright red, darkened just enough for white on it (4.9:1) and it on the page (4.6:1)
  ink: '#111111',
  sub: '#585F5E', // the grey of the home screen's headings and second lines: 6.1:1 on the page, 6.5:1 on white
  icon: '#656463', // the top row's icons and the search word: 5.5:1 on the page
  page: '#F7F6F6', // the home screen's light grey, under white pills and tiles
  rim: '#F4A3AB', // the stories' pink rims
  field: '#F2F2F4',
  line: '#E6E6EA',
  tab: '#707070',
  green: '#30C25A',
};

const W = PHONE.w;
const TILE = {top: 338, h: 104, w: 127, gap: 8, left: 16};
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

/** A number with the currency: a dollar sign before it (the English cut), the manat sign after it with a space. */
const money = (num: React.ReactNode, cur: string, size: number, color: string, weight: number): React.ReactNode =>
  cur === '$' ? (
    <>
      {'$'}
      {num}
    </>
  ) : (
    <>
      {num}
      {'\u00A0'}
      {withManat(cur, size, color, weight)}
    </>
  );

/** A small card picture: dark, with a red band across it, as the app shows a card next to its balance. */
const CardThumb: React.FC<{x: number; y: number; w: number; h: number; tone?: string; band?: string}> = ({x, y, w, h, tone = '#2E3336', band = '#D23A4E'}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: h * 0.2, background: tone, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.16)'}}>
    <div style={{position: 'absolute', left: w * 0.16, top: h * 0.18, width: w * 0.6, height: h * 0.46, background: band, transform: 'skewX(-24deg)'}} />
  </div>
);

/** Story circles: soft pictures drawn for the film (a coin with a star, a trip, savings, a present), each in a pink
 *  rim with its word under it. */
const STORY_ART: {bg: string; art: React.ReactNode}[] = [
  {
    bg: 'linear-gradient(170deg, #9ED0F6 0%, #DCEFFC 100%)',
    art: (
      <>
        <ellipse cx="26" cy="70" rx="22" ry="9" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="80" cy="30" rx="16" ry="6" fill="#FFFFFF" opacity="0.85" />
        <circle cx="52" cy="52" r="22" fill="#F4B63F" />
        <circle cx="52" cy="52" r="16" fill="#FFCF5C" />
        <path d="m52 40 3.4 7 7.6 1-5.5 5.3 1.3 7.6L52 57.3l-6.8 3.6 1.3-7.6L41 48l7.6-1z" fill="#F4B63F" />
      </>
    ),
  },
  {
    bg: 'linear-gradient(180deg, #8CCBF4 0%, #CBE9FB 62%, #3E9BD6 62%, #2F86C4 100%)',
    art: (
      <>
        <circle cx="70" cy="34" r="11" fill="#FFE08A" />
        <path d="M22 44 58 38l6-6 4 1-4 7 14 2 4-4 3 1-3 6-4 1-30 3-12 8-4-1 6-8-12-1z" fill="#FFFFFF" />
        <path d="M14 78c8-3 16-3 24 0s16 3 24 0 16-3 24 0" stroke="#BFE3F8" strokeWidth="3" fill="none" />
      </>
    ),
  },
  {
    bg: 'linear-gradient(160deg, #FFE9CF 0%, #FBD3A4 100%)',
    art: (
      <>
        <ellipse cx="50" cy="76" rx="26" ry="7" fill="#D99536" />
        <rect x="24" y="64" width="52" height="12" fill="#D99536" />
        <ellipse cx="50" cy="64" rx="26" ry="7" fill="#EDB45A" />
        <rect x="24" y="52" width="52" height="12" fill="#EDB45A" />
        <ellipse cx="50" cy="52" rx="26" ry="7" fill="#F6C878" />
        <rect x="24" y="40" width="52" height="12" fill="#F6C878" />
        <ellipse cx="50" cy="40" rx="26" ry="7" fill="#FFDB94" />
      </>
    ),
  },
  {
    bg: 'linear-gradient(160deg, #FFE3E8 0%, #FBC3CD 100%)',
    art: (
      <>
        <rect x="28" y="44" width="44" height="34" rx="4" fill="#E8475F" />
        <rect x="24" y="36" width="52" height="12" rx="3" fill="#F06A7F" />
        <path d="M50 36v42" stroke="#FFE3E8" strokeWidth="6" />
        <path d="M50 36c-6-10-16-10-14-3 1 4 9 4 14 3zM50 36c6-10 16-10 14-3-1 4-9 4-14 3z" fill="#F06A7F" />
      </>
    ),
  },
];

/** The two bonus balances: a blue coin with a percent sign, and a violet gem on a lilac pill. */
const PercentCoin: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>
    <circle cx="12" cy="12" r="11" fill="#2F6FED" />
    <path d="M8 16.4 16 7.6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    <circle cx="8.6" cy="8.6" r="1.9" fill="#FFFFFF" />
    <circle cx="15.4" cy="15.4" r="1.9" fill="#FFFFFF" />
  </svg>
);
const Gem: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>
    <path d="M12 2.4 20 11 12 21.6 4 11z" fill="#7A5AF8" />
    <path d="M12 2.4 20 11H4z" fill="#A994FF" />
    <path d="M12 2.4 15.4 11H8.6z" fill="#C9BCFF" />
  </svg>
);

const TOP = 90; // the top row's middle
const STORY = {top: 128, d: 84, step: 112, left: 24};
const PILL = {top: 268, h: 48};
const SECTION = {cards: 470, mobile: 680};
const ROW = {h: 74};
const TAB = 836;

const Home: React.FC<{f: number; st: BankState; T: Copy8['bank']}> = ({f, st, T}) => {
  const press = st.tileAt >= 0 && f >= st.tileAt ? Math.sin(clamp01((f - st.tileAt) / 6) * Math.PI) : 0;
  const tabs: IconName[] = ['home', 'bag', 'scan', 'wallet', 'grid'];
  const tileIcons: IconName[] = ['banknote', 'wallet', 'history'];
  const amount = (a: {int: string; dec: string}) => (
    <span style={text(28, 700, BANK_UI.ink, 34)}>{money(<>{a.int}{a.dec}</>, T.cur, 28, BANK_UI.ink, 700)}</span>
  );
  const heading = (label: string, top: number) => (
    <>
      <div style={{position: 'absolute', left: 20, top, ...text(28, 400, BANK_UI.sub, 34)}}>{label}</div>
      <Icon name="plus" size={28} color={BANK_UI.red} stroke={2} style={{position: 'absolute', left: W - 20 - 28, top: top + 3}} />
    </>
  );
  return (
    <div style={{position: 'absolute', inset: 0, background: BANK_UI.page}}>
      <StatusBar time={T.time} color={BANK_UI.ink} />
      {/* top row: the profile picture, the eye that hides balances, search, the bell, messages */}
      <div style={{position: 'absolute', left: 18, top: TOP - 20, width: 40, height: 40, borderRadius: 20, background: '#D2D2D4', overflow: 'hidden'}}>
        <svg width={40} height={40} viewBox="0 0 40 40">
          <circle cx="20" cy="16" r="7" fill="#FFFFFF" />
          <ellipse cx="20" cy="37" rx="13" ry="10" fill="#FFFFFF" />
        </svg>
      </div>
      <Icon name="eye" size={28} color={BANK_UI.icon} stroke={1.9} style={{position: 'absolute', left: 72, top: TOP - 14}} />
      <div
        style={{
          position: 'absolute',
          left: 130,
          top: TOP - 22,
          width: 170,
          height: 44,
          borderRadius: 22,
          background: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <Icon name="search" size={24} color={BANK_UI.icon} stroke={2} />
        <span style={text(24, 400, BANK_UI.icon)}>{T.search}</span>
      </div>
      <Icon name="bell" size={28} color={BANK_UI.icon} stroke={1.9} style={{position: 'absolute', left: 324, top: TOP - 14}} />
      <Icon name="chatdots" size={30} color={BANK_UI.icon} stroke={1.9} style={{position: 'absolute', left: 374, top: TOP - 15}} />
      {/* stories */}
      {STORY_ART.map((s, i) => {
        const x = STORY.left + i * STORY.step;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: STORY.top, width: STORY.d, height: STORY.d, borderRadius: STORY.d / 2, border: `2.5px solid ${BANK_UI.rim}`, boxSizing: 'border-box', padding: 3.5}}>
              <div style={{width: '100%', height: '100%', borderRadius: '50%', background: s.bg, overflow: 'hidden'}}>
                <svg width="100%" height="100%" viewBox="0 0 100 100">{s.art}</svg>
              </div>
            </div>
            <div style={{position: 'absolute', left: x + STORY.d / 2 - 60, width: 120, top: STORY.top + STORY.d + 8, textAlign: 'center', ...text(24, 400, BANK_UI.ink, 28)}}>{T.stories[i]}</div>
          </React.Fragment>
        );
      })}
      {/* the bonus balances */}
      <div style={{position: 'absolute', left: 18, top: PILL.top, height: PILL.h, borderRadius: PILL.h / 2, background: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 10, padding: '0 20px 0 14px'}}>
        <PercentCoin size={26} />
        <span style={text(24, 600, BANK_UI.ink)}>{T.bonus[0]}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: PILL.top,
          height: PILL.h,
          borderRadius: PILL.h / 2,
          background: 'linear-gradient(100deg, #E7D8FA 0%, #E6E7FC 100%)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 22px 0 14px',
        }}
      >
        <Gem size={26} />
        <span style={text(24, 600, BANK_UI.ink)}>{T.bonus[1]}</span>
      </div>
      {/* the three tiles */}
      {T.tiles.map((t, i) => (
        <div
          key={t}
          style={{
            position: 'absolute',
            left: TILE.left + i * (TILE.w + TILE.gap),
            top: TILE.top,
            width: TILE.w,
            height: TILE.h,
            borderRadius: 18,
            background: i === 0 && press > 0 ? `rgb(${Math.round(lerp(255, 252, press))},${Math.round(lerp(255, 236, press))},${Math.round(lerp(255, 238, press))})` : '#FFFFFF',
            transform: i === 0 ? `scale(${(1 - 0.04 * press).toFixed(4)})` : undefined,
          }}
        >
          <Icon name={tileIcons[i]} size={38} color={BANK_UI.red} stroke={1.7} style={{position: 'absolute', left: (TILE.w - 38) / 2, top: 17}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 64, textAlign: 'center', ...text(24, 400, BANK_UI.ink)}}>{t}</div>
        </div>
      ))}
      {/* cards and accounts: a card picture, the balance, the card's name */}
      {heading(T.cards, SECTION.cards)}
      {T.accounts.map((a, i) => {
        const top = SECTION.cards + 48 + i * ROW.h;
        return (
          <React.Fragment key={a.name}>
            <CardThumb x={20} y={top + 8} w={66} h={46} tone={i === 0 ? '#2E3336' : '#8E0A22'} band={i === 0 ? '#D23A4E' : '#E5475C'} />
            <div style={{position: 'absolute', left: 104, top: top - 2}}>{amount(a)}</div>
            <div style={{position: 'absolute', left: 104, top: top + 33, ...text(24, 400, BANK_UI.sub, 28)}}>{a.name}</div>
          </React.Fragment>
        );
      })}
      {/* the mobile numbers: the line's balance and its number */}
      {heading(T.mobile, SECTION.mobile)}
      <div style={{position: 'absolute', left: 20, top: SECTION.mobile + 54, width: 66, height: 48, borderRadius: 10, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Icon name="sim" size={28} color={BANK_UI.red} stroke={1.8} />
      </div>
      <div style={{position: 'absolute', left: 104, top: SECTION.mobile + 46}}>{amount(T.line)}</div>
      <div style={{position: 'absolute', left: 104, top: SECTION.mobile + 81, ...text(24, 400, BANK_UI.sub, 28)}}>{T.line.phone}</div>
      {/* tab bar: icons only (their labels would be under 24 px), the first one red */}
      <div style={{position: 'absolute', left: 0, top: TAB, width: W, height: PHONE.h - TAB, background: '#FFFFFF', borderTop: '1px solid #E9E9EB'}}>
        {tabs.map((t, i) => (
          <Icon key={t} name={t} size={32} color={i === 0 ? BANK_UI.red : BANK_UI.tab} stroke={1.9} fill={i === 0} style={{position: 'absolute', left: 43 + i * 86 - 16, top: 20}} />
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
  const btnBg = `rgb(${Math.round(lerp(237, 225, readyA))},${Math.round(lerp(237, 11, readyA))},${Math.round(lerp(240, 42, readyA))})`; // grey to the red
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
          {money(T.value, T.cur, 64, BANK_UI.ink, 700)}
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

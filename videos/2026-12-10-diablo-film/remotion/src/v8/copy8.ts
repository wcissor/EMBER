// The words on the app screens of v8, in English and in Azerbaijani. The shop, the customers, their messages, the
// shop's answers, the addresses, the amounts and the times are made up; the Instagram messages come at night, because
// the owner is asleep. No exclamation marks. The interface words follow each app's own labels as public tutorial
// videos showed them; where the videos did not show a screen (the courier app's form for sending a package), the
// words follow the app's own description of the service. A number and its word are joined by a no-break space
// (\u00A0), so a line never ends on the number. The Azerbaijani is set in Azerbaijan (a customer in Ganja, a courier in
// Baku, a bank card in manat), and it and the apps' labels in it want a native speaker's check before publishing.
import {Lang} from '../v7/copy';
import {Pic} from './apps/avatars';

/** A conversation in the inbox: who, their picture, the clock time and the age of their message, what they wrote, and
 *  the answer Diablo sends (if it answers it here). */
export type Thread = {name: string; pic: Pic; time: string; text: string; reply?: string};

export type Copy8 = {
  /** Over the film's name in the opening, as a launch film introduces its product. */
  introducing: string;
  inbox: {
    /** The shop's account, at the top of the list. */
    handle: string;
    tabs: [string, string, string];
    search: string;
    you: string;
    /** The age of a message just sent. */
    now: string;
    /** An older message's age in the list, worked out from the clock: {n} is the number. */
    age: {m: string; h: string};
    /** Under the customer's name in the conversation. */
    active: string;
    viewProfile: string;
    placeholder: string;
    /** The word at the field's right that sends, while there is text (the web sends with a word, the phone with a round button). */
    send: string;
    /** The conversation pane before one is open. */
    empty: {title: string; text: string; button: string};
    threads: Thread[];
  };
  /** The shop's chat with the refunded customer, on the phone (beat E): her message, and Diablo's answer. */
  igm: {
    name: string;
    handle: string;
    pic: Pic;
    /** The day and time over her message. */
    day: string;
    text: string;
    reply: string;
    placeholder: string;
    /** The phone's clock. */
    time: string;
  };
  /** Diablo's morning message (beat D) and the steps it reports as it works (beat E). */
  card: {
    /** Each step while it is being done; the done wording is v7's `steps`. */
    doing: [string, string, string];
  };
  /** The courier app: the refunded customer's parcel, picked up at her door and brought back to the shop, then its
   *  tracking. */
  wolt: {
    /** The address in the header, the shop's. */
    address: string;
    title: string;
    /** The pick-up row before Diablo fills it, then filled; the drop-off is the shop's saved address. */
    fromEmpty: string;
    from: [string, string];
    to: [string, string];
    size: string;
    sizes: [string, string, string];
    eta: [string, string];
    sms: string;
    send: string;
    /** Tracking: the minutes in the ring and the words under it, the line above the status, the status. */
    minutes: string;
    mins: [string, string];
    caps: string;
    status: string;
    statusSub: string;
  };
  /** The bank app: its home screen, a transfer to a phone number, the receipt. Amounts in `cur` after the number. */
  bank: {
    time: string;
    search: string;
    /** The words under the four story circles. */
    stories: [string, string, string, string];
    /** The two bonus balances in the pills. */
    bonus: [string, string];
    tiles: [string, string, string];
    cards: string;
    accounts: {int: string; dec: string; name: string}[];
    /** The mobile numbers: the heading, and the line's balance and number. */
    mobile: string;
    line: {int: string; dec: string; phone: string};
    cur: string;
    title: string;
    recipient: {initials: string; name: string; phone: string};
    payFrom: string;
    card: string;
    details: string;
    amount: string;
    value: string;
    currency: string;
    quick: [string, string, string];
    gift: string;
    comment: string;
    note: string;
    next: string;
    date: string;
    txid: string;
    close: string;
  };
  /** The messaging app on the computer: the chats, and the chat with Mom at 20:00. */
  wa: {
    chats: string;
    search: string;
    lastSeen: string;
    online: string;
    typing: string;
    yesterday: string;
    today: string;
    /** Yesterday's messages with Mom, oldest first. */
    history: {out: boolean; text: string; time: string}[];
    reminder: string;
    sentAt: string;
    replyAt: string;
    placeholder: string;
    /** Mom's row before the reminder: her last message and its day. */
    momPreview: string;
    momWhen: string;
    /** The other chats under Mom's; `unread` is the count on a row's badge. */
    rows: {name: string; pic: Pic; time: string; text: string; unread?: number}[];
  };
};

export const COPY8: Record<Lang, Copy8> = {
  en: {
    introducing: 'Introducing',
    inbox: {
      handle: 'myshop',
      tabs: ['Primary', 'General', 'Requests'],
      search: 'Search',
      you: 'You: ',
      now: 'now',
      age: {m: '{n}m', h: '{n}h'},
      active: 'Active now',
      viewProfile: 'View profile',
      placeholder: 'Message…',
      send: 'Send',
      empty: {title: 'Your messages', text: 'Send a message to start a chat.', button: 'Send message'},
      threads: [
        {name: 'Leyla K.', pic: 'sunset', time: '23:58', text: 'Hi, is the linen dress still in stock in M?', reply: 'Yes, M is in stock. Shall I hold one for you?'},
        {name: 'Sam T.', pic: 'candle', time: '23:53', text: 'Can I order two of the fig candles?', reply: 'Done: 2\u00A0fig candles. Payment link on its way.'},
        {name: 'Nora B.', pic: 'sea', time: '23:40', text: 'Do you ship abroad?', reply: 'Yes, worldwide, in 5\u00A0to\u00A07\u00A0days.'},
        {name: 'Ivy P.', pic: 'leaves', time: '23:15', text: 'Thank you, it arrived.', reply: 'So glad it reached you. Enjoy it.'},
        {name: 'Omar S.', pic: 'blank', time: '22:59', text: 'Is there a gift wrap option?', reply: 'Yes, gift wrap is free. Add a note at checkout.'},
        {name: 'Mia L.', pic: 'flower', time: '21:58', text: 'Loved the scarf, thanks', reply: 'Thank you, Mia. So glad you love it.'},
      ],
    },
    igm: {
      name: 'Maya R.',
      handle: 'maya.r',
      pic: 'sea',
      day: 'Today 07:12',
      text: 'Hi, the dress is too small. Can I get a refund?',
      reply: 'Done: $25 is back on your card. A courier will pick up the dress today.',
      placeholder: 'Message…',
      time: '07:32',
    },
    card: {doing: ['Refunding $25', 'Messaging Maya', 'Booking a courier']},
    wolt: {
      address: 'myshop, Nizami Street',
      title: 'Send a package',
      fromEmpty: 'Add a pick-up address',
      from: ['Pick up: Maya R.', 'Yasamal, Sharifzade St'],
      to: ['Drop off: myshop', 'Nizami Street'],
      size: 'Package size',
      sizes: ['Small', 'Medium', 'Large'],
      eta: ['Delivery in 35\u201345 min', '6.2 km delivery distance'],
      sms: 'Maya gets a tracking link by SMS',
      send: 'Send package',
      minutes: '38',
      mins: ['minutes', 'until delivered'],
      caps: 'PACKAGE FROM MAYA R.',
      status: 'A courier is on the way.',
      statusSub: 'Maya got a tracking link by SMS.',
    },
    bank: {
      time: '07:31',
      search: 'Search',
      stories: ['Bonus', 'Travel', 'Savings', 'Gifts'],
      bonus: ['4.18', '1.90'],
      tiles: ['Transfers', 'Payments', 'History'],
      cards: 'Cards and accounts',
      accounts: [
        {int: '1,284', dec: '.50', name: 'Birbank Cashback'},
        {int: '86', dec: '.00', name: 'Birbank debet'},
      ],
      mobile: 'Mobile numbers',
      line: {int: '12', dec: '.40', phone: '+994\u00A055\u00A0\u2022\u2022\u2022\u00A0\u2022\u2022\u00A048'},
      cur: '$',
      title: 'Transfer by number',
      recipient: {initials: 'MR', name: 'Maya R.', phone: '+994\u00A050\u00A0\u2022\u2022\u2022\u00A0\u2022\u2022\u00A017'},
      payFrom: 'Pay from',
      card: 'Birbank Cashback',
      details: 'Transfer details',
      amount: 'Amount',
      value: '25',
      currency: 'USD',
      quick: ['+10', '+20', '+50'],
      gift: 'Send as a gift',
      comment: 'Comment',
      note: 'Refund',
      next: 'Continue',
      date: '11 December, 07:31',
      txid: 'Transaction ID: 1-1290457318',
      close: 'Close',
    },
    wa: {
      chats: 'Chats',
      search: 'Search or start new chat',
      lastSeen: 'last seen today at 19:41',
      online: 'online',
      typing: 'typing\u2026',
      yesterday: 'Yesterday',
      today: 'Today',
      history: [
        {out: false, text: 'Did you eat today?', time: '18:02'},
        {out: true, text: 'Yes, Mom. I\u2019ll call you tomorrow.', time: '18:10'},
      ],
      reminder: 'Mom, it\u2019s 8\u00A0pm. Time for your pills.',
      sentAt: '20:00',
      replyAt: '20:01',
      placeholder: 'Type a message',
      momPreview: 'Did you eat today?',
      momWhen: 'Yesterday',
      rows: [
        {name: 'Book club', pic: 'leaves', time: '19:12', text: 'Ali: See you on Sunday', unread: 2},
        {name: 'Ben', pic: 'sea', time: '18:40', text: 'Thanks, got it'},
        {name: 'Office', pic: 'blank', time: '17:05', text: 'Tomorrow at 10', unread: 1},
        {name: 'Rauf', pic: 'sunset', time: '16:24', text: 'See you at 7'},
        {name: 'Gym', pic: 'candle', time: '15:02', text: 'Class moved to Friday'},
      ],
    },
  },
  az: {
    introducing: 'Təqdim edirik',
    inbox: {
      handle: 'magazam',
      tabs: ['Əsas', 'Ümumi', 'Sorğular'],
      search: 'Axtar',
      you: 'Siz: ',
      now: 'indi',
      age: {m: '{n} dəq', h: '{n} saat'},
      active: 'İndi aktivdir',
      viewProfile: 'Profilə bax',
      placeholder: 'Mesaj…',
      send: 'Göndər',
      empty: {title: 'Mesajlarınız', text: 'Söhbətə başlamaq üçün mesaj göndərin.', button: 'Mesaj göndər'},
      threads: [
        {name: 'Leyla K.', pic: 'sunset', time: '23:58', text: 'Salam, kətan donun M ölçüsü var?', reply: 'Bəli, var. Sizin üçün saxlayım?'},
        {name: 'Samir T.', pic: 'candle', time: '23:53', text: 'Əncir şamından iki dənə sifariş edə bilərəm?', reply: 'Oldu: 2\u00A0əncir şamı. Ödəniş linkini göndərirəm.'},
        {name: 'Nərmin B.', pic: 'sea', time: '23:40', text: 'Gəncəyə çatdırırsınız?', reply: 'Bəli, Gəncəyə 2\u00A0günə çatdırırıq.'},
        {name: 'İlahə P.', pic: 'leaves', time: '23:15', text: 'Çox sağ olun, çatdı.', reply: 'Şad olduq, xoş istifadə edin.'},
        {name: 'Orxan S.', pic: 'blank', time: '22:59', text: 'Hədiyyə qablaşdırması var?', reply: 'Bəli, pulsuzdur. Sifarişdə qeyd yazın.'},
        {name: 'Aytən L.', pic: 'flower', time: '21:58', text: 'Şərf çox xoşuma gəldi, sağ olun', reply: 'Çox sağ olun, Aytən. Şad olduq.'},
      ],
    },
    igm: {
      name: 'Aysel M.',
      handle: 'aysel.m',
      pic: 'sea',
      day: 'Bu gün 07:12',
      text: 'Salam, don kiçik gəldi. Pulu qaytara bilərsiz?',
      reply: '25\u00A0₼ kartınıza qaytarıldı. Kuryer donu bu gün götürəcək.',
      placeholder: 'Mesaj…',
      time: '07:32',
    },
    card: {doing: ['25\u00A0₼ qaytarılır', 'Ayselə yazılır', 'Kuryer çağırılır']},
    wolt: {
      address: 'magazam, Nizami küçəsi',
      title: 'Bağlama göndər',
      fromEmpty: 'Götürmə ünvanını seç',
      from: ['Götürmə: Aysel M.', 'Yasamal, Şərifzadə küç.'],
      to: ['Çatdırılma: magazam', 'Nizami küçəsi'],
      size: 'Bağlamanın ölçüsü',
      sizes: ['Kiçik', 'Orta', 'Böyük'],
      eta: ['Çatdırılma: 35\u201345 dəq', 'Məsafə: 6,2 km'],
      sms: 'Aysel izləmə linkini SMS ilə alacaq',
      send: 'Bağlamanı göndər',
      minutes: '38',
      mins: ['dəqiqə', 'çatdırılmaya qədər'],
      caps: 'AYSELDƏN BAĞLAMA',
      status: 'Kuryer yoldadır.',
      statusSub: 'Aysel SMS ilə izləmə linki aldı.',
    },
    bank: {
      time: '07:31',
      search: 'Axtar',
      stories: ['Bonus', 'Səyahət', 'Əmanət', 'Hədiyyə'],
      bonus: ['4,18', '1,90'],
      tiles: ['Köçürmə', 'Ödənişlər', 'Tarixçə'],
      cards: 'Kartlar və hesablar',
      accounts: [
        {int: '1\u00A0284', dec: ',50', name: 'Birbank Cashback'},
        {int: '86', dec: ',00', name: 'Birbank debet'},
      ],
      mobile: 'Mobil nömrələr',
      line: {int: '12', dec: ',40', phone: '+994\u00A055\u00A0\u2022\u2022\u2022\u00A0\u2022\u2022\u00A048'},
      cur: '₼',
      title: 'Nömrəyə köçürmə',
      recipient: {initials: 'AM', name: 'Aysel M.', phone: '+994\u00A050\u00A0\u2022\u2022\u2022\u00A0\u2022\u2022\u00A017'},
      payFrom: 'Ödəmək',
      card: 'Birbank Cashback',
      details: 'Köçürmənin detalları',
      amount: 'Məbləğ',
      value: '25',
      currency: 'AZN',
      quick: ['+10', '+20', '+50'],
      gift: 'Hədiyyə kimi göndər',
      comment: 'Şərh',
      note: 'Geri qaytarma',
      next: 'Davam et',
      date: '11 dekabr, 07:31',
      txid: 'Əməliyyat ID: 1-1290457318',
      close: 'Bağla',
    },
    wa: {
      chats: 'Çatlar',
      search: 'Axtar',
      lastSeen: 'son görülmə bu gün 19:41',
      online: 'onlayn',
      typing: 'yazır\u2026',
      yesterday: 'Dünən',
      today: 'Bu gün',
      history: [
        {out: false, text: 'Bu gün yemək yemisən?', time: '18:02'},
        {out: true, text: 'Bəli, ana. Sabah zəng edərəm.', time: '18:10'},
      ],
      reminder: 'Anacan, saat 8-dir. Dərman vaxtıdır.',
      sentAt: '20:00',
      replyAt: '20:01',
      placeholder: 'Mesaj yazın',
      momPreview: 'Bu gün yemək yemisən?',
      momWhen: 'Dünən',
      rows: [
        {name: 'Kitab klubu', pic: 'leaves', time: '19:12', text: 'Əli: Bazar günü görüşərik', unread: 2},
        {name: 'Kamran', pic: 'sea', time: '18:40', text: 'Sağ ol, aldım'},
        {name: 'Ofis', pic: 'blank', time: '17:05', text: 'Sabah saat 10-da', unread: 1},
        {name: 'Rauf', pic: 'sunset', time: '16:24', text: 'Saat 7-də görüşərik'},
        {name: 'İdman zalı', pic: 'candle', time: '15:02', text: 'Məşq cüməyə keçdi'},
      ],
    },
  },
};

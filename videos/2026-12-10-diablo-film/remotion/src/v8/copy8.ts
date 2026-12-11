// The words on the app screens of v8, in English and in Azerbaijani. The shop, the customers, their messages, the
// shop's answers and the times are made up; the times are at night, because the owner is asleep. No exclamation marks.
// The interface words follow the app's own labels as public tutorial videos showed them. A number and its word are
// joined by a no-break space (\u00A0), so a bubble never ends a line on the number. The Azerbaijani is set in
// Azerbaijan (a customer in Ganja), and it and the app's labels in it want a native speaker's check before publishing.
import {Lang} from '../v7/copy';
import {Pic} from './apps/avatars';

/** A conversation in the inbox: who, their picture, the clock time and the age of their message, what they wrote, and
 *  the answer Diablo sends (if it answers it here). */
export type Thread = {name: string; pic: Pic; time: string; ago: string; text: string; reply?: string};

export type Copy8 = {
  inbox: {
    /** The shop's account, at the top of the list. */
    handle: string;
    tabs: [string, string, string];
    search: string;
    you: string;
    /** The age of a message just sent. */
    now: string;
    /** Under the customer's name in the conversation. */
    active: string;
    viewProfile: string;
    placeholder: string;
    /** The conversation pane before one is open. */
    empty: {title: string; text: string; button: string};
    threads: Thread[];
  };
};

export const COPY8: Record<Lang, Copy8> = {
  en: {
    inbox: {
      handle: 'myshop',
      tabs: ['Primary', 'General', 'Requests'],
      search: 'Search',
      you: 'You: ',
      now: 'now',
      active: 'Active now',
      viewProfile: 'View profile',
      placeholder: 'Message…',
      empty: {title: 'Your messages', text: 'Send a message to start a chat.', button: 'Send message'},
      threads: [
        {name: 'Leyla K.', pic: 'sunset', time: '02:14', ago: '2m', text: 'Hi, is the linen dress still in stock in M?', reply: 'Yes, M is in stock. Shall I hold one for you?'},
        {name: 'Sam T.', pic: 'candle', time: '02:09', ago: '7m', text: 'Can I order two of the fig candles?', reply: 'Done: 2\u00A0fig candles. Payment link on its way.'},
        {name: 'Nora B.', pic: 'sea', time: '01:56', ago: '20m', text: 'Do you ship abroad?', reply: 'Yes, worldwide, in 5\u00A0to\u00A07\u00A0days.'},
        {name: 'Ivy P.', pic: 'leaves', time: '01:31', ago: '45m', text: 'Thank you, it arrived.'},
        {name: 'Omar S.', pic: 'blank', time: '00:47', ago: '1h', text: 'Is there a gift wrap option?'},
        {name: 'Mia L.', pic: 'flower', time: '23:58', ago: '2h', text: 'Loved the scarf, thanks'},
      ],
    },
  },
  az: {
    inbox: {
      handle: 'magazam',
      tabs: ['Əsas', 'Ümumi', 'Sorğular'],
      search: 'Axtar',
      you: 'Siz: ',
      now: 'indi',
      active: 'İndi aktivdir',
      viewProfile: 'Profilə bax',
      placeholder: 'Mesaj…',
      empty: {title: 'Mesajlarınız', text: 'Söhbətə başlamaq üçün mesaj göndərin.', button: 'Mesaj göndər'},
      threads: [
        {name: 'Leyla K.', pic: 'sunset', time: '02:14', ago: '2 dəq', text: 'Salam, kətan donun M ölçüsü var?', reply: 'Bəli, var. Sizin üçün saxlayım?'},
        {name: 'Samir T.', pic: 'candle', time: '02:09', ago: '7 dəq', text: 'Əncir şamından iki dənə sifariş edə bilərəm?', reply: 'Oldu: 2\u00A0əncir şamı. Ödəniş linkini göndərirəm.'},
        {name: 'Nərmin B.', pic: 'sea', time: '01:56', ago: '20 dəq', text: 'Gəncəyə çatdırırsınız?', reply: 'Bəli, Gəncəyə 2\u00A0günə çatdırırıq.'},
        {name: 'İlahə P.', pic: 'leaves', time: '01:31', ago: '45 dəq', text: 'Çox sağ olun, çatdı.'},
        {name: 'Orxan S.', pic: 'blank', time: '00:47', ago: '1 saat', text: 'Hədiyyə qablaşdırması var?'},
        {name: 'Aytən L.', pic: 'flower', time: '23:58', ago: '2 saat', text: 'Şərf çox xoşuma gəldi, sağ olun'},
      ],
    },
  },
};

// The words on the app screens of v8, in English and in Azerbaijani. The customers, their messages, the shop's answers
// and the times are made up; the times are at night, because the owner is asleep. No exclamation marks. The
// Azerbaijani is set in Azerbaijan (a customer in Ganja) and wants a native speaker's check before it is published.
import {Lang} from '../v7/copy';

/** A conversation in the inbox: who, when, what they wrote, and the answer Diablo sends (if it answers it here). */
export type Thread = {name: string; initials: string; time: string; text: string; reply?: string};

export type Copy8 = {
  inbox: {title: string; empty: string; you: string; placeholder: string; send: string; threads: Thread[]};
};

export const COPY8: Record<Lang, Copy8> = {
  en: {
    inbox: {
      title: 'Messages',
      empty: 'Your messages',
      you: 'You: ',
      placeholder: 'Message…',
      send: 'Send',
      threads: [
        {name: 'Leyla K.', initials: 'LK', time: '02:14', text: 'Hi, is the linen dress still in stock in M?', reply: 'Yes, M is in stock. Shall I hold one for you?'},
        {name: 'Sam T.', initials: 'ST', time: '02:09', text: 'Can I order two of the fig candles?', reply: 'Done: 2 fig candles. Payment link on its way.'},
        {name: 'Nora B.', initials: 'NB', time: '01:56', text: 'Do you ship abroad?', reply: 'Yes, worldwide, in 5 to 7 days.'},
        {name: 'Ivy P.', initials: 'IP', time: '01:31', text: 'Thank you, it arrived.'},
        {name: 'Omar S.', initials: 'OS', time: '00:47', text: 'Is there a gift wrap option?'},
        {name: 'Mia L.', initials: 'ML', time: '23:58', text: 'Loved the scarf, thanks'},
      ],
    },
  },
  az: {
    inbox: {
      title: 'Mesajlar',
      empty: 'Mesajlarınız',
      you: 'Siz: ',
      placeholder: 'Mesaj…',
      send: 'Göndər',
      threads: [
        {name: 'Leyla K.', initials: 'LK', time: '02:14', text: 'Salam, kətan donun M ölçüsü var?', reply: 'Bəli, var. Sizin üçün saxlayım?'},
        {name: 'Samir T.', initials: 'ST', time: '02:09', text: 'Əncir şamından iki dənə sifariş edə bilərəm?', reply: 'Oldu: 2 əncir şamı. Ödəniş linkini göndərirəm.'},
        {name: 'Nərmin B.', initials: 'NB', time: '01:56', text: 'Gəncəyə çatdırırsınız?', reply: 'Bəli, Gəncəyə 2 günə çatdırırıq.'},
        {name: 'İlahə P.', initials: 'İP', time: '01:31', text: 'Çox sağ olun, çatdı.'},
        {name: 'Orxan S.', initials: 'OS', time: '00:47', text: 'Hədiyyə qablaşdırması var?'},
        {name: 'Aytən L.', initials: 'AL', time: '23:58', text: 'Şərf çox xoşuma gəldi, sağ olun'},
      ],
    },
  },
};

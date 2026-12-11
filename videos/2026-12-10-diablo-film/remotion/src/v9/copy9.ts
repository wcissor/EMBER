// The words of the v9 film, in English and in Azerbaijani: v7's and v8's (the asks, the morning card, the apps), the
// first answer, and the three statements. The story is set in Baku, so money is in manat in both languages: English
// writes ₼25, Azerbaijani 25 ₼. No exclamation marks. The Azerbaijani wants a native speaker's check before publishing.
import {COPY, Copy, Lang} from '../v7/copy';
import {COPY8, Copy8} from '../v8/copy8';

export type Copy9 = {
  /** Diablo's answer to the first ask. */
  reply1: string;
  /** The statements, line by line: the night (N), the morning (M), the evening (P). */
  st: {n: string[]; m: string[]; p: string[]};
};

export const COPY9: Record<Lang, Copy9> = {
  en: {
    reply1: 'On it. Sleep well.',
    st: {
      n: ['It answers', 'while you sleep'],
      m: ['It asks', 'before money moves'],
      p: ['It remembers', 'Mom’s pills'],
    },
  },
  az: {
    reply1: 'Oldu. Rahat yat.',
    st: {
      n: ['Sən yatanda', 'cavab verir'],
      m: ['Pulu köçürməzdən', 'əvvəl soruşur'],
      p: ['Ananın', 'dərmanlarını', 'da unutmur'],
    },
  },
};

/** v7's words with the English refund in manat. */
export const COPY_9: Record<Lang, Copy> = {
  en: {
    ...COPY.en,
    ping: {...COPY.en.ping, act: 'Refund ₼25'},
    steps: [{...COPY.en.steps[0], text: 'Refunded ₼25'}, COPY.en.steps[1], COPY.en.steps[2]],
  },
  az: COPY.az,
};

/** v8's app words with the English refund in manat (the bank's card is in manat, as the Azerbaijani one is). */
export const COPY8_9: Record<Lang, Copy8> = {
  en: {
    ...COPY8.en,
    igm: {...COPY8.en.igm, reply: 'Done: ₼25 is back on your card. A courier will pick up the dress today.'},
    card: {doing: ['Refunding ₼25', COPY8.en.card.doing[1], COPY8.en.card.doing[2]]},
    bank: {...COPY8.en.bank, cur: '₼', currency: 'AZN'},
  },
  az: COPY8.az,
};

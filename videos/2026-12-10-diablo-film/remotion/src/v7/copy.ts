// Every word on screen in the v7 film, in English and in Azerbaijani. No captions, no voice, no labels about the film
// itself: the interface tells the story. The Azerbaijani version is set in Azerbaijan rather than translated: an
// Instagram shop paid in manat, a customer called Aysel, a courier for the pickup, Mom answering "İçdim, balam." Names,
// counts and times are illustrative. Curly apostrophes for type. The Azerbaijani wants a native speaker's check before
// it is published.
export type Lang = 'en' | 'az';

export type Copy = {
  word: string;
  /** The first ask: its start types large (`big`, of which the first `pre` characters are already there on the first
   *  frame), the rest in the bar. */
  ask1: {pre: number; big: string; full: string};
  /** The team Diablo builds for the shop: a row an agent, each with its glyph. */
  team: {title: string; agents: {name: string; glyph: string}[]};
  /** The morning message: two lines and two buttons (the second is the one tapped). */
  ping: {app: string; when: string; lines: [string, string]; later: string; act: string};
  /** The refund, step by step, each by the agent whose glyph it carries. */
  steps: {text: string; glyph: string}[];
  ask2: string;
  /** The agent the second ask builds: its name, its three lines, the word when it is ready. */
  agent: {name: string; glyph: string; lines: [string, string, string]; ready: string};
  /** The evening: the time on the thread's divider, Mom's name and her answer. */
  evening: string;
  mom: {name: string; reply: string};
  placeholder: string;
  tagline: string;
  cta: string;
  plans: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    word: 'Diablo',
    ask1: {pre: 7, big: 'While I sleep,', full: 'While I sleep, run my Instagram shop.'},
    team: {
      title: 'Your team',
      agents: [
        {name: 'Replies', glyph: 'chat'},
        {name: 'Orders', glyph: 'bag'},
        {name: 'Deliveries', glyph: 'box'},
      ],
    },
    ping: {app: 'Diablo', when: '07:30', lines: ['Good morning. 9 new orders.', 'Maya wants a refund.'], later: 'Later', act: 'Refund $25'},
    steps: [
      {text: 'Refunded $25', glyph: 'bag'},
      {text: 'Messaged Maya', glyph: 'chat'},
      {text: 'Pickup booked', glyph: 'box'},
    ],
    ask2: 'Remind Mom about her pills.',
    agent: {name: 'Mom’s pills', glyph: 'pill', lines: ['Every evening at 20:00', 'Texts Mom a reminder', 'Tells you if she forgets'], ready: 'Ready'},
    evening: '20:00',
    mom: {name: 'Mom', reply: 'Took them. Love you.'},
    placeholder: 'What’s next?',
    tagline: 'Your AI chief of staff.',
    cta: 'Get Diablo',
    plans: 'Personal and business plans',
  },
  az: {
    word: 'Diablo',
    ask1: {pre: 3, big: 'Mən yatanda', full: 'Mən yatanda Instagram mağazamı idarə et.'},
    team: {
      title: 'Komanda',
      agents: [
        {name: 'Cavablar', glyph: 'chat'},
        {name: 'Sifarişlər', glyph: 'bag'},
        {name: 'Çatdırılma', glyph: 'box'},
      ],
    },
    ping: {app: 'Diablo', when: '07:30', lines: ['Sabahın xeyir. 9 yeni sifariş.', 'Aysel pulunu geri istəyir.'], later: 'Sonra', act: '25 ₼ qaytar'},
    steps: [
      {text: '25 ₼ qaytarıldı', glyph: 'bag'},
      {text: 'Ayselə yazıldı', glyph: 'chat'},
      {text: 'Kuryer çağırıldı', glyph: 'box'},
    ],
    ask2: 'Anama dərmanlarını xatırlat.',
    agent: {name: 'Ananın dərmanları', glyph: 'pill', lines: ['Hər axşam saat 20:00', 'Anana xatırlatma yazır', 'Unutsa, sənə deyir'], ready: 'Hazırdır'},
    evening: '20:00',
    mom: {name: 'Anam', reply: 'İçdim, balam.'},
    placeholder: 'Sırada nə var?',
    tagline: 'Sənin AI sağ əlin.',
    cta: 'Diablo ilə başla',
    plans: 'Fərdi və biznes planları · Azərbaycan dilində',
  },
};

// The language being drawn. The composition sets it before its scenes render (each render runs one composition, so
// a module-level value is enough); layouts that depend on the words are worked out once per language.
let current: Lang = 'en';
export const setLang = (l: Lang) => {
  current = l;
};
export const copy = (): Copy => COPY[current];
export const perLang = <T,>(fn: (c: Copy) => T): (() => T) => {
  const cache = new Map<Lang, T>();
  return () => {
    if (!cache.has(current)) cache.set(current, fn(COPY[current]));
    return cache.get(current) as T;
  };
};

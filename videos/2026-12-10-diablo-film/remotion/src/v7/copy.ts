// Every word on screen in the v7 film, in English and in Azerbaijani. No captions, no voice, no labels about the film
// itself: the interface tells the story. The Azerbaijani version is set in Azerbaijan rather than translated: Baku to
// Istanbul in manat, a flatmate called Murad, the electricity bill as people say it ("işıq pulu"), grandmother's
// medicines. Names, prices and times are illustrative. Curly apostrophes for type. The Azerbaijani wants a native
// speaker's check before it is published.
export type Lang = 'en' | 'az';

export type Copy = {
  word: string;
  /** The first ask: its start types large (`big`), the rest in the bar. */
  ask1: {big: string; full: string};
  agent: {title: string; sub: string; days: string[]; prices: number[]; target: number; range: [number, number]; money: (v: number) => string};
  ping: {app: string; when: string; text: string; later: string; book: string};
  trace: [string, string, string];
  ticket: {from: string; to: string; when: string; seat: string; badge: string};
  ask2: string;
  code: {file: string; lines: string[]; tests: string};
  app: {title: string; month: string; total: string; rows: {name: string; amount: string}[]};
  errands: {text: string; result: string; glyph: string}[];
  placeholder: string;
  tagline: string;
  cta: string;
  plans: string;
};

const eur = (v: number) => `€${v}`;
const azn = (v: number) => `${v} ₼`;

export const COPY: Record<Lang, Copy> = {
  en: {
    word: 'Diablo',
    ask1: {big: 'Find me a flight to', full: 'Find me a flight to Lisbon under €100.'},
    agent: {
      title: 'Lisbon flights',
      sub: 'every morning',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      prices: [142, 136, 121, 104, 89],
      target: 100,
      range: [80, 150],
      money: eur,
    },
    ping: {app: 'Diablo', when: 'now', text: 'Lisbon dropped to €89.', later: 'Not now', book: 'Book it'},
    trace: ['Seat 12A held', 'Paid €89', 'Added to your calendar'],
    ticket: {from: 'LHR', to: 'LIS', when: 'Sat 14:20', seat: 'Seat 12A', badge: 'Booked'},
    ask2: 'Make us an app to split the rent.',
    code: {
      file: 'rent/app.tsx',
      lines: [
        'export default function Rent() {',
        '  const people = ["You", "Leyla", "Sam"];',
        '  const shares = split(1200, people);',
        '  return (',
        '    <List title="Rent · December">',
        '      {shares.map((s) => <Row {...s} />)}',
        '    </List>',
        '  );',
        '}',
      ],
      tests: '3 tests passed',
    },
    app: {
      title: 'Rent',
      month: 'December',
      total: '€1,200',
      rows: [
        {name: 'You', amount: '€400'},
        {name: 'Leyla', amount: '€400'},
        {name: 'Sam', amount: '€400'},
      ],
    },
    errands: [
      {text: 'Send Mom flowers on Sunday', result: '€45', glyph: 'flower'},
      {text: 'Pay the electricity bill', result: '€38', glyph: 'bolt'},
      {text: 'Book the dentist for Tuesday', result: '10:00', glyph: 'tooth'},
    ],
    placeholder: 'What’s next?',
    tagline: 'Just ask. Consider it done.',
    cta: 'Get Diablo',
    plans: 'Personal plans',
  },
  az: {
    word: 'Diablo',
    ask1: {big: 'Bakıdan İstanbula', full: 'Bakıdan İstanbula 200 manatdan ucuz bilet tap.'},
    agent: {
      title: 'İstanbul biletləri',
      sub: 'hər səhər',
      days: ['B.e.', 'Ç.a.', 'Ç.', 'C.a.', 'C.'],
      prices: [268, 258, 235, 208, 184],
      target: 200,
      range: [170, 280],
      money: azn,
    },
    ping: {app: 'Diablo', when: 'indi', text: 'İstanbul bileti 184 ₼ oldu.', later: 'Sonra', book: 'Al'},
    trace: ['12A yeri saxlanıldı', '184 ₼ ödənildi', 'Təqviminizə yazıldı'],
    ticket: {from: 'GYD', to: 'IST', when: 'Şənbə 14:20', seat: 'Yer 12A', badge: 'Alındı'},
    ask2: 'Kirayəni bölmək üçün tətbiq yaz.',
    code: {
      file: 'kiraye/app.tsx',
      lines: [
        'export default function Kiraye() {',
        '  const people = ["Sən", "Leyla", "Murad"];',
        '  const shares = split(1200, people);',
        '  return (',
        '    <List title="Kirayə · Dekabr">',
        '      {shares.map((s) => <Row {...s} />)}',
        '    </List>',
        '  );',
        '}',
      ],
      tests: '3 test keçdi',
    },
    app: {
      title: 'Kirayə',
      month: 'Dekabr',
      total: '1 200 ₼',
      rows: [
        {name: 'Sən', amount: '400 ₼'},
        {name: 'Leyla', amount: '400 ₼'},
        {name: 'Murad', amount: '400 ₼'},
      ],
    },
    errands: [
      {text: 'Bazar günü anama gül göndər', result: '45 ₼', glyph: 'flower'},
      {text: 'İşıq pulunu ödə', result: '38 ₼', glyph: 'bolt'},
      {text: 'Nənəmin dərmanlarını sifariş et', result: 'Sabah', glyph: 'pill'},
    ],
    placeholder: 'Sırada nə var?',
    tagline: 'Sən de, Diablo etsin.',
    cta: 'Diablo ilə başla',
    plans: 'Fərdi planlar · Azərbaycan dilində',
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

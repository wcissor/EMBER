// «Əsl husser»: every string on screen, the demo data in the laptop, and the voice cues, in Azerbaijani and English.
// The render's input prop `lang` picks the language ('az' when it is absent): {hook: 'A', lang: 'en'} is the English
// version. QA and the captions read this file as text: the Azerbaijani strings come first, the English ones after the
// «── English ──» line, under the same keys. On-screen text is checked character for character against this file (QA).
// «huss» is spelt with two s's (scripts/qa.py checks the spelling). English apostrophes are ’ (U+2019), never '.
import {getInputProps} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 574; // 19.13 s

export type Hook = 'A' | 'B' | 'C';
export type Lang = 'az' | 'en';
/** This render's language: the input prop `lang`, read once when the bundle loads (outside a browser: 'az'). */
export const LANG: Lang = (typeof window === 'undefined' ? {} : getInputProps()).lang === 'en' ? 'en' : 'az';

// ── Azerbaijani ──

/** Rows 1–2 only; from f77 every version shows HOOKS.A. */
const HOOKS_AZ: Record<Hook, string> = {
  A: 'Onlar gəzib-əylənəndə',
  B: 'Hər ana qonşunun oğlunu misal çəkir',
  C: 'Əsl husser belə olur',
};

const TEXT_AZ = {
  topBody: HOOKS_AZ.A, // rows 3–5
  frenzy: 'əsl husser', // rows 10–11
  finale: 'əsl husserlər', // row 12
  counter: (n: number) => `huss: ${n}`,
  sticker: 'huss',
  bubbleFrom: 'Qonşu',
  bubbleText: 'Sizinki 3, bizimki 7.',
  url: 'voluntrack.site',
  cta: 'Qonşunun oğlunu teq et ↓',
};

/** Dialogue labels: text (lines as shown), and what is said (the takes). */
const LINES_AZ = {
  tea: {show: ['Çay gətirmişəm.'], say: 'Çay gətirmişəm.'},
  sleep: {show: ['Yatmırsan, bala?'], say: 'Yatmırsan, bala?'},
  neighbour: {show: ['Qonşunun oğluna bax,', '3 yerdə könüllüdü.'], say: 'Qonşunun oğluna bax, üç yerdə könüllüdü.'},
};

/**
 * The laptop: VolunTrack's own interface strings, AZ locale, read from voluntrack.site's catalog and role pages
 * (7 Dec 2026). Nothing here is a count.
 */
const UI_AZ = {
  back: '← Geri qayıt',
  about: 'Könüllülük Haqqında',
  deadline: 'Son müraciət:',
  untilFilled: 'Yerlər bitənədək',
  age: 'Yaş',
  format: 'Format',
  category: 'Kateqoriya',
  online: 'Onlayn / Distant',
  live: 'Canlı',
  apply: 'Müraciət et',
  share: 'Linki paylaş',
  filters: 'Filtrlər',
  howOld: 'Neçə yaşınız var?',
  years: 'yaş',
  all: 'Hamısı',
  howApply: 'Necə müraciət edilir',
  onVT: 'VolunTrack-da',
  onTheirs: 'Onların saytında',
  deadlineGroup: 'Son tarix',
  noDeadline: 'Son tarixi yoxdur (yerlər bitənədək)',
  reset: 'Sıfırla',
  show: 'Nəticələri göstər',
  pageTitle: ['Açıq', 'elanlar'],
  pageLead: 'Yaşınıza, maraqlarınıza və formatına görə sizə uyğun elanları seçin.',
  account: 'Demo',
};

/**
 * Demo roles. The organisations are invented; each name was searched on the web on 7 Dec 2026 and matched no real
 * organisation (sources.md). Roles cover the categories the laptop shows; the filter scene shows all 7.
 */
const ROLES_AZ: Role[] = [
  {
    cat: 'edu',
    title: 'Məktəblilər üçün oxu saatı könüllüsü',
    org: 'Sətir Gənclər Klubu',
    about: 'Həftədə bir dəfə kiçik məktəblilərlə kitab oxumaq və sözlərini birlikdə öyrənmək.',
    age: '15+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'eco',
    title: 'Sahil təmizliyi könüllüsü',
    org: 'Mavi Ləpə Təşəbbüsü',
    about: 'Şənbə səhərləri sahildə tullantı yığmaq, çeşidləmək və nəticəni qeyd etmək.',
    age: '14+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'sports',
    title: 'Gənclər qaçışında su məntəqəsi',
    org: 'Səkkizinci Addım İdman Birliyi',
    about: 'Qaçış günü su məntəqəsində iştirakçılara su vermək və marşrutu göstərmək.',
    age: '16+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'events',
    title: 'Kitab sərgisində qeydiyyat masası',
    org: 'Kəhrəba Fənər Mədəniyyət Mərkəzi',
    about: 'Qonaqları qarşılamaq, adlarını siyahıda tapmaq və yolu göstərmək.',
    age: '16+ yaş',
    format: 'Canlı',
  },
];

// ── English ──
// The laptop's strings are the site's own English (voluntrack.site, the same pages, read 8 Dec 2026). The hooks, the
// labels and the CTA are this reel's English adaptation; mum's three lines are the ones approved for her English takes.

const HOOKS_EN: Record<Hook, string> = {
  A: 'While they’re out partying',
  B: 'Every mum’s favourite: the neighbour’s son',
  C: 'A real husser looks like this',
};

const TEXT_EN: typeof TEXT_AZ = {
  topBody: HOOKS_EN.A, // rows 3–5
  frenzy: 'real husser', // rows 10–11
  finale: 'real hussers', // row 12
  counter: (n: number) => `huss: ${n}`,
  sticker: 'huss',
  bubbleFrom: 'Neighbour',
  bubbleText: 'Yours 3, ours 7.',
  url: 'voluntrack.site',
  cta: 'Tag the neighbour’s son ↓',
};

const LINES_EN: typeof LINES_AZ = {
  tea: {show: ['I brought you tea.'], say: 'I brought you tea.'},
  sleep: {show: ['Still up, sweetie?'], say: 'Still up, sweetie?'},
  neighbour: {show: ['Look at the neighbour’s son,', 'he volunteers in 3 places.'], say: 'Look at the neighbour’s son, he volunteers in three places.'},
};

const UI_EN: typeof UI_AZ = {
  back: '← Back to feed',
  about: 'About This Role',
  deadline: 'Apply before:',
  untilFilled: 'Until filled',
  age: 'Age',
  format: 'Format',
  category: 'Category',
  online: 'Online / Remote',
  live: 'Offline',
  apply: 'Apply',
  share: 'Share Link',
  filters: 'Filters',
  howOld: 'How old are you?',
  years: 'years',
  all: 'All',
  howApply: 'How you apply',
  onVT: 'On VolunTrack',
  onTheirs: 'On their website',
  deadlineGroup: 'Deadline',
  noDeadline: 'No deadline (until filled)',
  reset: 'Clear all',
  show: 'Show results',
  pageTitle: ['Open', 'roles'],
  pageLead: 'Filter by your exact age, interests, and participation format.',
  account: 'Demo',
};

/** The same invented organisations: their names stay Azerbaijani, as a Baku club's would; the rest is translated. */
const ROLES_EN: Role[] = [
  {
    cat: 'edu',
    title: 'Reading hour volunteer for schoolchildren',
    org: 'Sətir Youth Club',
    about: 'Read books with young pupils once a week and learn the new words together.',
    age: '15+ years',
    format: 'Offline',
  },
  {
    cat: 'eco',
    title: 'Beach clean-up volunteer',
    org: 'Mavi Ləpə Initiative',
    about: 'On Saturday mornings, pick up litter on the beach, sort it and log the results.',
    age: '14+ years',
    format: 'Offline',
  },
  {
    cat: 'sports',
    title: 'Youth run water station',
    org: 'Səkkizinci Addım Sports Union',
    about: 'On race day, hand out water to the runners and show them the route.',
    age: '16+ years',
    format: 'Offline',
  },
  {
    cat: 'events',
    title: 'Book fair registration desk',
    org: 'Kəhrəba Fənər Cultural Centre',
    about: 'Welcome guests, find their names on the list and show them the way.',
    age: '16+ years',
    format: 'Offline',
  },
];

// ── Both languages ──

/** The site's 7 categories in both locales; the colours are the site's CSS (--cat, --cat-soft, --cat-b). */
export const CATS = [
  {key: 'social', az: 'Sosial və İctimai', en: 'Social & Civic', cat: '#D6336C', soft: '#FCE4EC', b: '#FF5C93'},
  {key: 'edu', az: 'Təhsil', en: 'Education', cat: '#966000', soft: '#FFF3CC', b: '#FFC53D'},
  {key: 'eco', az: 'Ekologiya', en: 'Environment', cat: '#15803D', soft: '#DDF5E6', b: '#3DDC84'},
  {key: 'tech', az: 'Texnologiya və Media', en: 'Tech & Media', cat: '#6D3FD6', soft: '#EBE4FC', b: '#A78BFA'},
  {key: 'arts', az: 'İncəsənət və Mədəniyyət', en: 'Arts & Culture', cat: '#C026D3', soft: '#F9E3FB', b: '#F472F6'},
  {key: 'sports', az: 'İdman və Sağlamlıq', en: 'Sports & Health', cat: '#0B7285', soft: '#D8F3F8', b: '#22D3EE'},
  {key: 'events', az: 'Tədbirlər və Logistika', en: 'Events & Logistics', cat: '#C2410C', soft: '#FFE6D9', b: '#FF8A3D'},
] as const;
export type CatKey = (typeof CATS)[number]['key'];
export const cat = (k: CatKey) => CATS.find((c) => c.key === k)!;
/** A category's name in this render's language. */
export const catName = (c: {az: string; en: string}) => c[LANG];

type Role = {cat: CatKey; title: string; org: string; about: string; age: string; format: string};

const SETS = {
  az: {HOOKS: HOOKS_AZ, TEXT: TEXT_AZ, LINES: LINES_AZ, UI: UI_AZ, ROLES: ROLES_AZ},
  en: {HOOKS: HOOKS_EN, TEXT: TEXT_EN, LINES: LINES_EN, UI: UI_EN, ROLES: ROLES_EN},
};
export const HOOKS = SETS[LANG].HOOKS;
export const TEXT = SETS[LANG].TEXT;
export const LINES = SETS[LANG].LINES;
export const UI = SETS[LANG].UI;
export const ROLES = SETS[LANG].ROLES;

/** The skit's numbers are fiction (sources.md): the counter, «3 yerdə» / «in 3 places», «Sizinki 3, bizimki 7.» /
 *  «Yours 3, ours 7.». */
export const FICTION = ['huss counter 12 → 777', '«3 yerdə» / «in 3 places»', '«Sizinki 3, bizimki 7.» / «Yours 3, ours 7.»'];

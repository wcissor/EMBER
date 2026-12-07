// «Əsl husser»: every string on screen, the demo data in the laptop, and the voice cues.
// On-screen Azerbaijani is checked character for character against this file (QA). «huss» is spelt with two s's (scripts/qa.py checks the spelling).

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DURATION = 574; // 19.13 s

export type Hook = 'A' | 'B' | 'C';

/** Rows 1–2 only; from f77 every version shows HOOKS.A. */
export const HOOKS: Record<Hook, string> = {
  A: 'Onlar gəzib-əylənəndə',
  B: 'Hər ana qonşunun oğlunu misal çəkir',
  C: 'Əsl husser belə olur',
};

export const TEXT = {
  topBody: HOOKS.A, // rows 3–5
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
export const LINES = {
  tea: {show: ['Çay gətirmişəm.'], say: 'Çay gətirmişəm.'},
  sleep: {show: ['Yatmırsan, bala?'], say: 'Yatmırsan, bala?'},
  neighbour: {show: ['Qonşunun oğluna bax,', '3 yerdə könüllüdü.'], say: 'Qonşunun oğluna bax, üç yerdə könüllüdü.'},
};

/**
 * The laptop: VolunTrack's own interface strings, AZ locale, read from voluntrack.site's catalog and role pages
 * (7 Dec 2026). Category colours are the site's CSS (--cat, --cat-soft, --cat-b). Nothing here is a count.
 */
export const CATS = [
  {key: 'social', az: 'Sosial və İctimai', cat: '#D6336C', soft: '#FCE4EC', b: '#FF5C93'},
  {key: 'edu', az: 'Təhsil', cat: '#966000', soft: '#FFF3CC', b: '#FFC53D'},
  {key: 'eco', az: 'Ekologiya', cat: '#15803D', soft: '#DDF5E6', b: '#3DDC84'},
  {key: 'tech', az: 'Texnologiya və Media', cat: '#6D3FD6', soft: '#EBE4FC', b: '#A78BFA'},
  {key: 'arts', az: 'İncəsənət və Mədəniyyət', cat: '#C026D3', soft: '#F9E3FB', b: '#F472F6'},
  {key: 'sports', az: 'İdman və Sağlamlıq', cat: '#0B7285', soft: '#D8F3F8', b: '#22D3EE'},
  {key: 'events', az: 'Tədbirlər və Logistika', cat: '#C2410C', soft: '#FFE6D9', b: '#FF8A3D'},
] as const;
export type CatKey = (typeof CATS)[number]['key'];
export const cat = (k: CatKey) => CATS.find((c) => c.key === k)!;

export const UI = {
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
export const ROLES = [
  {
    cat: 'edu' as CatKey,
    title: 'Məktəblilər üçün oxu saatı könüllüsü',
    org: 'Sətir Gənclər Klubu',
    about: 'Həftədə bir dəfə kiçik məktəblilərlə kitab oxumaq və sözlərini birlikdə öyrənmək.',
    age: '15+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'eco' as CatKey,
    title: 'Sahil təmizliyi könüllüsü',
    org: 'Mavi Ləpə Təşəbbüsü',
    about: 'Şənbə səhərləri sahildə tullantı yığmaq, çeşidləmək və nəticəni qeyd etmək.',
    age: '14+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'sports' as CatKey,
    title: 'Gənclər qaçışında su məntəqəsi',
    org: 'Səkkizinci Addım İdman Birliyi',
    about: 'Qaçış günü su məntəqəsində iştirakçılara su vermək və marşrutu göstərmək.',
    age: '16+ yaş',
    format: 'Canlı',
  },
  {
    cat: 'events' as CatKey,
    title: 'Kitab sərgisində qeydiyyat masası',
    org: 'Kəhrəba Fənər Mədəniyyət Mərkəzi',
    about: 'Qonaqları qarşılamaq, adlarını siyahıda tapmaq və yolu göstərmək.',
    age: '16+ yaş',
    format: 'Canlı',
  },
];

/** The skit's numbers are fiction (sources.md): the counter, «3 yerdə», «Sizinki 3, bizimki 7.». */
export const FICTION = ['huss counter 12 → 777', '«3 yerdə»', '«Sizinki 3, bizimki 7.»'];

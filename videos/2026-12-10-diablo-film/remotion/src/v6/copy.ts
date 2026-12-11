// Every word on screen in the v6 film, in English and in Azerbaijani. No captions and no voice: the picture tells the
// story, and one short word at the lower left names each step. A fictional clinic and demo values (the truth tag says
// so). Curly apostrophes for type. The Azerbaijani wants a native speaker's check before it is published.
export type Lang = 'en' | 'az';
export type Msg = {from: 'patient' | 'agent'; text: string};
export type StepKey = 'describe' | 'plan' | 'build' | 'test' | 'live' | 'learn' | 'improve';

export type Copy = {
  word: string;
  parts: {agents: string; tools: string; knowledge: string; infra: string};
  headline: string; // the start of the sentence, typed large before it drops into the bar
  sentence: [string, string]; // the demo sentence (the brief's) in the bar's two lines
  steps: Record<StepKey, string>;
  plan: {chip: 'agent' | 'infra'; label: string; name: string; text: string}[];
  tree: {message: string; root: string; children: [string, string, string]};
  tools: [string, string];
  tests: [string, string, string, string];
  passed: string;
  newTest: string;
  newTag: string;
  channels: [string, string, string, string];
  chat: {title: string; channel: string; messages: Msg[]};
  topics: string[][]; // each topic's name in lines, largest first
  insight: {chip: string; title: string; button: string};
  change: string;
  saturday: Msg[];
  placeholder: string;
  tagline: [string, string];
  cta: string;
  truth: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    word: 'Diablo',
    parts: {agents: 'Agents', tools: 'Tools', knowledge: 'Knowledge', infra: 'Infrastructure'},
    headline: 'Build our clinic’s su',
    sentence: ['Build our clinic’s support: answer on WhatsApp,', 'book visits, pass hard cases to a person.'],
    steps: {describe: 'Describe', plan: 'Plan', build: 'Build', test: 'Test', live: 'Go live', learn: 'Learn', improve: 'Improve'},
    plan: [
      {chip: 'agent', label: 'Agent', name: 'Front desk', text: 'answers on WhatsApp'},
      {chip: 'agent', label: 'Agent', name: 'Booking', text: 'finds a free slot, books it'},
      {chip: 'agent', label: 'Agent', name: 'Hand-off', text: 'passes hard cases to a person'},
      {chip: 'infra', label: 'Infrastructure', name: '', text: 'server, database, backups'},
    ],
    tree: {message: 'Can I book for Friday?', root: 'Front desk', children: ['Knowledge', 'Booking', 'Hand-off']},
    tools: ['Find a free slot', 'Book the visit'],
    tests: ['Books the right time', 'Knows prices and hours', 'Keeps patient data private', 'Knows when to hand off'],
    passed: 'All tests pass',
    newTest: 'Offers Saturday visits',
    newTag: 'New',
    channels: ['WhatsApp', 'Web chat', 'Phone', 'Email'],
    chat: {
      title: 'Clinic support',
      channel: 'WhatsApp',
      messages: [
        {from: 'patient', text: 'Can I book for Friday?'},
        {from: 'agent', text: 'Yes. 10:30 or 15:00?'},
        {from: 'patient', text: '10:30, please.'},
        {from: 'agent', text: 'Booked: Friday, 10:30.\nSee you then.'},
      ],
    },
    topics: [['Bookings'], ['Prices'], ['Opening', 'hours'], ['Saturday', 'visits'], ['Hand-offs']],
    insight: {chip: 'Asked more every week', title: 'Patients want Saturday visits', button: 'Change it'},
    change: 'Offer Saturday visits from 9 to 13.',
    saturday: [
      {from: 'patient', text: 'Are you open on Saturday?'},
      {from: 'agent', text: 'Yes, from 9 to 13.\nShall I book you in?'},
    ],
    placeholder: 'What will you build?',
    tagline: ['Your own AI agents and infrastructure,', 'built from one sentence.'],
    cta: 'Build yours',
    truth: 'Preview · Demo data',
  },
  az: {
    word: 'Diablo',
    parts: {agents: 'Agentlər', tools: 'Alətlər', knowledge: 'Bilik', infra: 'İnfrastruktur'},
    headline: 'Klinikamız üçün dəs',
    sentence: ['Klinikamız üçün dəstək qur: WhatsApp-da cavab ver,', 'qəbula yaz, çətin halları əməkdaşa ötür.'],
    steps: {describe: 'Təsvir et', plan: 'Planla', build: 'Qur', test: 'Yoxla', live: 'İşə sal', learn: 'Öyrən', improve: 'Təkmilləşdir'},
    plan: [
      {chip: 'agent', label: 'Agent', name: 'Qəbul masası', text: 'WhatsApp-da cavab verir'},
      {chip: 'agent', label: 'Agent', name: 'Qeydiyyat', text: 'boş vaxt tapır, qəbula yazır'},
      {chip: 'agent', label: 'Agent', name: 'Ötürmə', text: 'çətin halları əməkdaşa ötürür'},
      {chip: 'infra', label: 'İnfrastruktur', name: '', text: 'server, baza, ehtiyat nüsxələr'},
    ],
    tree: {message: 'Cümə gününə yazıla bilərəm?', root: 'Qəbul masası', children: ['Bilik', 'Qeydiyyat', 'Ötürmə']},
    tools: ['Boş vaxtı tap', 'Qəbula yaz'],
    tests: ['Düzgün vaxta yazır', 'Qiymətləri və saatları bilir', 'Pasiyent məlumatını qoruyur', 'Nə vaxt ötürəcəyini bilir'],
    passed: 'Bütün testlər keçdi',
    newTest: 'Şənbə qəbulunu təklif edir',
    newTag: 'Yeni',
    channels: ['WhatsApp', 'Veb çat', 'Telefon', 'E-poçt'],
    chat: {
      title: 'Klinika dəstəyi',
      channel: 'WhatsApp',
      messages: [
        {from: 'patient', text: 'Cümə gününə yazıla bilərəm?'},
        {from: 'agent', text: 'Bəli. 10:30, yoxsa 15:00?'},
        {from: 'patient', text: '10:30, zəhmət olmasa.'},
        {from: 'agent', text: 'Yazıldınız: cümə, 10:30.\nGörüşənədək.'},
      ],
    },
    topics: [['Qeydiyyat'], ['Qiymətlər'], ['İş', 'saatları'], ['Şənbə', 'qəbulu'], ['Ötürmələr']],
    insight: {chip: 'Hər həftə daha çox soruşulur', title: 'Pasiyentlər şənbə qəbulu istəyir', button: 'Dəyiş'},
    change: 'Şənbə günü 9-dan 13-ə qədər qəbul təklif et.',
    saturday: [
      {from: 'patient', text: 'Şənbə günü açıqsınız?'},
      {from: 'agent', text: 'Bəli, 9-dan 13-ə qədər.\nSizi qəbula yazım?'},
    ],
    placeholder: 'Nə qurmaq istəyirsiniz?',
    tagline: ['Öz süni intellekt agentləriniz və infrastrukturunuz,', 'bir cümlədən qurulur.'],
    cta: 'Sizinkini qurun',
    truth: 'Önizləmə · Demo məlumatlar',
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

// Code on the card in scene B (the same in both languages: it is code). Written in that spirit; Diablo's real
// interface is not public here, so the film keeps its "Preview" tag.
export const CODE = {
  file: 'agents/booking.ts',
  lines: [
    'export const booking = agent({',
    '  name: "Booking",',
    '  goal: "Find a free slot, book it.",',
    '  tools: [calendar, patientRecords],',
    '  knowledge: ["doctors-hours.csv"],',
    '  handOff: "a person at the desk",',
    '});',
  ],
};

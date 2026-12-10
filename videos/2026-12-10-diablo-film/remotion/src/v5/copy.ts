// Every word on screen in the v5 film, in English and in Azerbaijani. Few words: the voice explains, the picture shows.
// A fictional clinic and demo values (the truth tag says so). Curly apostrophes for type.
export type Lang = 'en' | 'az';

export type Msg = {from: 'patient' | 'agent'; text: string};

export type Copy = {
  word: string;
  placeholder: string;
  sentence: string; // the demo sentence (the brief's), typed into the bar
  agents: {name: string; glyph: string; tool: string}[]; // each agent with the one tool it uses (a glyph, no label)
  infra: string[]; // what they run on: glyphs only
  testsLabel: string;
  tests: string[];
  chat: {title: string; channel: string; messages: Msg[]; after: Msg[]};
  change: string;
  tagline: string[]; // its lines at the end (the words, in order, are the words of the voice's line)
  cta: string;
  truth: string;
};

export const COPY: Record<Lang, Copy> = {
  en: {
    word: 'Diablo',
    placeholder: 'What will you build?',
    sentence: 'Build our clinic’s support: answer on WhatsApp, book visits, pass hard cases to a person.',
    agents: [
      {name: 'Front desk', glyph: 'chat', tool: 'chat'},
      {name: 'Booking', glyph: 'calendarCheck', tool: 'calendar'},
      {name: 'Hand-off', glyph: 'person', tool: 'records'},
    ],
    infra: ['server', 'database', 'queue', 'backups'],
    testsLabel: 'Tests',
    tests: ['Book a visit', 'Ask about prices', 'Move a visit', 'Talk to a person'],
    chat: {
      title: 'Clinic support',
      channel: 'WhatsApp',
      messages: [
        {from: 'patient', text: 'Can I book for Friday?'},
        {from: 'agent', text: 'Yes. 10:00 or 14:30?'},
        {from: 'patient', text: '10:00, please.'},
        {from: 'agent', text: 'Done. You’re booked\nfor Friday at 10:00.'},
      ],
      after: [
        {from: 'patient', text: 'Are you open on Saturday?'},
        {from: 'agent', text: 'Yes, from 9 to 13.'},
      ],
    },
    change: 'Offer Saturday visits from 9 to 13.',
    tagline: ['Your own AI agents', 'and infrastructure,', 'built from one sentence.'],
    cta: 'Build yours',
    truth: 'Preview · Demo data',
  },
  az: {
    word: 'Diablo',
    placeholder: 'Nə qurmaq istəyirsiniz?',
    sentence: 'Klinikamız üçün dəstək qur: WhatsApp-da cavab ver, qəbula yaz, çətin halları əməkdaşa ötür.',
    agents: [
      {name: 'Qəbul masası', glyph: 'chat', tool: 'chat'},
      {name: 'Qeydiyyat', glyph: 'calendarCheck', tool: 'calendar'},
      {name: 'Ötürmə', glyph: 'person', tool: 'records'},
    ],
    infra: ['server', 'database', 'queue', 'backups'],
    testsLabel: 'Testlər',
    tests: ['Qəbula yazılmaq', 'Qiyməti soruşmaq', 'Qəbulu dəyişmək', 'Əməkdaşla danışmaq'],
    chat: {
      title: 'Klinika dəstəyi',
      channel: 'WhatsApp',
      messages: [
        {from: 'patient', text: 'Cümə gününə yazıla bilərəm?'},
        {from: 'agent', text: 'Bəli. 10:00, yoxsa 14:30?'},
        {from: 'patient', text: '10:00, zəhmət olmasa.'},
        {from: 'agent', text: 'Hazırdır. Sizi cümə günü\nsaat 10:00-a yazdım.'},
      ],
      after: [
        {from: 'patient', text: 'Şənbə günü açıqsınız?'},
        {from: 'agent', text: 'Bəli, 9-dan 13-ə qədər.'},
      ],
    },
    change: 'Şənbə günü 9-dan 13-ə qədər qəbul təklif et.',
    tagline: ['Öz süni intellekt agentləriniz', 'və infrastrukturunuz,', 'bir cümlədən qurulur.'],
    cta: 'Sizinkini qurun',
    truth: 'Önizləmə · Demo məlumatlar',
  },
};

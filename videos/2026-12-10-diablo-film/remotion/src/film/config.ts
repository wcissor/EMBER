// Every on-screen string, the demo system and the timeline (frames at 30 fps). script/beats.md holds the same plan
// in words. The score runs at 120 BPM: a beat is 15 frames, a bar 60; the scenes start on beats.

export const FPS = 30;
export const W = 1080;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
export const DURATION = 1800; // 60 s

// The scenes, in the reference film's order (script/beats.md). Each is drawn while the film is inside [from, to),
// plus whatever overlap its morphs need (each scene component decides that from the global frame).
export const SCENES = [
  {id: 'A', name: 'Open', from: 0, to: 75},
  {id: 'B', name: 'Code', from: 75, to: 150},
  {id: 'C', name: 'Parts', from: 150, to: 225},
  {id: 'D', name: 'Headline', from: 225, to: 262},
  {id: 'E', name: 'Bar', from: 262, to: 300},
  {id: 'F', name: 'Plan', from: 300, to: 360},
  {id: 'G', name: 'Agents', from: 360, to: 420},
  {id: 'H', name: 'Tools', from: 420, to: 480},
  {id: 'I', name: 'Tests', from: 480, to: 570},
  {id: 'J', name: 'Channels', from: 570, to: 630},
  {id: 'K', name: 'Chat', from: 630, to: 735},
  {id: 'L', name: 'Topics', from: 735, to: 795},
  {id: 'M', name: 'Chart', from: 795, to: 870},
  {id: 'N', name: 'Change', from: 870, to: 960},
  {id: 'O', name: 'Tracks', from: 960, to: 1080},
  {id: 'P', name: 'Infrastructure', from: 1080, to: 1200},
  {id: 'Q', name: 'Files', from: 1200, to: 1275},
  {id: 'R', name: 'Folder', from: 1275, to: 1350},
  {id: 'S', name: 'Versions', from: 1350, to: 1440},
  {id: 'T', name: 'Belt', from: 1440, to: 1575},
  {id: 'U', name: 'Your turn', from: 1575, to: 1680},
  {id: 'V', name: 'Mark', from: 1680, to: 1725},
  {id: 'W', name: 'End card', from: 1725, to: 1800},
] as const;
export type SceneId = (typeof SCENES)[number]['id'];
export const scene = (id: SceneId) => SCENES.find((s) => s.id === id)!;

// ---- Words. Curly apostrophes for type.
export const TEXT = {
  word: 'Diablo',
  headline: 'Build our clinic’s su', // the part of the sentence typed large before it drops into the bar
  sentence: ['Build our clinic’s support: answer on WhatsApp,', 'book visits, pass hard cases to a person.'],
  change: 'Offer Saturday visits from 9 to 13.',
  placeholder: 'What will you build?',
  promise: 'One sentence in. A tested system out.',
  tagline: ['Your own AI agents and infrastructure,', 'built from one sentence.'],
  cta: 'Build yours',
  preview: 'Preview',
  demo: 'Demo data',
};

// The captions are the script (the film works with the sound off); the same lines are the voice-over script.
// Each runs from `at` to `out` (frames); its words come in one after another.
export const CAPTIONS: {text: string; at: number; out: number}[] = [
  {text: 'Your own AI agents and infrastructure,', at: 80, out: 147},
  {text: 'built as real code you own.', at: 153, out: 218},
  {text: 'Say it in one sentence.', at: 229, out: 296},
  {text: 'Diablo plans the whole system,', at: 303, out: 357},
  {text: 'builds every agent,', at: 363, out: 417},
  {text: 'and every tool they use.', at: 423, out: 477},
  {text: 'Then it tests it before it goes live.', at: 483, out: 566},
  {text: 'It goes live where people already write to you.', at: 573, out: 668},
  {text: 'Logs show what people ask for.', at: 720, out: 793}, // from the chat collapsing into the first topic
  {text: 'More of them want Saturday visits.', at: 799, out: 867},
  {text: 'To change it, say so in one sentence.', at: 873, out: 957},
  {text: 'Diablo changes the code and tests it again.', at: 963, out: 1072},
  {text: 'Under it all runs your own infrastructure.', at: 1083, out: 1196},
  {text: 'Real code, yours to keep.', at: 1203, out: 1316},
  {text: 'Each change, one sentence. Each version, saved.', at: 1356, out: 1436},
];

// ---- The demo system: a fictional clinic, demo values (the truth tag says so).
export const PLAN_ROWS = [
  {chip: 'agent', label: 'Agent', name: 'Front desk', text: 'answers on WhatsApp'},
  {chip: 'agent', label: 'Agent', name: 'Booking', text: 'finds a free slot, books it'},
  {chip: 'agent', label: 'Agent', name: 'Hand-off', text: 'passes hard cases to a person'},
  {chip: 'tool', label: 'Tools', name: '', text: 'Calendar, Patient records, WhatsApp'},
  {chip: 'knowledge', label: 'Knowledge', name: '', text: 'prices.pdf, faq.md, doctors-hours.csv'},
  {chip: 'infra', label: 'Infrastructure', name: '', text: 'server, database, queue, logs, backups'},
  {chip: 'rule', label: 'Tests', name: '', text: '40 replayed conversations'},
] as const;
export type ChipKind = (typeof PLAN_ROWS)[number]['chip'];

export const TREE = {
  message: 'Can I book for Friday?',
  root: {name: 'Front desk', glyph: 'chat'},
  children: [
    {name: 'Knowledge', glyph: 'file'},
    {name: 'Booking', glyph: 'calendarCheck'},
    {name: 'Hand-off', glyph: 'person'},
  ],
};
export const TOOLS = [
  {name: 'Find a free slot', glyph: 'calendar'},
  {name: 'Look up the patient', glyph: 'records'},
  {name: 'Confirm on WhatsApp', glyph: 'chat'},
];
export const TESTS = [
  'Do you take walk-ins?',
  'Book a check-up for Tuesday',
  'How much is a cleaning?',
  'Move my visit to next week',
  'I need to talk to a person',
  'Are you open on Saturday?',
  'Cancel my 15:00 visit',
  'My bill looks wrong',
];
export const TEST_COUNT = 40;
export const CHANNELS = [
  {name: 'WhatsApp', glyph: 'chat'},
  {name: 'Web chat', glyph: 'window'},
  {name: 'Phone', glyph: 'phone'},
  {name: 'Email', glyph: 'mail'},
];
export const CHAT = {
  title: 'Clinic support',
  channel: 'WhatsApp',
  messages: [
    {from: 'patient', text: 'Can I book for Friday?'},
    {from: 'agent', text: 'Yes. 10:30 or 15:00?'},
    {from: 'patient', text: '10:30, please.'},
    {from: 'agent', text: 'Booked: Friday, 10:30.\nSee you then.'},
  ],
};
export const TOPICS = {
  centre: 'This week',
  source: 'from the logs',
  items: [
    {name: 'Bookings', n: 412},
    {name: 'Prices', n: 138},
    {name: 'Opening hours', n: 96},
    {name: 'Saturday visits', n: 46},
    {name: 'Hand-offs', n: 31},
  ],
};
export const CHART = {title: 'Asked for Saturday visits', weeks: [12, 21, 33, 46]};
export const INSIGHT = {
  chip: 'Asked 46 times this week',
  title: 'Patients want Saturday visits',
  body: 'Booking says the clinic is closed on Saturdays.',
  button: 'Change it',
};
export const TRACKS = {live: 'Live · v1', next: 'With the change · v2', newTest: '1 new test', merged: 'v2 live · v1 saved'};
export const INFRA = [
  {name: 'Server', glyph: 'server', note: 'runs the agents'},
  {name: 'Database', glyph: 'database', note: 'patients and visits'},
  {name: 'Message queue', glyph: 'queue', note: 'every message, in order'},
  {name: 'Logs', glyph: 'logs', note: 'every conversation'},
  {name: 'Backups', glyph: 'backups', note: 'every night'},
];
export const FILES = {
  root: 'clinic-support/',
  items: ['front-desk.ts', 'booking.ts', 'hand-off.ts', 'calendar.ts', 'faq.md', 'prices.pdf', 'booking.test.ts', 'database.ts'],
};
export const VERSIONS = [
  {v: 'v1', text: 'Build our clinic’s support…'},
  {v: 'v2', text: 'Offer Saturday visits from 9 to 13.'},
  {v: 'v3', text: 'Remind patients the day before.'},
];
// Code on the card in scene B. Written in that spirit (Diablo's real interface is not public here), so the film keeps
// its "Preview" tag. Readable lines, never falling characters.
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

// ---- Timeline (frames). Named moments inside the scenes; the sound reads the same values (scripts/cues.mjs).
const typeAt = (text: string, start: number, perFrame: number) => text.split('').map((_, i) => start + Math.floor(i / perFrame));
export const TL = {
  // A
  markSharp: 18,
  wordType: [24, 28, 31, 34, 37, 40], // "Diablo", one letter at a time
  cut: 75, // the hard cut into the code card (the other is the cut onto the bull at 1680)
  // B
  cardGrow: 78,
  codeLines: [92, 96, 100, 104, 108, 112, 116],
  cardShrink: 132,
  // C
  orbit: 152,
  fly: 200,
  page: 225,
  // D, E
  headline: typeAt(TEXT.headline, 226, 0.62),
  drop: 262, // the large line drops into the bar
  rest: typeAt(TEXT.sentence.join(' ').slice(TEXT.headline.length), 269, 6), // from the frame the line lands in the bar, about a word a frame: done by 280, before the button turns on
  ready: 281, // the send button turns on
  send: 285, // beat 19
  collapse: 288,
  // F
  open: 295, // the button opens into the plan
  rows: [304, 310, 316, 322, 327, 332, 337],
  lift: 346, // the card blurs away; the first agent lifts out
  // G
  message: 368,
  branches: 378,
  children: [384, 389, 394],
  // H
  tilt: 418, // the camera follows the line down to the tools
  tools: [430, 445, 460],
  // I
  tests: 480,
  steps: [486, 503, 520, 537],
  run: 548, // the list runs faster and faster into the channels
  passed: 551, // 40/40
  // J
  branch: 572,
  tiles: [584, 588, 592, 596],
  choose: 603,
  dive: 612,
  // K
  field: 630,
  chatPill: 633, // the patient's question arrives as a pill
  phone: 645, // beat 43: the pill becomes the first message; the phone card grows around it
  messages: [645, 656, 664, 672], // the first is the pill landing in its slot (by 660); the replies come quickly so the
  // booking (the payoff) stays whole on screen from about 676 until the card clears at 714
  blob: 720, // beat 48: the card collapses into the first topic's circle; the field gives way to the page
  // L
  topics: [736, 742, 746, 750, 754], // Bookings' words, then Prices, Opening hours, Saturday visits, Hand-offs
  ring: 765, // beat 51: Saturday visits is marked
  shrink: 781,
  // M
  chartTitle: 793,
  line: 798, // the line draws through the four weeks from the scene's first frames (no empty chart)
  markPoint: 840, // beat 56: the last week is marked
  // N
  card: 870, // beat 58: the point becomes the card's chip
  press: 900, // beat 60
  bar: 904,
  change: typeAt(TEXT.change, 911, 1.8), // done by 929: the whole sentence holds about half a second before the send
  ready2: 931,
  send2: 945, // beat 63
  collapse2: 948,
  // O
  split: 962,
  ride: 975, // beat 65: both versions replay the tests
  merge: 1035, // beat 69
  merged: 1050, // beat 70
  down: 1065, // beat 71
  // P
  cards: [1083, 1090, 1097, 1104, 1111],
  toggles: [1125, 1133, 1140, 1148, 1155],
  // Q
  gather: 1195,
  grid: 1210,
  collapse3: 1255,
  // R
  maroon: 1275, // beat 85
  folder: 1282, // the folder lands in the maroon circle
  push: 1320,
  // S
  versions: [1365, 1380, 1395],
  live3: 1410, // beat 94
  // T
  iris: 1440, // beat 96
  belt: 1455,
  promise: 1485, // beat 99
  // U
  bar3: 1575, // beat 105: the promise holds about 2.6 s, then the pill becomes the bar
  blinkFrom: 1592,
  press3: 1650, // beat 110: the bar gathers into its button
  grow: 1660,
  // V
  bull: 1680, // beat 112: the circle becomes the bull
  lockup: 1695,
  // W
  wordmark: 1708,
  tagline: 1725, // beat 115
  cta: 1755, // beat 117
  blink: 1778,
};

/** The frame the i-th of the 40 replayed tests passes (0-based). */
export const testFrame = (i: number) => TL.tests + 6 + Math.round((i * (TL.passed - TL.tests - 6)) / (TEST_COUNT - 1));

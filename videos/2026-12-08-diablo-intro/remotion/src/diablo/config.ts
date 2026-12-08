// Every on-screen string, the demo system and the timeline (frames at 30 fps).
// The score runs at 100 BPM, so one beat is 18 frames; the build lands on the beats.

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BPM = 100;
export const BEAT = 18;
export const DURATION = 1305; // 43.5 s

export const SHOTS = [
  {id: 's1', name: 'Hook', from: 0, to: 72},
  {id: 's2', name: 'Typing', from: 72, to: 216},
  {id: 's3', name: 'Plan', from: 216, to: 306},
  {id: 's4', name: 'Build', from: 306, to: 666},
  {id: 's5', name: 'Proof', from: 666, to: 846},
  {id: 's6', name: 'Live', from: 846, to: 990},
  {id: 's7', name: 'Change', from: 990, to: 1116},
  {id: 's8', name: 'End card', from: 1116, to: 1305},
] as const;

// ---- On-screen text, verbatim from the brief (section 4). Curly apostrophe for type.
export const TEXT = {
  hook: 'One sentence.',
  prompt: ['Build our clinic’s support:', 'answer on WhatsApp, book visits, pass hard cases to a person.'],
  builds: 'Diablo builds the entire system.',
  layers: 'Agents, tools, knowledge and infrastructure.',
  code: 'All of it real code you own.',
  tested: 'Tested before it goes live.',
  live: 'Your own AI. Live.',
  prompt2: 'Move it to the new model.',
  change: 'Change it the same way.',
  intro: 'Introducing',
  word: 'Diablo',
  tagline: 'Your own AI agents and infrastructure. From one sentence.',
  // Truth labels (brief, section 3): product UI is "Preview" until the user says what is live; counts are "Demo".
  preview: 'Preview',
  demo: 'Demo',
  goLive: 'Go live',
  isLive: 'Live',
  version: 'v2 · tested · old version saved',
  passed: 'tests passed',
  testsTitle: 'Tests',
  planTitle: 'Plan',
  chatTitle: 'Clinic support',
  chatChannel: 'WhatsApp',
  chatUser: 'Can I book for Friday?',
  chatAgent: 'Yes, 10:30 or 15:00?',
  chatAgentName: 'Booking',
};

// The three phrases of the sentence's second line that each become an agent.
export const PHRASES = ['answer on WhatsApp', 'book visits', 'pass hard cases to a person'];

// ---- The demo system (brief, section 5). Fictional clinic, demo values.
export const AGENTS = [
  {id: 'front', name: 'Front desk', glyph: 'chat'},
  {id: 'booking', name: 'Booking', glyph: 'calendarCheck'},
  {id: 'handoff', name: 'Hand-off', glyph: 'person'},
] as const;
export const TOOLS = [
  {id: 'whatsapp', name: 'WhatsApp', glyph: 'bubble', agent: 0},
  {id: 'calendar', name: 'Calendar', glyph: 'calendar', agent: 1},
  {id: 'records', name: 'Patient records', glyph: 'records', agent: 1},
  {id: 'email', name: 'Email', glyph: 'mail', agent: 2},
] as const;
export const FILES = ['prices.pdf', 'faq.md', 'doctors-hours.csv'] as const;
export const SLABS = [
  {id: 'server', name: 'Server', glyph: 'server'},
  {id: 'db', name: 'Database', glyph: 'database'},
  {id: 'queue', name: 'Message queue', glyph: 'queue'},
  {id: 'logs', name: 'Logs', glyph: 'logs'},
  {id: 'backups', name: 'Backups', glyph: 'backups'},
] as const;
export const ROW_LABELS = ['3 agents', '4 tools', 'Knowledge', 'Infrastructure'] as const;

export const PLAN_ROWS = [
  {title: '3 agents', detail: 'Front desk, Booking, Hand-off'},
  {title: '4 tools', detail: 'WhatsApp, Calendar, Patient records, Email'},
  {title: 'Knowledge', detail: 'prices.pdf, faq.md, doctors-hours.csv'},
  {title: 'Infrastructure', detail: 'Server, Database, Message queue, Logs, Backups'},
  {title: '40 tests', detail: 'Replayed conversations'},
] as const;

// 40 replayed test conversations ("Demo"); eight of them are shown, one per five passes.
export const TESTS = [
  {q: 'Do you take walk-ins?', a: 'Front desk'},
  {q: 'Book a check-up for Tuesday', a: 'Booking'},
  {q: 'How much is a cleaning?', a: 'Front desk'},
  {q: 'Move my visit to next week', a: 'Booking'},
  {q: 'I need to talk to a person', a: 'Hand-off'},
  {q: 'Are you open on Saturday?', a: 'Front desk'},
  {q: 'Cancel my 15:00 visit', a: 'Booking'},
  {q: 'My bill looks wrong', a: 'Hand-off'},
] as const;
export const TEST_COUNT = 40;

// Code on the two flipped pieces. Written in that spirit (Diablo's real API is not public here), so the film
// keeps its "Preview" label. Readable lines, never falling characters.
export const CODE_AGENT = {
  file: 'agents/booking.ts',
  lines: [
    'export const booking = agent({',
    '  name: "Booking",',
    '  goal: "Find a free slot, book it.",',
    '  tools: [calendar, patientRecords],',
    '  knowledge: ["doctors-hours.csv"],',
    '});',
  ],
};
export const CODE_DB = {
  file: 'infra/database.ts',
  lines: ['export const db = database({', '  name: "clinic",', '  backups: "daily",', '  logs: true,', '});'],
};

// ---- Timeline (frames). Beat n starts at n × 18.
const typeSchedule = (text: string, start: number) => {
  const out: number[] = [];
  let t = start;
  for (let i = 0; i < text.length; i++) {
    out.push(t);
    t += text[i] === ' ' ? 2 : 1; // one character a frame, a one-frame breath after each word
  }
  return out;
};
const L1 = typeSchedule(TEXT.prompt[0], 80);
const NEWLINE = L1[L1.length - 1] + 3;
const L2 = typeSchedule(TEXT.prompt[1], NEWLINE + 3);
const P2 = typeSchedule(TEXT.prompt2, 1010);

export const TL = {
  // shot 1: hook
  barIn: 0,
  hookIn: -5, // already rising on frame 0, so the first frame shows the words
  caretFrom: 10,
  // shot 2: typing
  line1: L1,
  newline: NEWLINE,
  line2: L2,
  typedEnd: L2[L2.length - 1],
  send: 198, // beat 11, whole-frame hit 1
  hookOut: 196,
  // shot 3: plan
  chip: 200, // the bar lifts into the sentence chip
  buildsIn: 222,
  planIn: 228,
  planRows: [240, 251, 260, 267, 272], // intervals tighten 11 → 5 frames
  planPulse: 275,
  // shot 4: the build
  unfold: 294,
  buildsOut: 304,
  layersIn: 310,
  agents: [324, 342, 360], // beats 18, 19, 20
  chain: 372,
  tools: 396, // beat 22: chips together
  toolLines: 406, // +10: lines together
  chamber: 426,
  files: [432, 438, 444], // beat 24, 6 frames apart
  knowLines: 450,
  slabs: [468, 472, 476, 480, 484], // beat 26, 4 frames apart
  infraLines: 490,
  rest: 498, // 0.5 s rest
  layersOut: 506,
  codeIn: 512,
  flip1: 512,
  flip2: 594,
  // shot 5: proof
  codeOut: 662,
  camLeft: 664,
  testedIn: 672,
  testsIn: 680,
  sweep: 700,
  replay: 712,
  landed: 800,
  // shot 6: live
  testedOut: 842,
  testsOut: 846,
  liveIn: 890,
  goLiveIn: 852,
  tap: 882, // beat 49, whole-frame hit 2
  lights: 886,
  chatIn: 906,
  msgUser: 920,
  dots: 930,
  msgAgent: 948,
  // shot 7: change
  chatOut: 990,
  liveOut: 1046,
  bar2In: 996,
  prompt2: P2,
  send2: 1044,
  ripple: 1046,
  changeIn: 1054, // as the Live statement finishes leaving (liveOut + D.exit): readable for 2.0 s
  version: 1066,
  // shot 8: end card
  changeOut: 1110,
  gather: 1114,
  blob: 1144,
  reveal: 1148, // whole-frame hit 3: the logo forms
  markIn: 1156,
  introIn: 1168,
  wordIn: 1174,
  taglineIn: 1188,
};

// Cue frames derived from the timeline, shared by the picture and the sound (remotion/scripts/cues.mjs exports them).
/** Frame the i-th of the 40 replayed tests passes (0-based); every fifth one is shown as a row. */
export const testFrame = (i: number) => TL.replay + Math.round((i * (TL.landed - TL.replay)) / (TEST_COUNT - 1));
/** Frame the n-th status light turns on: the three agents first, then the five slabs. */
export const lightAt = (n: number) => TL.lights + n * 2;

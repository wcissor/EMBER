// Every on-screen string, the demo system and the timeline (frames at 30 fps).
// The score runs at 120 BPM, so one beat is 15 frames and one bar 60. Frames 0–29 are a two-beat pickup: the bars
// start on frame 30 (beats 2, 6, 10, … are downbeats). The build, the hits and the end card land on the beats.

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BPM = 120;
export const BEAT = 15;
export const DOWNBEAT = 30; // bar 1
export const DURATION = 1215; // 40.5 s

export const SHOTS = [
  {id: 's1', name: 'Hook', from: 0, to: 34},
  {id: 's2', name: 'Typing', from: 34, to: 150},
  {id: 's3', name: 'Plan', from: 150, to: 225},
  {id: 's4', name: 'Build', from: 225, to: 540},
  {id: 's5', name: 'Proof', from: 540, to: 716},
  {id: 's6', name: 'Live', from: 716, to: 866},
  {id: 's7', name: 'Change', from: 866, to: 1016},
  {id: 's8', name: 'End card', from: 1016, to: 1215},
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
  // The truth tag under the system (brief, section 3): the interface is "Preview" until the user says what is live;
  // "Demo data" types on when the plan's demo values appear.
  preview: 'Preview',
  demo: 'Demo data',
  // The page's section label (top right), one for each act, and the labels of its three tiles.
  sections: {describe: 'Describe', build: 'Build', test: 'Test', goLive: 'Go live', change: 'Change'},
  tiles: {system: 'System', tests: 'Tests', version: 'Version'},
  replayed: 'Replayed',
  proof: '40 replayed conversations', // the chip under the curve while the tests run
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
  {id: 'whatsapp', name: 'WhatsApp', glyph: 'phone', agent: 0},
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

// ---- Timeline (frames). Beat n starts at n × 15; downbeats are beats 2, 6, 10, …
const typeSchedule = (text: string, start: number) => {
  const out: number[] = [];
  let t = start;
  for (let i = 0; i < text.length; i++) {
    out.push(t);
    t += text[i] === ' ' ? 2 : 1; // one character a frame, a one-frame breath after each word
  }
  return out;
};
const L1 = typeSchedule(TEXT.prompt[0], 34);
const NEWLINE = L1[L1.length - 1] + 3;
const L2 = typeSchedule(TEXT.prompt[1], NEWLINE + 3);
const P2 = typeSchedule(TEXT.prompt2, 878);

export const TL = {
  // shot 1: hook
  barIn: 0,
  hookIn: -20, // settled before frame 0, so the deck's still frame reads whole; the camera push keeps it moving
  caretFrom: 16,
  // shot 2: typing (the camera pushes in on the bar)
  line1: L1,
  newline: NEWLINE,
  line2: L2,
  typedEnd: L2[L2.length - 1],
  hookOut: 142,
  send: 150, // beat 10, the downbeat of bar 3: whole-frame hit 1 (the camera snaps back as the bar lifts)
  // shot 3: plan
  chip: 151, // the bar lifts into the sentence chip
  buildsIn: 154,
  planIn: 163,
  planRows: [171, 179, 186, 192, 197], // intervals tighten 8 → 5 frames
  planPulse: 201,
  buildsOut: 226,
  // shot 4: the build (the camera pushes in, tilts down to the foundation, pulls out to the complete system)
  unfold: 225, // beat 15
  layersIn: 242, // once the last word of the previous statement has gone (240)
  agents: [240, 255, 270], // beats 16, 17, 18 (the third on the downbeat of bar 5)
  chain: 277,
  tools: [285, 288, 290, 292], // beat 19: a cascade, faster and faster
  chamber: 300, // beat 20
  files: [304, 308, 311],
  layersOut: 314,
  slabs: [330, 333, 335, 337, 339], // beat 22, the downbeat of bar 6
  infraLines: 341,
  rest: 370, // the camera has pulled out: 0.5 s on the complete system
  codeIn: 386,
  flip1: 390, // beat 26, the downbeat of bar 7
  flip2: 465, // beat 31
  codeOut: 530,
  // shot 5: proof
  camLeft: 540, // beat 36: the system moves left
  testedIn: 547,
  testsIn: 553,
  sweep: 563,
  replay: 585, // beat 39
  landed: 660, // beat 44: 40/40
  testedOut: 706,
  testsOut: 706, // with the statement, so the panel has gone before Go live comes
  // shot 6: live
  goLiveIn: 716,
  tap: 750, // beat 50, the downbeat of bar 13: whole-frame hit 2
  lights: 754,
  liveIn: 758,
  chatIn: 770,
  msgUser: 786,
  dots: 795,
  msgAgent: 810, // beat 54, a downbeat
  liveOut: 856,
  chatOut: 856, // with the statement; gone by 864, before the second bar comes in
  // shot 7: change
  bar2In: 866,
  prompt2: P2,
  send2: 915, // beat 61
  ripple: 917,
  changeIn: 922,
  version: 930,
  push: 960, // beat 64: the camera starts towards the Live pill, slowly, then faster and faster
  // While the dive is still slow, the page clears for the Live pill, farthest first; the pill, the truth tag and the
  // statement stay. Gone by beat 66 (990, the downbeat of bar 17), the curve by 1000, before the zoom gathers speed.
  clearLabel: 960, // the section label deletes itself
  clearBull: 962, // the bull sinks back into the curve
  clearVersion: 966, // the version chip leaves to the right
  clearTiles: [970, 976, 973], // in the tiles' order (System, Tests, Version): they fold away cell by cell, System first, then Version, then Tests, beside the pill
  clearSystem: 978, // the system dims to nothing, as it dimmed for the code flips
  clearCurve: 990, // the curve fades: the pill is alone on the page
  changeOut: 1008,
  liveLabelOut: 1030,
  // shot 8: the dive and the end card
  hit: 1050, // beat 70, the downbeat of bar 18: whole-frame hit 3, the pill fills the frame and becomes the field
  markIn: 1050, // the icon flies in and brakes
  introIn: 1059,
  slide: 1066, // the cream ring draws itself round the mark (which stays centred), as the name rises under it
  wordIn: 1068,
  taglineIn: 1088,
};

// Cue frames derived from the timeline, shared by the picture and the sound (remotion/scripts/cues.mjs exports them).
/** Frame the i-th of the 40 replayed tests passes (0-based); every fifth one is shown as a row. */
export const testFrame = (i: number) => TL.replay + Math.round((i * (TL.landed - TL.replay)) / (TEST_COUNT - 1));
/** Frame the n-th status light turns on: the three agents first, then the five slabs. */
export const lightAt = (n: number) => TL.lights + n * 2;

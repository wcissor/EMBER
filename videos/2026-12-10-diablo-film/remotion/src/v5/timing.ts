// The v5 timeline, in frames at 30 fps, derived from where each voice-over line sits (vo-placed.<lang>.json, written
// by scripts/vo/place.py). The picture follows the voice: every scene's moments are counted from its line.
import placedEn from './vo-placed.en.json';
import placedAz from './vo-placed.az.json';
import type {Lang} from './copy';

export const FPS = 30;
export const W = 1080;
export const H = 1080;

export type VoWord = {w: string; at: number; out: number};
export type VoLine = {id: string; voice: string; text: string; at: number; out: number; words: VoWord[]};
export type Placed = {lang: string; mode: string; duration: number; lines: VoLine[]};

const PLACED: Record<Lang, Placed> = {en: placedEn as Placed, az: placedAz as Placed};

/** Seconds to frames. */
const fr = (s: number) => s * FPS;

export type Timeline = ReturnType<typeof timeline>;

export const timeline = (lang: Lang) => {
  const p = PLACED[lang];
  const line = (id: string) => {
    const l = p.lines.find((x) => x.id === id);
    if (!l) throw new Error(`no voice-over line ${id}`);
    return {at: fr(l.at), out: fr(l.out), words: l.words.map((w) => ({w: w.w, at: fr(w.at), out: fr(w.out)}))};
  };
  /** The frame a word of a line starts (the first word that begins with `prefix`, case and punctuation aside). */
  const word = (id: string, prefix: string, nth = 0) => {
    const l = line(id);
    const norm = (s: string) => s.toLocaleLowerCase(lang === 'az' ? 'az' : 'en').replace(/[^\p{L}\p{N}]/gu, '');
    const hits = l.words.filter((w) => norm(w.w).startsWith(norm(prefix)));
    return (hits[nth] ?? hits[0] ?? l.words[0]).at;
  };
  const meet = line('meet');
  const tell = line('tell');
  const build = line('build');
  const tests = line('tests');
  const live = line('live');
  const agent = line('agent');
  const change = line('change');
  const update = line('update');
  const tagline = line('tagline');
  const cta = line('cta');
  const duration = Math.round(fr(p.duration));

  // Where the build line names the three parts (the agents, the tools, what they run on).
  const buildWords = lang === 'az' ? {agents: ['agent'], tools: ['alət'], infra: ['hər', 'hazırla']} : {agents: ['agents'], tools: ['tools'], infra: ['everything', 'sets']};
  const at = (id: string, prefixes: string[]) => Math.min(...prefixes.map((x) => word(id, x)));

  // ---- the open: the mark breathes in, the word on "Diablo"
  const markIn = 6;
  const wordIn = Math.max(markIn + 14, word('meet', 'diablo') - 4);
  // ---- the prompt: the bar rises as the open leaves; the sentence types while "in one sentence" is said
  const barIn = tell.at - 10;
  const typeFrom = Math.max(barIn + 22, word('tell', lang === 'az' ? 'bir' : 'in') - 6);
  const typeTo = Math.max(typeFrom + 54, build.at - 34); // the whole sentence typed about a second before the build line
  const send = typeTo + 14;
  // ---- the build: the bar becomes the pill at the top, the agents, their tools, what they run on
  const pillUp = send + 6;
  const agentsAt = at('build', buildWords.agents) - 4;
  const toolsAt = at('build', buildWords.tools) - 4;
  const infraAt = at('build', buildWords.infra) - 2;
  // ---- the tests: the system steps back, the card comes forward, one check after another
  const testsIn = tests.at - 14;
  const checkFrom = tests.at + 10;
  const checkEvery = Math.max(16, Math.min(40, Math.round((tests.out - checkFrom - 10) / 4))); // case by case, across the line
  const checks = [0, 1, 2, 3].map((i) => checkFrom + i * checkEvery);
  const allPassed = checks[3] + 16;
  // ---- the chat: the test card becomes the phone; the replies come, the last one is spoken
  const chatIn = live.at - 16;
  const msg0 = Math.max(chatIn + 22, live.at + 8);
  const msg3 = agent.at - 8; // the reply the agent's voice reads
  const msgs = [0, 1, 2, 3].map((i) => Math.round(msg0 + ((msg3 - msg0) * i) / 3)); // an even rhythm, about 1.8 s apart
  // ---- the change: the phone steps up, the bar types the change, it is tested, the chat shows it working
  const changeIn = change.at - 12;
  const changeTypeFrom = change.at + 8;
  const changeTypeTo = Math.max(changeTypeFrom + 40, update.at - 6);
  const changeSend = changeTypeTo + 10;
  const changeChecked = changeSend + 36; // the bar has gathered (24 frames) and turned a moment
  const after = [changeChecked + 10, changeChecked + 40];
  // ---- the end: everything gathers into light, the line, the mark, the word, the button
  const endIn = tagline.at - 14;
  const lockup = cta.at - 6;
  const ctaIn = cta.at + 22;

  return {
    lang,
    duration,
    lines: p.lines,
    meet, tell, build, tests, live, agent, change, update, tagline, cta,
    markIn, wordIn,
    barIn, typeFrom, typeTo, send,
    pillUp, agentsAt, toolsAt, infraAt,
    testsIn, checks, allPassed,
    chatIn, msgs,
    changeIn, changeTypeFrom, changeTypeTo, changeSend, changeChecked, after,
    endIn, lockup, ctaIn,
  };
};

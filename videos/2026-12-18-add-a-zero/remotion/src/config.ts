// The film's design system: canvas, the 9:16 safe zone, VolunTrack's own tokens (read from voluntrack.site's :root on
// 18 Dec 2026), type, layout slots and every string that appears on screen.
export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Everything a viewer must read stays inside x 90–940, y 269–1248 (Reels, TikTok and Shorts at once). */
export const SAFE = {x0: 90, x1: 940, y0: 269, y1: 1248};

/** voluntrack.site :root. One accent (blue): #5B91F2 on night, #1F5BC4 on paper. Red only for the rejected zero. */
export const C = {
  night: '#080D1C',
  night2: '#111A33',
  night3: '#1A2747',
  white: '#FFFFFF',
  soft: '#AEB8CE', // --on-night-soft, 9.7:1 on night
  paper: '#FFFFFF',
  sheet: '#F3F7FC', // --sheet-bg
  paper2: '#EEF2F9',
  paper3: '#DFE6F3',
  ink: '#0B1530',
  inkSoft: '#4A5675', // 7.1:1 on paper
  accent: '#1F5BC4', // 6.3:1 on paper
  accentDeep: '#17479C',
  bright: '#5B91F2', // --accent-bright, 6.3:1 on night
  tint: '#C3D5F4',
  tint2: '#7FA6E6',
  red: '#E2382F',
  redDeep: '#B92A22',
};

/** Statement type: the site's H1 (Plus Jakarta Sans 700, uppercase, −0.03em). */
export const TYPE = {
  statement: {size: 80, lineHeight: 0.98, weight: 700, track: '-0.03em'},
  eyebrow: {size: 28, weight: 700, track: '0.14em'},
};

/** Where statements sit: top of the safe zone, flush left. */
export const STATEMENT = {x: 96, y: 300, w: 850};

/** The example certificate (an illustration: the ID belongs to no one, checked on voluntrack.site/verify). */
export const DEMO = {
  id: 'VT-00047-0019-2612-5C1D8E',
  name: 'Your name',
  roles: [
    {key: 'A', name: 'Tree planting', hours: 4},
    {key: 'B', name: 'Translation · online', hours: 6},
    {key: 'C', name: 'Social support', hours: 6},
  ],
};
export const DEMO_HOURS = DEMO.roles.reduce((s, r) => s + r.hours, 0); // 16

export const STR = {
  cv: {eyebrow: 'CV', section: 'Volunteering', role: 'Volunteer', hours: 'Hours'},
  you: 'You',
  cert: {
    title: 'Certificate of volunteering',
    mini: 'Certificate',
    example: 'Example',
    hoursUnit: 'hours',
    summary: '3 roles · confirmed by 3 organisations',
    idLabel: 'ID',
  },
  verify: {url: 'voluntrack.site/verify', example: 'Example record', found: 'Certificate found', line: '16 hours · 3 roles', orgs: 'Confirmed by 3 organisations'},
  record: 'Checked: 16 h',
  end: {wordmark: 'VOLUNTRACK', url: 'voluntrack.site', scan: 'Scan to find a role'},
};

/* A Thousand Lights — sketch.js
   Everything that moves and thinks: drawing (p5.js), the screens and their rules,
   the board connection (Web Serial), sound (Web Audio) and saving (localStorage).
   Every tunable number lives in SETTINGS and matches docs/01_overview.md. */

'use strict';

if (typeof p5 === 'undefined') {
  // p5.js could not be loaded from the CDN: show the failure screen.
  document.getElementById('loading').classList.add('hidden');
  document.getElementById('failure').classList.remove('hidden');
}

/* =====================================================================
   1. SETTINGS (every number from the overview, in one place)
   ===================================================================== */
const SETTINGS = {
  // Welcome
  starsPerScreen: 300,
  skyRipple: 0.06,         // brightness of the rippling light on the sky (the second layer is 60% of this)
  skyRippleSky: 0.022,     // the same on the Sky screen, where it is fainter
  constellationLine: 0.18, // brightness of the lines joining the constellations' stars (Sky screen)
  welcomeTrails: 140,      // see-through star-trail arcs circling the moon on Welcome
  trailSpin: 0.012,        // rad/s the clockwise trails turn; the anticlockwise ones turn at 75% of this
  buttonDelay: 1,          // s on Welcome before "Make a wish" appears
  farLanterns: 26,         // tiny, faint decorative lanterns drifting far away
  nearBlur: 2.5,           // px of blur on the large lanterns up front
  // How far each Welcome layer slides (px) as the cursor moves from the centre to an edge.
  // Welcome parallax: px each layer slides at the window's edge, back to front
  parallax: { sky: 5, stars: 8, moon: 14, title: 16, far: 24, mid: 40, near: 80 },
  parallaxSpring: 38, parallaxDamping: 8.5,   // how the layers follow: a soft spring that settles with a little overshoot
  parallaxSway: 0.18,      // a slow drift when the cursor is still, as a share of the full range
  shootingMin: 10,         // s between shooting stars (random between min and max)
  shootingMax: 15,
  shootingCrossMin: 2.6,   // s to cross the sky (random between min and max)
  shootingCrossMax: 3.4,
  shootingHit: 40,         // px click area around the head
  shootingTail: 340,       // px, for a full-size star
  shootingGroup: 0.35,     // chance that 2 or 3 fall together
  shootingSparks: 60,      // sparks shed per second by a full-size star
  luckyDim: 1, luckyIn: 1.5, luckyHold: 5, luckyOut: 1.5,

  // Customize
  floatUp: 1.5,            // s for the default lantern to float up
  shapeMorph: 0.4,         // s for the preview to bend into a new shape
  previewGrow: 1.6,        // the preview is this much bigger than the base lantern size, if it fits
  customizeSkyAlpha: 0.22, // the sky's other lanterns, faded behind the preview
  breathPeriod: 4.2,       // s for one slow in-and-out of a "Breathing" light
  wishMax: 80,
  nameMax: 24,

  // Charging and release
  leds: 10,
  fillPerSec: 20,          // % per second while covered
  drainPerSec: 10,         // % per second after an early let-go
  extraMax: 10,            // s of extra holding after full
  tickSlow: 0.6, tickFast: 0.15,
  heightBase: 30, heightPerExtra: 6.5, heightMax: 95,
  releaseGlow: 0.5, riseBase: 3, riseExtra: 5,
  inSkyNote: 4,            // s "Your wish is in the sky." stays
  popupLife: 5,            // s a lantern's pop-up stays before it evaporates (waits while it is being warmed or hovered)
  smokeGather: 1,          // s for the pop-up's smoke to rise from the lantern and gather
  smokeFade: 1.4,          // s for it to evaporate

  // Light sensor
  coverRatio: 0.4, uncoverRatio: 0.6, confirmTime: 0.2,
  roomWindow: 2, roomEvery: 10, roomAfterUncover: 2, tooDark: 300,
  stuckTime: 5, recoverTime: 2, blockedTime: 60,

  // Warming
  warmStart: 0.3, warmEnd: 0.3, warmMaxTime: 30,
  liftPerDegree: 5, liftMax: 20,
  mouseSecPerDegree: 3, mouseWarmStart: 0.9,
  ledPerDegree: 0.4, heartbeat: 2,
  warmRiseBase: 2, warmRiseExtra: 2, starFade: 2,
  thanksNote: 4,

  // Sky
  skyScreens: 3,
  fishCount: 9, fishIdle: 7, fishCross: 12, fishMaxSchools: 3,
  fishNotice: 120,         // px: a cursor this close is noticed by the school
  fishNoticeGlow: 1,       // s the fish glow after noticing it
  fishDissolve: 1,         // s they then take to dissolve
  fishNoticeSlow: 0.4,     // speed while noticing, as a share of their normal speed
  fishSpread: 0.14,        // the last fish trails the leader by up to 14% of the crossing
  fishSizeMin: 0.6, fishSizeMax: 1.5, fishLength: 44,   // px nose to tail at size 1, 800 px tall window
  fishTrail: 2.2,          // s a fish's blue wake lasts before it fades away
  fishWake: 80,            // px the wake widens to at its end, for a size 1 fish
  fishWakeGlow: 0.06,      // brightness of the wake right behind a fish: barely there
  cloudsPerScreen: 3,      // clouds always in the sky, for each screen of its height
  cloudDriftMin: 150, cloudDriftMax: 260,   // s a cloud takes to drift across the window (big ones are nearer, so faster)
  cloudAlpha: 0.5,         // half see-through
  cloudBlur: 0.025,        // softness, as a share of the cloud's width
  dangleRadius: 60, dangleBoost: 3, dangleSettle: 2, hitPad: 20,
  wheelStep: 0.1, barGlide: 1,
  newLanternRise: 6,

  // Default lanterns and memory
  generateEvery: 180, maxDefaults: 10, genMinH: 10, genMaxH: 80,
  saveTimeEvery: 10,

  // Board
  baud: 115200, goneAfter: 2, retryEvery: 2, holdWhileReconnecting: 10,
  pingEvery: 2, helloWait: 3, maxCommandsPerSec: 20, tempNaFault: 1,

  // Sound
  ambientVolume: 0.3, bellVolume: 0.6,
  chimeStep: 0.85,         // s between a chime's first two notes; like a lullaby, each later gap drags 12% longer
  chimeDrag: 0.12,
  chimeRing: 3,            // s each chime note rings; the last one rings 1.7 times longer
  chimeEcho: 0.35,         // how loud the chime's soft echo is

  // Messages and window
  nudgeShow: 3, nudgeGap: 10, noticeShow: 6,
  minW: 300, minH: 340,    // below this the site asks for a larger window (phones fit, upright or on their side)
};

/* =====================================================================
   2. DATA
   ===================================================================== */
const COLOURS = [
  { name: 'Lantern red', hex: '#C8322B' },
  { name: 'Amber gold', hex: '#E8A33D' },
  { name: 'Rice paper', hex: '#F3E3C3' },
  { name: 'Peach blossom', hex: '#E9967A' },
  { name: 'Jade', hex: '#4F9A82' },
];
const SHAPES = ['Round', 'Oval', 'Tall', 'Palace', 'Star', 'Lotus'];
// Every pattern is painted over the paper's faint ginkgo leaves; "Plain" shows only those.
const PATTERNS = ['Plain', 'Moon and clouds', 'Plum blossoms', 'Waves', 'Bamboo', 'Orchid', 'Butterflies', 'Ink mountains'];
// Each charm stands for a kind of wish, so visitors can choose which wishes to warm.
const CHARMS = [
  { name: 'Red knot tassel', intent: 'luck and love', tone: '#E0544C' },
  { name: 'Jade bead', intent: 'health', tone: '#6FCFA8' },
  { name: 'Golden coin', intent: 'prosperity', tone: '#F0C060' },
  { name: 'Little fish', intent: 'abundance', tone: '#F49A55' },
  { name: 'Paper crane', intent: 'healing and peace', tone: '#E4DDF4' },
];
const charmLine = (n) => CHARMS[n - 1].name + ' · for ' + CHARMS[n - 1].intent;

// The light inside: the flame, the glow through the paper and the halo around it.
// At sky distance this is the most visible thing about a lantern. It also colours the LED meter.
const LIGHTS = [
  { name: 'Candle gold', rgb: [255, 186, 96], core: [255, 236, 190] },
  { name: 'Moon white', rgb: [196, 216, 255], core: [240, 246, 255] },
  { name: 'Rose', rgb: [255, 128, 164], core: [255, 212, 224] },
  { name: 'Jade', rgb: [96, 222, 172], core: [206, 255, 234] },
];
const FLICKERS = ['Steady', 'Breathing'];

// The 10 chimes (index 1 to 10), pentatonic C D E G A.
const CHIMES = [
  null,
  { name: 'Moonrise', notes: ['C5', 'E5', 'G5', 'C6'] },
  { name: 'Paper Boat', notes: ['G5', 'E5', 'D5', 'E5', 'C5'] },
  { name: 'Firefly', notes: ['E6', 'G6', 'E6'] },
  { name: 'Plum Rain', notes: ['A5', 'G5', 'E5', 'G5', 'A5'] },
  { name: 'Bell Tower', notes: ['C6', 'G5', 'C6'] },
  { name: 'River Lights', notes: ['D5', 'E5', 'G5', 'A5', 'G5'] },
  { name: 'Kite String', notes: ['G5', 'A5', 'C6', 'D6'] },
  { name: 'Jade Step', notes: ['E5', 'D5', 'E5', 'G5'] },
  { name: 'Night Market', notes: ['C5', 'D5', 'E5', 'G5', 'E5'] },
  { name: 'Homeward', notes: ['A5', 'G5', 'E5', 'G5', 'C6'] },
];

const FIXED_LANTERNS = [
  { id: 'fixed-1', kind: 'fixed', name: 'Anonymous',
    wish: "I hope Mom's treatment works, so we can watch the lanterns together next year.",
    shape: 1, colour: 3, pattern: 2, charm: 1, light: 2, flicker: 2, chime: 1, height: 45, x: 30, warmCount: 7 },
  { id: 'fixed-2', kind: 'fixed', name: 'Hopeful Seagull',
    wish: "I wish I will pass my exams this year!! Please!! I'll even read the textbook!!",
    shape: 5, colour: 2, pattern: 1, charm: 3, light: 1, flicker: 1, chime: 7, height: 18, x: 68, warmCount: 3 },
  { id: 'fixed-3', kind: 'fixed', name: 'Grandma Wen, 81',
    wish: 'I have all I need. I only wish my grandchildren meet kind people everywhere.',
    shape: 4, colour: 1, pattern: 3, charm: 2, light: 1, flicker: 2, chime: 5, height: 70, x: 50, warmCount: 12 },
  { id: 'fixed-4', kind: 'fixed', name: 'Bean, age 7',
    wish: 'I wish our cat Dumpling could talk. Just once. To say sorry about the vase.',
    shape: 2, colour: 4, pattern: 4, charm: 4, light: 3, flicker: 1, chime: 3, height: 26, x: 82, warmCount: 5 },
];

// The pool of 12 names and wishes for generated default lanterns.
const POOL = [
  { name: 'Sleepy Otter', wish: "I wish for one whole weekend with no alarms. Just one. I'm begging." },
  { name: 'Mei, 34', wish: 'May my little bakery finally open in spring. The oven is ready, and so am I.' },
  { name: 'Lost Mitten', wish: 'I wish whoever finds my blue mitten gives it a warm home.' },
  { name: 'Brave Tadpole', wish: 'I wish I could tell her how I feel before graduation.' },
  { name: 'Grandpa Arman', wish: 'Let the apricot tree bloom again. My wife planted it in 1979.' },
  { name: 'Caffeinated Moth', wish: 'Please let my code work on the first try. Once. In my whole life.' },
  { name: 'Small Comet', wish: "I wish my dad's flight home is on time this year." },
  { name: 'Anonymous', wish: 'I want to forgive myself for last year. Slowly is okay.' },
  { name: 'Polite Goose', wish: "I wish my neighbour's rooster would sleep in. Just on Sundays." },
  { name: 'Nana Rose', wish: 'Healthy babies, full bellies, and a phone call from my son.' },
  { name: 'Wandering Dumpling', wish: 'I wish to see the northern lights before I turn 30.' },
  { name: 'Hopeful Lantern-Maker', wish: 'May everyone who reads this feel a little less alone tonight.' },
];

const ADJECTIVES = ['Hopeful', 'Sleepy', 'Brave', 'Tiny', 'Wandering', 'Gentle', 'Curious', 'Lucky', 'Quiet', 'Dreamy', 'Clumsy', 'Starry'];
const CREATURES = ['Seagull', 'Otter', 'Tadpole', 'Moth', 'Sparrow', 'Koi', 'Hedgehog', 'Firefly', 'Crane', 'Rabbit', 'Owl', 'Turtle'];

/* =====================================================================
   3. SMALL HELPERS
   ===================================================================== */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
const nowS = () => performance.now() / 1000;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const charCount = (s) => Array.from(s).length;          // emoji count as 1
const charCut = (s, n) => Array.from(s).slice(0, n).join('');
const makeId = (prefix) => prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixRgb(c1, c2, t) {
  return [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)];
}
function rgba(c, a) {
  return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')';
}
const WHITE_WARM = [255, 240, 205];
const DARK = [40, 14, 8];

// Note name such as "G5" to frequency in Hz.
function noteFreq(name) {
  const steps = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const letter = name[0];
  const octave = parseInt(name.slice(1), 10);
  return 440 * Math.pow(2, (steps[letter] + (octave - 4) * 12) / 12);
}

/* =====================================================================
   4. SAVING AND LOADING (localStorage on this laptop only; nobody logs in)
   ===================================================================== */
const KEYS = {
  sky: 'atl.sky',
  time: 'atl.timeOnSite',
  muted: 'atl.muted',
  version: 'atl.version',
  broken: 'atl.sky.broken',
};

let storageOK = true;   // false when the browser blocks storage
let sky = [];           // every lantern record (saved fields only)
let timeOnSite = 0;     // total seconds on the site, saved
let muted = false;

function makeLantern(fields) {
  return Object.assign({
    id: '', kind: 'visitor', name: '', nameIsRandom: false, wish: '',
    shape: 1, colour: 1, pattern: 1, charm: 1, light: 1, flicker: 1, chime: 1,
    x: 50, height: 30, isStar: false, warmCount: 0,
    holdSeconds: null, visit: null, poolNumber: null,
    createdAt: new Date().toISOString(),
  }, fields);
}

function fixedSky() {
  return FIXED_LANTERNS.map((f) => makeLantern(Object.assign({}, f, { createdAt: '2026-01-01T00:00:00.000Z' })));
}

function storageWorks() {
  try {
    localStorage.setItem('atl.test', '1');
    localStorage.removeItem('atl.test');
    return true;
  } catch (e) {
    return false;
  }
}

function validSky(list) {
  return Array.isArray(list) && list.every((l) =>
    l && typeof l.id === 'string' && typeof l.wish === 'string' &&
    typeof l.height === 'number' && typeof l.x === 'number');
}

// Returns 'ok', 'new', 'broken' or 'nostorage'.
function loadEverything() {
  storageOK = storageWorks();
  if (!storageOK) {
    sky = fixedSky();
    return 'nostorage';
  }
  let result = 'ok';
  const raw = localStorage.getItem(KEYS.sky);
  if (raw === null) {
    sky = fixedSky();
    result = 'new';
  } else {
    try {
      const list = JSON.parse(raw);
      if (!validSky(list)) throw new Error('bad sky');
      sky = list.map((l) => makeLantern(l));
    } catch (e) {
      try { localStorage.setItem(KEYS.broken, raw); } catch (e2) { /* nothing more to do */ }
      sky = fixedSky();
      result = 'broken';
    }
  }
  timeOnSite = parseInt(localStorage.getItem(KEYS.time) || '0', 10) || 0;
  muted = localStorage.getItem(KEYS.muted) === 'true';
  try { localStorage.setItem(KEYS.version, '1'); } catch (e) { /* ignore */ }
  if (result !== 'ok') saveSky();
  return result;
}

function saveSky() {
  if (!storageOK) return false;
  try {
    localStorage.setItem(KEYS.sky, JSON.stringify(sky));
    return true;
  } catch (e) {
    return false;   // storage is full
  }
}

function saveTime() {
  if (!storageOK) return;
  try { localStorage.setItem(KEYS.time, String(timeOnSite)); } catch (e) { /* ignore */ }
}

function saveMuted() {
  if (!storageOK) return;
  try { localStorage.setItem(KEYS.muted, String(muted)); } catch (e) { /* ignore */ }
}

// Another tab saved the sky: reload it so neither tab overwrites the other.
window.addEventListener('storage', (e) => {
  if (e.key !== KEYS.sky || e.newValue === null) return;
  try {
    const list = JSON.parse(e.newValue);
    if (validSky(list)) sky = list.map((l) => makeLantern(l));
  } catch (err) { /* keep what we have */ }
});

/* =====================================================================
   5. SHARED STATE (kept only while the page is open)
   ===================================================================== */
const S = {
  screen: 'welcome',        // welcome | customize | charging | sky
  screenAt: 0,              // when the current screen started (s)
  visit: '',                // new random code every time Welcome shows
  draft: null,              // the unfinished lantern of this visit

  // Welcome
  buttonShown: false,
  par: { x: 0, y: 0 },      // springy cursor offset for parallax, about -1 to 1 each way
  parV: { x: 0, y: 0 },     // how fast that offset is moving
  shootings: [],            // shooting stars in flight (1 to 3 at once)
  sparks: [],               // little bits they shed
  nextShooting: 0,
  lucky: null,              // start time of the lucky phrase

  // Customize and charging
  previewAt: 0,
  shapeFrom: null, shapeAt: -10,   // outline the preview morphs from (see outlineOf)
  colourFrom: 1, colourAt: -10,
  lightFrom: 1, lightAt: -10,
  chargeFrom: null,         // { y, s } of the preview when Release was pressed
  charmAt: -10,
  chargeAt: 0,              // when Charging started (for the move to centre)
  charge: 0,                // 0 to 100
  extra: 0,                 // s held after full
  holdTime: 0,              // s covered or held during this charge
  wasHolding: false,
  tickTimer: 0,
  mouseHold: false,

  // Sky
  view: 0,                  // px scrolled up from the bottom of the sky
  follow: null,             // lantern id the view is following
  glide: null,              // { from, to, t0, dur } for height-bar clicks
  openId: null,             // lantern whose pop-up is open
  lock: null,               // 'charge' | 'warm' | 'rise' | null
  rising: [],               // lanterns animating to a new height
  inSky: null,              // { id, until } for "Your wish is in the sky."
  skyHintDone: false,       // has this visitor clicked or scrolled on the Sky screen yet?
  smokes: [],               // the smoke behind the pop-up, and any still evaporating
  popRect: null,            // where the pop-up is on screen
  popAt: 0,                 // when the pop-up was last opened or used, for its 5 s life
  popHover: false,          // the cursor is resting on the pop-up
  intent: 0,                // charm filter: 0 shows every wish, 1 to 4 lights only that charm's

  // Fish and clouds
  lastInput: 0,
  schools: [],             // schools of golden fish, including the fading wakes of ones that have gone
  nextFish: 0,
  lastFishDir: -1,
  clouds: [],              // the clouds always drifting across the sky
  cloudsAt: 0,             // when they last moved

  starBoost: -10,           // when the stars last brightened (nudge)
  thanks: null,             // { l1, until } after a warming
};

// Runtime values per lantern (not saved): sway, glow, animated height.
const rt = new Map();
function rtOf(l) {
  let r = rt.get(l.id);
  if (!r) {
    r = {
      phase: Math.random() * Math.PI * 2,
      speed: rand(0.55, 0.95),
      swing: 1,
      dispH: l.height,
      glow: 0,
      alpha: 1,
      starT: l.isStar ? 1 : 0,
      scaleMul: 1,
      lit: 1,               // 1 when the charm filter shows it, eases to 0 when filtered out
    };
    rt.set(l.id, r);
  }
  return r;
}

const byId = (id) => sky.find((l) => l.id === id);
const isOwn = (l) => l.kind === 'visitor' && l.visit === S.visit;
const isWarmable = (l) => !isOwn(l) && !l.isStar;
const defaultsCount = () => sky.filter((l) => l.kind !== 'visitor').length;

/* =====================================================================
   6. HTML HELPERS: notices, hint line, nudge, sidebar, menu, pop-up
   ===================================================================== */
const $ = (id) => document.getElementById(id);

// --- Notices (top-right cards) ---
const notices = new Map();
function notice(key, text, seconds) {
  if (seconds === undefined) seconds = SETTINGS.noticeShow;
  closeNotice(key, true);
  const el = document.createElement('div');
  el.className = 'notice';
  el.textContent = text;
  el.addEventListener('click', () => closeNotice(key));
  $('notices').appendChild(el);
  const entry = { el, timer: null };
  if (seconds) entry.timer = setTimeout(() => closeNotice(key), seconds * 1000);
  notices.set(key, entry);
}
function closeNotice(key, instant) {
  const n = notices.get(key);
  if (!n) return;
  notices.delete(key);
  clearTimeout(n.timer);
  if (instant) { n.el.remove(); return; }
  n.el.classList.add('out');
  setTimeout(() => n.el.remove(), 300);
}

// --- Hint line (top of the screen) ---
let hintNow = { l1: '', l2: '' };
let hintTimer = null;
function setHint(l1, l2) {
  l2 = l2 || '';
  if (hintNow.l1 === l1 && hintNow.l2 === l2) return;
  hintNow = { l1, l2 };
  const el = $('hint');
  el.classList.add('fade');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => {
    el.querySelector('.l1').textContent = hintNow.l1;
    el.querySelector('.l2').textContent = hintNow.l2;
    if (hintNow.l1) el.classList.remove('fade');
  }, 220);
}

// --- Nudge line (gentle message when a sensor is used at the wrong time) ---
let lastNudge = -99;
function nudge(text) {
  const t = nowS();
  if (t - lastNudge < SETTINGS.nudgeGap) return;
  lastNudge = t;
  const el = $('nudge');
  el.textContent = text;
  el.classList.toggle('sky', S.screen === 'sky');
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), SETTINGS.nudgeShow * 1000);
  S.starBoost = t;
  board.send('NUDGE');
}

// --- Sidebar ---
let sidebarKey = '';
function updateSidebar() {
  const key = S.screen + '|' + S.lock + '|' + board.status + '|' + muted;
  if (key === sidebarKey) return;
  sidebarKey = key;
  const lockText = S.lock === 'charge' ? 'Finish your lantern first'
    : S.lock === 'warm' ? 'Finish warming first'
    : S.lock === 'rise' ? 'One moment…' : null;
  [['navHome', 'welcome'], ['navWish', 'customize'], ['navSky', 'sky']].forEach(([id, scr]) => {
    const b = $(id);
    b.classList.toggle('locked', !!lockText);
    b.classList.toggle('current', S.screen === scr || (scr === 'customize' && S.screen === 'charging'));
    b.querySelector('.tip').textContent = lockText || b.dataset.label;
  });
  $('makeWish').classList.toggle('locked', S.lock === 'warm' || S.lock === 'rise');

  const plug = $('navPlug');
  ['connected', 'reconnecting', 'unsupported'].forEach((c) => plug.classList.toggle(c, board.status === c));
  plug.querySelector('.tip').textContent = {
    none: 'Connect the lantern board',
    connecting: 'Connect the lantern board',
    connected: 'Lantern board connected',
    reconnecting: 'Reconnecting…',
    unsupported: "This browser can't reach the board",
  }[board.status];

  const snd = $('navSound');
  snd.classList.toggle('muted', muted);
  snd.querySelector('.tip').textContent = muted ? 'Sound off' : 'Sound on';
}

// --- Picture buttons (shape, pattern and charm in the menu; the charm filter on Sky) ---
// Each holds a small canvas painted with the same drawing code as the lanterns.
function thumbButton(parentId, label, size, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'thumb';
  b.title = label;
  b.dataset.size = String(size);
  b.setAttribute('aria-label', label);
  b.setAttribute('aria-pressed', 'false');
  b.appendChild(document.createElement('canvas'));
  b.addEventListener('click', onClick);
  $(parentId).appendChild(b);
  return b;
}

// A cleared canvas context for a picture button, scaled so it is always 40 units across.
function thumbCtx(b) {
  const c = b.querySelector('canvas');
  const size = Number(b.dataset.size);
  const pd = Math.max(1, window.devicePixelRatio || 1);
  const px = Math.round(size * pd);
  if (c.width !== px) { c.width = px; c.height = px; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, px, px);
  const k = (size * pd) / 40;
  g.setTransform(k, 0, 0, k, 0, 0);
  return g;
}

function paintShapeThumb(b, shape, sel) {
  const g = thumbCtx(b);
  const s = 23;
  const bd = BODY[shape];
  g.translate(20, 20 + ((bd.top - bd.bot) * s) / 2);
  g.fillStyle = sel ? '#FFE2B0' : 'rgba(246,235,217,0.6)';
  bodyPath(g, shape, s);
  g.fill();
  const cw = capOf(shape) * s;
  g.fillRect(-cw / 2, -bd.top * s - 0.11 * s, cw, 0.08 * s);
  g.fillRect(-cw * 0.42, bd.bot * s + 0.03 * s, cw * 0.84, 0.07 * s);
}

// Patterns are shown on the chosen colour, moved so the interesting part sits in the tile.
const PATTERN_THUMB_DY = [0, 0, 3, 0, -10, 0, -4, 0, -8];
function paintPatternThumb(b, pattern, colour) {
  const g = thumbCtx(b);
  const rgb = hexToRgb(COLOURS[colour - 1].hex);
  g.beginPath();
  roundRectPath(g, 4, 4, 32, 32, 8);
  g.clip();
  const grad = g.createRadialGradient(20, 23, 2, 20, 20, 26);
  grad.addColorStop(0, rgba(mixRgb(rgb, WHITE_WARM, 0.5), 1));
  grad.addColorStop(1, rgba(mixRgb(rgb, DARK, 0.3), 1));
  g.fillStyle = grad;
  g.fillRect(0, 0, 40, 40);
  g.translate(20, 20 + PATTERN_THUMB_DY[pattern]);
  drawGinkgo(g, 48, rgb, pattern === 1 ? 2.6 : 1);   // Plain's tile shows its ginkgo clearly enough to read
  drawPattern(g, pattern, 40, rgb);
}

// The middle of each charm below its string (in lantern sizes), so its picture sits centred.
const CHARM_MID = [0, 0.315, 0.3, 0.3, 0.275, 0.28];

// Small flame icons for the two kinds of flicker.
const FLAME = 'M12 3.5c2.6 3.4 5 5.9 5 9.4a5 5 0 0 1-10 0c0-3.5 2.4-6 5-9.4z';
const FLICKER_ICONS = [
  '<svg viewBox="0 0 24 24"><path d="' + FLAME + '"/><path d="M12 12.5c1 1.2 1.7 2 1.7 3a1.7 1.7 0 0 1-3.4 0c0-1 .7-1.8 1.7-3z"/></svg>',
  '<svg viewBox="0 0 24 24"><g transform="translate(12 12) scale(.68) translate(-12 -12)"><path d="' + FLAME + '"/></g><path d="M5.2 7.5a8 8 0 0 0 0 10M18.8 7.5a8 8 0 0 1 0 10M2.6 5.5a11 11 0 0 0 0 14M21.4 5.5a11 11 0 0 1 0 14"/></svg>',
];

function lightLine(d) {
  return LIGHTS[d.light - 1].name + ' · ' + FLICKERS[d.flicker - 1].toLowerCase();
}
function paintCharmThumb(b, charm) {
  const g = thumbCtx(b);
  const s = 88;
  g.translate(20, 20 - CHARM_MID[charm] * s);
  drawCharmItself(g, charm, s);
}

// Mark the chosen button in a row (n counts from 1).
function markChosen(parentId, n) {
  $(parentId).querySelectorAll('button').forEach((b, i) => {
    b.classList.toggle('sel', i + 1 === n);
    b.setAttribute('aria-pressed', String(i + 1 === n));
  });
}

// --- Customization menu ---
const painted = { shape: 0, colour: 0 };   // what the shape and pattern pictures last showed

// Phones can't reach the board (Web Serial is for computers), so they get touch wording.
function noBoardText() {
  return coarseMQ.matches
    ? 'The lantern board connects to a computer. Here, press and hold the lanterns with your finger.'
    : "This browser can't reach the lantern board. Open the site in Chrome or Edge, or use your mouse.";
}

// On phones the option panels share one sheet; these tabs choose which option it shows.
function setMenuTab(name) {
  document.querySelectorAll('.menu-tab').forEach((b) => {
    const on = b.dataset.tab === name;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('#menu .field[data-tab]').forEach((f) => f.classList.toggle('on', f.dataset.tab === name));
}

function buildMenu() {
  document.querySelectorAll('.menu-tab').forEach((b) => b.addEventListener('click', () => setMenuTab(b.dataset.tab)));
  setMenuTab('shape');
  SHAPES.forEach((name, i) => thumbButton('shapes', name, 52, () => setDraft('shape', i + 1)));
  COLOURS.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch';
    b.style.background = c.hex;
    b.title = c.name;
    b.setAttribute('aria-label', c.name);
    b.addEventListener('click', () => setDraft('colour', i + 1));
    $('colours').appendChild(b);
  });
  PATTERNS.forEach((p, i) => thumbButton('patterns', p, 52, () => setDraft('pattern', i + 1)));
  CHARMS.forEach((_, i) => {
    paintCharmThumb(thumbButton('charms', charmLine(i + 1), 52, () => setDraft('charm', i + 1)), i + 1);
  });
  // Light: glowing swatches in each light colour, then the two kinds of flicker.
  LIGHTS.forEach((L, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch light';
    b.style.setProperty('--glow', 'rgb(' + L.rgb.join(',') + ')');
    b.style.setProperty('--core', 'rgb(' + L.core.join(',') + ')');
    b.title = L.name;
    b.setAttribute('aria-label', L.name + ' light');
    b.addEventListener('click', () => setDraft('light', i + 1));
    $('lights').appendChild(b);
  });
  FLICKERS.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'thumb flicker';
    b.title = f;
    b.setAttribute('aria-label', f + ' flicker');
    b.innerHTML = FLICKER_ICONS[i];
    b.addEventListener('click', () => setDraft('flicker', i + 1));
    $('flickers').appendChild(b);
  });
  $('wish').addEventListener('input', onWishInput);
  $('wish').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); tryRelease(); }
  });
  $('signed').addEventListener('input', onSignedInput);
  $('release').addEventListener('click', tryRelease);
}

function newDraft() {
  return { wish: '', name: '', shape: 1, colour: 1, pattern: 1, charm: 1, light: 1, flicker: 1 };
}

function setDraft(key, value) {
  const d = S.draft;
  if (!d || d[key] === value) return;
  if (key === 'shape') {
    // Start from wherever the outline is now, so quick clicks bend smoothly too.
    const t = nowS();
    S.shapeFrom = previewOutline(t) || outlineOf(d.shape);
    S.shapeAt = t;
  }
  if (key === 'colour') { S.colourFrom = d.colour; S.colourAt = nowS(); }
  if (key === 'light') { S.lightFrom = d.light; S.lightAt = nowS(); }
  if (key === 'charm') S.charmAt = nowS();
  d[key] = value;
  syncMenu();
}

const wishValid = () => !!S.draft && S.draft.wish.trim().length > 0;

function syncMenu() {
  const d = S.draft;
  if (!d) return;
  if ($('wish').value !== d.wish) $('wish').value = d.wish;
  if ($('signed').value !== d.name) $('signed').value = d.name;
  if (painted.shape !== d.shape) {
    $('shapes').querySelectorAll('.thumb').forEach((b, i) => paintShapeThumb(b, i + 1, i + 1 === d.shape));
    painted.shape = d.shape;
  }
  if (painted.colour !== d.colour) {
    $('patterns').querySelectorAll('.thumb').forEach((b, i) => paintPatternThumb(b, i + 1, d.colour));
    painted.colour = d.colour;
  }
  markChosen('shapes', d.shape);
  markChosen('colours', d.colour);
  markChosen('patterns', d.pattern);
  markChosen('charms', d.charm);
  markChosen('lights', d.light);
  markChosen('flickers', d.flicker);
  $('lights').classList.toggle('breathing', d.flicker === 2);   // the swatches show the flicker too
  $('shapePick').textContent = SHAPES[d.shape - 1];
  $('colourPick').textContent = COLOURS[d.colour - 1].name;
  $('lightPick').textContent = lightLine(d);
  $('patternPick').textContent = PATTERNS[d.pattern - 1];
  $('charmPick').textContent = charmLine(d.charm);
  const n = charCount(d.wish);
  const count = $('wishCount');
  count.textContent = n + ' / ' + SETTINGS.wishMax;
  count.classList.toggle('full', n >= SETTINGS.wishMax);
  $('release').setAttribute('aria-disabled', wishValid() ? 'false' : 'true');
}

let lastWishLen = 0;
function onWishInput(e) {
  let v = e.target.value;
  const n = charCount(v);
  if (n > SETTINGS.wishMax) {
    const pasted = e.inputType === 'insertFromPaste' || n - lastWishLen > 1;
    v = charCut(v, SETTINGS.wishMax);
    e.target.value = v;
    if (pasted) fieldMsg('Wishes fit in 80 characters.');
  }
  lastWishLen = charCount(v);
  if (S.draft) S.draft.wish = v;
  syncMenu();
}

function onSignedInput(e) {
  let v = e.target.value;
  if (charCount(v) > SETTINGS.nameMax) {
    v = charCut(v, SETTINGS.nameMax);
    e.target.value = v;
  }
  if (S.draft) S.draft.name = v;
}

let fieldMsgTimer = null;
function fieldMsg(text) {
  $('wishMsg').textContent = text;
  clearTimeout(fieldMsgTimer);
  fieldMsgTimer = setTimeout(() => { $('wishMsg').textContent = ''; }, SETTINGS.nudgeShow * 1000);
}

// --- Smoke pop-up ---
function warmText(n) {
  if (n === 0) return 'Not warmed yet.';
  if (n === 1) return 'Warmed by 1 pair of hands';
  return 'Warmed by ' + n + ' pairs of hands';
}

function fillPopup(l) {
  const el = $('popup');
  el.querySelector('.p-name').textContent = l.name;
  el.querySelector('.p-charm').textContent = charmLine(l.charm);
  el.querySelector('.p-wish').textContent = '“' + l.wish + '”';
  el.querySelector('.p-warm').textContent = warmText(l.warmCount);
  el.classList.toggle('star', l.isStar);
  el.classList.toggle('own', isOwn(l));
}

function showPopup(l) {
  const el = $('popup');
  fillPopup(l);
  el.classList.remove('leaving', 'live', 'open');
  void el.offsetWidth;   // restart the words' fade-in
  el.classList.add('open');
  // Any smoke still hanging evaporates, and new smoke gathers from this lantern
  leaveSmoke(nowS());
  S.smokes.push({ id: l.id, born: nowS(), leaveAt: null, puffs: null, cx: 0, cy: 0 });
  S.popAt = nowS();
}

function hidePopup() {
  const el = $('popup');
  leaveSmoke(nowS());
  if (!el.classList.contains('open')) return;
  el.classList.add('leaving');
  el.classList.remove('open', 'live');
  setTimeout(() => el.classList.remove('leaving'), 700);
}

/* --- The smoke behind the pop-up ---
   About 40 soft puffs drift up from the lantern, curling as they go, and gather into a cloud
   behind the words in about a second. While it hangs there it drifts gently. When it
   evaporates, the puffs rise, spread, swell and thin away. Darker puffs sit behind the words
   so they stay readable. */
const smokeSprites = {};
function smokeSprite(kind) {
  if (smokeSprites[kind]) return smokeSprites[kind];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const col = kind === 'dark' ? '14,16,42' : '214,210,238';
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(' + col + ',1)');
  grad.addColorStop(0.45, 'rgba(' + col + ',0.55)');
  grad.addColorStop(1, 'rgba(' + col + ',0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  smokeSprites[kind] = c;
  return c;
}

function leaveSmoke(t) {
  for (const sm of S.smokes) if (!sm.leaveAt) sm.leaveAt = t;
}

// Shape the cloud once the pop-up's place on screen is known. Offsets are from its centre.
function buildSmoke(sm, rect) {
  const l = byId(sm.id);
  const r = l ? rtOf(l) : null;
  const lx = (r && r.sx !== undefined ? r.sx : rect.cx) - rect.cx;   // the lantern, from the pop-up's centre
  const ly = (r && r.sy !== undefined ? r.sy : rect.cy) - rect.cy;
  sm.puffs = [];
  const puff = (dark) => {
    const ang = rand(0, PI2);
    const k = Math.sqrt(Math.random()) * (dark ? 0.5 : 0.95);
    const tx = Math.cos(ang) * k * rect.w * 0.5;
    const ty = Math.sin(ang) * k * rect.h * 0.5;
    sm.puffs.push({
      dark, tx, ty,
      sx: lx + rand(-18, 18), sy: ly + rand(-6, 30),               // starts at the lantern
      r0: rand(8, 18), r: (dark ? rand(0.3, 0.42) : rand(0.16, 0.3)) * rect.w,
      a: dark ? rand(0.32, 0.45) : rand(0.1, 0.2),
      delay: rand(0, 0.35), curl: rand(20, 55), ph: rand(0, PI2),
      rise: rand(40, 110), spread: Math.sign(tx || 1) * rand(10, 45),
    });
  };
  for (let i = 0; i < 8; i++) puff(true);     // drawn first, under the light wisps
  for (let i = 0; i < 32; i++) puff(false);
}

function drawSmoke(ctx, t) {
  const rect = S.popRect;
  S.smokes = S.smokes.filter((sm) => !sm.leaveAt || t - sm.leaveAt < SETTINGS.smokeFade);
  if (!rect) return;
  ctx.save();
  for (const sm of S.smokes) {
    if (!sm.puffs) buildSmoke(sm, rect);
    if (!sm.leaveAt) { sm.cx = rect.cx; sm.cy = rect.cy; }      // follow the pop-up while it is open
    const leave = sm.leaveAt ? clamp((t - sm.leaveAt) / SETTINGS.smokeFade, 0, 1) : 0;
    const e = easeOut(leave);
    for (const p of sm.puffs) {
      const age = t - sm.born - p.delay;
      if (age <= 0) continue;
      const g = easeOut(clamp(age / SETTINGS.smokeGather, 0, 1));
      const swirl = (1 - g) * p.curl;                         // the curl unwinds as it arrives
      let x = mix(p.sx, p.tx, g) + Math.cos(p.ph + age * 2.2) * swirl + Math.sin(t * 0.6 + p.ph) * 6;
      let y = mix(p.sy, p.ty, g) + Math.sin(p.ph + age * 2.2) * swirl + Math.cos(t * 0.5 + p.ph * 1.3) * 4;
      let r = mix(p.r0, p.r, g);
      let a = p.a * clamp(age / 0.35, 0, 1);
      if (leave > 0) {
        x += e * p.spread;
        y -= e * p.rise;
        r *= 1 + 0.7 * e;
        a *= 1 - leave;
      }
      if (a <= 0.003) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(smokeSprite(p.dark ? 'dark' : 'light'), sm.cx + x - r, sm.cy + y - r, 2 * r, 2 * r);
    }
  }
  ctx.restore();
}

// The pop-up evaporates on its own popupLife seconds after the visitor last did something with it.
// The countdown waits while they are warming the lantern, holding it, the sensor is starting to
// warm, or the cursor rests on the pop-up.
function updatePopupLife(t) {
  if (!S.openId) return;
  const sensorWarming = sensors.tempUsable() && warm.start !== null && sensors.temp >= warm.start + 0.1;
  if (warm.active || warm.mouseDown || S.popHover || sensorWarming) S.popAt = t;
  else if (t - S.popAt >= SETTINGS.popupLife) closePopup();
}

function setPopupLive(gain) {
  const el = $('popup');
  if (gain === null) { el.classList.remove('live'); return; }
  el.classList.add('live');
  el.querySelector('.p-live').textContent = 'Warmth: +' + gain.toFixed(1) + ' °C';
}

// --- Charm filter on the Sky screen: light up only the wishes of one kind ---
function buildIntents() {
  CHARMS.forEach((c, i) => {
    const label = 'Wishes for ' + c.intent + ' (' + c.name + ')';
    paintCharmThumb(thumbButton('intentBtns', label, 36, () => setIntent(i + 1)), i + 1);
  });
  syncIntents();
}

// Clicking the chosen charm again shows every wish.
function setIntent(n) {
  S.intent = S.intent === n ? 0 : n;
  markInput();
  syncIntents();
  if (S.intent) glideToIntent();
}

// If no wish of the chosen kind is on screen, glide to the nearest one (not while warming or with a pop-up open).
function glideToIntent() {
  if (S.lock || S.openId) return;
  const H = window.innerHeight;
  const heightOf = (l) => (l.isStar ? starH(l) : rtOf(l).dispH);
  const matches = sky.filter((l) => l.charm === S.intent && !rtOf(l).removeAt);
  if (!matches.length) return;
  if (matches.some((l) => { const y = hToScreenY(heightOf(l)); return y > H * 0.08 && y < H * 0.82; })) return;
  const mid = screenYToH(H * 0.42);
  const near = matches.reduce((a, b) => (Math.abs(heightOf(b) - mid) < Math.abs(heightOf(a) - mid) ? b : a));
  S.follow = null;
  S.glide = { from: S.view, to: viewFor(heightOf(near)), t0: nowS(), dur: SETTINGS.barGlide };
}

function syncIntents() {
  markChosen('intentBtns', S.intent);
  let text = 'every wish';
  if (S.intent) {
    const intent = CHARMS[S.intent - 1].intent;
    text = sky.some((l) => l.charm === S.intent) ? 'wishes for ' + intent : 'no wishes for ' + intent + ' yet';
  }
  $('intentPick').textContent = text;
}

function positionPopup(sx, sy, size) {
  const el = $('popup');
  const W = window.innerWidth;
  const H = window.innerHeight;
  const w = el.offsetWidth || 320;
  const h = el.offsetHeight || 180;
  let left;
  let top;
  if (W - SIDE >= w + size * 1.8 + 60) {
    // Beside the lantern: on its right if there is room, otherwise on its left
    left = sx + size * 0.9 + 12;
    if (left + w > W - 20) left = sx - size * 0.9 - w - 12;
    top = sy - h / 2;
  } else {
    // A narrow phone: centred across the screen, above the lantern if it fits, otherwise below
    left = (W - w) / 2;
    top = sy - size * 1.1 - h - 8 >= 60 ? sy - size * 1.1 - h - 8 : sy + size * 1.5 + 8;
  }
  left = clamp(left, SIDE + 12, W - w - 10);
  top = clamp(top, 60, H - BAR - h - 16);
  el.style.left = left + 'px';
  el.style.top = top + 'px';
  S.popRect = { cx: left + w / 2, cy: top + h / 2, w, h };   // where the smoke gathers
}

/* =====================================================================
   7. SOUND (Web Audio: ambient music always, bells only without the board)
   ===================================================================== */
const audio = { ctx: null, master: null, ambientBus: null, bellBus: null, started: false, nextPad: 0 };
const PAD_NOTES = ['C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4'];

// Browsers only allow sound after the visitor's first click.
function startAudio() {
  if (audio.started) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const c = new AC();
  audio.ctx = c;
  audio.master = c.createGain();
  audio.master.gain.value = 0;
  audio.master.connect(c.destination);
  audio.ambientBus = c.createGain();
  audio.ambientBus.gain.value = SETTINGS.ambientVolume;
  audio.ambientBus.connect(audio.master);
  audio.bellBus = c.createGain();
  audio.bellBus.gain.value = SETTINGS.bellVolume;
  audio.bellBus.connect(audio.master);
  // Chimes get their own path with a soft, darkening echo, so they linger calmly
  audio.chimeBus = c.createGain();
  audio.chimeBus.gain.value = SETTINGS.bellVolume;
  audio.chimeBus.connect(audio.master);
  const echo = c.createDelay(2);
  echo.delayTime.value = 0.6;
  const echoTone = c.createBiquadFilter();
  echoTone.type = 'lowpass';
  echoTone.frequency.value = 1500;
  const feedback = c.createGain();
  feedback.gain.value = 0.38;
  const wet = c.createGain();
  wet.gain.value = SETTINGS.chimeEcho;
  audio.chimeBus.connect(echo);
  echo.connect(echoTone).connect(feedback).connect(echo);
  echoTone.connect(wet).connect(audio.master);
  startWind();
  audio.started = true;
  audio.nextPad = c.currentTime + 1;
  if (!muted) {
    audio.master.gain.setValueAtTime(0, c.currentTime);
    audio.master.gain.linearRampToValueAtTime(1, c.currentTime + 2);
  }
}

// Soft wind: looping brown noise through a slowly wandering band-pass filter.
function startWind() {
  const c = audio.ctx;
  const len = c.sampleRate * 3;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 420;
  band.Q.value = 0.7;
  const level = c.createGain();
  level.gain.value = 0.35;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoDepth = c.createGain();
  lfoDepth.gain.value = 0.2;
  lfo.connect(lfoDepth).connect(level.gain);
  const lfo2 = c.createOscillator();
  lfo2.frequency.value = 0.043;
  const lfo2Depth = c.createGain();
  lfo2Depth.gain.value = 180;
  lfo2.connect(lfo2Depth).connect(band.frequency);
  src.connect(band).connect(level).connect(audio.ambientBus);
  src.start();
  lfo.start();
  lfo2.start();
}

// Slow pad: one pentatonic note every 4 to 8 s, 3 s swell, 6 s fade.
function playPad() {
  const c = audio.ctx;
  const t = c.currentTime;
  const f = noteFreq(pickOne(PAD_NOTES));
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.12, t + 3);
  g.gain.linearRampToValueAtTime(0, t + 9);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  [0, 5].forEach((det) => {
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.detune.value = det;
    o.connect(lp);
    o.start(t);
    o.stop(t + 9.3);
  });
  lp.connect(g).connect(audio.ambientBus);
}

function updateAudio() {
  if (!audio.started) return;
  if (audio.ctx.currentTime >= audio.nextPad) {
    playPad();
    audio.nextPad = audio.ctx.currentTime + rand(4, 8);
  }
}

// A soft bell: a sine with a quiet overtone and a gentle fade.
function bell(freq, when, dur, vol) {
  const c = audio.ctx;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.value = freq;
  const o2 = c.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = freq * 2.01;
  const g2 = c.createGain();
  g2.gain.value = 0.25;
  o.connect(g);
  o2.connect(g2).connect(g);
  g.connect(audio.bellBus);
  o.start(when);
  o2.start(when);
  o.stop(when + dur + 0.05);
  o2.stop(when + dur + 0.05);
}

// A lullaby chime note: a pure tone with a faint octave, a slow soft start, a tiny lazy slide
// up into its pitch like a sung note, a faint waver, and a long ring.
function chimeBell(out, freq, when, dur, vol) {
  const c = audio.ctx;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(vol, when + 0.09);
  g.gain.exponentialRampToValueAtTime(vol * 0.5, when + 0.9);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  const waver = c.createOscillator();      // a slow, faint vibrato
  waver.frequency.value = 4.2;
  const waverDepth = c.createGain();
  waverDepth.gain.setValueAtTime(0, when);
  waverDepth.gain.linearRampToValueAtTime(4, when + 0.8);   // cents
  waver.connect(waverDepth);
  [[1, 1], [2, 0.1], [3, 0.035]].forEach(([mult, level]) => {
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    o.detune.setValueAtTime(-18, when);                     // slide up into the note
    o.detune.exponentialRampToValueAtTime(-0.5, when + 0.14);
    waverDepth.connect(o.detune);
    const og = c.createGain();
    og.gain.value = level;
    o.connect(og).connect(g);
    o.start(when);
    o.stop(when + dur + 0.05);
  });
  waver.start(when);
  waver.stop(when + dur + 0.05);
  g.connect(out);
}

// A lantern's chime, played like a lullaby: unhurried notes that overlap into a melody, each
// gap dragging a little longer than the last, over a soft low note that swells underneath,
// with a dreamy echo after. A new chime gently fades out one that is still playing.
function playLocalChime(n, t) {
  const c = audio.ctx;
  if (audio.chimeVoice) {
    const old = audio.chimeVoice.gain;
    old.cancelScheduledValues(t);
    old.setValueAtTime(old.value, t);
    old.linearRampToValueAtTime(0, t + 0.5);
  }
  const voice = c.createGain();
  voice.connect(audio.chimeBus);
  audio.chimeVoice = voice;

  const notes = CHIMES[n].notes;
  const lastRing = SETTINGS.chimeRing * 1.7;
  let when = t;
  notes.forEach((name, i) => {
    const last = i === notes.length - 1;
    chimeBell(voice, noteFreq(name), when, last ? lastRing : SETTINGS.chimeRing, last ? 0.28 : 0.24);
    when += SETTINGS.chimeStep * (1 + SETTINGS.chimeDrag * i);
  });
  // The low note: the chime's last note two octaves down, as a warm pad
  const total = when - t + lastRing;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.07, t + 1.2);
  g.gain.linearRampToValueAtTime(0, t + total);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 700;
  const o = c.createOscillator();
  o.type = 'triangle';
  o.frequency.value = noteFreq(notes[notes.length - 1]) / 4;
  o.connect(lp).connect(g).connect(voice);
  o.start(t);
  o.stop(t + total + 0.1);
}

// Action sounds on the laptop: only when no board is connected.
function localSound(kind, arg) {
  if (!audio.started || board.live()) return;
  const t = audio.ctx.currentTime + 0.01;
  if (kind === 'tick') bell(2000, t, 0.03, 0.12);
  else if (kind === 'ding') bell(noteFreq('G6'), t, 1.2, 0.5);
  else if (kind === 'early') {
    bell(noteFreq('E5'), t, 0.5, 0.4);
    bell(noteFreq('A4'), t + 0.18, 0.7, 0.4);
  } else if (kind === 'chime') {
    playLocalChime(arg, t);
  } else if (kind === 'heart') {
    bell(noteFreq('C4'), t, 0.25, 0.35);
    bell(noteFreq('C4'), t + 0.18, 0.25, 0.3);
  }
}

function toggleMute() {
  muted = !muted;
  saveMuted();
  if (audio.started) {
    const g = audio.master.gain;
    const t = audio.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(muted ? 0 : 1, t + 0.5);
  }
  sidebarKey = '';
}

/* =====================================================================
   8. THE BOARD (Web Serial over USB, 115200 baud, one message per line)
   ===================================================================== */
const board = {
  status: 'none',          // none | connecting | connected | reconnecting | unsupported
  port: null,
  reader: null,
  writer: null,
  helloOk: false,
  helloTimer: null,
  hiRetry: null,
  lastData: 0,
  lostAt: 0,
  retryTimer: null,
  retrying: false,
  sentTimes: [],
  live() {
    return this.status === 'connected' && nowS() - this.lastData < SETTINGS.goneAfter;
  },
  send(msg) {
    if (!this.writer || !this.helloOk) return;
    const t = nowS();
    this.sentTimes = this.sentTimes.filter((s) => t - s < 1);
    const optional = /^(FILL|DRAIN|WARM),/.test(msg);
    if (optional && this.sentTimes.length >= SETTINGS.maxCommandsPerSec) return;
    this.sentTimes.push(t);
    rawSend(msg);
  },
};
const encoder = new TextEncoder();

function rawSend(msg) {
  if (!board.writer) return;
  board.writer.write(encoder.encode(msg + '\n')).catch(() => { /* the watchdog handles a lost board */ });
}

async function openPort(port) {
  if (board.status !== 'reconnecting') board.status = 'connecting';
  try {
    await port.open({ baudRate: SETTINGS.baud });
  } catch (e) {
    if (!(e && e.name === 'InvalidStateError')) {
      if (board.status !== 'reconnecting') {
        board.status = 'none';
        notice('busy', 'The lantern board is busy. Close the Arduino Serial Monitor or other tabs, then click the plug.', 8);
      }
      return false;
    }
  }
  board.port = port;
  try {
    board.writer = port.writable.getWriter();
  } catch (e) {
    board.writer = null;
  }
  board.helloOk = false;
  readLoop(port);
  rawSend('HI');
  // Opening the port can restart the board, which then misses the first greeting. Ask again.
  clearInterval(board.hiRetry);
  board.hiRetry = setInterval(() => {
    if (board.helloOk || board.port !== port) clearInterval(board.hiRetry);
    else rawSend('HI');
  }, 800);
  clearTimeout(board.helloTimer);
  board.helloTimer = setTimeout(async () => {
    if (board.helloOk || board.port !== port) return;
    await closePort();
    if (board.status !== 'reconnecting') {
      board.status = 'none';
      notice('wrong', "That doesn't look like the lantern board. Click the plug to choose another port.");
    }
  }, SETTINGS.helloWait * 1000);
  return true;
}

async function readLoop(port) {
  const decoder = new TextDecoder();
  let buffer = '';
  while (board.port === port && port.readable) {
    let reader;
    try { reader = port.readable.getReader(); } catch (e) { return; }
    board.reader = reader;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let i;
        while ((i = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, i).trim();
          buffer = buffer.slice(i + 1);
          if (line) handleLine(line);
        }
        if (buffer.length > 1000) buffer = '';
      }
    } catch (e) {
      // A read error, for example the cable was pulled. The watchdog takes over.
    } finally {
      try { reader.releaseLock(); } catch (e) { /* ignore */ }
    }
    if (board.port !== port) return;
    await new Promise((r) => setTimeout(r, 100));
  }
}

async function closePort() {
  const port = board.port;
  board.port = null;
  board.helloOk = false;
  clearTimeout(board.helloTimer);
  clearInterval(board.hiRetry);
  try { if (board.reader) await board.reader.cancel(); } catch (e) { /* ignore */ }
  try { if (board.writer) board.writer.releaseLock(); } catch (e) { /* ignore */ }
  board.reader = null;
  board.writer = null;
  await new Promise((r) => setTimeout(r, 60));
  try { if (port) await port.close(); } catch (e) { /* ignore */ }
}

function handleLine(line) {
  if (line.startsWith('HELLO,ATL')) {
    const wasReconnecting = board.status === 'reconnecting';
    board.helloOk = true;
    clearTimeout(board.helloTimer);
    board.status = 'connected';
    board.lastData = nowS();
    ['busy', 'wrong', 'nochoice'].forEach((k) => closeNotice(k, true));
    if (wasReconnecting) {
      closeNotice('quiet');
      notice('back', 'The lantern board is back.', 4);
    }
    stopRetry();
    sensors.startRoomMeasure();
    resendMode();
    return;
  }
  if (!board.helloOk) return;
  if (line.startsWith('S,')) {
    const parts = line.split(',');
    const light = parseInt(parts[1], 10);
    if (Number.isNaN(light)) return;
    const temp = parts[2] === undefined || parts[2] === 'NA' ? null : parseFloat(parts[2]);
    const t = nowS();
    board.lastData = t;
    sensors.onLight(clamp(light, 0, 4095), t);
    sensors.onTemp(Number.isNaN(temp) ? null : temp, t);
  } else if (line === 'E,TEMP') {
    sensors.setTempFault(true);
  }
}

// Every 0.5 s: is the board still talking?
function boardWatch() {
  const t = nowS();
  if (board.status === 'connected' && t - board.lastData > SETTINGS.goneAfter) {
    board.status = 'reconnecting';
    board.lostAt = t;
    notice('quiet', 'The lantern board went quiet. Reconnecting…', 0);
    startRetry();
  }
  if (board.status === 'reconnecting' && t - board.lostAt > SETTINGS.holdWhileReconnecting) {
    closeNotice('quiet');
  }
}

function startRetry() {
  if (board.retryTimer) return;
  board.retryTimer = setInterval(tryReconnect, SETTINGS.retryEvery * 1000);
}
function stopRetry() {
  clearInterval(board.retryTimer);
  board.retryTimer = null;
}

async function tryReconnect() {
  if (board.retrying || board.status === 'connected' || board.status === 'unsupported') return;
  board.retrying = true;
  try {
    await closePort();
    const ports = await navigator.serial.getPorts();
    if (ports.length) await openPort(ports[0]);
  } catch (e) { /* try again in 2 s */ }
  board.retrying = false;
}

async function onPlugClick() {
  startAudio();
  if (board.status === 'unsupported') {
    notice('nows', noBoardText());
    return;
  }
  if (board.status === 'connected' || board.status === 'connecting') return;
  let port;
  try {
    port = await navigator.serial.requestPort();
  } catch (e) {
    notice('nochoice', 'No board chosen. You can still press and hold with your mouse.', 4);
    return;
  }
  stopRetry();
  await closePort();
  board.status = 'connecting';
  await openPort(port);
}

async function initBoard() {
  if (!('serial' in navigator)) {
    board.status = 'unsupported';
    notice('nows', noBoardText());
    return;
  }
  navigator.serial.addEventListener('connect', () => {
    if (board.status !== 'connected') tryReconnect();
  });
  navigator.serial.addEventListener('disconnect', (e) => {
    if (e.target === board.port) board.lastData = -99;
  });
  setInterval(boardWatch, 500);
  setInterval(() => { if (board.status === 'connected') board.send('PING'); }, SETTINGS.pingEvery * 1000);
  try {
    const ports = await navigator.serial.getPorts();
    if (ports.length) await openPort(ports[0]);
  } catch (e) { /* stay in mouse mode */ }
}

/* =====================================================================
   9. SENSOR RULES (all decided here in the site, the board only reports)
   ===================================================================== */
const sensors = {
  light: null,
  hist: [],                // light readings of the last 2 s
  room: null,              // room light level
  roomFrom: null,          // first measurement started at
  nextRoom: 0,
  covered: false,
  belowSince: null,
  aboveSince: null,
  coveredSince: null,
  uncoveredAt: -99,
  stuckSince: null,
  okSince: null,
  lightFault: false,
  dark: false,
  blocked: false,

  temp: null,
  tempHist: [],            // temperature readings of the last 30 s
  naSince: null,
  goodSince: null,
  tempFault: false,

  lightUsable() {
    return board.live() && this.room !== null && !this.dark && !this.lightFault;
  },
  isCovered() {
    return this.lightUsable() && this.covered;
  },
  tempUsable() {
    return board.live() && !this.tempFault && this.temp !== null;
  },

  startRoomMeasure() {
    this.room = null;
    this.roomFrom = nowS();
    this.hist = [];
    this.nextRoom = nowS() + SETTINGS.roomEvery;
    this.covered = false;
    this.belowSince = this.aboveSince = this.coveredSince = null;
  },

  average() {
    if (!this.hist.length) return null;
    return this.hist.reduce((s, h) => s + h.v, 0) / this.hist.length;
  },

  checkDark() {
    if (this.room === null) return;
    if (this.room < SETTINGS.tooDark && !this.dark) {
      this.dark = true;
      notice('dark', 'The room is too dark for the light sensor. Press and hold your lantern instead.');
    } else if (this.room >= SETTINGS.tooDark && this.dark) {
      this.dark = false;
      closeNotice('dark');
    }
  },

  onLight(v, t) {
    this.light = v;
    this.hist.push({ t, v });
    while (this.hist.length && t - this.hist[0].t > SETTINGS.roomWindow) this.hist.shift();

    // A reading stuck at exactly 0 or 4095 means the sensor is not working.
    if (v === 0 || v === 4095) {
      if (this.stuckSince === null) this.stuckSince = t;
      this.okSince = null;
      if (!this.lightFault && t - this.stuckSince >= SETTINGS.stuckTime) {
        this.lightFault = true;
        this.setCovered(false, t);
        notice('lightfault', "The light sensor isn't reading. Press and hold your lantern instead.");
      }
    } else {
      this.stuckSince = null;
      if (this.okSince === null) this.okSince = t;
      if (this.lightFault && t - this.okSince >= SETTINGS.recoverTime) {
        this.lightFault = false;
        closeNotice('lightfault');
        this.startRoomMeasure();
      }
    }

    // First room level: the average of the 2 s after connecting.
    if (this.room === null) {
      if (this.roomFrom !== null && t - this.roomFrom >= SETTINGS.roomWindow) {
        this.room = this.average();
        this.checkDark();
      }
      return;
    }
    if (!this.lightUsable()) {
      if (this.covered) this.setCovered(false, t);
    } else {
      const below = v < this.room * SETTINGS.coverRatio;
      const above = v > this.room * SETTINGS.uncoverRatio;
      if (below) {
        if (this.belowSince === null) this.belowSince = t;
        this.aboveSince = null;
        if (!this.covered && t - this.belowSince >= SETTINGS.confirmTime) this.setCovered(true, t);
      } else if (above) {
        if (this.aboveSince === null) this.aboveSince = t;
        this.belowSince = null;
        if (this.covered && t - this.aboveSince >= SETTINGS.confirmTime) this.setCovered(false, t);
      } else {
        this.belowSince = this.aboveSince = null;   // in between: keep the last state
      }
    }

    // Something resting on the sensor.
    if (this.covered && !this.blocked && t - this.coveredSince >= SETTINGS.blockedTime) {
      this.blocked = true;
      notice('blocked', 'Something is resting on the light sensor. Lift it off to continue.', 0);
    }

    // Re-measure the room every 10 s while nobody is charging or warming.
    if (t >= this.nextRoom) {
      this.nextRoom = t + SETTINGS.roomEvery;
      if (!this.covered && t - this.uncoveredAt >= SETTINGS.roomAfterUncover && roomMeasureAllowed()) {
        this.room = this.average();
        this.checkDark();
      }
    }
  },

  setCovered(c, t) {
    if (this.covered === c) return;
    this.covered = c;
    if (c) {
      this.coveredSince = t;
    } else {
      this.coveredSince = null;
      this.uncoveredAt = t;
      if (this.blocked) {
        this.blocked = false;
        closeNotice('blocked');
        this.nextRoom = t + SETTINGS.roomAfterUncover;
      }
    }
    onCoverChange(c);
  },

  onTemp(v, t) {
    if (v === null) {
      if (this.naSince === null) this.naSince = t;
      this.goodSince = null;
      if (!this.tempFault && t - this.naSince >= SETTINGS.tempNaFault) this.setTempFault(true);
      return;
    }
    this.naSince = null;
    this.temp = v;
    this.tempHist.push({ t, v });
    while (this.tempHist.length && t - this.tempHist[0].t > 30) this.tempHist.shift();
    if (this.tempFault) {
      if (this.goodSince === null) this.goodSince = t;
      if (t - this.goodSince >= 1) this.setTempFault(false);
    }
  },

  setTempFault(on) {
    if (on === this.tempFault) return;
    this.tempFault = on;
    if (on) notice('tempfault', "The warmth sensor isn't answering. Press and hold the lantern to warm it instead.");
    else closeNotice('tempfault');
  },

  // Average temperature over the last `secs` seconds.
  tempAverage(secs) {
    const t = nowS();
    const recent = this.tempHist.filter((h) => t - h.t <= secs);
    if (!recent.length) return this.temp;
    return recent.reduce((s, h) => s + h.v, 0) / recent.length;
  },
  tempLow30() {
    return this.tempHist.reduce((m, h) => Math.min(m, h.v), Infinity);
  },
  tempAgo(secs) {
    const t = nowS();
    for (let i = this.tempHist.length - 1; i >= 0; i--) {
      if (t - this.tempHist[i].t >= secs) return this.tempHist[i].v;
    }
    return this.temp;
  },
};

/* =====================================================================
   10. DRAWING A LANTERN (straight on the canvas 2D context for speed)
   ===================================================================== */
const PI2 = Math.PI * 2;

// Half width, top and bottom of each shape, as multiples of the lantern size.
const BODY = {
  1: { hw: 0.5, top: 0.46, bot: 0.46 },   // Round
  2: { hw: 0.4, top: 0.58, bot: 0.58 },   // Oval
  3: { hw: 0.3, top: 0.7, bot: 0.7 },     // Tall
  4: { hw: 0.5, top: 0.55, bot: 0.55 },   // Palace
  5: { hw: 0.58, top: 0.6, bot: 0.49 },   // Star
  6: { hw: 0.56, top: 0.6, bot: 0.45 },   // Lotus
};

const skyLanternSize = () => clamp(window.innerHeight * 0.075, 38, 84);
const previewSize = () => clamp(window.innerHeight * 0.19, 110, 220);

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bodyPath(ctx, shape, s) {
  ctx.beginPath();
  if (shape === 1) {
    ctx.ellipse(0, 0, 0.5 * s, 0.46 * s, 0, 0, PI2);
  } else if (shape === 2) {
    ctx.ellipse(0, 0, 0.4 * s, 0.58 * s, 0, 0, PI2);
  } else if (shape === 3) {
    roundRectPath(ctx, -0.3 * s, -0.7 * s, 0.6 * s, 1.4 * s, 0.14 * s);
  } else if (shape === 4) {
    const p = [[-0.3, -0.55], [0.3, -0.55], [0.5, -0.2], [0.5, 0.2], [0.3, 0.55], [-0.3, 0.55], [-0.5, 0.2], [-0.5, -0.2]];
    p.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
    ctx.closePath();
  } else if (shape === 5) {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = (i % 2 === 0 ? 0.6 : 0.29) * s;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.closePath();
  } else {
    lotusPath(ctx, s);
  }
}

// Lotus: a rounded bowl crowned with five pointed petals. Tips and the dips between them, left to right.
const LOTUS_TOP = [[-0.56, -0.12], [-0.4, -0.2], [-0.32, -0.47], [-0.13, -0.3], [0, -0.6], [0.13, -0.3], [0.32, -0.47], [0.4, -0.2], [0.56, -0.12]];
function lotusPath(ctx, s) {
  ctx.moveTo(LOTUS_TOP[0][0] * s, LOTUS_TOP[0][1] * s);
  for (let i = 1; i < LOTUS_TOP.length; i++) {
    const [ax, ay] = LOTUS_TOP[i - 1];
    const [bx, by] = LOTUS_TOP[i];
    // Each petal edge bulges a little outwards, so the petals look plump.
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const d = Math.hypot(mx, my - 0.05) || 1;
    ctx.quadraticCurveTo((mx + (mx / d) * 0.05) * s, (my + ((my - 0.05) / d) * 0.05) * s, bx * s, by * s);
  }
  ctx.quadraticCurveTo(0.55 * s, 0.45 * s, 0, 0.45 * s);
  ctx.quadraticCurveTo(-0.55 * s, 0.45 * s, -0.56 * s, -0.12 * s);
  ctx.closePath();
}

// --- Morphing between shapes ---
// Each shape's outline as its distance from the centre at every degree (size 1),
// so the preview can bend one outline into another instead of cross-fading.
const OUTLINE_N = 360;
const radiiCache = {};
function radiiOf(shape) {
  if (radiiCache[shape]) return radiiCache[shape];
  const g = document.createElement('canvas').getContext('2d');
  const big = 1000;
  bodyPath(g, shape, big);
  const r = new Float32Array(OUTLINE_N);
  for (let i = 0; i < OUTLINE_N; i++) {
    const a = (i / OUTLINE_N) * PI2;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    let lo = 0;
    let hi = 0.8 * big;
    for (let k = 0; k < 24; k++) {         // walk out from the centre to the edge
      const m = (lo + hi) / 2;
      if (g.isPointInPath(cx * m, cy * m)) lo = m; else hi = m;
    }
    r[i] = lo / big;
  }
  radiiCache[shape] = r;
  return r;
}

const capOf = (shape) => (shape === 3 ? 0.5 : shape === 6 ? 0.18 : 0.36);
const outlineOf = (shape) => ({ r: radiiOf(shape), b: BODY[shape], cap: capOf(shape), ribs: shape });

// The outline k of the way (0 to 1) from the outline `from` to shape `to`.
function blendOutline(from, to, k) {
  const dest = outlineOf(to);
  if (k >= 1) return dest;
  const r = new Float32Array(OUTLINE_N);
  for (let i = 0; i < OUTLINE_N; i++) r[i] = mix(from.r[i], dest.r[i], k);
  return {
    r,
    b: { hw: mix(from.b.hw, dest.b.hw, k), top: mix(from.b.top, dest.b.top, k), bot: mix(from.b.bot, dest.b.bot, k) },
    cap: mix(from.cap, dest.cap, k),
    ribs: k < 0.5 ? from.ribs : to,
  };
}

function outlinePath(ctx, o, s) {
  ctx.beginPath();
  for (let i = 0; i < OUTLINE_N; i++) {
    const a = (i / OUTLINE_N) * PI2;
    const x = Math.cos(a) * o.r[i] * s;
    const y = Math.sin(a) * o.r[i] * s;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.closePath();
}

function inkFor(rgb, alpha) {
  return luma(rgb) > 165 ? 'rgba(95,40,20,' + alpha + ')' : 'rgba(255,240,215,' + alpha + ')';
}

function drawPattern(ctx, pattern, s, rgb) {
  if (pattern === 2) {          // Moon and clouds
    ctx.fillStyle = 'rgba(255,246,218,0.55)';
    ctx.beginPath();
    ctx.arc(0.14 * s, -0.16 * s, 0.13 * s, 0, PI2);
    ctx.fill();
    ctx.strokeStyle = inkFor(rgb, 0.45);
    ctx.lineWidth = Math.max(1, s * 0.02);
    [[-0.18, 0.1], [0.04, 0.16], [-0.06, 0.3]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx * s, cy * s, 0.07 * s, Math.PI, PI2);
      ctx.arc((cx + 0.1) * s, cy * s, 0.05 * s, Math.PI, PI2);
      ctx.stroke();
    });
  } else if (pattern === 3) {   // Plum blossoms
    ctx.strokeStyle = inkFor(rgb, 0.5);
    ctx.lineWidth = Math.max(1, s * 0.025);
    ctx.beginPath();
    ctx.moveTo(-0.55 * s, 0.3 * s);
    ctx.quadraticCurveTo(-0.05 * s, 0.15 * s, 0.45 * s, -0.32 * s);
    ctx.stroke();
    [[-0.35, 0.22], [-0.12, 0.13], [0.08, 0.02], [0.25, -0.15], [0.02, -0.12]].forEach(([bx, by]) => {
      ctx.fillStyle = 'rgba(255,222,232,0.8)';
      for (let k = 0; k < 5; k++) {
        const a = (k * PI2) / 5;
        ctx.beginPath();
        ctx.arc((bx + Math.cos(a) * 0.035) * s, (by + Math.sin(a) * 0.035) * s, 0.03 * s, 0, PI2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(200,60,60,0.85)';
      ctx.beginPath();
      ctx.arc(bx * s, by * s, 0.015 * s, 0, PI2);
      ctx.fill();
    });
  } else if (pattern === 4) {   // Waves
    ctx.strokeStyle = inkFor(rgb, 0.45);
    ctx.lineWidth = Math.max(1, s * 0.018);
    [0.12, 0.26, 0.4, 0.54].forEach((wy, row) => {
      for (let wx = -0.7 + (row % 2) * 0.07; wx < 0.7; wx += 0.14) {
        ctx.beginPath();
        ctx.arc(wx * s, wy * s, 0.07 * s, Math.PI, PI2);
        ctx.stroke();
      }
    });
  } else if (pattern === 5) {   // Bamboo: three leaning stalks with gaps at the nodes, and drooping leaves
    ctx.strokeStyle = inkFor(rgb, 0.42);
    ctx.fillStyle = inkFor(rgb, 0.4);
    [[-0.24, 0.05, 0.034], [0.05, -0.03, 0.028], [0.3, 0.06, 0.022]].forEach(([x, lean, w]) => {
      ctx.lineWidth = w * s;
      for (let y = 0.7; y > -0.75; y -= 0.24) {
        const y2 = y - 0.21;
        ctx.beginPath();
        ctx.moveTo((x + lean * y) * s, y * s);
        ctx.lineTo((x + lean * y2) * s, y2 * s);
        ctx.stroke();
      }
    });
    [[-0.23, -0.26, 2.6], [-0.23, -0.26, 2.15], [-0.23, -0.26, 2.95], [0.06, 0.02, 0.5], [0.06, 0.02, 0.9],
      [0.06, 0.02, 0.15], [0.32, -0.42, 2.4], [0.32, -0.42, 2.85], [-0.26, 0.38, 0.7]].forEach(([x, y, a]) => {
      inkBlade(ctx, x * s, y * s, 0.2 * s, 0.032 * s, a);
    });
  } else if (pattern === 6) {   // Orchid: long arching leaves and a few small flowers
    ctx.fillStyle = inkFor(rgb, 0.4);
    [[-0.45, 0.1, -0.56, -0.18], [0.1, 0.05, 0.48, -0.1], [-0.12, 0.0, 0.04, -0.4], [0.35, 0.45, 0.62, 0.22], [-0.4, 0.4, -0.66, 0.3]]
      .forEach(([cx, cy, ex, ey]) => taperedCurve(ctx, -0.08 * s, 0.62 * s, cx * s, cy * s, ex * s, ey * s, 0.026 * s));
    ctx.strokeStyle = inkFor(rgb, 0.35);
    ctx.lineWidth = Math.max(1, s * 0.01);
    const flowers = [[0.2, -0.16], [0.33, -0.3], [0.06, -0.24]];
    flowers.forEach(([fx, fy]) => {
      ctx.beginPath();
      ctx.moveTo(-0.04 * s, 0.55 * s);
      ctx.quadraticCurveTo(0.05 * s, 0.1 * s, fx * s, fy * s);
      ctx.stroke();
    });
    flowers.forEach(([fx, fy], i) => {
      ctx.save();
      ctx.translate(fx * s, fy * s);
      ctx.rotate(i * 0.7);
      ctx.fillStyle = 'rgba(236,196,244,0.85)';
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.ellipse(Math.cos((k * PI2) / 5) * 0.035 * s, Math.sin((k * PI2) / 5) * 0.035 * s, 0.04 * s, 0.016 * s, (k * PI2) / 5, 0, PI2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(160,50,110,0.85)';
      ctx.beginPath();
      ctx.arc(0, 0.008 * s, 0.014 * s, 0, PI2);
      ctx.fill();
      ctx.restore();
    });
  } else if (pattern === 7) {   // Butterflies
    const dark = luma(rgb) > 165;
    const wing = dark ? 'rgba(170,70,110,0.5)' : 'rgba(255,236,214,0.62)';
    const ink = inkFor(rgb, 0.55);
    [[-0.2, -0.2, 0.12, -0.35], [0.22, 0.04, 0.1, 0.45], [-0.06, 0.36, 0.075, -0.1]]
      .forEach(([x, y, size, rot]) => butterfly(ctx, x * s, y * s, size * s, rot, wing, ink));
  } else if (pattern === 8) {   // Ink mountains: three ridges fading into the distance, and a pale moon
    ctx.fillStyle = 'rgba(255,244,226,0.32)';
    ctx.beginPath();
    ctx.arc(0.24 * s, -0.32 * s, 0.075 * s, 0, PI2);
    ctx.fill();
    const wash = mixRgb(rgb, [28, 18, 30], 0.62);   // ink wash: a deep shade of the paper's own colour
    [
      [0.2, [[-0.8, 0.0], [-0.5, -0.24], [-0.22, -0.06], [0.02, -0.3], [0.3, -0.08], [0.55, -0.2], [0.8, 0.02]]],
      [0.3, [[-0.8, 0.22], [-0.45, 0.02], [-0.15, 0.2], [0.15, -0.02], [0.42, 0.18], [0.8, 0.1]]],
      [0.42, [[-0.8, 0.42], [-0.5, 0.26], [-0.25, 0.4], [0.05, 0.28], [0.35, 0.44], [0.6, 0.3], [0.8, 0.4]]],
    ].forEach(([a, pts]) => {
      ctx.fillStyle = rgba(wash, a);
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2;
        const my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0] * s, pts[i][1] * s, mx * s, my * s);
      }
      ctx.lineTo(pts[pts.length - 1][0] * s, pts[pts.length - 1][1] * s);
      ctx.lineTo(0.8 * s, 0.8 * s);
      ctx.lineTo(-0.8 * s, 0.8 * s);
      ctx.closePath();
      ctx.fill();
    });
  }
}

const luma = (rgb) => 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];

// A slim pointed leaf, pointing at `angle` from (x, y). Uses the current fill.
function inkBlade(ctx, x, y, len, wid, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.4, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.4, wid, 0, 0);
  ctx.fill();
  ctx.restore();
}

// A brush stroke that starts wide at (x0, y0) and thins to a point at (x1, y1). Uses the current fill.
function taperedCurve(ctx, x0, y0, cx, cy, x1, y1, w) {
  ctx.beginPath();
  ctx.moveTo(x0 - w, y0);
  ctx.quadraticCurveTo(cx - w * 0.6, cy, x1, y1);
  ctx.quadraticCurveTo(cx + w * 0.6, cy, x0 + w, y0);
  ctx.closePath();
  ctx.fill();
}

function butterfly(ctx, x, y, r, rot, wing, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = wing;
  [[-0.5, -0.32, 0.5, 0.36, -0.5], [0.5, -0.32, 0.5, 0.36, 0.5], [-0.34, 0.32, 0.32, 0.27, 0.6], [0.34, 0.32, 0.32, 0.27, -0.6]]
    .forEach(([wx, wy, rx, ry, a]) => {
      ctx.beginPath();
      ctx.ellipse(wx * r, wy * r, rx * r, ry * r, a, 0, PI2);
      ctx.fill();
    });
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(0, -0.42 * r);
  ctx.lineTo(0, 0.55 * r);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.6, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(0, -0.42 * r);
  ctx.quadraticCurveTo(-0.1 * r, -0.75 * r, -0.3 * r, -0.85 * r);
  ctx.moveTo(0, -0.42 * r);
  ctx.quadraticCurveTo(0.1 * r, -0.75 * r, 0.3 * r, -0.85 * r);
  ctx.stroke();
  ctx.restore();
}

// --- The paper itself: faint fibres and mottling, plus barely visible ginkgo leaves under every pattern ---
let paperTile = null;
function paperTexture() {
  if (paperTile) return paperTile;
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 192;
  const g = c.getContext('2d');
  let seed = 7;                              // fixed seed: every lantern has the same quiet paper
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 46; i++) {             // soft mottling, like uneven paper thickness
    const x = rnd() * 192;
    const y = rnd() * 192;
    const r = 8 + rnd() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < 0.5 ? 'rgba(255,250,236,0.08)' : 'rgba(70,36,14,0.07)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 300; i++) {            // short curling fibres
    const x = rnd() * 192;
    const y = rnd() * 192;
    const len = 4 + rnd() * 16;
    const a = rnd() * Math.PI;
    g.strokeStyle = rnd() < 0.55 ? 'rgba(255,250,238,' + (0.07 + rnd() * 0.09) + ')' : 'rgba(80,44,18,' + (0.05 + rnd() * 0.07) + ')';
    g.lineWidth = 0.5 + rnd() * 0.7;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (rnd() - 0.5) * 4, y + Math.sin(a) * len * 0.5 + (rnd() - 0.5) * 4,
      x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  paperTile = c;
  return c;
}

// [x, y, size, turn] for each ginkgo leaf, in lantern sizes.
const GINKGO = [[-0.24, -0.22, 0.15, -0.5], [0.18, -0.3, 0.12, 0.6], [0.26, 0.08, 0.14, 2.3], [-0.08, 0.18, 0.13, -2.8],
  [-0.36, 0.2, 0.1, 1.2], [0.03, -0.04, 0.11, 0.2], [0.14, 0.38, 0.12, -1.6], [-0.2, 0.46, 0.1, 2.9],
  [0.4, -0.12, 0.1, -0.9], [-0.02, -0.5, 0.1, 1.9]];

// strength 1 is the barely visible default; the menu's Plain tile uses more so it can be seen.
function drawGinkgo(ctx, s, rgb, strength) {
  const k = strength || 1;
  const light = luma(rgb) > 150;
  const tone = light ? [176, 112, 34] : [250, 206, 120];
  ctx.fillStyle = rgba(tone, Math.min(1, (light ? 0.12 : 0.14) * k));
  ctx.strokeStyle = rgba(tone, Math.min(1, 0.12 * k));
  ctx.lineWidth = Math.max(0.6, s * 0.006);
  for (const [x, y, size, rot] of GINKGO) ginkgoLeaf(ctx, x * s, y * s, size * s, rot);
}

// A fan-shaped ginkgo leaf with its notch, opening away from its stem at (x, y).
function ginkgoLeaf(ctx, x, y, r, rot) {
  const up = -Math.PI / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, up - 1.0, up - 0.09);
  ctx.lineTo(0, -r * 0.74);
  ctx.arc(0, 0, r, up + 0.09, up + 1.0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(r * 0.08, r * 0.25, -r * 0.05, r * 0.5);
  ctx.stroke();
  ctx.restore();
}

function drawRibs(ctx, shape, s, rgb) {
  const b = BODY[shape];
  ctx.strokeStyle = rgba(mixRgb(rgb, DARK, 0.6), 0.25);
  ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.beginPath();
  if (shape === 1 || shape === 2) {
    [0.33, 0.68].forEach((k) => {
      ctx.moveTo(b.hw * k * s, 0);
      ctx.ellipse(0, 0, b.hw * k * s, b.top * s, 0, 0, PI2);
    });
    ctx.moveTo(0, -b.top * s);
    ctx.lineTo(0, b.bot * s);
  } else if (shape === 3) {
    for (let y = -0.5; y <= 0.5; y += 0.2) { ctx.moveTo(-0.3 * s, y * s); ctx.lineTo(0.3 * s, y * s); }
  } else if (shape === 4) {
    [-0.3, 0, 0.3].forEach((x) => { ctx.moveTo(x * s, -0.55 * s); ctx.lineTo(x * s, 0.55 * s); });
    ctx.moveTo(-0.5 * s, -0.2 * s); ctx.lineTo(0.5 * s, -0.2 * s);
    ctx.moveTo(-0.5 * s, 0.2 * s); ctx.lineTo(0.5 * s, 0.2 * s);
  } else if (shape === 5) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * PI2) / 5;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 0.6 * s, Math.sin(a) * 0.6 * s);
    }
  } else {
    // Lotus: a curve from the base up to each dip between petals, plus the inner petal row.
    LOTUS_TOP.forEach(([x, y], i) => {
      if (i % 2 === 0) return;
      ctx.moveTo(0, 0.42 * s);
      ctx.quadraticCurveTo(x * 1.15 * s, 0.08 * s, x * s, y * s);
    });
    ctx.moveTo(-0.44 * s, 0.02 * s);
    ctx.quadraticCurveTo(0, 0.2 * s, 0.44 * s, 0.02 * s);
  }
  ctx.stroke();
}

function drawCap(ctx, y, w, h) {
  ctx.fillStyle = '#3b1a12';
  ctx.fillRect(-w / 2, y, w, h);
  ctx.fillStyle = 'rgba(232,163,61,0.8)';
  ctx.fillRect(-w / 2, y + h * 0.42, w, Math.max(1, h * 0.16));
}

// `lc` is the light colour { rgb, core }. `morph` (optional) is an outline from blendOutline,
// drawn in place of the shape's own.
function drawBody(ctx, shape, pattern, s, rgb, glow, flick, morph, lc) {
  const b = morph ? morph.b : BODY[shape];
  const path = () => (morph ? outlinePath(ctx, morph, s) : bodyPath(ctx, shape, s));
  const lit = clamp(0.22 + 0.55 * glow * flick, 0, 0.95);
  path();
  const grad = ctx.createRadialGradient(0, s * 0.12, s * 0.04, 0, 0, s * 0.78);
  grad.addColorStop(0, rgba(mixRgb(rgb, lc.core, lit), 1));
  grad.addColorStop(0.55, rgba(mixRgb(rgb, lc.core, lit * 0.35), 1));
  grad.addColorStop(1, rgba(mixRgb(rgb, DARK, 0.45 - 0.15 * Math.min(glow, 1)), 1));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  path();
  ctx.clip();
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * 0.9;
  ctx.drawImage(paperTexture(), -0.75 * s, -0.8 * s, 1.5 * s, 1.6 * s);
  ctx.globalAlpha = a;
  drawGinkgo(ctx, s, rgb);
  drawPattern(ctx, pattern, s, rgb);
  drawRibs(ctx, morph ? morph.ribs : shape, s, rgb);
  if (glow > 0.05) {          // the flame's bright core, in the light colour
    const core = ctx.createRadialGradient(0, s * 0.16, 0, 0, s * 0.16, s * 0.32);
    core.addColorStop(0, rgba(lc.core, clamp(0.5 * glow * flick, 0, 0.8)));
    core.addColorStop(1, rgba(lc.rgb, 0));
    ctx.fillStyle = core;
    ctx.fillRect(-s, -s, 2 * s, 2 * s);
  }
  ctx.restore();

  path();
  ctx.lineWidth = Math.max(1, s * 0.015);
  ctx.strokeStyle = rgba(mixRgb(rgb, DARK, 0.6), 0.6);
  ctx.stroke();

  const capW = (morph ? morph.cap : capOf(shape)) * s;
  drawCap(ctx, -b.top * s - 0.06 * s, capW, 0.08 * s);
  drawCap(ctx, b.bot * s - 0.02 * s, capW * 0.85, 0.07 * s);
  ctx.strokeStyle = '#3b1a12';
  ctx.lineWidth = Math.max(1, s * 0.015);
  ctx.beginPath();
  ctx.arc(0, -b.top * s - 0.1 * s, 0.04 * s, 0, PI2);   // little hanging loop
  ctx.stroke();
}

function drawTassel(ctx, s, y, len) {
  ctx.strokeStyle = '#C8322B';
  ctx.lineWidth = Math.max(1, s * 0.01);
  ctx.beginPath();
  for (let k = -3; k <= 3; k++) {
    ctx.moveTo(0, y);
    ctx.lineTo(k * 0.012 * s, y + len * s);
  }
  ctx.stroke();
  ctx.fillStyle = '#E8A33D';
  ctx.fillRect(-0.025 * s, y - 0.01 * s, 0.05 * s, 0.025 * s);
}

// The charm hanging under a lantern. `bot` (optional) overrides the body's bottom while morphing.
function drawCharm(ctx, charm, shape, s, swing, bot) {
  ctx.save();
  ctx.translate(0, (bot === undefined ? BODY[shape].bot : bot) * s + 0.05 * s);
  ctx.rotate(swing);
  drawCharmItself(ctx, charm, s);
  ctx.restore();
}

// The charm on its string, hanging down from (0, 0). Also used for the menu pictures.
function drawCharmItself(ctx, charm, s) {
  ctx.strokeStyle = '#B3261E';
  ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 0.15 * s);
  ctx.stroke();
  if (charm === 1) {            // Red knot tassel
    ctx.fillStyle = '#C8322B';
    ctx.beginPath();
    ctx.moveTo(0, 0.12 * s); ctx.lineTo(0.06 * s, 0.18 * s); ctx.lineTo(0, 0.24 * s); ctx.lineTo(-0.06 * s, 0.18 * s);
    ctx.closePath();
    ctx.fill();
    drawTassel(ctx, s, 0.25 * s, 0.26);
  } else if (charm === 2) {     // Jade bead
    const g = ctx.createRadialGradient(-0.02 * s, 0.19 * s, 0, 0, 0.21 * s, 0.06 * s);
    g.addColorStop(0, '#9FE3C6');
    g.addColorStop(1, '#2E7D63');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0.21 * s, 0.055 * s, 0, PI2);
    ctx.fill();
    drawTassel(ctx, s, 0.27 * s, 0.18);
  } else if (charm === 3) {     // Golden coin
    ctx.fillStyle = '#E8B54A';
    ctx.strokeStyle = '#9C6B14';
    ctx.beginPath();
    ctx.arc(0, 0.23 * s, 0.075 * s, 0, PI2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3b1a12';
    ctx.fillRect(-0.017 * s, 0.213 * s, 0.034 * s, 0.034 * s);
    drawTassel(ctx, s, 0.31 * s, 0.14);
  } else if (charm === 4) {     // Little fish, hanging head down
    ctx.fillStyle = '#F08A3C';
    ctx.beginPath();
    ctx.ellipse(0, 0.25 * s, 0.045 * s, 0.09 * s, 0, 0, PI2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0.32 * s); ctx.lineTo(0.05 * s, 0.39 * s); ctx.lineTo(-0.05 * s, 0.39 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a1606';
    ctx.beginPath();
    ctx.arc(0.015 * s, 0.2 * s, 0.009 * s, 0, PI2);
    ctx.fill();
  } else {                      // Paper crane, folded from white paper, wings raised
    ctx.beginPath();
    ctx.moveTo(0, 0.15 * s);
    ctx.lineTo(0, 0.245 * s);
    ctx.stroke();
    const y0 = 0.27;
    const tri = (pts, fill) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, (y0 + y) * s) : ctx.moveTo(x * s, (y0 + y) * s)));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(100,80,130,0.5)';
    ctx.lineWidth = Math.max(0.6, s * 0.006);
    ctx.lineJoin = 'round';
    tri([[-0.01, -0.02], [-0.045, -0.15], [0.03, -0.03]], '#D9D0E8');                    // far wing
    tri([[-0.04, 0.005], [-0.115, -0.085], [-0.02, -0.01]], '#F4EEF6');                  // neck
    tri([[-0.115, -0.085], [-0.148, -0.068], [-0.108, -0.066]], '#F4EEF6');              // head
    tri([[0.04, 0.005], [0.12, -0.08], [0.02, -0.01]], '#F4EEF6');                       // tail
    tri([[-0.055, 0], [0, -0.03], [0.055, 0], [0, 0.035]], '#EAE2F2');                   // body
    tri([[0, -0.02], [0.065, -0.15], [-0.03, -0.03]], '#FBF8F2');                        // near wing
    drawTassel(ctx, s, 0.31 * s, 0.12);
  }
}

// The light colours { rgb, core } of light n, or k of the way from light `from` to n.
function lightColours(n, from, k) {
  const L = LIGHTS[n - 1];
  if (from === undefined || k === undefined || k >= 1 || from === n) return L;
  const F = LIGHTS[from - 1];
  return { rgb: mixRgb(F.rgb, L.rgb, k), core: mixRgb(F.core, L.core, k) };
}

// How the light moves: "Steady" is a candle's small flicker, "Breathing" a slow swell and fade.
function flickOf(look, t, seed) {
  if (look.flicker === 2) return 0.55 + 0.5 * (0.5 + 0.5 * Math.sin((t * PI2) / SETTINGS.breathPeriod + seed));
  return 0.85 + 0.15 * noise(seed * 10, t * 2);
}

/* Draw one lantern. `look` has shape, colour, pattern, charm, light and flicker.
   o: { x, y, s, glow (0 to 2), alpha, angle, swing, flick,
        morph (an outline from blendOutline), colourFrom, colourMix, lightFrom, lightMix } */
function drawLantern(ctx, look, o) {
  const s = o.s;
  const glow = o.glow || 0;
  const flick = o.flick === undefined ? 1 : o.flick;
  const lc = lightColours(look.light, o.lightFrom, o.lightMix);
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.globalAlpha = o.alpha === undefined ? 1 : o.alpha;

  if (glow > 0.02) {            // halo in the light colour: what you see first from far away
    const r = s * (1.25 + 0.7 * glow) * (0.9 + 0.1 * flick);
    const a = 0.46 * Math.min(1.4, glow) * flick;
    const h = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, r);
    h.addColorStop(0, rgba(lc.rgb, a));
    h.addColorStop(0.4, rgba(lc.rgb, a * 0.45));
    h.addColorStop(1, rgba(lc.rgb, 0));
    ctx.fillStyle = h;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, PI2);
    ctx.fill();
  }

  ctx.rotate(o.angle || 0);

  const morph = o.morph || null;
  if (o.cache) {
    // Sky lanterns reuse a ready-made picture of their paper body (much faster).
    // A blurred picture (o.blur px) already has its charm, hanging straight.
    const sp = lanternSprite(look, s, glow, o.blur || 0);
    ctx.drawImage(sp.canvas, -sp.w / 2, -sp.cy, sp.w, sp.h);
  } else {
    let rgb = hexToRgb(COLOURS[look.colour - 1].hex);
    if (o.colourMix !== undefined && o.colourMix < 1) {
      rgb = mixRgb(hexToRgb(COLOURS[o.colourFrom - 1].hex), rgb, o.colourMix);
    }
    drawBody(ctx, look.shape, look.pattern, s, rgb, glow, flick, morph, lc);
  }

  // Live light through the paper, so the flicker or breathing shows even on cached bodies.
  if (glow > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const inner = ctx.createRadialGradient(0, s * 0.1, 0, 0, s * 0.05, s * 0.42);
    inner.addColorStop(0, rgba(lc.core, clamp(0.24 * Math.min(1.2, glow) * (flick - 0.45), 0, 0.5)));
    inner.addColorStop(1, rgba(lc.rgb, 0));
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.42, 0, PI2);
    ctx.fill();
    ctx.restore();
  }
  if (!(o.cache && o.blur)) drawCharm(ctx, look.charm, look.shape, s, o.swing || 0, morph ? morph.b.bot : undefined);
  ctx.restore();
}

// Cached pictures of lantern bodies, keyed by look, size, glow (in steps of 0.1) and blur.
// A blurred picture also holds the charm, and is taller to make room for it.
const spriteCache = new Map();
function lanternSprite(look, s, glow, blur) {
  const pd = pixelDensity();
  const gq = Math.round(glow * 10) / 10;
  const size = Math.round(s);
  const key = look.shape + '|' + look.colour + '|' + look.pattern + '|' + look.light + '|' + gq + '|' + size + '|' + pd +
    (blur ? '|' + look.charm + '|b' + blur : '');
  let sp = spriteCache.get(key);
  if (!sp) {
    const pad = blur ? Math.ceil(blur * 3) : 0;
    const w = Math.ceil(size * 1.3) + pad * 2;
    const h = Math.ceil(size * (blur ? 2.25 : 1.75)) + pad * 2;
    const cy = size * 0.9 + pad;
    let canvas = document.createElement('canvas');
    canvas.width = Math.ceil(w * pd);
    canvas.height = Math.ceil(h * pd);
    const g = canvas.getContext('2d');
    g.scale(pd, pd);
    g.translate(w / 2, cy);
    drawBody(g, look.shape, look.pattern, size, hexToRgb(COLOURS[look.colour - 1].hex), gq, 1, null, LIGHTS[look.light - 1]);
    if (blur) {
      drawCharm(g, look.charm, look.shape, size, 0);
      const soft = document.createElement('canvas');
      soft.width = canvas.width;
      soft.height = canvas.height;
      const sg = soft.getContext('2d');
      sg.filter = 'blur(' + blur * pd + 'px)';
      sg.drawImage(canvas, 0, 0);
      canvas = soft;
    }
    sp = { canvas, w, h, cy };
    if (spriteCache.size > 500) spriteCache.clear();
    spriteCache.set(key, sp);
  }
  return sp;
}

// A lantern that became a star: a bright four-pointed star with a glow.
function drawWishStar(ctx, x, y, s, alpha, pulse) {
  const r = s * (0.3 + 0.05 * pulse);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.2);
  g.addColorStop(0, 'rgba(255,240,200,0.55)');
  g.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 3.2, 0, PI2);
  ctx.fill();
  ctx.fillStyle = '#FFF6DA';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.26;
    if (i) ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The ten light dots that mirror the LED strip. level is 0 to 10 LEDs.
function drawDots(ctx, cx, y, w, level, mode, rgb, t) {
  const n = SETTINGS.leds;
  const gap = w / (n - 1);
  const r = clamp(w * 0.022, 4, 7);
  for (let i = 0; i < n; i++) {
    const x = cx - w / 2 + i * gap;
    const lit = clamp(level - i, 0, 1);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI2);
    ctx.fill();
    if (lit <= 0) continue;
    let c = rgb;
    let a = lit;
    if (mode === 'full') { c = [255, 200, 90]; a = 0.65 + 0.35 * Math.sin(t * 3); }
    if (mode === 'warm') c = [255, 138, 31];
    ctx.save();
    ctx.shadowColor = rgba(c, 0.9);
    ctx.shadowBlur = r * 2.5;
    ctx.fillStyle = rgba(c, a);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, PI2);
    ctx.fill();
    ctx.restore();
  }
}

// Is the point (px, py) on this lantern, 20 px around its body and charm?
function hitLantern(px, py, sx, sy, s, shape) {
  const b = BODY[shape];
  const pad = SETTINGS.hitPad;
  return Math.abs(px - sx) <= b.hw * s + pad &&
    py >= sy - b.top * s - pad && py <= sy + b.bot * s + 0.35 * s + pad;
}

/* =====================================================================
   11. THE SKY: camera, stars, shooting star, lucky phrase,
       golden fish, clouds and the height bar
   ===================================================================== */
// The sidebar's width on the left, and the tab bar's height at the bottom on phones.
// Both come from style.css (--side and the sidebar itself), read again whenever the window changes.
let SIDE = 64;
let BAR = 0;
const narrowMQ = window.matchMedia('(max-width: 760px)');
const coarseMQ = window.matchMedia('(pointer: coarse)');   // a finger rather than a mouse
function readLayout() {
  SIDE = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--side')) || 0;
  BAR = narrowMQ.matches ? $('sidebar').offsetHeight : 0;
}
const worldH = () => window.innerHeight * SETTINGS.skyScreens;
const maxView = () => worldH() - window.innerHeight;
const camTop = () => worldH() - window.innerHeight - S.view;
const skyLeft = () => SIDE + 30;
const skyRight = () => window.innerWidth - 40;
const xToScreen = (x) => mix(skyLeft(), skyRight(), x / 100);

// Height 0% sits a little above the bottom of the sky, 100% near the top.
function hToWorldY(h) {
  const H = window.innerHeight;
  return mix(worldH() - H * 0.2, H * 0.05, h / 100);
}
const hToScreenY = (h) => hToWorldY(h) - camTop();
function screenYToH(y) {
  const H = window.innerHeight;
  const wy = y + camTop();
  return ((worldH() - H * 0.2 - wy) / (worldH() - H * 0.25)) * 100;
}
// The view position that puts height h at 42% of the screen.
function viewFor(h) {
  const H = window.innerHeight;
  return clamp(worldH() - H - (hToWorldY(h) - H * 0.42), 0, maxView());
}

// Stars that became wishes sit in the top band, 95% to 100%.
function starH(l) {
  let n = 0;
  for (const ch of l.id) n = (n * 31 + ch.charCodeAt(0)) % 997;
  return 95.5 + (n % 40) / 10;
}

// --- The painted night sky ---
// A deep gradient, then two textures over it: soft gouache-like brush marks with a
// fine grain, and a faint web of rippling light, like moonlight on water. Each is
// painted once into a small tile that repeats, so the whole sky costs little to draw.
let paintPattern = null;
let ripplePattern = null;

// Draw a mark at (x, y) and at its copies one tile away, so tiles join without seams.
function wrapDraw(size, x, y, reach, fn) {
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      const px = x + ox;
      const py = y + oy;
      if (px + reach < 0 || px - reach > size || py + reach < 0 || py - reach > size) continue;
      fn(px, py);
    }
  }
}

function makePaintTile() {
  const N = 512;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  // Soft, long brush marks, a little lighter or darker than the sky
  for (let i = 0; i < 70; i++) {
    const len = rand(60, 220);
    const th = rand(10, 34);
    const ang = rand(-0.35, 0.35);
    const col = Math.random() < 0.5 ? '120,150,230' : '5,10,35';
    const a = rand(0.025, 0.06);
    wrapDraw(N, rand(0, N), rand(0, N), len, (px, py) => {
      g.save();
      g.translate(px, py);
      g.rotate(ang);
      g.scale(len / th, 1);
      const grad = g.createRadialGradient(0, 0, 0, 0, 0, th);
      grad.addColorStop(0, 'rgba(' + col + ',' + a + ')');
      grad.addColorStop(1, 'rgba(' + col + ',0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, th, 0, PI2);
      g.fill();
      g.restore();
    });
  }
  // Fine grain, like pigment on paper
  const grain = new ImageData(N, N);
  const d = grain.data;
  for (let i = 0; i < d.length; i += 4) {
    const light = Math.random() < 0.5;
    d[i] = light ? 200 : 0;
    d[i + 1] = light ? 215 : 0;
    d[i + 2] = light ? 255 : 20;
    d[i + 3] = Math.random() * (light ? 14 : 22);
  }
  const gc = document.createElement('canvas');
  gc.width = gc.height = N;
  gc.getContext('2d').putImageData(grain, 0, 0);
  g.drawImage(gc, 0, 0);
  return c;
}

// Rippling light: the thin borders between wobbly cells, brightest where cells meet,
// which is how light looks on the bottom of a pool or on the sea at night.
function makeRippleTile() {
  const N = 384;
  const G = 6;                       // cells across the tile
  const cell = N / G;
  const pts = [];
  for (let gy = 0; gy < G; gy++) {
    for (let gx = 0; gx < G; gx++) pts.push([(gx + rand(0.15, 0.85)) * cell, (gy + rand(0.15, 0.85)) * cell]);
  }
  const ph = Array.from({ length: 10 }, () => rand(0, PI2));
  const img = new ImageData(N, N);
  const d = img.data;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      // A wave-shaped warp bends the cell borders like ripples. It repeats with the tile.
      let wx = x + 16 * Math.sin((y / N) * PI2 * 2 + ph[0]) + 9 * Math.sin((x / N) * PI2 * 3 + ph[1]);
      let wy = y + 16 * Math.sin((x / N) * PI2 * 2 + ph[2]) + 9 * Math.sin((y / N) * PI2 * 3 + ph[3]);
      wx = ((wx % N) + N) % N;
      wy = ((wy % N) + N) % N;
      const cx = Math.floor(wx / cell);
      const cy = Math.floor(wy / cell);
      let f1 = 1e9;
      let f2 = 1e9;
      for (let j = -1; j <= 1; j++) {
        for (let i = -1; i <= 1; i++) {
          const gx = cx + i;
          const gy = cy + j;
          const p = pts[((gy + G) % G) * G + ((gx + G) % G)];
          const px = p[0] + Math.floor(gx / G) * N;   // a neighbour across the edge sits one tile away
          const py = p[1] + Math.floor(gy / G) * N;
          const dist = Math.hypot(wx - px, wy - py);
          if (dist < f1) { f2 = f1; f1 = dist; } else if (dist < f2) f2 = dist;
        }
      }
      // Lines swell and thin from place to place, and fade out in patches, so the web breaks up
      const width = 1.6 + 3.2 * (0.5 + 0.5 * Math.sin((x / N) * PI2 * 2 + ph[4]) * Math.sin((y / N) * PI2 + ph[5]));
      const line = Math.exp(-(f2 - f1) / width);
      const wave = 0.5 + 0.5 * Math.sin((x / N) * PI2 + ph[6]) * Math.sin((y / N) * PI2 * 2 + ph[7]) +
        0.25 * Math.sin((x / N) * PI2 * 3 + ph[8]) * Math.sin((y / N) * PI2 * 3 + ph[9]);
      const patch = Math.pow(clamp(wave, 0, 1), 1.6);
      const k = (y * N + x) * 4;
      d[k] = 140;
      d[k + 1] = 190;
      d[k + 2] = 255;
      d[k + 3] = 255 * line * patch;
    }
  }
  const raw = document.createElement('canvas');
  raw.width = raw.height = N;
  raw.getContext('2d').putImageData(img, 0, 0);
  // Soften it like wet paint: blur a 3 by 3 block of tiles and keep the middle, so it still tiles
  const big = document.createElement('canvas');
  big.width = big.height = N * 3;
  const bg = big.getContext('2d');
  bg.filter = 'blur(1.2px)';
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) bg.drawImage(raw, i * N, j * N);
  const c = document.createElement('canvas');
  c.width = c.height = N;
  c.getContext('2d').drawImage(big, N, N, N, N, 0, 0, N, N);
  return c;
}

// top and bottom: where the sky's top and bottom are on screen, so the sky scrolls with the view.
// dx slides the painting sideways (Welcome parallax); ripple is how bright the rippling light is.
function skyGradient(ctx, top, bottom, t = 0, dx = 0, ripple = SETTINGS.skyRipple) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, '#0A1035');
  g.addColorStop(0.35, '#13215A');
  g.addColorStop(0.62, '#1E3170');
  g.addColorStop(0.85, '#2C2F6A');
  g.addColorStop(1, '#3E2C58');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (!paintPattern) {
    paintPattern = ctx.createPattern(makePaintTile(), 'repeat');
    ripplePattern = ctx.createPattern(makeRippleTile(), 'repeat');
  }
  // Brush marks and grain, fixed to the sky
  paintPattern.setTransform(new DOMMatrix().translate(dx, top));
  ctx.fillStyle = paintPattern;
  ctx.fillRect(0, 0, W, H);
  // Rippling light: two copies drifting different ways, so it shimmers slowly like water
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ripple;
  ctx.fillStyle = ripplePattern;
  ripplePattern.setTransform(new DOMMatrix().translate(dx + t * 6, top + t * 3).scale(2));
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = ripple * 0.6;
  ripplePattern.setTransform(new DOMMatrix().translate(dx - t * 5, top - t * 2).rotate(28).scale(2.6));
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// --- Star trails on Welcome ---
// See-through arcs circling the moon, like a long-exposure photo of the night sky.
// They are painted once onto two big see-through layers centred on the moon: one of
// clockwise trails and one of anticlockwise trails. Each frame the two layers just
// turn, in opposite directions, so it costs two image draws however many trails there are.
const TRAIL_COLOURS = ['200,220,255', '120,215,255', '110,140,255', '170,125,255', '215,130,235'];
let trailLayers = null;

function buildTrailLayers(W, H) {
  const reach = Math.hypot(W * 0.9, H * 0.85);   // the farthest corner from the moon, with a margin
  const R = 0.75;                                 // layer pixels per screen pixel
  const layer = (dir, count, speed) => {
    const size = Math.ceil(reach * 2 * R);
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.scale(R, R);
    g.translate(reach, reach);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * (reach - 30) + 30;   // spread evenly over the screen
      const a0 = rand(0, PI2);
      const len = Math.min(rand(0.12, 0.55), 700 / r);         // no trail longer than 700 px
      const col = pickOne(TRAIL_COLOURS);
      const alpha = rand(0.08, 0.26);
      const width = rand(0.6, 1.8);
      g.lineWidth = width;
      g.setLineDash(Math.random() < 0.2 ? [2, 9] : []);
      // Faint at the tail, brightest at the head, which leads in the direction of turning
      const steps = 6;
      for (let k = 0; k < steps; k++) {
        const s0 = a0 + dir * len * (k / steps);
        const s1 = a0 + dir * len * ((k + 1) / steps);
        g.strokeStyle = 'rgba(' + col + ',' + (alpha * (k + 1)) / steps + ')';
        g.beginPath();
        g.arc(0, 0, r, Math.min(s0, s1), Math.max(s0, s1));
        g.stroke();
      }
      // Some trails end in a small bright point, like the star itself
      if (Math.random() < 0.25) {
        const ha = a0 + dir * len;
        g.setLineDash([]);
        g.fillStyle = 'rgba(235,240,255,' + Math.min(1, alpha * 1.6) + ')';
        g.beginPath();
        g.arc(Math.cos(ha) * r, Math.sin(ha) * r, width * 1.1, 0, PI2);
        g.fill();
      }
    }
    return { canvas: c, reach, speed: dir * speed };
  };
  const n = SETTINGS.welcomeTrails;
  trailLayers = {
    key: W + 'x' + H,
    layers: [layer(1, Math.ceil(n / 2), SETTINGS.trailSpin), layer(-1, Math.floor(n / 2), SETTINGS.trailSpin * 0.75)],
  };
}

function drawTrails(ctx, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (!trailLayers || trailLayers.key !== W + 'x' + H) buildTrailLayers(W, H);
  const { x: cx, y: cy } = moonSpot();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const L of trailLayers.layers) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(L.speed * t);                     // positive turns clockwise
    ctx.drawImage(L.canvas, -L.reach, -L.reach, L.reach * 2, L.reach * 2);
    ctx.restore();
  }
  ctx.restore();
}

// --- Stars ---
let skyStars = [];
let welcomeStars = [];
function makeStars() {
  const make = (n) => Array.from({ length: n }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() < 0.08 ? rand(1.2, 1.9) : rand(0.4, 1.1),
    phase: rand(0, PI2),
    speed: rand(0.4, 1.6),
    base: rand(0.35, 0.95),
  }));
  welcomeStars = make(SETTINGS.starsPerScreen);
  skyStars = make(SETTINGS.starsPerScreen * SETTINGS.skyScreens);
}

// dx shifts every star sideways (Welcome parallax).
function drawStars(ctx, list, t, mapY, dimness, dx) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const boost = t - S.starBoost < 1 ? 1.8 : 1;
  ctx.fillStyle = '#FFF4DC';
  for (const st of list) {
    const y = mapY(st.y);
    if (y < -4 || y > H + 4) continue;
    const a = st.base * (0.55 + 0.45 * Math.sin(t * st.speed + st.phase)) * dimness * boost;
    ctx.globalAlpha = clamp(a, 0, 1);
    ctx.beginPath();
    ctx.arc(st.x * W + (dx || 0), y, st.r, 0, PI2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* --- Welcome scenery: lanterns at three depths, and the moon ---
   Far: tiny faint decorative lanterns drifting slowly upwards.
   Middle: the saved lanterns, as before.
   Near: a few large, bright, softly blurred decorative lanterns at the edges.
   Each layer slides a little as the cursor moves, the near ones most. */
const scenery = { far: [], near: [], moonPhase: 0 };

function randomLook() {
  return {
    shape: randInt(1, SHAPES.length), colour: randInt(1, COLOURS.length), pattern: randInt(1, PATTERNS.length),
    charm: randInt(1, CHARMS.length), light: Math.random() < 0.6 ? 1 : randInt(1, LIGHTS.length), flicker: randInt(1, FLICKERS.length),
  };
}

function makeScenery() {
  scenery.far = Array.from({ length: SETTINGS.farLanterns }, () => Object.assign(randomLook(), {
    x: rand(0.05, 0.97),
    y0: Math.random(),          // place along the drift, 0 top to 1 bottom of the band
    size: rand(0.17, 0.3),      // times the sky lantern size
    speed: rand(0.005, 0.012),  // share of the band per second (about 2 to 5 minutes to cross)
    alpha: rand(0.28, 0.5),
    phase: rand(0, PI2),
  }));
  // Placed by hand for the composition: away from the title, the button and the moon.
  scenery.near = [
    { look: { shape: 1, colour: 1, pattern: 3, charm: 1, light: 1, flicker: 2 }, x: 0.15, y: 0.52, size: 2.3, phase: 1.2 },
    { look: { shape: 3, colour: 3, pattern: 5, charm: 2, light: 1, flicker: 1 }, x: 0.905, y: 0.6, size: 2.0, phase: 4.1 },
    { look: { shape: 6, colour: 4, pattern: 1, charm: 5, light: 3, flicker: 1 }, x: 0.2, y: 0.13, size: 1.3, phase: 2.6 },
  ];
  scenery.moonPhase = moonPhase(new Date());
}

// Where the moon is in its 29.5-day cycle, from 0 (new) through 0.5 (full) back to 1,
// counted from a known new moon on 6 January 2000 at 18:14 UTC.
function moonPhase(date) {
  const synodic = 29.530588853;
  const days = (date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000;
  return (((days / synodic) % 1) + 1) % 1;
}

// The parallax follows the cursor's offset from the centre on a soft spring, so the layers
// glide after it and settle with a little overshoot. When the cursor is still, a slow sway
// keeps the scene breathing. None of this for visitors who ask their system for less motion.
const reduceMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
let titleEl = null;
function updateParallax(dt, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  let tx = 0;
  let ty = 0;
  if (!reduceMotion.matches) {
    if (S.mx > -900) {
      tx = clamp((S.mx - (SIDE + W) / 2) / ((W - SIDE) / 2), -1, 1);
      ty = clamp((S.my - H / 2) / (H / 2), -1, 1);
    }
    tx = clamp(tx + SETTINGS.parallaxSway * Math.sin(t * 0.21), -1, 1);
    ty = clamp(ty + SETTINGS.parallaxSway * Math.sin(t * 0.17 + 1.3), -1, 1);
  }
  const step = Math.min(dt, 0.05);
  const k = SETTINGS.parallaxSpring;
  const c = SETTINGS.parallaxDamping;
  S.parV.x += ((tx - S.par.x) * k - S.parV.x * c) * step;
  S.parV.y += ((ty - S.par.y) * k - S.parV.y * c) * step;
  S.par.x += S.parV.x * step;
  S.par.y += S.parV.y * step;
  // The title floats at its own depth, between the moon and the far lanterns
  if (!titleEl) titleEl = $('title');
  titleEl.style.transform = 'translate(' + parX('title').toFixed(1) + 'px,' + parY('title').toFixed(1) + 'px)';
}
// The shift for a layer: it moves against the cursor, as if the visitor leaned to look around.
const parX = (layer) => -S.par.x * SETTINGS.parallax[layer];
const parY = (layer) => -S.par.y * SETTINGS.parallax[layer] * 0.75;

// Where the moon sits on Welcome. On phones it moves up into the corner, above the title, and is smaller.
function moonSpot() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (narrowMQ.matches) return { x: W * 0.84 + parX('moon'), y: H * 0.06 + parY('moon'), r: clamp(W * 0.085, 24, 38) };
  return { x: W * 0.86 + parX('moon'), y: H * 0.19 + parY('moon'), r: clamp(H * 0.052, 28, 54) };
}

function drawMoon(ctx, t) {
  const { x, y, r } = moonSpot();
  const p = scenery.moonPhase;
  const k = Math.cos(p * PI2);              // 1 at new moon, 0 at the quarters, -1 at full
  const lit = (1 - k) / 2;                  // share of the disc that is lit
  const waxing = p < 0.5;

  // Moonlight on the sky, then a close halo. Both stay a little visible even near new moon.
  const sky = ctx.createRadialGradient(x, y, r, x, y, r * 9);
  sky.addColorStop(0, 'rgba(196,208,255,' + (0.05 + 0.12 * lit) + ')');
  sky.addColorStop(1, 'rgba(196,208,255,0)');
  ctx.fillStyle = sky;
  ctx.fillRect(x - r * 9, y - r * 9, r * 18, r * 18);
  const halo = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 3);
  halo.addColorStop(0, 'rgba(240,236,222,' + (0.1 + 0.26 * lit) * (0.96 + 0.04 * Math.sin(t * 0.7)) + ')');
  halo.addColorStop(1, 'rgba(240,236,222,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 3, 0, PI2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  // The dark part hides the stars behind it and still shows faintly, lit by the Earth.
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, PI2);
  ctx.fillStyle = '#0F173F';
  ctx.fill();
  ctx.fillStyle = 'rgba(150,162,205,0.16)';
  ctx.fill();

  // The lit part: half the disc, plus or minus half an ellipse along the shadow line.
  ctx.beginPath();
  if (waxing) {                             // lit on the right (as seen from the northern hemisphere)
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false);
    if (k > 0) ctx.ellipse(0, 0, r * k, r, 0, Math.PI / 2, -Math.PI / 2, true);
    else ctx.ellipse(0, 0, -r * k, r, 0, Math.PI / 2, Math.PI * 1.5, false);
  } else {                                  // lit on the left
    ctx.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true);
    if (k > 0) ctx.ellipse(0, 0, r * k, r, 0, Math.PI / 2, Math.PI * 1.5, false);
    else ctx.ellipse(0, 0, -r * k, r, 0, Math.PI / 2, -Math.PI / 2, true);
  }
  ctx.closePath();
  const face = ctx.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r);
  face.addColorStop(0, '#FFFBEF');
  face.addColorStop(1, '#E4DCC8');
  ctx.fillStyle = face;
  ctx.shadowColor = 'rgba(255,246,222,0.8)';
  ctx.shadowBlur = r * 0.45;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.clip();
  // Soft grey seas with blurred edges, the same whatever the phase.
  [[-0.28, -0.2, 0.32, 0.2], [0.1, -0.34, 0.2, 0.15], [0.26, 0.06, 0.26, 0.17], [-0.06, 0.3, 0.24, 0.13],
    [0.44, -0.12, 0.14, 0.11], [-0.44, 0.16, 0.16, 0.11], [0.12, 0.42, 0.12, 0.09]].forEach(([mx, my, mr, a]) => {
    const sea = ctx.createRadialGradient(mx * r, my * r, 0, mx * r, my * r, mr * r);
    sea.addColorStop(0, 'rgba(138,130,128,' + a + ')');
    sea.addColorStop(0.6, 'rgba(138,130,128,' + a * 0.6 + ')');
    sea.addColorStop(1, 'rgba(138,130,128,0)');
    ctx.fillStyle = sea;
    ctx.fillRect((mx - mr) * r, (my - mr) * r, 2 * mr * r, 2 * mr * r);
  });
  ctx.restore();
}

function drawFarLanterns(ctx, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const s0 = skyLanternSize();
  const dx = parX('far');
  const dy = parY('far');
  for (const f of scenery.far) {
    const k = (((f.y0 - t * f.speed) % 1) + 1) % 1;      // drifts up, then starts again at the bottom
    const fade = clamp(Math.min(k, 1 - k) / 0.12, 0, 1);
    drawLantern(ctx, f, {
      x: f.x * W + dx,
      y: H * (0.03 + 0.72 * k) + dy,
      s: s0 * f.size,
      glow: 0.6,
      alpha: f.alpha * fade,
      angle: Math.sin(t * 0.5 + f.phase) * 0.04,
      flick: flickOf(f, t, f.phase),
      cache: true,
    });
  }
}

function drawNearLanterns(ctx, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const s0 = skyLanternSize();
  const dx = parX('near');
  const dy = parY('near');
  const narrow = narrowMQ.matches;   // on phones: smaller, pushed to the edges, the top one above the title
  for (const n of scenery.near) {
    const nx = narrow ? (n.x < 0.5 ? n.x - 0.06 : n.x + 0.04) : n.x;
    const ny = narrow && n.y < 0.3 ? 0.05 : n.y;
    drawLantern(ctx, n.look, {
      x: nx * W + dx,
      y: ny * H + Math.sin(t * 0.45 + n.phase) * 6 + dy,
      s: s0 * n.size * (narrow ? 0.55 : 1),
      glow: 1,
      alpha: 0.92,
      angle: Math.sin(t * 0.4 + n.phase) * 0.035,
      flick: flickOf(n.look, t, n.phase),
      cache: true,
      blur: SETTINGS.nearBlur,
    });
  }
}

// --- Shooting stars (Welcome only) ---
// Drawn like an anime comet: a white-hot head with a soft pink rim, a ribbon
// tail running from ice white through cyan and blue to violet that ripples
// as it flies, and little coloured sparks splashing off behind the head.
// Sometimes two or three fall together, side by side.
// Gradient stops along the tail: [position, colour, alpha].
const COMET_GLOW = [[0, [140, 230, 255], 0.45], [0.3, [70, 190, 255], 0.3], [0.65, [130, 110, 255], 0.15], [1, [255, 130, 210], 0]];
const COMET_BODY = [[0, [240, 253, 255], 0.95], [0.08, [150, 240, 255], 0.92], [0.28, [80, 215, 255], 0.8], [0.55, [80, 140, 255], 0.5], [0.8, [165, 110, 255], 0.25], [1, [255, 140, 215], 0]];
const COMET_WISP = [[0, [255, 255, 255], 0.6], [0.3, [200, 240, 255], 0.3], [0.75, [180, 200, 255], 0]];
const COMET_CORE = [[0, [255, 255, 255], 1], [0.2, [225, 250, 255], 0.65], [0.5, [160, 230, 255], 0]];
const SPARK_COLOURS = [[255, 255, 255], [255, 255, 255], [150, 238, 255], [110, 170, 255], [255, 170, 225], [255, 170, 225], [255, 214, 170], [190, 160, 255]];

function spawnShooting(t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const fromLeft = Math.random() < 0.5;
  const tilt = rand(0.35, 0.6);
  const x0 = fromLeft ? rand(0.12, 0.4) * W : rand(0.6, 0.88) * W;
  const y0 = rand(0.05, 0.25) * H;
  let n = 1;
  if (Math.random() < SETTINGS.shootingGroup) n = Math.random() < 0.4 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const a = (fromLeft ? tilt : Math.PI - tilt) + rand(-0.05, 0.05);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    // The side direction always points down, so a positive bend droops.
    const flip = ux > 0 ? 1 : -1;
    const nx = -uy * flip;
    const ny = ux * flip;
    // Companions fly beside the leader, one on each side, a moment later.
    const side = i === 0 ? 0 : (i === 1 ? 1 : -1) * rand(50, 110);
    const along = i === 0 ? 0 : rand(-70, 50);
    const dist = rand(0.38, 0.52) * W;
    S.shootings.push({
      x0: x0 + nx * side + ux * along,
      y0: y0 + ny * side + uy * along,
      ux, uy, nx, ny, dist,
      bend: rand(0, 0.06) * dist,
      cross: rand(SETTINGS.shootingCrossMin, SETTINGS.shootingCrossMax),
      size: i === 0 ? rand(0.9, 1.1) : rand(0.5, 0.8),
      seed: rand(0, 100),
      emit: 0,
      t0: t + (i === 0 ? 0 : rand(0.15, 0.9)),
    });
  }
}

// Where a star is at progress q (0 = start, 1 = end) along its gently drooping path.
function shootingAt(sh, q) {
  return {
    x: sh.x0 + sh.ux * sh.dist * q + sh.nx * sh.bend * q * q,
    y: sh.y0 + sh.uy * sh.dist * q + sh.ny * sh.bend * q * q,
  };
}

function shootingHead(sh, t) {
  const p = (t - sh.t0) / sh.cross;
  const at = shootingAt(sh, p);
  return { x: at.x, y: at.y, p };
}

// Brightness: fades in as it appears, burns out over the last fifth.
const shootingFade = (p) => clamp(p / 0.07, 0, 1) * clamp((1 - p) / 0.2, 0, 1);

function drawShooting(ctx, t, dt) {
  const had = S.shootings.length > 0;
  S.shootings = S.shootings.filter((sh) => shootingHead(sh, t).p <= 1);
  if (had && !S.shootings.length) S.nextShooting = t + rand(SETTINGS.shootingMin, SETTINGS.shootingMax);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';   // overlapping light adds up, like real glow
  const heads = [];
  for (const sh of S.shootings) {
    const h = shootingHead(sh, t);
    if (h.p < 0) continue;                     // a companion still waiting to appear
    const f = shootingFade(h.p);
    drawCometTail(ctx, sh, h, t, f);
    shedSparks(sh, h, dt, f);
    heads.push({ sh, h, f });
  }
  drawSparks(ctx, t, dt);
  for (const { sh, h, f } of heads) drawCometHead(ctx, sh, h, t, f);
  ctx.restore();
}

function drawCometTail(ctx, sh, h, t, f) {
  const N = 48;
  const len = SETTINGS.shootingTail * sh.size;
  const tailQ = len / sh.dist;
  const vis = Math.min(1, h.p / tailQ);       // the tail grows out as the star appears
  const end = shootingAt(sh, h.p - tailQ);
  const maxW = 12 * sh.size;
  const amp = 14 * sh.size;
  const pts = [];
  for (let k = 0; k <= N; k++) {
    const s = Math.pow(k / N, 1.5) * vis;       // more points near the head, where the shape turns
    const c = shootingAt(sh, h.p - s * tailQ);
    // A ripple runs down the tail, growing towards its end; the wisp sways on its own.
    const off = amp * Math.pow(s, 1.3) * (Math.sin(s * 7 - t * 5.5 + sh.seed) + 0.35 * Math.sin(s * 13 - t * 8.5 + sh.seed * 2));
    const wisp = off + 7 * sh.size * s * Math.sin(s * 5 - t * 4 + sh.seed + 2);
    const breathe = 1 + 0.12 * Math.sin(t * 9 + s * 10 + sh.seed);
    const nose = Math.sqrt(Math.min(1, s / 0.1));  // a rounded front instead of a flat cut
    const w = maxW * Math.pow(1 - s, 1.3) * (0.15 + 0.85 * nose) * breathe * clamp((vis - s) / 0.12, 0, 1);
    pts.push({ x: c.x + sh.nx * off, y: c.y + sh.ny * off, wx: c.x + sh.nx * wisp, wy: c.y + sh.ny * wisp, w });
  }
  const layer = (stops, widthMul, useWisp) => {
    cometRibbon(ctx, pts, sh.nx, sh.ny, widthMul, useWisp);
    ctx.fillStyle = cometGradient(ctx, h.x, h.y, end.x, end.y, stops, f);
    ctx.fill();
  };
  layer(COMET_GLOW, 4, false);
  layer(COMET_BODY, 1, false);
  layer(COMET_WISP, 0.3, true);
  layer(COMET_CORE, 0.35, false);
}

function cometRibbon(ctx, pts, nx, ny, mul, useWisp) {
  ctx.beginPath();
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    const w = (p.w * mul) / 2;
    const x = (useWisp ? p.wx : p.x) + nx * w;
    const y = (useWisp ? p.wy : p.y) + ny * w;
    if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  for (let k = pts.length - 1; k >= 0; k--) {
    const p = pts[k];
    const w = (p.w * mul) / 2;
    ctx.lineTo((useWisp ? p.wx : p.x) - nx * w, (useWisp ? p.wy : p.y) - ny * w);
  }
  ctx.closePath();
}

function cometGradient(ctx, x1, y1, x2, y2, stops, f) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [o, c, a] of stops) g.addColorStop(o, rgba(c, a * f));
  return g;
}

function drawCometHead(ctx, sh, h, t, f) {
  const r = 28 * sh.size;
  const fl = f * (0.88 + 0.12 * Math.sin(t * 23 + sh.seed));
  const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r);
  g.addColorStop(0, rgba([255, 255, 255], fl));
  g.addColorStop(0.15, rgba([215, 248, 255], 0.9 * fl));
  g.addColorStop(0.4, rgba([110, 205, 255], 0.35 * fl));
  g.addColorStop(0.7, rgba([255, 150, 215], 0.12 * fl));
  g.addColorStop(1, 'rgba(255,150,215,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(h.x, h.y, r, 0, PI2);
  ctx.fill();
  // A slowly turning four-point glint.
  const L = 15 * sh.size * (0.85 + 0.15 * Math.sin(t * 7 + sh.seed));
  const w = 1.3 * sh.size;
  const rot = t * 0.8 + sh.seed;
  ctx.fillStyle = rgba([235, 250, 255], 0.75 * fl);
  for (let i = 0; i < 2; i++) {
    const cx = Math.cos(rot + i * Math.PI / 2);
    const cy = Math.sin(rot + i * Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(h.x + cx * L, h.y + cy * L);
    ctx.lineTo(h.x - cy * w, h.y + cx * w);
    ctx.lineTo(h.x - cx * L, h.y - cy * L);
    ctx.lineTo(h.x + cy * w, h.y - cx * w);
    ctx.closePath();
    ctx.fill();
  }
}

// --- Sparks: dots and little dashes that twinkle and fade ---
function addSpark(x, y, vx, vy, life, r, len, dirX, dirY) {
  if (S.sparks.length > 400) return;
  S.sparks.push({ x, y, vx, vy, age: 0, life, r, dx: dirX * len, dy: dirY * len, c: pickOne(SPARK_COLOURS), phase: rand(0, PI2) });
}

function shedSparks(sh, h, dt, f) {
  if (f < 0.3) return;
  sh.emit += SETTINGS.shootingSparks * sh.size * dt;
  while (sh.emit >= 1) {
    sh.emit -= 1;
    const back = rand(-20, 40);
    const spread = rand(-55, 55);
    const j = rand(-4, 4) * sh.size;
    addSpark(h.x + sh.nx * j, h.y + sh.ny * j,
      -sh.ux * back + sh.nx * spread, -sh.uy * back + sh.ny * spread,
      rand(0.5, 1.3), rand(1.2, 3) * sh.size,
      Math.random() < 0.4 ? rand(4, 10) * sh.size : 0, -sh.ux, -sh.uy);
  }
}

// A caught star bursts into sparks; companions that have not appeared yet are called off.
function catchShooting(sh, h, t) {
  S.shootings = S.shootings.filter((o) => o !== sh && shootingHead(o, t).p >= 0);
  for (let k = 0; k < 28; k++) {
    const a = rand(0, PI2);
    const v = rand(40, 170);
    addSpark(h.x, h.y, Math.cos(a) * v, Math.sin(a) * v, rand(0.6, 1.4), rand(0.8, 2),
      Math.random() < 0.5 ? rand(4, 9) : 0, -Math.cos(a), -Math.sin(a));
  }
}

function drawSparks(ctx, t, dt) {
  const drag = Math.exp(-1.6 * dt);
  for (const sp of S.sparks) {
    sp.age += dt;
    sp.vx *= drag;
    sp.vy = sp.vy * drag + 18 * dt;           // a faint drift downwards
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
  }
  S.sparks = S.sparks.filter((sp) => sp.age < sp.life);
  ctx.lineCap = 'round';
  for (const sp of S.sparks) {
    const k = sp.age / sp.life;
    const a = Math.pow(1 - k, 1.3) * (0.6 + 0.4 * Math.sin(t * 22 + sp.phase));
    if (sp.dx || sp.dy) {
      ctx.strokeStyle = rgba(sp.c, 0.9 * a);
      ctx.lineWidth = sp.r;
      ctx.beginPath();
      ctx.moveTo(sp.x, sp.y);
      ctx.lineTo(sp.x + sp.dx * (1 - 0.5 * k), sp.y + sp.dy * (1 - 0.5 * k));
      ctx.stroke();
    } else {
      ctx.fillStyle = rgba(sp.c, a);
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r * (1 - 0.4 * k), 0, PI2);
      ctx.fill();
    }
  }
}

// --- Lucky phrase: dim, ripple in, stay, dissipate ---
const LUCKY = '... Good luck awaits you in the following year, little star.';

function luckyDim(t) {
  if (S.lucky === null) return 0;
  const { luckyDim: d, luckyIn: i, luckyHold: h, luckyOut: o } = SETTINGS;
  const e = t - S.lucky;
  if (e < d) return 0.5 * (e / d);
  if (e < d + i + h) return 0.5;
  if (e < d + i + h + o) return 0.5 * (1 - (e - d - i - h) / o);
  return 0;
}

function drawLucky(ctx, t) {
  if (S.lucky === null) return;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const { luckyDim: d, luckyIn: i, luckyHold: h, luckyOut: o } = SETTINGS;
  const e = t - S.lucky;
  if (e > d + i + h + o) { S.lucky = null; $('title').style.opacity = ''; return; }
  const dim = luckyDim(t);
  ctx.fillStyle = 'rgba(3,4,14,' + dim + ')';
  ctx.fillRect(0, 0, W, H);
  $('title').style.opacity = String(1 - dim);

  const cx = SIDE + (W - SIDE) / 2;
  const cy = H * 0.45;
  // Water rings spreading from the centre.
  [d, d + 0.45, d + 0.9, d + i + h].forEach((start) => {
    const k = (e - start) / 2.6;
    if (k <= 0 || k >= 1) return;
    ctx.strokeStyle = 'rgba(255,236,200,' + (0.35 * (1 - k)) + ')';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, k * W * 0.38, k * W * 0.07, 0, 0, PI2);
    ctx.stroke();
  });

  const size = clamp(W * 0.03, 28, 52);
  ctx.font = size + 'px "Dancing Script", cursive';
  ctx.textBaseline = 'middle';
  const chars = Array.from(LUCKY);
  const total = ctx.measureText(LUCKY).width;
  let x = cx - total / 2;
  const outK = clamp((e - d - i - h) / o, 0, 1);
  chars.forEach((ch, k) => {
    const w = ctx.measureText(ch).width;
    const appear = d + (k / chars.length) * i * 0.75;
    let a = clamp((e - appear) / 0.45, 0, 1);
    const settle = clamp((e - appear) / 1.2, 0, 1);
    let y = cy + Math.sin(k * 0.55 - e * 5) * size * 0.35 * (1 - settle);
    let xx = x;
    if (outK > 0) {
      a *= 1 - outK;
      y += Math.sin(k * 1.7) * outK * size * 0.9;
      xx += (x - cx) * outK * 0.25;
    }
    ctx.fillStyle = 'rgba(255,244,222,' + a + ')';
    ctx.fillText(ch, xx, y);
    x += w;
  });
}

// --- Golden fish ---
// A loose stream of cartoon fish. Every fish follows the same gently curving
// path, but with its own delay, place across the stream and slow wobble, so
// the school strings out, bunches up and lets fish overtake each other.
// Bodies (fins, scales, grain, eye) are painted once into sprites; the tails
// are drawn live so they can swish. Each fish leaves a soft shining wake.

// Fish drawing units: nose at x = 50, tail tip at x = -77, body centre near 0.
const FISH_UNITS = 127;
const FISH_LOOKS = [
  { top: '#E0941A', mid: '#FFC53D', belly: '#FFF0B8', line: '#8A4B0C', scale: 'rgba(168,92,12,0.38)',
    shine: 'rgba(255,246,206,0.6)', fin: 'rgba(255,206,92,0.85)', tailTip: 'rgba(255,222,130,0.6)' },
  { top: '#D27F16', mid: '#FBB236', belly: '#FFE2A2', line: '#7E420C', scale: 'rgba(150,78,10,0.38)',
    shine: 'rgba(255,238,190,0.55)', fin: 'rgba(252,190,80,0.85)', tailTip: 'rgba(255,210,120,0.6)' },
  { top: '#E8AE34', mid: '#FFD666', belly: '#FFF6CF', line: '#946014', scale: 'rgba(178,118,22,0.34)',
    shine: 'rgba(255,250,222,0.65)', fin: 'rgba(255,220,120,0.85)', tailTip: 'rgba(255,232,150,0.6)' },
];
const fishSprites = [];

// Turn angle a towards b by the fraction k, the short way round.
function turnTowards(a, b, k) {
  const d = ((((b - a + Math.PI) % PI2) + PI2) % PI2) - Math.PI;
  return a + d * k;
}

function spawnFish(t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  let dir;
  do { dir = randInt(0, 7); } while (dir === S.lastFishDir);
  S.lastFishDir = dir;
  const a = (dir * Math.PI) / 4;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const cx = SIDE + (W - SIDE) / 2 + rand(-0.15, 0.15) * W;
  const cy = H * rand(0.35, 0.65);
  const half = Math.hypot(W, H) * 0.6;
  const members = [];
  for (let k = 0; k < SETTINGS.fishCount; k++) {
    members.push({
      lag: rand(0, SETTINGS.fishSpread),   // how far behind the leader, as a share of the crossing
      side: rand(-1, 1),                    // place across the stream
      // mostly small fish, a few big ones
      size: mix(SETTINGS.fishSizeMin, SETTINGS.fishSizeMax, Math.pow(Math.random(), 1.8)),
      look: randInt(0, FISH_LOOKS.length - 1),
      seed: rand(0, 1000), phase: rand(0, PI2),
      x: NaN, y: NaN, heading: a, flip: ux < -0.25, vx: 0, vy: 0, trail: [], trailAt: -1,
    });
  }
  members.sort((p, q) => p.size - q.size);   // small fish drawn first, behind the big ones
  S.schools.push({
    p: 0,                 // progress along the path, 0 to 1 for the leader
    rate: 1,              // swimming speed, as a share of normal
    noticedAt: null,      // when the school noticed the cursor
    gone: false,          // the fish have left or dissolved; only the wake and glints remain
    ax: cx - ux * half, ay: cy - uy * half, ux, uy, len: 2 * half,
    sway: rand(0.06, 0.1) * H, waves: rand(0.8, 1.4), swayPhase: rand(0, PI2),
    width: 0.07 * H,
    angle: a, members, sparks: [],
  });
}

// The shared path: a straight crossing that sways gently from side to side.
function fishPath(f, s) {
  const along = s * f.len;
  const sway = Math.sin(s * PI2 * f.waves + f.swayPhase) * f.sway;
  return [f.ax + f.ux * along - f.uy * sway, f.ay + f.uy * along + f.ux * sway];
}

function ageTrails(f, t) {
  for (const m of f.members) {
    while (m.trail.length && t - m.trail[0].t > SETTINGS.fishTrail) m.trail.shift();
  }
}

function updateFish(t, dt, mx, my) {
  const sc = window.innerHeight / 800;
  for (const f of S.schools) updateSchool(f, t, dt, mx, my, sc);
  // A school is dropped once its fish are gone and its wake and glints have faded.
  S.schools = S.schools.filter((f) => !f.gone || f.sparks.length || f.members.some((m) => m.trail.length));
}

// How far a school is into noticing the cursor: the glow rises over 0.3 s and holds,
// then after fishNoticeGlow the fish dissolve over fishDissolve.
function fishNoticeState(f, t) {
  if (f.noticedAt === null) return { glow: 0, alpha: 1, dissolve: 0 };
  const u = t - f.noticedAt;
  const d = clamp((u - SETTINGS.fishNoticeGlow) / SETTINGS.fishDissolve, 0, 1);
  return { glow: clamp(u / 0.3, 0, 1), alpha: 1 - d * d * (3 - 2 * d), dissolve: d };
}

function updateSchool(f, t, dt, mx, my, sc) {
  if (!f.gone) {
    // Swim on; after noticing the cursor, ease down to a gentle drift.
    const target = f.noticedAt === null ? 1 : SETTINGS.fishNoticeSlow;
    f.rate += (target - f.rate) * (1 - Math.exp(-dt * 3));
    f.p += (dt / SETTINGS.fishCross) * f.rate;
    const crossed = f.p > 1 + SETTINGS.fishSpread + 0.05;
    const dissolved = f.noticedAt !== null && t - f.noticedAt > SETTINGS.fishNoticeGlow + SETTINGS.fishDissolve;
    if (crossed || dissolved) f.gone = true;
  }
  if (!f.gone) {
    const st = fishNoticeState(f, t);
    let near = false;
    for (const m of f.members) {
      // Fish slowly drift forward and back in the school, so they overtake each other.
      const s = f.p - (m.lag + 0.03 * Math.sin(t * 0.5 + m.phase));
      const [px, py] = fishPath(f, s);
      const lat = m.side * f.width * (0.75 + 0.35 * Math.sin(s * 9 + m.phase)) +
        (noise(m.seed, t * 0.4) - 0.5) * 34 * sc;
      const surge = (noise(m.seed + 50, t * 0.3) - 0.5) * 44 * sc;
      const x = px - f.uy * lat + f.ux * surge;
      const y = py + f.ux * lat + f.uy * surge;
      if (Number.isNaN(m.x)) {
        m.heading = f.angle;
      } else if (dt > 0) {
        m.heading = turnTowards(m.heading, Math.atan2(y - m.y, x - m.x), 1 - Math.exp(-dt * 6));
      }
      m.x = x;
      m.y = y;
      if (f.noticedAt === null && Math.hypot(m.x - mx, m.y - my) < SETTINGS.fishNotice) near = true;
    }
    if (near) f.noticedAt = t;

    // Keep fish upright: flip them when they face left, with a little slack so they don't flicker.
    // Then record the wake behind each tail, and now and then shed a tiny glint.
    const unit = (SETTINGS.fishLength / FISH_UNITS) * sc;
    for (const m of f.members) {
      const c = Math.cos(m.heading);
      const s = Math.sin(m.heading);
      if (m.flip && c > 0.25) m.flip = false;
      else if (!m.flip && c < -0.25) m.flip = true;
      const tx = m.x - c * 39 * unit * m.size;
      const ty = m.y - s * 39 * unit * m.size;
      if (t - m.trailAt >= 1 / 20) {
        // nx, ny: the sideways direction the wake ripples in; ph: where this point sits in the ripple
        m.trail.push({ x: tx, y: ty, t, nx: -s, ny: c, ph: t * 3 + m.phase });
        m.trailAt = t;
      }
      if (f.sparks.length < 160 && Math.random() < dt * 0.5) {
        f.sparks.push({
          x: tx, y: ty, vx: -c * 12 + rand(-8, 8), vy: -s * 12 + rand(-8, 8),
          t0: t, life: rand(0.6, 1.1), r: rand(0.8, 1.8) * sc, gold: false,
        });
      }
      // While dissolving, each fish breaks into golden specks that drift up and fade.
      if (st.dissolve > 0 && st.dissolve < 1 && f.sparks.length < 160 && Math.random() < dt * 14) {
        const along = rand(-40, 50) * unit * m.size;
        const across = rand(-18, 18) * unit * m.size;
        f.sparks.push({
          x: m.x + c * along - s * across, y: m.y + s * along + c * across,
          vx: rand(-14, 14), vy: rand(-22, 4), t0: t, life: rand(0.8, 1.4), r: rand(0.8, 2) * sc, gold: true,
        });
      }
    }
  }
  ageTrails(f, t);
  for (const sp of f.sparks) { sp.x += sp.vx * dt; sp.y += sp.vy * dt; }
  f.sparks = f.sparks.filter((sp) => t - sp.t0 < sp.life);
}

function fishBodyPath(g) {
  g.beginPath();
  g.moveTo(50, 2);
  g.bezierCurveTo(48, -13, 30, -24, 8, -23);
  g.bezierCurveTo(-14, -22, -30, -12, -41, -4);
  g.lineTo(-41, 4);
  g.bezierCurveTo(-30, 11, -12, 21, 8, 21);
  g.bezierCurveTo(30, 21, 47, 14, 50, 2);
  g.closePath();
}

function strokeLines(g, lines) {
  g.beginPath();
  for (const [x1, y1, x2, y2] of lines) { g.moveTo(x1, y1); g.lineTo(x2, y2); }
  g.stroke();
}

// Paint one fish body, facing right, in fish units.
function paintFishBody(g, look) {
  g.lineJoin = 'round';
  g.lineCap = 'round';

  // Fins behind the body: dorsal, pelvic and anal
  g.fillStyle = look.fin;
  g.strokeStyle = look.line;
  g.lineWidth = 2.2;
  g.beginPath();
  g.moveTo(2, -22);
  g.bezierCurveTo(-4, -36, -18, -42, -30, -36);
  g.bezierCurveTo(-26, -28, -28, -20, -30, -12);
  g.closePath();
  g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(4, 19);
  g.bezierCurveTo(-2, 30, -12, 34, -18, 31);
  g.bezierCurveTo(-14, 26, -12, 22, -12, 17);
  g.closePath();
  g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(-24, 13);
  g.bezierCurveTo(-30, 24, -38, 24, -42, 20);
  g.bezierCurveTo(-38, 16, -36, 12, -34, 9);
  g.closePath();
  g.fill(); g.stroke();
  g.strokeStyle = look.scale;
  g.lineWidth = 1.4;
  strokeLines(g, [[0, -21, -6, -36], [-8, -19, -14, -39], [-16, -16, -21, -38], [-24, -13, -27, -33],
    [-2, 21, -8, 31], [-8, 20, -14, 31], [-28, 13, -34, 21], [-33, 10, -39, 19]]);

  // The body, glowing softly, then shaded from a deeper gold back to a pale belly
  g.save();
  g.shadowColor = 'rgba(255,190,70,0.6)';
  g.shadowBlur = 16;
  fishBodyPath(g);
  g.fillStyle = look.mid;
  g.fill();
  g.restore();
  const shade = g.createLinearGradient(0, -24, 0, 22);
  shade.addColorStop(0, look.top);
  shade.addColorStop(0.45, look.mid);
  shade.addColorStop(1, look.belly);
  fishBodyPath(g);
  g.fillStyle = shade;
  g.fill();

  // Texture, kept inside the body: scales, brush strokes and grain
  g.save();
  fishBodyPath(g);
  g.clip();
  g.strokeStyle = look.scale;
  g.lineWidth = 1.5;
  for (let row = 0, y = -18; y <= 16; y += 8.5, row++) {
    g.globalAlpha = y > 8 ? 0.45 : 1;   // fainter on the pale belly
    for (let x = -35 + (row % 2) * 5; x <= 16; x += 10) {
      g.beginPath();
      g.arc(x + rand(-1, 1), y + rand(-0.8, 0.8), 6, Math.PI * 0.5, Math.PI * 1.5);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.strokeStyle = look.shine;
  g.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = rand(-30, 24);
    const y = rand(-17, -8);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 4, y - 1.5, x + 8, y + 0.5);
    g.stroke();
  }
  g.strokeStyle = look.scale;
  g.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const x = rand(-30, 16);
    const y = rand(2, 14);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 5, y - 2);
    g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,248,220,0.16)' : 'rgba(120,64,8,0.12)';
    g.fillRect(rand(-42, 50), rand(-24, 22), 1.1, 1.1);
  }
  g.restore();

  // Gill, pectoral fin, outline, eye and mouth
  g.globalAlpha = 0.75;
  g.strokeStyle = look.line;
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(25, -15);
  g.quadraticCurveTo(15, 0, 24, 15);
  g.stroke();
  // Pectoral fin: a soft, see-through leaf behind the gill
  g.globalAlpha = 0.85;
  g.fillStyle = look.belly;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(19, 3);
  g.bezierCurveTo(11, 2, 1, 8, -5, 18);
  g.bezierCurveTo(4, 21, 13, 17, 19, 10);
  g.closePath();
  g.fill();
  g.globalAlpha = 0.6;
  g.stroke();
  g.strokeStyle = look.scale;
  g.lineWidth = 1.2;
  strokeLines(g, [[17, 5, 3, 15], [18, 7, 7, 17]]);
  g.globalAlpha = 1;
  fishBodyPath(g);
  g.strokeStyle = look.line;
  g.lineWidth = 2.8;
  g.stroke();
  g.beginPath();
  g.arc(31, -5, 8.5, 0, PI2);
  g.fillStyle = '#FFF7E0';
  g.fill();
  g.lineWidth = 2.2;
  g.stroke();
  g.beginPath();
  g.arc(33, -5, 4.6, 0, PI2);
  g.fillStyle = '#2E1A06';
  g.fill();
  g.beginPath();
  g.arc(34.8, -7, 1.6, 0, PI2);
  g.fillStyle = '#FFFFFF';
  g.fill();
  g.beginPath();
  g.moveTo(49.5, 5);
  g.quadraticCurveTo(46, 8, 42, 7);
  g.lineWidth = 1.6;
  g.stroke();
}

function fishSprite(i) {
  if (fishSprites[i]) return fishSprites[i];
  const R = 2;                               // sprite pixels per fish unit
  const ox = 62, oy = 60, w = 132, h = 112;  // room for the fins and the glow
  const c = document.createElement('canvas');
  c.width = w * R;
  c.height = h * R;
  const g = c.getContext('2d');
  g.scale(R, R);
  g.translate(ox, oy);
  paintFishBody(g, FISH_LOOKS[i]);
  fishSprites[i] = { canvas: c, ox, oy, w, h };
  return fishSprites[i];
}

// The forked tail, swishing around the base at x = -39. flex makes the tips trail behind.
function drawFishTail(ctx, look, wag, flex) {
  ctx.save();
  ctx.translate(-39, 0);
  ctx.rotate(wag);
  const fy = flex * 5;
  ctx.beginPath();
  ctx.moveTo(1, -4);
  ctx.bezierCurveTo(-8, -8, -18, -20, -30, -30 + fy);
  ctx.quadraticCurveTo(-39, -33 + fy, -37, -24 + fy);   // rounded upper tip
  ctx.bezierCurveTo(-34, -14, -29, -5, -24, fy * 0.3);   // into the notch
  ctx.bezierCurveTo(-29, 5, -34, 14, -37, 24 + fy);
  ctx.quadraticCurveTo(-39, 33 + fy, -30, 30 + fy);      // rounded lower tip
  ctx.bezierCurveTo(-18, 20, -8, 8, 1, 4);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 0, -38, 0);
  g.addColorStop(0, look.mid);
  g.addColorStop(1, look.tailTip);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = look.line;
  ctx.stroke();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = look.scale;
  strokeLines(ctx, [[-3, -1.5, -28, -22 + fy], [-3, -0.5, -24, -9 + fy * 0.5],
    [-3, 0.5, -24, 9 + fy * 0.5], [-3, 1.5, -28, 22 + fy]]);
  ctx.restore();
}

// A soft blue glow, painted once and stamped along every wake.
let wakeSprite = null;
function fishWakeSprite() {
  if (wakeSprite) return wakeSprite;
  wakeSprite = document.createElement('canvas');
  wakeSprite.width = wakeSprite.height = 128;
  const g = wakeSprite.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(190,225,255,1)');
  grad.addColorStop(0.35, 'rgba(120,175,255,0.55)');
  grad.addColorStop(1, 'rgba(70,120,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return wakeSprite;
}

// Where a wake point has drifted to: it ripples sideways more and more as it ages.
function wakePoint(pt, u, w) {
  const wave = Math.sin(u * 1.8 + pt.ph) * u * 16 * w;
  return [pt.x + pt.nx * wave, pt.y + pt.ny * wave];
}

// A warm halo for fish that have noticed the cursor.
let haloSprite = null;
function fishHaloSprite() {
  if (haloSprite) return haloSprite;
  haloSprite = document.createElement('canvas');
  haloSprite.width = haloSprite.height = 128;
  const g = haloSprite.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,240,190,1)');
  grad.addColorStop(0.4, 'rgba(255,200,100,0.35)');
  grad.addColorStop(1, 'rgba(255,170,60,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return haloSprite;
}

// Each wake is a faint ribbon of blue light that widens, ripples and fades with age.
// Where wakes overlap they add up into one soft stream.
function drawFishTrails(ctx, f, t, sc) {
  const glow = fishWakeSprite();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const m of f.members) {
    const tr = m.trail;
    const w = m.size * sc;
    for (let i = 0; i < tr.length; i++) {
      const pt = tr[i];
      const u = t - pt.t;
      const k = 1 - u / SETTINGS.fishTrail;   // 1 at the fish, 0 at the end
      if (k <= 0) continue;
      const [x, y] = wakePoint(pt, u, w);
      const r = (14 + SETTINGS.fishWake * (1 - k)) * w;
      // Points further apart get brighter stamps, so the ribbon stays even at any speed.
      const step = i > 0 ? Math.hypot(pt.x - tr[i - 1].x, pt.y - tr[i - 1].y) : 0;
      const a = SETTINGS.fishWakeGlow * Math.pow(k, 1.3) * Math.min(1, (step + 2) / (r * 0.9));
      if (a < 0.002) continue;
      ctx.globalAlpha = a;
      ctx.drawImage(glow, x - r, y - r, 2 * r, 2 * r);
    }
  }
  ctx.globalAlpha = 1;

  // A bright blue-white core just behind each tail
  ctx.lineCap = 'butt';   // round ends would overlap at every joint and look dotted
  for (const m of f.members) {
    const tr = m.trail;
    const w = m.size * sc;
    for (let i = 1; i < tr.length; i++) {
      const u = t - tr[i].t;
      const k = 1 - u / 0.8;
      if (k <= 0) continue;
      const [x0, y0] = wakePoint(tr[i - 1], t - tr[i - 1].t, w);
      const [x1, y1] = wakePoint(tr[i], u, w);
      ctx.strokeStyle = 'rgba(215,238,255,' + (0.07 * k * k) + ')';
      ctx.lineWidth = 4 * w * (0.4 + 0.6 * k);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  for (const sp of f.sparks) {
    const a = Math.sin(Math.PI * clamp((t - sp.t0) / sp.life, 0, 1));
    if (sp.gold) {
      // a speck of a dissolving fish
      ctx.fillStyle = 'rgba(255,226,150,' + a * 0.85 + ')';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, PI2);
      ctx.fill();
      continue;
    }
    // a faint glint shed from a tail
    ctx.fillStyle = 'rgba(205,230,255,' + a * 0.3 + ')';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, PI2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(225,240,255,' + a * 0.18 + ')';
    ctx.lineWidth = 0.8;
    strokeLines(ctx, [[sp.x - sp.r * 3, sp.y, sp.x + sp.r * 3, sp.y], [sp.x, sp.y - sp.r * 3, sp.x, sp.y + sp.r * 3]]);
  }
  ctx.restore();
}

function drawSchool(ctx, f, t, sc) {
  const st = fishNoticeState(f, t);
  const halo = fishHaloSprite();
  for (const m of f.members) {
    if (Number.isNaN(m.x)) continue;
    const look = FISH_LOOKS[m.look];
    const sp = fishSprite(m.look);
    const k = (SETTINGS.fishLength / FISH_UNITS) * sc * m.size * (1 + 0.12 * st.dissolve);
    const beat = t * (st.glow > 0 ? 9 : 7) + m.phase;
    const wag = Math.sin(beat) * 0.3;
    const flex = Math.sin(beat - 0.9);
    // A warm halo once the fish notice the cursor
    if (st.glow > 0) {
      const r = 70 * k;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.55 * st.glow * st.alpha;
      ctx.drawImage(halo, m.x - r, m.y - r, 2 * r, 2 * r);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.heading - Math.sin(beat) * 0.05);   // the body counter-swings a little
    if (m.flip) ctx.scale(1, -1);
    ctx.scale(k, k);
    ctx.globalAlpha = st.alpha;
    drawFishTail(ctx, look, wag, flex);
    ctx.drawImage(sp.canvas, -sp.ox, -sp.oy, sp.w, sp.h);
    if (st.glow > 0) {
      // Light the fish up by drawing it again on top, adding its colours
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.45 * st.glow * st.alpha;
      drawFishTail(ctx, look, wag, flex);
      ctx.drawImage(sp.canvas, -sp.ox, -sp.oy, sp.w, sp.h);
    }
    ctx.restore();
  }
}

function drawFish(ctx, t) {
  const sc = window.innerHeight / 800;
  for (const f of S.schools) drawFishTrails(ctx, f, t, sc);
  for (const f of S.schools) if (!f.gone) drawSchool(ctx, f, t, sc);
}

// --- Clouds ---
// Soft night clouds, always drifting very slowly across the whole tall sky.
// Each is painted in moonlit blue tones (a pale cap and a darker crescent on every
// puff, a lighter rim along the top, wisps below), then blurred and drawn half
// see-through. Sprites are painted at half resolution, since the blur hides it.
// A cloud that drifts off the right comes back on the left with a new shape.
const CLOUD_TONES = {
  shadow: [30, 38, 84],
  mid: [56, 70, 136],
  light: [104, 124, 198],
  rim: [190, 208, 255],
};
const toneRgb = (c, a = 1) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';

function paintCloud(w) {
  const h = w * 0.3;           // height of the cloud body
  const pad = w * 0.12;        // room around it for the haze and the wisps
  const cw = w + pad * 2;
  const ch = h + pad * 2;
  const R = 0.5;               // sprite pixels per screen pixel
  const makeCanvas = () => {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(cw * R);
    cv.height = Math.ceil(ch * R);
    const cx = cv.getContext('2d');
    cx.scale(R, R);
    cx.translate(pad, pad);    // the body sits in the box 0..w by 0..h
    return [cv, cx];
  };

  // Big round puffs along the top, tallest near the middle, then a few small ones on top of them
  const lobes = [];
  const n = randInt(6, 9);
  for (let i = 0; i < n; i++) {
    const u = (i + rand(0.2, 0.8)) / n;
    const r = h * (0.22 + 0.3 * Math.sin(Math.PI * u)) * rand(0.8, 1.15);
    lobes.push({ x: w * (0.06 + 0.88 * u), y: h * 0.72 - r * rand(0.55, 0.85), r });
  }
  for (let i = 0; i < 3; i++) {
    const b = lobes[randInt(1, n - 2)];
    lobes.push({ x: b.x + rand(-0.5, 0.5) * b.r, y: b.y - b.r * rand(0.5, 0.75), r: b.r * rand(0.4, 0.6) });
  }
  // A lumpy underside: flat, overlapping ovals of different sizes
  const belly = [];
  for (let x = w * 0.05; x < w * 0.95;) {
    const rx = rand(0.07, 0.13) * w;
    belly.push({ x: x + rx * 0.6, y: h * rand(0.68, 0.76), rx, ry: rx * rand(0.3, 0.42) });
    x += rx * rand(0.9, 1.3);
  }
  // The outline: every puff plus the underside, optionally moved and shrunk
  const body = (g, dx = 0, dy = 0, k = 1, withBase = true) => {
    g.beginPath();
    for (const L of lobes) {
      g.moveTo(L.x + dx + L.r * k, L.y + dy);
      g.arc(L.x + dx, L.y + dy, L.r * k, 0, PI2);
    }
    if (withBase) {
      for (const B of belly) {
        g.moveTo(B.x + dx + B.rx * k, B.y + dy);
        g.ellipse(B.x + dx, B.y + dy, B.rx * k, B.ry * k, 0, 0, PI2);
      }
      g.rect(w * 0.08 + dx, h * 0.55 + dy, w * 0.84, h * 0.17);   // fills the gap between puffs and underside
    }
  };

  const [c, g] = makeCanvas();

  // A faint haze so the cloud sits in the sky rather than on top of it
  g.save();
  g.filter = 'blur(' + Math.round(h * 0.08) + 'px)';
  g.fillStyle = toneRgb(CLOUD_TONES.mid, 0.35);
  body(g);
  g.fill();
  g.restore();

  // Flat tones: the shadow body, then the same puffs nudged towards the moon in lighter tones
  g.fillStyle = toneRgb(CLOUD_TONES.shadow);
  body(g);
  g.fill();
  g.save();
  body(g);
  g.clip();
  // Each puff gets a moonlit crescent: the mid tone shifted up-left leaves shadow on its lower right
  g.fillStyle = toneRgb(CLOUD_TONES.mid);
  body(g, -h * 0.06, -h * 0.12, 0.88, false);
  g.fill();
  g.fillStyle = toneRgb(CLOUD_TONES.light);
  body(g, -h * 0.1, -h * 0.2, 0.7, false);
  g.fill();
  // Soft painterly brush strokes, sweeping sideways across the lower half
  g.filter = 'blur(1.2px)';
  g.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const y = rand(h * 0.45, h * 0.85);
    const x = rand(-0.05, 0.85) * w;
    const len = rand(0.08, 0.25) * w;
    g.strokeStyle = i % 2 ? toneRgb(CLOUD_TONES.light, 0.16) : toneRgb(CLOUD_TONES.shadow, 0.3);
    g.lineWidth = rand(2.5, 5);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - rand(0, 4), x + len, y + rand(-2, 2));
    g.stroke();
  }
  g.restore();

  // A crisp bright rim along the top edges: the outline minus itself moved down a little,
  // brightest on the moonlit left
  const [rc, rg] = makeCanvas();
  rg.fillStyle = toneRgb(CLOUD_TONES.rim);
  body(rg, 0, 0, 1, false);   // the puffs only: the underside gets no rim
  rg.fill();
  rg.globalCompositeOperation = 'destination-out';
  body(rg, h * 0.012, h * 0.03, 1, false);
  rg.fill();
  rg.globalCompositeOperation = 'destination-in';
  const side = rg.createLinearGradient(0, 0, w, 0);
  side.addColorStop(0, 'rgba(0,0,0,0.95)');
  side.addColorStop(1, 'rgba(0,0,0,0.35)');
  rg.fillStyle = side;
  rg.fillRect(-pad, -pad, cw, ch);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(rc, 0, 0);
  g.restore();

  // The base dissolves softly into the sky
  g.save();
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, h * 0.5, 0, h * 0.95);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,0.95)');
  g.fillStyle = fade;
  g.fillRect(-pad, h * 0.5, cw, h * 0.5 + pad);
  g.restore();

  // A few loose wisps trailing below and beside it: thin slivers, lit along the top
  g.save();
  g.filter = 'blur(1.5px)';
  const wisps = randInt(2, 4);
  for (let i = 0; i < wisps; i++) {
    const len = rand(0.15, 0.35) * w;
    const x0 = rand(-0.08, 0.7) * w;
    const y0 = rand(0.78, 1.0) * h;
    const th = rand(0.04, 0.08) * h;
    g.fillStyle = toneRgb(CLOUD_TONES.mid, 0.5);
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(x0 + len * 0.45, y0 - th, x0 + len, y0 - th * 0.2);
    g.quadraticCurveTo(x0 + len * 0.55, y0 + th * 0.35, x0, y0);
    g.fill();
    g.strokeStyle = toneRgb(CLOUD_TONES.rim, 0.3);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(x0 + len * 0.1, y0 - th * 0.25);
    g.quadraticCurveTo(x0 + len * 0.45, y0 - th * 0.95, x0 + len * 0.8, y0 - th * 0.45);
    g.stroke();
  }
  g.restore();

  // Blur the whole cloud so it is soft all over
  const [bc, bg] = makeCanvas();
  bg.setTransform(1, 0, 0, 1, 0, 0);
  bg.filter = 'blur(' + (w * SETTINGS.cloudBlur * R).toFixed(1) + 'px)';
  bg.drawImage(c, 0, 0);
  return { canvas: bc, w, cw, ch };
}

// Fill the sky with clouds: a few per screen of height, at spread-out heights and
// random places across, so some are always in view wherever the visitor looks.
function fillClouds() {
  const W = window.innerWidth;
  const bands = SETTINGS.cloudsPerScreen * SETTINGS.skyScreens;
  S.clouds = [];
  for (let i = 0; i < bands; i++) {
    const near = Math.random();                       // 0 far and small, 1 near and big
    const wk = mix(0.32, 0.58, near);                 // width, as a share of the window
    S.clouds.push({
      wk,
      yk: (i + rand(0.15, 0.85)) / bands,             // height in the sky, 0 top to 1 bottom
      xk: rand(-0.1, 1.1),                            // centre, as a share of the window width
      speed: 1 / mix(SETTINGS.cloudDriftMax, SETTINGS.cloudDriftMin, near),
      sprite: paintCloud(W * wk),
    });
  }
}

function drawClouds(ctx, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  if (!S.clouds.length) fillClouds();
  const dt = S.cloudsAt ? Math.min(0.1, t - S.cloudsAt) : 0;
  S.cloudsAt = t;
  const top = camTop();
  ctx.save();
  ctx.globalAlpha = SETTINGS.cloudAlpha;
  for (const c of S.clouds) {
    c.xk += c.speed * dt;
    let sp = c.sprite;
    let k = (W * c.wk) / sp.w;                        // in case the window was resized
    if ((c.xk * W) - (sp.cw * k) / 2 > W) {
      // Gone off the right: come back in on the left with a new shape
      sp = c.sprite = paintCloud(W * c.wk);
      k = 1;
      c.xk = -(sp.cw / 2) / W;
    }
    const dw = sp.cw * k;
    const dh = sp.ch * k;
    const y = c.yk * worldH() - top;
    if (y + dh / 2 < 0 || y - dh / 2 > H) continue;  // not in this part of the sky
    ctx.drawImage(sp.canvas, c.xk * W - dw / 2, y - dh / 2, dw, dh);
  }
  ctx.restore();
}

// --- Height bar on the right edge ---
const barX = () => window.innerWidth - 14;
const barY = (worldY) => window.innerHeight * (0.1 + 0.8 * (worldY / worldH()));

function drawHeightBar(ctx) {
  const H = window.innerHeight;
  const x = barX();
  ctx.strokeStyle = 'rgba(246,235,217,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, H * 0.1);
  ctx.lineTo(x, H * 0.9);
  ctx.stroke();
  // With the charm filter on, a dot in the charm's colour marks each matching wish's height.
  if (S.intent) {
    ctx.fillStyle = CHARMS[S.intent - 1].tone;
    ctx.shadowColor = CHARMS[S.intent - 1].tone;
    ctx.shadowBlur = 6;
    for (const l of sky) {
      if (l.charm !== S.intent) continue;
      ctx.beginPath();
      ctx.arc(x, barY(hToWorldY(l.isStar ? starH(l) : rtOf(l).dispH)), 3.5, 0, PI2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const l of sky) {
    if (!isOwn(l)) continue;
    const y = barY(hToWorldY(l.isStar ? starH(l) : rtOf(l).dispH));
    ctx.fillRect(x - 5, y - 1, 10, 2);
  }
  ctx.fillStyle = '#E8A33D';
  ctx.shadowColor = '#E8A33D';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(x, barY(camTop() + H / 2), 5, 0, PI2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function onBarClick(y) {
  const H = window.innerHeight;
  const wy = ((y - H * 0.1) / (H * 0.8)) * worldH();
  const to = clamp(worldH() - H - (wy - H / 2), 0, maxView());
  S.follow = null;
  S.glide = { from: S.view, to, t0: nowS(), dur: SETTINGS.barGlide };
}

/* =====================================================================
   12. SCREENS AND THEIR RULES
   ===================================================================== */
function goTo(screen, quiet) {
  S.screen = screen;
  S.screenAt = nowS();
  closePopupNow();
  $('title').classList.toggle('off', screen !== 'welcome');
  if (screen !== 'customize') $('menu').classList.remove('open');
  $('intents').classList.toggle('show', screen === 'sky');
  if (screen !== 'sky' && S.intent) { S.intent = 0; syncIntents(); }   // every visit to Sky starts showing all
  const mw = $('makeWish');
  mw.classList.toggle('sky', screen === 'sky');
  mw.classList.toggle('show', screen === 'sky' || (screen === 'welcome' && S.buttonShown));
  $('changeLantern').classList.remove('show');
  sidebarKey = '';
  if (!quiet) resendMode();
}

function enterWelcome() {
  S.visit = makeId('visit');      // a new visit begins
  S.skyHintDone = false;          // so the next visitor sees how to explore the sky
  S.draft = null;
  S.buttonShown = false;
  S.lucky = null;
  S.shootings = [];
  S.sparks = [];
  S.nextShooting = nowS() + rand(SETTINGS.shootingMin, SETTINGS.shootingMax);
  S.charge = 0;
  S.mouseHold = false;
  S.view = 0;
  S.follow = null;
  S.glide = null;
  $('title').style.opacity = '';
  goTo('welcome');
}

function enterCustomize(fromCharging) {
  if (!S.draft) S.draft = newDraft();
  lastWishLen = charCount(S.draft.wish);
  const H = window.innerHeight;
  S.previewFrom = fromCharging ? { y: H * 0.5, scale: 1.4, dur: 0.6 } : { y: H + previewSize(), scale: 1, dur: SETTINGS.floatUp };
  S.previewAt = nowS();
  S.view = 0;
  S.follow = null;
  S.glide = null;
  goTo('customize');
  syncMenu();
  setTimeout(() => {
    if (S.screen !== 'customize') return;
    $('menu').classList.add('open');
    // With a mouse, start typing at once. On a phone, don't pop the keyboard up over the lantern.
    if (!coarseMQ.matches) $('wish').focus({ preventScroll: true });
  }, S.previewFrom.dur * 1000);
}

function enterSky() {
  S.view = 0;
  S.follow = null;
  S.glide = null;
  goTo('sky');
}

function tryRelease() {
  if (S.screen !== 'customize') return;
  if (!wishValid()) { fieldMsg('Write a wish to light your lantern.'); return; }
  $('wish').blur();
  $('signed').blur();
  enterCharging();
}

function enterCharging() {
  S.chargeFrom = previewSpot();   // the lantern moves to the centre from where the preview was
  S.chargeAt = nowS();
  S.charge = 0;
  S.extra = 0;
  S.holdTime = 0;
  S.wasHolding = false;
  S.tickTimer = 0;
  S.mouseHold = false;
  S.lastLevel = '';
  goTo('charging');
  if (sensors.lightFault) notice('lightfault', "The light sensor isn't reading. Press and hold your lantern instead.");
  if (sensors.dark) notice('dark', 'The room is too dark for the light sensor. Press and hold your lantern instead.');
}

// The board is told what to show whenever the screen changes or it reconnects.
function resendMode() {
  if (!board.helloOk) return;
  if (S.screen === 'charging' && S.draft) {
    board.send('COLOR,' + S.draft.light);   // the meter shows the lantern's light colour, 1 to 4
    if (S.charge >= 100) board.send('FULL');
    else board.send('DRAIN,' + Math.floor(S.charge));
    return;
  }
  if (warm.active) {
    board.send('WARM,' + Math.round(Math.min(4, warm.gain) * 100));
    return;
  }
  board.send('IDLE');
}

function roomMeasureAllowed() {
  return !(S.screen === 'charging' && S.charge > 0) && !warm.active;
}

function markInput() {
  const t = nowS();
  S.lastInput = t;
  S.nextFish = t + SETTINGS.fishIdle;
}

// A sensor used at the wrong moment gets a gentle nudge.
function onCoverChange(covered) {
  markInput();
  if (!covered || sensors.blocked) return;
  if ((S.screen === 'welcome' || S.screen === 'sky') && !warm.active) nudge('Make a wish first, then cover the light.');
  else if (S.screen === 'customize') nudge('Press Release first, then cover the light.');
}

function checkTempNudge() {
  if (!sensors.tempUsable() || warm.active || sensors.tempHist.length < 10) return;
  const cur = sensors.temp;
  const rising = cur - sensors.tempLow30() >= SETTINGS.warmStart && cur > sensors.tempAgo(2) + 0.05;
  if (!rising) return;
  markInput();
  const l = S.openId ? byId(S.openId) : null;
  if (S.screen === 'sky') {
    if (l && isOwn(l)) nudge('This is your wish. Tap another lantern to send your warmth.');
    else if (!l || l.isStar) nudge('Tap a lantern to send it your warmth.');
  } else if (S.screen === 'welcome') {
    nudge('Open the sky and tap a lantern to send it your warmth.');
  }
}

/* ---------- Charging ---------- */
function sendLevel(kind) {
  const key = kind + ',' + Math.floor(S.charge);
  if (key === S.lastLevel) return;
  S.lastLevel = key;
  board.send(key);
}

function lightHintMode(t) {
  const usable = sensors.room !== null && !sensors.dark && !sensors.lightFault;
  const live = board.live() || (board.status === 'reconnecting' && t - board.lostAt < SETTINGS.holdWhileReconnecting);
  return usable && live;
}

function updateCharging(t, dt) {
  const holding = sensors.isCovered() || S.mouseHold;
  // While the board is reconnecting, the charge is held for up to 10 s.
  const frozen = !holding && board.status === 'reconnecting' && t - board.lostAt < SETTINGS.holdWhileReconnecting;
  if (!frozen) {
    if (S.charge < 100) {
      if (holding) {
        markInput();
        if (!S.wasHolding) S.tickTimer = 0;
        S.charge = Math.min(100, S.charge + SETTINGS.fillPerSec * dt);
        S.holdTime += dt;
        S.tickTimer -= dt;
        if (S.tickTimer <= 0) {
          localSound('tick');
          S.tickTimer = mix(SETTINGS.tickSlow, SETTINGS.tickFast, S.charge / 100);
        }
        if (S.charge >= 100) {
          board.send('FULL');
          localSound('ding');
        } else {
          sendLevel('FILL');
        }
      } else if (S.charge > 0) {
        if (S.wasHolding) {
          board.send('EARLY');
          localSound('early');
        }
        S.charge = Math.max(0, S.charge - SETTINGS.drainPerSec * dt);
        sendLevel('DRAIN');
      }
    } else if (holding) {
      S.extra = Math.min(SETTINGS.extraMax, S.extra + dt);
      S.holdTime += dt;
    } else {
      releaseLantern(t);
      return;
    }
    S.wasHolding = holding;
  }
  $('changeLantern').classList.toggle('show', S.charge <= 0 && !holding);

  const sensorMode = lightHintMode(t);
  if (S.charge >= 100) {
    setHint(sensorMode ? 'Your lantern is ready. Open your hands when you are.' : 'Your lantern is ready. Let go when you are.',
      'The longer you hold, the higher it flies.');
  } else if (S.charge > 0 && !holding) {
    setHint(sensorMode ? 'Your light is fading. Cover the sensor again to keep it.' : 'Your light is fading. Hold the lantern again to keep it.');
  } else if (sensorMode) {
    setHint('Cover the light sensor with your hands, think of your wish, then open them to let it go.', 'Or press and hold the lantern.');
  } else {
    setHint('Press and hold your lantern and think of your wish.');
  }
}

function pickChime() {
  let last = 0;
  let lastTime = '';
  for (const l of sky) if (l.createdAt >= lastTime) { lastTime = l.createdAt; last = l.chime; }
  let c;
  do { c = randInt(1, 10); } while (c === last);
  return c;
}

// Try 10 spots and keep the one farthest from lanterns at a similar height.
function pickSpot(h) {
  let best = 50;
  let bestScore = -1;
  for (let k = 0; k < 10; k++) {
    const x = rand(6, 94);
    let score = 100;
    for (const l of sky) {
      const lh = l.isStar ? starH(l) : l.height;
      if (Math.abs(lh - h) <= 5) score = Math.min(score, Math.abs(l.x - x));
    }
    if (score > bestScore) { bestScore = score; best = x; }
  }
  return Math.round(best * 10) / 10;
}

const fullNotice = () => notice('full', "This computer's sky is full. Your lantern flies tonight but won't be kept.", 8);

function releaseLantern(t) {
  const d = S.draft;
  const height = Math.min(SETTINGS.heightMax, SETTINGS.heightBase + SETTINGS.heightPerExtra * S.extra);
  const randomName = d.name.trim() === '';
  const l = makeLantern({
    id: makeId('v'),
    kind: 'visitor',
    name: randomName ? pickOne(ADJECTIVES) + ' ' + pickOne(CREATURES) : d.name.trim(),
    nameIsRandom: randomName,
    wish: d.wish.trim(),
    shape: d.shape, colour: d.colour, pattern: d.pattern, charm: d.charm,
    light: d.light, flicker: d.flicker,
    chime: pickChime(),
    x: pickSpot(height),
    height: Math.round(height * 10) / 10,
    holdSeconds: Math.round(S.holdTime * 10) / 10,
    visit: S.visit,
  });
  sky.push(l);
  if (!saveSky() && storageOK) fullNotice();

  // The rise starts where the charging lantern was: the centre of the bottom screen.
  S.view = 0;
  const r = rtOf(l);
  r.dispH = screenYToH(window.innerHeight * 0.5);
  r.scaleMul = (previewSize() * 1.4) / skyLanternSize();
  r.flashAt = t;
  const centreX = SIDE + (window.innerWidth - SIDE) / 2;
  r.dispX = ((centreX - skyLeft()) / (skyRight() - skyLeft())) * 100;
  S.rising.push({
    id: l.id, from: r.dispH, to: l.height, fromScale: r.scaleMul, fromX: r.dispX, toX: l.x,
    t0: t + SETTINGS.releaseGlow,
    dur: SETTINGS.riseBase + SETTINGS.riseExtra * (l.height / SETTINGS.heightMax),
    locks: true,
    onDone: (tt) => { S.inSky = { id: l.id, until: tt + SETTINGS.inSkyNote }; S.follow = null; },
  });
  S.follow = l.id;
  S.draft = null;
  S.charge = 0;
  S.mouseHold = false;
  goTo('sky', true);
  board.send('RELEASE,' + l.chime);
  localSound('chime', l.chime);
}

/* ---------- Rising lanterns and the camera ---------- */
function updateRising(t) {
  S.rising = S.rising.filter((job) => {
    const l = byId(job.id);
    if (!l) return false;
    const r = rtOf(l);
    if (t < job.t0) return true;
    const p = clamp((t - job.t0) / job.dur, 0, 1);
    r.dispH = mix(job.from, job.to, easeInOut(p));
    if (job.fromScale) r.scaleMul = mix(job.fromScale, 1, easeOut(p));
    if (job.fromX !== undefined) r.dispX = mix(job.fromX, job.toX, easeInOut(p));
    if (p >= 1) {
      r.dispH = job.to;
      r.scaleMul = 1;
      r.dispX = undefined;
      if (job.onDone) job.onDone(t);
      return false;
    }
    return true;
  });
}

function updateCamera(t, dt) {
  if (S.screen !== 'sky') { S.view = 0; return; }
  if (S.follow) {
    const l = byId(S.follow);
    if (l) {
      const target = viewFor(rtOf(l).dispH);
      S.view += (target - S.view) * Math.min(1, dt * 4);
    }
  } else if (S.glide) {
    const p = clamp((t - S.glide.t0) / S.glide.dur, 0, 1);
    S.view = mix(S.glide.from, S.glide.to, easeInOut(p));
    if (p >= 1) S.glide = null;
  }
  S.view = clamp(S.view, 0, maxView());
}

/* ---------- Pop-up and warming ---------- */
const warm = {
  active: false, start: null, peak: null, sensorOn: false, sensorDone: false,
  mouseDown: false, mouseHeld: 0, mouseUsed: false, needMouseUp: false,
  startedAt: 0, gain: 0, lastSend: 0, nextBeat: 0,
};

function warmReset() {
  warm.active = false;
  warm.start = sensors.tempUsable() ? sensors.tempAverage(1) : null;
  warm.peak = null;
  warm.sensorOn = false;
  warm.sensorDone = false;
  warm.mouseHeld = 0;
  warm.mouseUsed = false;
  warm.needMouseUp = warm.mouseDown;
  warm.gain = 0;
}

function openLantern(l) {
  if (warm.active) return;
  S.openId = l.id;
  warm.mouseDown = false;
  warmReset();
  showPopup(l);
  board.send('CHIME,' + l.chime);
  localSound('chime', l.chime);
}

function closePopup() {
  if (!S.openId || warm.active) return;
  S.openId = null;
  hidePopup();
}

function closePopupNow() {
  if (warm.active) { warm.active = false; setPopupLive(null); }
  warm.mouseDown = false;
  S.openId = null;
  hidePopup();
}

function updateWarming(t, dt) {
  const l = S.openId ? byId(S.openId) : null;
  if (!l || !isWarmable(l)) return;
  const r = rtOf(l);

  // Temperature sensor side.
  if (sensors.tempUsable()) {
    const cur = sensors.temp;
    if (warm.start === null) warm.start = sensors.tempAverage(1);
    if (!warm.sensorOn && !warm.sensorDone) {
      if (cur < warm.start) warm.start = cur;     // follow leftover warmth down
      if (cur >= warm.start + SETTINGS.warmStart) { warm.sensorOn = true; warm.peak = cur; }
    } else if (warm.sensorOn) {
      warm.peak = Math.max(warm.peak, cur);
      if (cur <= warm.peak - SETTINGS.warmEnd) { warm.sensorOn = false; warm.sensorDone = true; }
    }
  } else if (warm.sensorOn) {
    warm.sensorOn = false;
    warm.sensorDone = true;
  }

  // Mouse side: 1 °C for every 3 s held, counting after 0.9 s.
  const mouseOn = warm.mouseDown && !warm.needMouseUp;
  if (mouseOn) {
    warm.mouseHeld += dt;
    if (warm.mouseHeld >= SETTINGS.mouseWarmStart) warm.mouseUsed = true;
  } else if (!warm.mouseUsed) {
    warm.mouseHeld = 0;
  }

  const sensorGain = warm.peak !== null ? warm.peak - warm.start : 0;
  const mouseGain = warm.mouseUsed ? warm.mouseHeld / SETTINGS.mouseSecPerDegree : 0;
  if (!warm.active && (warm.sensorOn || warm.mouseUsed)) {
    warm.active = true;
    warm.startedAt = t;
    warm.nextBeat = t;
    markInput();
  }
  if (!warm.active) { r.glow = 0; return; }

  markInput();
  warm.gain = Math.max(sensorGain, mouseGain);
  setPopupLive(warm.gain);
  r.glow = Math.min(1, warm.gain / 4);       // twice as bright at +4 °C
  if (t - warm.lastSend >= 0.25) {
    board.send('WARM,' + Math.round(Math.min(4, warm.gain) * 100));
    warm.lastSend = t;
  }
  if (t >= warm.nextBeat) {
    localSound('heart');
    warm.nextBeat = t + SETTINGS.heartbeat;
  }
  const ended = !warm.sensorOn && !mouseOn;
  if (ended || t - warm.startedAt >= SETTINGS.warmMaxTime) finishWarming(l, t);
}

function finishWarming(l, t) {
  const r = rtOf(l);
  const lift = Math.min(SETTINGS.liftMax, SETTINGS.liftPerDegree * warm.gain);
  l.height = Math.round(Math.min(SETTINGS.heightMax, l.height + lift) * 10) / 10;
  l.warmCount += 1;
  const becomesStar = l.height >= SETTINGS.heightMax;
  if (becomesStar) l.isStar = true;
  if (!saveSky() && storageOK) fullNotice();
  board.send('RISE,' + l.chime);
  localSound('chime', l.chime);
  r.glow = 0;
  S.rising.push({
    id: l.id, from: r.dispH, to: l.height, t0: t,
    dur: SETTINGS.warmRiseBase + SETTINGS.warmRiseExtra * (lift / SETTINGS.liftMax),
    locks: true,
    onDone: (tt) => {
      S.follow = null;
      if (becomesStar) r.starAt = tt;
      S.thanks = {
        l1: becomesStar ? 'Your warmth carried this wish to the stars.' : 'Thank you. This wish rose a little higher.',
        until: tt + SETTINGS.thanksNote,
      };
      if (S.openId === l.id) fillPopup(l);
    },
  });
  S.follow = l.id;
  fillPopup(l);
  $('popup').classList.remove('star');
  setPopupLive(null);
  warmReset();
}

function updateSkyHint(t) {
  if (S.thanks && t < S.thanks.until) { setHint(S.thanks.l1); return; }
  const l = S.openId ? byId(S.openId) : null;
  if (l && isWarmable(l)) {
    if (warm.active) setHint("Keep holding. It's getting warmer.");
    else if (sensors.tempUsable()) setHint('Hold the temperature sensor in your hands to help this wish come true.', 'Or press and hold the lantern.');
    else setHint('Press and hold this lantern to send it your warmth.');
    return;
  }
  // Until the visitor first clicks or scrolls on the Sky screen in this visit, show how to explore it.
  // It waits while a just-released lantern is still rising.
  setHint(!S.skyHintDone && !S.lock ? 'Tap a lantern to read it. Scroll to see higher.' : '');
}

/* ---------- New default lanterns, every 3 minutes on the site ---------- */
function generateDefault() {
  if (defaultsCount() >= SETTINGS.maxDefaults) return;
  const used = new Set(sky.filter((l) => l.kind === 'generated').map((l) => l.poolNumber));
  const free = POOL.map((p, i) => i + 1).filter((n) => !used.has(n));
  if (!free.length) return;
  const n = pickOne(free);
  const h = Math.round(rand(SETTINGS.genMinH, SETTINGS.genMaxH) * 10) / 10;
  const l = makeLantern({
    id: makeId('gen'), kind: 'generated',
    name: POOL[n - 1].name, wish: POOL[n - 1].wish,
    shape: randInt(1, SHAPES.length), colour: randInt(1, COLOURS.length), pattern: randInt(1, PATTERNS.length),
    charm: randInt(1, CHARMS.length), light: randInt(1, LIGHTS.length), flicker: randInt(1, FLICKERS.length),
    chime: pickChime(), x: pickSpot(h), height: h, warmCount: randInt(0, 6), poolNumber: n,
  });
  sky.push(l);
  if (!saveSky() && storageOK) fullNotice();
  rtOf(l).dispH = 0;
  S.rising.push({ id: l.id, from: 0, to: h, t0: nowS(), dur: SETTINGS.newLanternRise, locks: false });
}

function tickSecond() {
  if (document.visibilityState !== 'visible') return;
  timeOnSite += 1;
  if (timeOnSite % SETTINGS.generateEvery === 0) generateDefault();
  if (timeOnSite % SETTINGS.saveTimeEvery === 0) saveTime();
}

/* ---------- Host keys ---------- */
function hostRemove(l) {
  if (l.kind !== 'visitor') return;
  if (!window.confirm("Remove this lantern from the sky? This can't be undone.")) return;
  if (S.openId === l.id) closePopupNow();
  rtOf(l).removeAt = nowS();
  setTimeout(() => {
    sky = sky.filter((x) => x.id !== l.id);
    rt.delete(l.id);
    saveSky();
  }, 1000);
}

function hostReset() {
  if (!window.confirm('Reset the sky? Every visitor lantern and every generated lantern will be deleted, leaving the first 4.')) return;
  sky = fixedSky();
  rt.clear();
  S.rising = [];
  timeOnSite = 0;
  saveSky();
  saveTime();
  enterWelcome();
}

/* ---------- Two tabs ---------- */
function initTabs() {
  if (!('BroadcastChannel' in window)) return;
  const ch = new BroadcastChannel('a-thousand-lights');
  const me = makeId('tab');
  ch.onmessage = (e) => {
    const m = e.data || {};
    if (m.type === 'hello' && m.id !== me) ch.postMessage({ type: 'here', to: m.id });
    if (m.type === 'here' && m.to === me) {
      notice('tabs', 'A Thousand Lights is already open in another tab. Close one so no lantern is lost.', 10);
    }
  };
  ch.postMessage({ type: 'hello', id: me });
}

/* =====================================================================
   13. DRAWING EACH SCREEN
   ===================================================================== */
const isRising = (l) => S.rising.some((j) => j.id === l.id);

function drawSkyBackground(ctx, t, starDim) {
  const top = camTop();
  const onSky = S.screen === 'sky';
  skyGradient(ctx, -top, worldH() - top, t, 0, onSky ? SETTINGS.skyRippleSky : SETTINGS.skyRipple);
  const wh = worldH();
  drawStars(ctx, skyStars, t, (y) => y * wh - top, starDim);
  if (onSky) drawConstellations(ctx, t);
}

// --- Constellations on the Sky screen ---
// Six real star patterns, two for each screen of the tall sky, fixed to it so they scroll.
// Each star is [x, y, brightness 1 to 3, tint] inside a square box, size times the window
// height, centred at x across the sky (left of the sidebar to the right edge) and y down it.
const CONSTELLATIONS = [
  { name: 'Big Dipper', x: 0.26, y: 0.08, size: 0.34,
    stars: [[0, 0.15, 2], [0.17, 0.05, 1], [0.3, 0.08, 1], [0.45, 0.12, 2], [0.5, 0.32, 1], [0.74, 0.34, 1], [0.71, 0.12, 1]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: 'Cassiopeia', x: 0.72, y: 0.21, size: 0.26,
    stars: [[0, 0.12, 2], [0.22, 0.38, 1], [0.44, 0.16, 1], [0.64, 0.4, 2], [0.88, 0.06, 2]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  { name: 'Cygnus', x: 0.3, y: 0.42, size: 0.34,
    stars: [[0.5, 0, 1], [0.5, 0.33, 1], [0.5, 0.62, 2], [0.5, 0.88, 2], [0.14, 0.42, 2], [0.86, 0.24, 2]],
    lines: [[0, 1], [1, 2], [2, 3], [4, 1], [1, 5]] },
  { name: 'Lyra', x: 0.74, y: 0.55, size: 0.2,
    stars: [[0.2, 0, 1], [0.42, 0.28, 3], [0.66, 0.34, 3], [0.6, 0.78, 2], [0.36, 0.72, 2]],
    lines: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 1]] },
  { name: 'Orion', x: 0.26, y: 0.75, size: 0.36,
    stars: [[0.36, 0, 3], [0.14, 0.12, 1, 'red'], [0.58, 0.16, 2], [0.3, 0.46, 2], [0.38, 0.43, 2], [0.46, 0.4, 2], [0.2, 0.82, 2], [0.64, 0.78, 1]],
    lines: [[0, 1], [0, 2], [1, 3], [2, 5], [3, 4], [4, 5], [3, 6], [5, 7]] },
  { name: 'Scorpius', x: 0.72, y: 0.87, size: 0.4,
    stars: [[0.05, 0, 2], [0, 0.14, 2], [0.12, 0.08, 2], [0.24, 0.22, 2], [0.3, 0.36, 1, 'red'], [0.36, 0.5, 2], [0.44, 0.66, 2],
      [0.56, 0.78, 2], [0.7, 0.8, 2], [0.8, 0.7, 2], [0.76, 0.58, 3]],
    lines: [[1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]] },
];

function drawConstellations(ctx, t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const top = camTop();
  const wh = worldH();
  ctx.save();
  ctx.lineCap = 'round';
  for (const c of CONSTELLATIONS) {
    const sz = c.size * Math.min(H, W * 1.2);   // smaller on a narrow phone, so they fit across it
    const cx = SIDE + c.x * (W - SIDE);
    const cy = c.y * wh - top;
    if (cy + sz < -20 || cy - sz > H + 20) continue;   // not in this part of the sky
    const pts = c.stars.map(([sx, sy]) => [cx + (sx - 0.5) * sz, cy + (sy - 0.5) * sz]);

    // Fine lines that stop just short of each star, breathing very slowly
    const lineA = SETTINGS.constellationLine * (0.8 + 0.2 * Math.sin(t * 0.6 + c.x * 9));
    ctx.strokeStyle = 'rgba(190,210,255,' + lineA.toFixed(3) + ')';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const [a, b] of c.lines) {
      const [x1, y1] = pts[a];
      const [x2, y2] = pts[b];
      const d = Math.hypot(x2 - x1, y2 - y1);
      if (d < 14) continue;
      const ux = (x2 - x1) / d;
      const uy = (y2 - y1) / d;
      ctx.moveTo(x1 + ux * 6, y1 + uy * 6);
      ctx.lineTo(x2 - ux * 6, y2 - uy * 6);
    }
    ctx.stroke();

    // The stars: a soft halo, a bright core, and a small four-point sparkle on the brightest
    c.stars.forEach(([, , mag, tint], i) => {
      const [x, y] = pts[i];
      const r = [0, 2.3, 1.7, 1.2][mag];
      const tw = 0.75 + 0.25 * Math.sin(t * (0.8 + i * 0.13) + i * 2.1 + c.x * 5);
      const col = tint === 'red' ? '255,176,140' : '255,246,226';
      const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
      halo.addColorStop(0, 'rgba(' + col + ',' + (0.35 * tw).toFixed(3) + ')');
      halo.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, r * 5, 0, PI2);
      ctx.fill();
      ctx.fillStyle = 'rgba(' + col + ',' + (0.95 * tw).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, PI2);
      ctx.fill();
      if (mag === 1) {
        const L = r * 4.5;
        ctx.strokeStyle = 'rgba(' + col + ',' + (0.4 * tw).toFixed(3) + ')';
        ctx.beginPath();
        ctx.moveTo(x - L, y);
        ctx.lineTo(x + L, y);
        ctx.moveTo(x, y - L);
        ctx.lineTo(x, y + L);
        ctx.stroke();
      }
    });
  }
  ctx.restore();
}

// All lanterns in the tall sky. alphaMul fades them behind Customize and Charging.
function drawSkyLanterns(ctx, t, dt, alphaMul, interactive) {
  const H = window.innerHeight;
  const s0 = skyLanternSize();
  for (const l of sky) {
    const r = rtOf(l);
    const sx = xToScreen(r.dispX !== undefined ? r.dispX : l.x);
    const sy = hToScreenY(r.dispH) + Math.sin(t * 0.6 + r.phase) * 3;
    const s = s0 * r.scaleMul;
    const job = S.rising.find((j) => j.id === l.id);
    const starNow = l.isStar && !job;
    const starK = starNow ? (r.starAt ? clamp((t - r.starAt) / SETTINGS.starFade, 0, 1) : 1) : 0;

    // The charm filter: other kinds of wishes fade back over about half a second.
    const shown = !interactive || !S.intent || l.charm === S.intent;
    r.lit += ((shown ? 1 : 0) - r.lit) * Math.min(1, dt * 6);

    let alpha = alphaMul * mix(0.18, 1, r.lit);
    if (job && !job.locks) alpha *= clamp((t - job.t0) / 1.5, 0, 1);    // new default fades in
    if (r.removeAt) alpha *= clamp(1 - (t - r.removeAt), 0, 1);

    // Hover makes the lantern dangle three times wider, settling over 2 s.
    const near = interactive && Math.hypot(S.mx - sx, S.my - sy) < SETTINGS.dangleRadius + s * 0.5;
    const target = near ? SETTINGS.dangleBoost : 1;
    r.swing += (target - r.swing) * Math.min(1, dt * (near ? 4 : 2 / SETTINGS.dangleSettle));

    r.visible = false;
    if (starK < 1 && sy > -s * 2 && sy < H + s * 2) {
      let glow = 0.55 + 0.55 * r.glow + (isOwn(l) ? 0.15 : 0) + (S.intent && shown ? 0.3 * r.lit : 0);
      if (r.flashAt && t - r.flashAt < SETTINGS.releaseGlow) glow = 2;
      else if (job && job.fromScale) glow = Math.max(glow, 1.2);
      drawLantern(ctx, l, {
        x: sx, y: sy, s,
        glow,
        alpha: alpha * (1 - starK),
        angle: Math.sin(t * r.speed + r.phase) * 0.05 * r.swing,
        swing: Math.sin(t * r.speed * 1.3 + r.phase + 0.6) * 0.12 * r.swing,
        flick: flickOf(l, t, r.phase),
        cache: r.scaleMul === 1,
      });
      if (!starNow) { r.sx = sx; r.sy = sy; r.s = s; r.visible = !r.removeAt; r.drawnAsStar = false; }
    }
    if (starNow) {
      const stY = hToScreenY(starH(l));
      if (stY > -s0 && stY < H + s0) {
        drawWishStar(ctx, sx, stY, s0, starK * alpha, Math.sin(t * 1.5 + r.phase));
        r.sx = sx; r.sy = stY; r.s = s0; r.visible = starK > 0.5 && !r.removeAt; r.drawnAsStar = true;
      }
    }

    // The ten light dots under a lantern that is being warmed.
    if (warm.active && S.openId === l.id) {
      drawDots(ctx, sx, sy + s * (BODY[l.shape].bot + 0.75), Math.max(150, s * 2.4),
        Math.min(SETTINGS.leds, warm.gain / SETTINGS.ledPerDegree), 'warm', [255, 138, 31], t);
    }
    // "Your wish is in the sky." beside a newly arrived lantern.
    if (S.inSky && S.inSky.id === l.id && t < S.inSky.until) {
      const left = S.inSky.until - t;
      ctx.globalAlpha = clamp(Math.min(left, SETTINGS.inSkyNote - left) * 2, 0, 1);
      ctx.fillStyle = '#F6EBD9';
      ctx.font = 'italic 21px "Cormorant Garamond", Georgia, serif';
      ctx.textBaseline = 'middle';
      const textX = sx + s * 0.8 + 210 > window.innerWidth ? sx - s * 0.8 - 200 : sx + s * 0.8;
      ctx.fillText('Your wish is in the sky.', textX, sy);
      ctx.globalAlpha = 1;
    }
  }
}

// Welcome's middle layer: every saved lantern, small, squeezed into the top 75%.
function drawWelcomeLanterns(ctx, t) {
  const H = window.innerHeight;
  const s = skyLanternSize() * 0.6;
  const dx = parX('mid');
  const dy = parY('mid');
  for (const l of sky) {
    const r = rtOf(l);
    const h = l.isStar ? starH(l) : l.height;
    const x = xToScreen(l.x) + dx;
    const y = H * 0.03 + H * 0.72 * (1 - h / 100) + Math.sin(t * 0.5 + r.phase) * 2 + dy;
    if (l.isStar) drawWishStar(ctx, x, y, s, 0.55, Math.sin(t * 1.5 + r.phase));
    else drawLantern(ctx, l, { x, y, s, glow: 0.55, alpha: 0.45, angle: Math.sin(t * r.speed + r.phase) * 0.04, flick: flickOf(l, t, r.phase), cache: true });
  }
}

// The preview's outline while it bends into a new shape, or null once it has arrived.
function previewOutline(t) {
  const k = (t - S.shapeAt) / SETTINGS.shapeMorph;
  if (!S.shapeFrom || !S.draft || k >= 1) return null;
  return blendOutline(S.shapeFrom, S.draft.shape, easeInOut(clamp(k, 0, 1)));
}

// Where the preview rests: centred in the space above the wish row. The side panels are centred
// on the same line (the CSS variable --stage-mid), so the lantern's body sits level with them.
// It is as big as fits between the top and the wish row and between the two panels, using the
// tallest and widest shapes' reach, so changing shape never makes it jump.
let stageMidPx = -1;
function previewSpot() {
  const W = window.innerWidth;
  const above = 0.86;                  // Tall's top, cap and loop
  const below = 1.28;                  // Tall's bottom, charm and tassel
  const half = 0.62;                   // Star's half-width
  const menu = $('menu');
  if (narrowMQ.matches) {
    // Phones: the whole lantern, cap to tassel, centred in the space above the option tabs
    const top = 24;
    const bottom = $('menuTabs').offsetTop - 12;
    const s = Math.min(previewSize() * SETTINGS.previewGrow, (bottom - top) / (above + below), (W / 2 - 16) / half);
    return { y: top + (bottom - top - (above + below) * s) / 2 + above * s, s };
  }
  const wishTop = $('menuWish').offsetTop;   // the menu fills the window, so this is a screen y
  const left = menu.querySelector('.menu-left');
  const right = menu.querySelector('.menu-right');
  const cx = SIDE + (W - SIDE) / 2;
  const room = Math.min(cx - (SIDE + left.offsetLeft + left.offsetWidth), SIDE + right.offsetLeft - cx) - 18;
  const y = wishTop / 2;
  if (Math.abs(y - stageMidPx) > 0.5) {
    stageMidPx = y;
    menu.style.setProperty('--stage-mid', y.toFixed(1) + 'px');
  }
  const s = Math.min(previewSize() * SETTINGS.previewGrow, (wishTop - 14 - y) / below, (y - 20) / above, room / half);
  return { y, s };
}

// A soft darkening towards the edges, so the eye goes to the lantern in the middle.
function drawFocus(ctx, x, y) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const g = ctx.createRadialGradient(x, y, H * 0.18, x, y, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(4,6,22,0)');
  g.addColorStop(1, 'rgba(4,6,22,0.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawPreview(ctx, t) {
  const W = window.innerWidth;
  const pf = S.previewFrom;
  const p = easeOut(clamp((t - S.previewAt) / pf.dur, 0, 1));
  const spot = previewSpot();
  drawLantern(ctx, S.draft, {
    x: SIDE + (W - SIDE) / 2,
    y: mix(pf.y, spot.y, p) + Math.sin(t * 0.8) * 4,
    s: mix(previewSize() * pf.scale, spot.s, p),
    glow: 0.75,
    angle: Math.sin(t * 0.7) * 0.035,
    swing: Math.sin(t * 1.1) * 0.1 + Math.sin(t * 7) * 0.35 * Math.max(0, 1 - (t - S.charmAt) / 1.5),
    flick: flickOf(S.draft, t, 3),
    morph: previewOutline(t),
    colourFrom: S.colourFrom,
    colourMix: clamp((t - S.colourAt) / 0.3, 0, 1),
    lightFrom: S.lightFrom,
    lightMix: clamp((t - S.lightAt) / 0.3, 0, 1),
  });
}

function chargingGeom(t) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const p = easeInOut(clamp((t - S.chargeAt) / 0.8, 0, 1));
  const from = S.chargeFrom || { y: H * 0.4, s: previewSize() };
  // Grows to 1.4 times the base size, but never shrinks from a preview that was already bigger
  const grown = Math.min(Math.max(from.s, previewSize() * 1.4), (W - SIDE) / 2 / 0.62 - 20);   // never wider than the screen
  return { x: SIDE + (W - SIDE) / 2, y: mix(from.y, (H - BAR) * 0.5, p), s: mix(from.s, grown, p) };
}

function drawChargingLantern(ctx, t) {
  const g = chargingGeom(t);
  const d = S.draft;
  const y = g.y + Math.sin(t * 0.8) * 3;
  const angle = Math.sin(t * 0.7) * 0.03;
  const glow = S.charge / 100 + (S.extra / SETTINGS.extraMax) * 0.8;
  drawLantern(ctx, d, {
    x: g.x, y, s: g.s, glow, angle,
    swing: Math.sin(t * 1.1) * 0.1,
    flick: flickOf(d, t, 5),
  });
  const lc = LIGHTS[d.light - 1];
  // Light filling the paper from the bottom up.
  if (S.charge > 0) {
    const b = BODY[d.shape];
    const bottom = b.bot * g.s;
    const top = bottom - (b.top + b.bot) * g.s * (S.charge / 100);
    ctx.save();
    ctx.translate(g.x, y);
    ctx.rotate(angle);
    bodyPath(ctx, d.shape, g.s);
    ctx.clip();
    const fill = ctx.createLinearGradient(0, bottom, 0, top);
    fill.addColorStop(0, rgba(lc.core, 0.42));
    fill.addColorStop(0.7, rgba(lc.core, 0.22));
    fill.addColorStop(1, rgba(lc.core, 0));
    ctx.fillStyle = fill;
    ctx.fillRect(-g.s, top, 2 * g.s, bottom - top);
    ctx.restore();
  }
  drawDots(ctx, g.x, y + g.s * (BODY[d.shape].bot + 0.62), Math.min(g.s * 1.6, 320),
    S.charge / 10, S.charge >= 100 ? 'full' : 'charge', lc.rgb, t);   // the dots mirror the LED meter
}

// Which lantern or star is under the pointer? Newer ones are in front.
function lanternAt(px, py) {
  for (let i = sky.length - 1; i >= 0; i--) {
    const l = sky[i];
    const r = rtOf(l);
    if (!r.visible) continue;
    if (r.drawnAsStar) {
      if (Math.hypot(px - r.sx, py - r.sy) <= r.s * 0.35 + SETTINGS.hitPad) return l;
    } else if (hitLantern(px, py, r.sx, r.sy, r.s, l.shape)) {
      return l;
    }
  }
  return null;
}

/* =====================================================================
   14. p5.js SETUP AND DRAW LOOP
   ===================================================================== */
function setup() {
  const cnv = createCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(1.5, displayDensity()));
  cnv.elt.style.touchAction = 'none';   // fingers belong to the sky (drag to scroll, press and hold), not the browser
  readLayout();
  makeStars();
  makeScenery();
  buildMenu();
  buildIntents();
  wireEvents(cnv.elt);

  const loaded = loadEverything();
  if (loaded === 'broken') notice('broken', "The saved sky couldn't be read, so it was reset to the first four lanterns.");
  if (loaded === 'nostorage') notice('nostorage', "This browser can't keep lanterns after it closes. Tonight's wishes will still fly.", 8);

  S.mx = -999;
  S.my = -999;
  markInput();
  enterWelcome();
  initTabs();
  initBoard();
  setInterval(tickSecond, 1000);

  const hideLoading = () => $('loading').classList.add('gone');
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 3000))]).then(hideLoading);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  readLayout();
  S.view = clamp(S.view, 0, maxView());
}

function draw() {
  const t = nowS();
  const dt = Math.min(0.1, deltaTime / 1000);
  const ctx = drawingContext;
  const W = window.innerWidth;
  const H = window.innerHeight;

  $('tooSmall').classList.toggle('hidden', !(W < SETTINGS.minW || H < SETTINGS.minH));
  updateAudio();
  updateRising(t);
  updateCamera(t, dt);

  if (S.screen === 'welcome') {
    // Back to front: sky, star trails, stars, moon, far lanterns, saved lanterns, shooting stars, near lanterns.
    updateParallax(dt, t);
    skyGradient(ctx, parY('sky'), H + parY('sky'), t, parX('sky'));
    drawTrails(ctx, t);
    drawStars(ctx, welcomeStars, t, (y) => y * H + parY('stars'), 1, parX('stars'));
    drawMoon(ctx, t);
    drawFarLanterns(ctx, t);
    drawWelcomeLanterns(ctx, t);
    if (!S.buttonShown && t - S.screenAt >= SETTINGS.buttonDelay) {
      S.buttonShown = true;
      $('makeWish').classList.add('show');
    }
    if (!S.shootings.length && S.lucky === null && t >= S.nextShooting) spawnShooting(t);
    drawShooting(ctx, t, dt);
    drawNearLanterns(ctx, t);
    if (S.lucky !== null) {
      drawLucky(ctx, t);
      if (S.lucky === null) S.nextShooting = t + rand(SETTINGS.shootingMin, SETTINGS.shootingMax);
    }
    setHint('');
  } else if (S.screen === 'customize') {
    drawSkyBackground(ctx, t, 1);
    drawSkyLanterns(ctx, t, dt, SETTINGS.customizeSkyAlpha, false);
    drawFocus(ctx, SIDE + (W - SIDE) / 2, previewSpot().y);
    drawPreview(ctx, t);
    setHint('');
  } else if (S.screen === 'charging') {
    updateCharging(t, dt);
    drawSkyBackground(ctx, t, 1);
    if (S.screen === 'charging') {
      drawSkyLanterns(ctx, t, dt, 0.2, false);
      drawChargingLantern(ctx, t);
    }
  }
  if (S.screen === 'sky') {
    updateWarming(t, dt);
    if (t >= S.nextFish) {
      if (S.schools.filter((f) => !f.gone).length < SETTINGS.fishMaxSchools) spawnFish(t);
      S.nextFish = t + SETTINGS.fishIdle;
    }
    updateFish(t, dt, S.mx, S.my);
    drawSkyBackground(ctx, t, 0.7);
    drawSkyLanterns(ctx, t, dt, 1, true);
    drawClouds(ctx, t);
    drawFish(ctx, t);
    updatePopupLife(t);
    if (S.openId) {
      const l = byId(S.openId);
      const r = l ? rtOf(l) : null;
      if (r && r.sx !== undefined) positionPopup(r.sx, r.sy, r.s);
      else closePopupNow();
    }
    drawSmoke(ctx, t);
    drawHeightBar(ctx);
    updateSkyHint(t);
  }

  checkTempNudge();
  S.lock = S.screen === 'charging' && S.charge > 0 ? 'charge'
    : warm.active ? 'warm'
    : S.rising.some((j) => j.locks) ? 'rise' : null;
  updateSidebar();
}

/* =====================================================================
   15. MOUSE, KEYBOARD AND BUTTONS
   ===================================================================== */
function wireEvents(canvasEl) {
  canvasEl.addEventListener('pointerdown', onPointerDown);
  canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());   // a long press is a hold, not a menu
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('pointermove', onPointerMove);
  narrowMQ.addEventListener('change', readLayout);
  window.addEventListener('mouseout', (e) => { if (!e.relatedTarget) onPointerUp(); });
  window.addEventListener('blur', onPointerUp);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  document.addEventListener('pointerdown', () => startAudio(), true);
  $('popup').addEventListener('pointerenter', () => { S.popHover = true; });
  $('popup').addEventListener('pointerleave', () => { S.popHover = false; });
  // Any click on the Sky screen (a lantern, empty sky, the height bar, a button) ends its hint
  document.addEventListener('pointerdown', () => { if (S.screen === 'sky') S.skyHintDone = true; }, true);

  $('navHome').addEventListener('click', () => { if (!S.lock) enterWelcome(); });
  $('navWish').addEventListener('click', () => {
    if (S.lock || S.screen === 'customize') return;
    enterCustomize(S.screen === 'charging');
  });
  $('navSky').addEventListener('click', () => { if (!S.lock) enterSky(); });
  $('navPlug').addEventListener('click', onPlugClick);
  $('navSound').addEventListener('click', toggleMute);
  $('makeWish').addEventListener('click', () => {
    if (S.lock === 'warm' || S.lock === 'rise') return;
    enterCustomize(false);
  });
  $('changeLantern').addEventListener('click', () => { if (S.charge <= 0) enterCustomize(true); });
}

function onPointerDown(e) {
  if (e.button !== 0) return;
  markInput();
  const t = nowS();
  const x = e.clientX;
  const y = e.clientY;

  if (S.screen === 'welcome') {
    if (S.lucky === null) {
      for (const sh of S.shootings) {
        const h = shootingHead(sh, t);
        if (h.p >= 0 && h.p <= 1 && Math.hypot(x - h.x, y - h.y) <= SETTINGS.shootingHit) {
          S.lucky = t;
          catchShooting(sh, h, t);
          break;
        }
      }
    }
    return;
  }

  if (S.screen === 'charging') {
    const g = chargingGeom(t);
    if (hitLantern(x, y, g.x, g.y, g.s, S.draft.shape)) S.mouseHold = true;
    return;
  }

  if (S.screen === 'sky') {
    const H = window.innerHeight;
    // A finger may be starting to drag the sky up or down (see onPointerMove)
    if (e.pointerType !== 'mouse') {
      skyDrag = { id: e.pointerId, y0: y, view0: S.glide ? S.glide.to : S.view, moved: false, lastY: y, lastT: t, v: 0 };
    }
    if (Math.abs(x - barX()) <= 16 && y >= H * 0.1 - 10 && y <= H * 0.9 + 10) {
      if (S.lock !== 'rise') onBarClick(y);
      return;
    }
    const l = lanternAt(x, y);
    if (l && e.shiftKey) { hostRemove(l); return; }
    if (warm.active || S.lock === 'rise') return;
    if (l) {
      if (S.openId !== l.id) openLantern(l);
      if (isWarmable(l)) {
        warm.mouseDown = true;
        warm.needMouseUp = false;
      }
    } else {
      closePopup();
    }
  }
}

// Touch scrolling on the Sky screen: once a finger has moved 10 px it drags the sky,
// and it no longer counts as holding a lantern.
let skyDrag = null;
function onPointerMove(e) {
  S.mx = e.clientX;
  S.my = e.clientY;
  markInput();
  const d = skyDrag;
  if (!d || e.pointerId !== d.id || S.screen !== 'sky' || S.lock === 'rise') return;
  const dy = e.clientY - d.y0;
  if (!d.moved && Math.abs(dy) > 10) {
    d.moved = true;
    warm.mouseDown = false;
    S.skyHintDone = true;
  }
  if (!d.moved) return;
  const t = nowS();
  d.v = mix(d.v, (e.clientY - d.lastY) / Math.max(0.001, t - d.lastT), 0.35);   // finger speed, smoothed
  d.lastY = e.clientY;
  d.lastT = t;
  S.follow = null;
  S.glide = null;
  S.view = clamp(d.view0 + dy, 0, maxView());   // dragging down shows the sky higher up
}

function onPointerUp(e) {
  if (S.mouseHold || warm.mouseDown) markInput();
  S.mouseHold = false;
  warm.mouseDown = false;
  warm.needMouseUp = false;
  const d = skyDrag;
  if (d && (!e || e.pointerId === undefined || e.pointerId === d.id)) {
    skyDrag = null;
    // A flick keeps the sky gliding a little further
    if (d.moved && Math.abs(d.v) > 200 && S.screen === 'sky') {
      S.glide = { from: S.view, to: clamp(S.view + d.v * 0.35, 0, maxView()), t0: nowS(), dur: 0.6 };
    }
  }
  // A finger stops "hovering" once it lifts, so nothing keeps reacting to where it was
  if (e && e.pointerType && e.pointerType !== 'mouse') {
    S.mx = -999;
    S.my = -999;
  }
}

function onWheel(e) {
  markInput();
  if (S.screen !== 'sky' || S.lock === 'rise') return;
  S.skyHintDone = true;
  e.preventDefault();
  S.follow = null;
  const base = S.glide ? S.glide.to : S.view;
  const to = clamp(base - Math.sign(e.deltaY) * SETTINGS.wheelStep * window.innerHeight, 0, maxView());
  S.glide = { from: S.view, to, t0: nowS(), dur: 0.25 };
}

function onKeyDown(e) {
  markInput();
  const typing = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
  if (e.key === 'Escape') { closePopup(); return; }
  if (typing) return;
  // Host only: Shift+R twice within 3 s resets the sky.
  if (e.shiftKey && (e.key === 'R' || e.key === 'r')) {
    const t = nowS();
    if (S.resetArmed && t - S.resetArmed <= 3) {
      S.resetArmed = null;
      hostReset();
    } else {
      S.resetArmed = t;
    }
  }
}

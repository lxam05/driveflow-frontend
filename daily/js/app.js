// DriveFlow Daily: front page, the daily run, results, leaderboard and practice.
import * as THREE from '../vendor/three.module.min.js';
import { makeKit } from './engine/kit.js';
import { playRound } from './engine/game.js';
import { isPass, countGrade } from './engine/round.js';
import { NAMES, INFO, CLASSICS, defaultLevel } from './catalogue.js';

const $ = (s, root = document) => root.querySelector(s);
const SHARE_URL = 'https://www.driveflow.ie/daily/';
const TZ = 'Europe/Dublin';
const FIRST_DAY = Date.UTC(2026, 11, 19); // game #1

// ---- storage (falls back to memory if the browser blocks it) ----
const memory = new Map();
const store = {
  get(key) {
    try { const v = localStorage.getItem(key); if (v !== null) return JSON.parse(v); } catch { /* blocked or corrupt */ }
    return memory.get(key) ?? null;
  },
  set(key, value) {
    memory.set(key, value);
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* blocked */ }
  },
};

const randomInt = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
function deviceId() {
  let id = store.get('df_daily_device');
  if (!id) {
    id = crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
    store.set('df_daily_device', id);
  }
  return id;
}
function nickname() {
  let name = store.get('df_daily_name');
  if (!name) {
    const a = ['Grand', 'Sound', 'Mighty', 'Deadly', 'Lucky', 'Steady', 'Cheery', 'Nifty'];
    const b = ['Puffin', 'Hare', 'Badger', 'Selkie', 'Otter', 'Wren', 'Donkey', 'Seal'];
    name = `${a[randomInt(a.length)]} ${b[randomInt(b.length)]} ${10 + randomInt(90)}`;
    store.set('df_daily_name', name);
  }
  return name;
}

// ---- days (all in Irish time) ----
const dayKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
const utcOf = (day) => Date.parse(`${day}T00:00:00Z`);
const dayNumber = (day) => Math.round((utcOf(day) - FIRST_DAY) / 864e5) + 1;
const previousDay = (day) => new Date(utcOf(day) - 864e5).toISOString().slice(0, 10);
const dateText = (day, options) => new Intl.DateTimeFormat('en-IE', { timeZone: 'UTC', ...options }).format(utcOf(day));
const shortDate = (day) => dateText(day, { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
const longDate = (day) => dateText(day, { weekday: 'long', day: 'numeric', month: 'long' });
// One challenge a day. The server says which (the admin Games page chooses); the last answer is kept
// for next time, and the built-in order covers a first visit with no server.
let schedule = store.get('df_daily_schedule') ?? { days: {}, practice: CLASSICS };
const known = (id) => Object.hasOwn(NAMES, id);
const levelFor = (day) => (known(schedule.days[day]) ? schedule.days[day] : defaultLevel(dayNumber(day)));
let scheduleAt = 0, scheduleLoad = null;
function loadSchedule() {
  scheduleLoad ??= api('/game/daily/schedule').then((data) => {
    const changed = JSON.stringify([data.days, data.practice]) !== JSON.stringify([schedule.days, schedule.practice]);
    schedule = { days: data.days, practice: data.practice };
    store.set('df_daily_schedule', schedule);
    scheduleAt = Date.now();
    if (changed) render();
  }).catch((err) => console.warn(err)).finally(() => { scheduleLoad = null; });
  return scheduleLoad;
}
// look again if the answer is old or doesn't reach today yet
const freshSchedule = () => (Date.now() - scheduleAt > 15000 || !schedule.days[dayKey()] ? loadSchedule() : null);
function untilMidnight() {
  const [h, m, s] = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .format(new Date()).split(':').map(Number);
  const left = 86400 - (h * 3600 + m * 60 + s);
  return [left / 3600, (left / 60) % 60, left % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
}

function formatTime(ms) {
  const tenths = Math.round(ms / 100), m = Math.floor(tenths / 600), s = ((tenths % 600) / 10).toFixed(1);
  return m ? `${m}:${s.padStart(4, '0')}` : `${s}s`;
}
function ordinal(n) {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th';
  return `${n}${tail}`;
}

// ---- levels ----
const levels = new Map();
function loadLevel(id) {
  if (!levels.has(id)) {
    levels.set(id, import(`./levels/${id}.js`).then((m) => m.default).catch((err) => {
      console.error(err);
      levels.delete(id);
      return null;
    }));
  }
  return levels.get(id);
}

// ---- runs: unlimited attempts at any day, the best one counts ----
// stored as { 'YYYY-MM-DD': { attempts, best } }; the old single-day shape is carried over
function allRuns() {
  const s = store.get('df_daily_runs') ?? {};
  if (s.day && 'attempts' in s) return { [s.day]: { attempts: s.attempts, best: s.best } };
  return s;
}
function loadDay(day) {
  const state = allRuns()[day];
  const level = state?.best?.rounds?.[0]?.level;
  // the day's game was swapped since: that time belongs to the other game
  return state && (!level || level === levelFor(day)) ? state : { attempts: 0, best: null };
}
const grade2s = (run) => countGrade(run.rounds.flatMap((r) => r.faults), 2);
// same order as the leaderboard: a pass beats a fail, then fewer grade 2s, then the lower time
const beats = (a, b) => !b || (a.passed !== b.passed ? a.passed : grade2s(a) !== grade2s(b) ? grade2s(a) < grade2s(b) : a.total < b.total);

function streak() {
  const s = store.get('df_daily_streak');
  const today = dayKey();
  return s && (s.last === today || s.last === previousDay(today)) ? s.count : 0;
}
function countStreak(day) {
  const s = store.get('df_daily_streak');
  if (s?.last >= day) return;
  store.set('df_daily_streak', { last: day, count: s?.last === previousDay(day) ? s.count + 1 : 1 });
}

let shown = null; // the run on the results screen: { day, run, previous, fresh }
function finishRun(day, results) {
  const rounds = results.map(({ level, time, total, faults }) => ({ level, time, total, faults }));
  const run = { rounds, total: rounds.reduce((sum, r) => sum + r.total, 0), passed: isPass(rounds.flatMap((r) => r.faults)) };
  const state = loadDay(day);
  const previous = state.best;
  state.attempts++;
  if (beats(run, previous)) {
    state.best = run;
    queueScore(day, run, results[0].ghost);
  }
  store.set('df_daily_runs', { ...allRuns(), [day]: state });
  if (day === dayKey()) countStreak(day); // the archive never counts towards the streak
  shown = { day, run, previous, fresh: true };
}

// ---- leaderboard API ----
const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
function apiBase() {
  if (!isLocal) return 'https://driving-test-backend-production.up.railway.app';
  let custom = null;
  try { custom = localStorage.getItem('df_api'); } catch { /* blocked */ }
  return custom || 'http://localhost:8080';
}
async function api(path, body) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 8000);
  try {
    const res = await fetch(apiBase() + path, {
      signal: abort.signal,
      ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data) return data;
    const err = new Error(data?.error || 'Leaderboard is offline');
    // a clear "no" from the game server; anything else is worth retrying
    err.refused = !!data?.error && res.status >= 400 && res.status < 500 && res.status !== 429;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
const getBoard = (day) => api(`/game/daily/leaderboard?day=${day}&deviceId=${encodeURIComponent(deviceId())}`);

// Best runs wait here until the server has them
const pending = () => store.get('df_daily_pending') ?? {};
function queueScore(day, run, ghost) {
  const queue = pending();
  queue[day] = {
    day,
    ghost, // the path driven, for replays
    rounds: run.rounds.map((r) => ({
      level: r.level, time: Math.round(r.time),
      faults2: r.faults.filter((f) => f.grade === 2).length,
      faults3: r.faults.filter((f) => f.grade === 3).length,
    })),
  };
  store.set('df_daily_pending', queue);
}
const inFlight = new Map();
function sendScore(day) {
  const payload = pending()[day];
  if (!payload) return null;
  const key = JSON.stringify(payload);
  if (!inFlight.has(key)) {
    // only forget what was actually sent: a better run may have been queued meanwhile
    const drop = () => {
      const queue = pending();
      if (JSON.stringify(queue[day]) !== key) return;
      delete queue[day];
      store.set('df_daily_pending', queue);
    };
    inFlight.set(key, api('/game/daily/score', { ...payload, deviceId: deviceId(), name: nickname() })
      .then((board) => { drop(); store.set('df_daily_sent', true); return board; }, (err) => { if (err.refused) drop(); throw err; })
      .finally(() => inFlight.delete(key)));
  }
  return inFlight.get(key);
}
const flushScores = () => Object.keys(pending()).forEach((day) => sendScore(day)?.catch(() => {}));

// send anything waiting, then read the standings
async function freshBoard(day) {
  let refusal = '';
  try {
    const sent = await sendScore(day);
    if (sent) return { board: sent, refusal };
  } catch (err) {
    if (!err.refused) throw err;
    refusal = err.message;
  }
  return { board: await getBoard(day), refusal };
}

// ---- small DOM helper: text is always set with textContent ----
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

// ---- leaderboard ----
let boardToken = 0;
async function showBoard(day) {
  const token = ++boardToken;
  const box = $('#board');
  box.replaceChildren(h('p', { className: 'd-msg', role: 'status', textContent: 'Loading the leaderboard...' }));
  let board, refusal;
  try {
    ({ board, refusal } = await freshBoard(day));
  } catch (err) {
    console.warn(err);
    if (token !== boardToken) return;
    box.replaceChildren(
      h('p', { className: 'd-today', role: 'status', textContent: `The leaderboard is offline.${pending()[day] ? ' Your best time is saved on this device and will be sent later.' : ''}` }),
      h('button', { type: 'button', className: 'd-btn d-dark', textContent: 'Retry', onclick: () => showBoard(day) }),
      nameEditor(day));
    return;
  }
  if (token !== boardToken) return;

  const top = (board.top ?? []).slice(0, 20);
  const players = board.players ?? 0;
  const failTag = (row) => (!row.passed ? h('span', { className: 'd-failtag', textContent: 'FAIL' })
    : row.faults2 ? h('span', { className: 'd-g2tag', textContent: `${row.faults2}× G2` }) : h('span'));
  const badge = (rank) => h('span', { className: `d-badge r${rank}`, textContent: rank });
  const rows = top.map((row, i) => h('li', { className: 'd-row' },
    badge(i + 1),
    h('span', { className: 'd-who', textContent: row.you ? `${row.name} (you)` : row.name }),
    failTag(row),
    h('span', { className: 'd-time', textContent: formatTime(row.total) })));

  let mine = null;
  if (board.you) {
    const { rank, name, total, passed, faults2 } = board.you;
    const beat = players > 1 ? `You beat ${Math.round(((players - rank) / (players - 1)) * 100)}%` : 'First on the board';
    mine = h('div', { className: 'd-row d-you' },
      badge(rank),
      h('span', { className: 'd-who' }, `You: ${name}`, h('small', { textContent: beat })),
      failTag({ passed, faults2 }),
      h('span', { className: 'd-time', textContent: formatTime(total) }));
  }
  box.replaceChildren(...[
    refusal && h('p', { className: 'd-msg', textContent: `${refusal}.` }),
    h('p', { className: 'd-label', textContent: `${players} ${players === 1 ? 'driver' : 'drivers'}${day === today ? ' today' : ''}` }),
    rows.length ? h('ol', { className: 'd-ranks' }, ...rows) : h('p', { className: 'd-today', textContent: 'No times yet. Be the first.' }),
    nameEditor(day),
    mine,
  ].filter(Boolean));
}

function nameEditor(day) {
  const change = h('button', { type: 'button', className: 'd-link', textContent: 'Change name' });
  const line = h('div', { className: 'd-name' }, h('span', { textContent: `Driving as ${nickname()}` }), change);
  change.onclick = () => {
    const input = h('input', { value: nickname(), maxLength: 20, autocomplete: 'off', spellcheck: false, ariaLabel: 'Your leaderboard nickname' });
    const note = h('p', { className: 'd-msg', role: 'status' });
    const save = h('button', { type: 'submit', className: 'd-btn', textContent: 'Save' });
    const form = h('form', { className: 'd-nameform' }, input, save, note);
    form.onsubmit = async (e) => {
      e.preventDefault();
      const name = input.value.trim().replace(/\s+/g, ' ');
      if (name.length < 2 || name.length > 20) { note.textContent = 'Use 2 to 20 characters.'; return; }
      save.disabled = true;
      try {
        if (store.get('df_daily_sent')) await api('/game/daily/name', { deviceId: deviceId(), name });
        store.set('df_daily_name', name);
        await showBoard(day);
      } catch (err) {
        if (err.refused) note.textContent = err.message;
        else { store.set('df_daily_name', name); note.textContent = 'Saved on this device. The leaderboard is offline, so save again later.'; }
        save.disabled = false;
      }
    };
    line.replaceChildren(form);
    input.focus();
    input.select();
  };
  return line;
}

// ---- background scene: the L car out on a quiet Irish road ----
const sideLayout = window.matchMedia('(min-width: 900px), (min-width: 640px) and (orientation: landscape)');

// A friendly blue hatchback, facing +z, centred on the origin
function heroCar() {
  const group = new THREE.Group(), body = new THREE.Group();
  group.add(body);
  const paint = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const blue = paint(0x2f6fe4), glass = paint(0x25384f), dark = paint(0x20252d), white = paint(0xf8f6ef);
  const red = paint(0xd8432f), rim = paint(0xd5dae1), yellow = paint(0xf2c230);
  const lit = (color) => new THREE.MeshBasicMaterial({ color });
  const add = (parent, geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w, ht, d, material, x, y, z, parent = body) => add(parent, new THREE.BoxGeometry(w, ht, d), material, x, y, z);
  // side view (z, y) pushed out to the car's width
  const side = (shape, width, material, bevel = 0.05) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
    geo.rotateY(-Math.PI / 2).translate(width / 2 - bevel, 0, 0);
    return add(body, geo, material);
  };
  const outline = (points) => new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));

  const shell = new THREE.Shape();
  shell.moveTo(-2.02, 0.34);
  shell.lineTo(-1.82, 0.34);
  shell.absarc(-1.32, 0.36, 0.5, Math.PI, 0, true);
  shell.lineTo(0.84, 0.34);
  shell.absarc(1.34, 0.36, 0.5, Math.PI, 0, true);
  shell.lineTo(1.98, 0.34);
  for (const [z, y] of [[2.12, 0.52], [2.08, 0.82], [1.88, 0.93], [0.98, 1.05], [-2.0, 1.1], [-2.12, 0.72], [-2.1, 0.42]]) shell.lineTo(z, y);
  side(shell, 1.82, blue, 0.07);

  side(outline([[1.0, 1.03], [0.32, 1.66], [-1.36, 1.7], [-2.0, 1.1]]), 1.58, glass);
  side(outline([[0.42, 1.62], [0.2, 1.74], [-1.3, 1.77], [-1.55, 1.66]]), 1.66, blue); // roof
  side(outline([[1.06, 1.05], [0.94, 1.05], [0.26, 1.66], [0.38, 1.7]]), 1.64, blue, 0.02); // front pillars
  side(outline([[-0.36, 1.05], [-0.52, 1.05], [-0.52, 1.68], [-0.38, 1.68]]), 1.63, blue, 0.02);
  side(outline([[-1.48, 1.08], [-2.04, 1.08], [-1.42, 1.69], [-1.3, 1.68]]), 1.64, blue, 0.02); // rear pillars

  box(1.86, 0.2, 0.2, dark, 0, 0.42, 2.08); // bumpers and sills
  box(1.86, 0.2, 0.2, dark, 0, 0.45, -2.08);
  box(1.86, 0.1, 1.2, dark, 0, 0.36, 0.01);
  box(0.72, 0.18, 0.08, dark, 0, 0.72, 2.15); // grille
  for (const x of [-0.62, 0.62]) {
    box(0.42, 0.17, 0.1, lit(0xfff3c4), x, 0.75, 2.13);
    box(0.4, 0.16, 0.1, lit(0xc62f1d), x, 0.86, -2.14);
    box(0.14, 0.1, 0.12, lit(0xffa51f), x * 1.42, 0.74, 2.08);
  }
  box(0.56, 0.13, 0.03, white, 0, 0.44, 2.19);
  box(0.56, 0.13, 0.03, yellow, 0, 0.64, -2.2);
  for (const x of [-1, 1]) {
    box(0.14, 0.18, 0.26, blue, x * 1.03, 1.14, 0.82); // mirrors
    box(0.02, 0.06, 0.22, dark, x * 0.92, 0.9, -0.24); // door handles
    box(0.008, 0.6, 0.025, dark, x * 0.912, 0.7, -0.45);
  }
  // an L: red on a white square, facing +z before it is turned
  const plate = (size, x, y, z, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = turn;
    box(size, size, 0.03, white, 0, 0, 0, g);
    box(size * 0.17, size * 0.66, 0.012, red, -size * 0.14, 0.01 * size, 0.02, g);
    box(size * 0.48, size * 0.17, 0.012, red, size * 0.015, -size * 0.245, 0.02, g);
    body.add(g);
  };
  plate(0.3, 0.5, 0.52, 2.2);
  plate(0.3, -0.5, 0.64, -2.21, Math.PI);
  box(0.52, 0.06, 0.34, dark, 0, 1.83, -0.4); // roof sign
  plate(0.38, 0, 2.05, -0.23);
  plate(0.38, 0, 2.05, -0.27, Math.PI);

  const tyreGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 22).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.3, 18).rotateZ(Math.PI / 2);
  const wheels = [];
  for (const z of [1.34, -1.32]) {
    for (const x of [-0.82, 0.82]) {
      const wheel = new THREE.Group();
      wheel.position.set(x, 0.39, z);
      add(wheel, tyreGeo, dark);
      add(wheel, rimGeo, rim);
      for (let i = 0; i < 3; i++) box(0.32, 0.05, 0.42, dark, 0, 0, 0, wheel).rotation.x = (i * Math.PI) / 3;
      add(wheel, new THREE.CylinderGeometry(0.08, 0.08, 0.34, 10).rotateZ(Math.PI / 2), rim);
      group.add(wheel);
      wheels.push(wheel);
    }
  }
  return { group, body, wheels };
}

function createScene(mount) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.shadowMap.enabled = true;
    mount.append(renderer.domElement);
    return buildScene(mount, renderer);
  } catch (err) {
    console.warn(err); // no WebGL: the plain sky stays
    renderer?.dispose();
    renderer?.domElement.remove();
    return null;
  }
}

function buildScene(mount, renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc5d3e0);
  scene.fog = new THREE.Fog(0xc5d3e0, 30, 72);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9a7a, 1.9));
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.8);
  sun.position.set(-5, 12, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 45 });
  sun.shadow.bias = -0.001;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 200);
  const kit = makeKit(THREE);
  const { C } = kit;

  // the road runs along z; the car keeps to the left, which is +x
  kit.ground(scene);
  kit.slab(scene, { x0: -3.4, z0: -90, x1: 3.4, z1: 60 }, C.road, 0);
  kit.slab(scene, { x0: 3.4, z0: -90, x1: 4.7, z1: 60 }, C.path, 0.01);
  for (const x of [-3.4, 3.4]) kit.box(scene, 0.18, 0.13, 150, C.kerb, x, 0, -15, { cast: false });
  for (const x of [-3.05, 3.05]) kit.slab(scene, { x0: x - 0.05, z0: -90, x1: x + 0.05, z1: 60 }, C.yellow, 0.02);

  // everything that slides past, wrapping round far behind
  const NEAR = 36, SPAN = 90;
  const movers = [];
  const prop = (z, make) => {
    const g = new THREE.Group();
    make(g);
    g.position.z = z;
    scene.add(g);
    movers.push(g);
  };
  for (let z = -52; z < NEAR; z += 4.5) prop(z, (g) => kit.slab(g, { x0: -0.08, z0: -1.1, x1: 0.08, z1: 1.1 }, C.white, 0.02));
  const doors = [C.red, C.green, C.blue, C.yellow, C.red, C.slate];
  const walls = [C.render, 0xf3d9a4, 0xd9e4ea, 0xf0c9bd, 0xcfe0c3, C.render];
  for (let i = 0; i < 6; i++) {
    const z = -50 + i * 15;
    prop(z, (g) => kit.house(g, 10.5 + (i % 2) * 1.2, 0, -Math.PI / 2, { door: doors[i], wall: walls[i] }));
    prop(z + 7.5, (g) => {
      kit.tree(g, 7.2, 0, 1 + (i % 3) * 0.18);
      kit.tree(g, 17, 3, 1.5);
    });
  }
  for (let i = 0; i < 9; i++) prop(-54 + i * 10, (g) => kit.wall(g, [5, -4.2], [5, 4.2], 0.7)); // gaps between are the gates
  prop(-3, (g) => kit.postBox(g, 4.1, 0));
  prop(-24, (g) => kit.sign(g, 4.1, 0, 0, 'speed'));
  prop(17, (g) => kit.sign(g, 4.1, 0, 0, 'warning'));

  // soft hills at the edge of the fog
  const hill = new THREE.IcosahedronGeometry(1, 1);
  const hillGreen = new THREE.MeshLambertMaterial({ color: C.grassDark, flatShading: true });
  for (const [x, z, r, ht] of [[36, -36, 17, 6], [14, -60, 22, 8], [-20, -58, 18, 6], [46, -4, 16, 6]]) {
    const m = new THREE.Mesh(hill, hillGreen);
    m.position.set(x, -1, z);
    m.scale.set(r, ht, r);
    scene.add(m);
  }

  const car = heroCar();
  car.group.position.set(1.5, 0, 0);
  scene.add(car.group);

  const SPEED = 2.6;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0, clock = 0, distance = 10, height = 3;
  function draw(dt) {
    clock += dt;
    for (const m of movers) {
      m.position.z -= SPEED * dt;
      if (m.position.z < NEAR - SPAN) m.position.z += SPAN;
    }
    for (const w of car.wheels) w.rotation.x += (SPEED * dt) / 0.39;
    car.body.position.y = Math.sin(clock * 6) * 0.007;
    const yaw = -0.82 + Math.sin(clock * 0.22) * 0.07; // front three-quarter, driver's side
    camera.position.set(1.5 + Math.sin(yaw) * distance, height, Math.cos(yaw) * distance);
    camera.lookAt(1.5, 0.95, 0);
    renderer.render(scene, camera);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    draw(dt);
  }
  function update() {
    if (!still.matches && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    if (still.matches) { cancelAnimationFrame(raf); raf = 0; draw(0); }
  }

  // aim the car at whatever part of the screen the panel leaves free
  function fit() {
    const w = mount.clientWidth, ht = mount.clientHeight;
    const panel = $('.d-view:not([hidden])');
    if (!w || !ht || !panel) return;
    renderer.setSize(w, ht, false);
    let cx = w / 2, cy, size;
    if (sideLayout.matches) {
      const left = panel.offsetLeft + panel.offsetWidth;
      cx = (left + w) / 2;
      cy = ht * 0.56;
      size = Math.min((w - left) * 0.9, ht * 1.05);
    } else {
      const top = Math.max(170, panel.getBoundingClientRect().top + window.scrollY);
      cy = top * 0.63;
      size = Math.min(w * 0.86, top * 1.25);
    }
    camera.aspect = w / ht;
    const focal = ht / 2 / Math.tan((camera.fov * Math.PI) / 360);
    distance = Math.max(7.5, (focal * 4.6) / Math.max(size, 120));
    // keep the horizon a little below the top of the free area
    height = Math.min(4, Math.max(1.9, 0.95 + (distance * cy * 0.72) / focal));
    camera.setViewOffset(w, ht, w / 2 - cx, ht / 2 - cy, w, ht);
    camera.updateProjectionMatrix();
    draw(0);
  }
  const resizer = new ResizeObserver(fit);
  resizer.observe(mount);
  window.addEventListener('resize', fit);
  still.addEventListener('change', update);
  fit();
  update();

  return {
    fit,
    dispose() {
      cancelAnimationFrame(raf);
      resizer.disconnect();
      window.removeEventListener('resize', fit);
      still.removeEventListener('change', update);
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
      sun.shadow.map?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

// ---- views ----
const app = $('#app');
let background = null;
let playing = false;
let today = dayKey();
let homeMessage = '', practiceMessage = '';
let boardOf = null; // the day the leaderboard shows; null means today

const route = () => location.hash.slice(1);
const go = (name) => {
  if (route() === name) return render();
  location.hash = name;
};

function renderHome() {
  const state = loadDay(today);
  $('#dayNumber').textContent = dayNumber(today);
  $('#dayDate').textContent = shortDate(today);
  $('#countdown').textContent = untilMidnight();
  const id = levelFor(today), days = streak();
  $('#todayTitle').textContent = NAMES[id];
  $('#todayLine').textContent = `${INFO[id].place}. ${INFO[id].blurb}.${days > 1 ? ` ${days}-day streak.` : ''}`;
  const link = $('#bestLink');
  link.disabled = !state.best;
  link.textContent = state.best ? `${formatTime(state.best.total)} ${state.best.passed ? 'PASS' : 'FAIL'}` : 'No run yet today';
  $('#attempts').textContent = state.attempts ? `${state.attempts} ${state.attempts === 1 ? 'attempt' : 'attempts'}` : '';
  $('#play').textContent = state.attempts ? 'Go again' : 'Play';
  $('#homeMsg').textContent = homeMessage;
  homeMessage = '';
}

// "Hit the kerb" three times becomes one line with x3
function faultLines(faults) {
  const lines = new Map();
  for (const f of faults) {
    const key = `${f.grade}|${f.message}`;
    const line = lines.get(key) ?? lines.set(key, { ...f, count: 0 }).get(key);
    line.count++;
  }
  return [...lines.values()].map((f) => h('div', {},
    h('b', { textContent: `Grade ${f.grade}` }),
    ` ${f.message}${f.count > 1 ? ` x${f.count}` : ''}`));
}

const picture = (id) => h('img', { className: 'd-thumb', src: `img/${id}.jpg`, alt: '', width: 640, height: 400, loading: 'lazy' });

function renderArchive() {
  const last = dayNumber(today);
  const rows = [];
  for (let n = last; n >= 1; n--) {
    // the archive holds the real junctions only; the classic rounds live in Practice
    const day = new Date(FIRST_DAY + (n - 1) * 864e5).toISOString().slice(0, 10);
    const id = levelFor(day);
    if (CLASSICS.includes(id)) continue;
    const best = loadDay(day).best;
    const button = h('button', { type: 'button', className: 'd-card d-day', onclick: () => playDaily(day) });
    button.append(
      picture(id),
      h('span', { className: 'd-daytext' },
        h('b', { textContent: NAMES[id] }),
        h('small', { textContent: `#${n} · ${n === last ? 'Today' : shortDate(day)} · ${INFO[id].place}` })),
      h('span', { className: best ? `d-daybest ${best.passed ? 'pass' : 'fail'}` : 'd-daybest', textContent: best ? `${formatTime(best.total)} ${best.passed ? 'PASS' : 'FAIL'}` : 'Play' }));
    rows.push(h('li', {}, button));
  }
  $('#archiveList').replaceChildren(...rows);
  $('#archiveMsg').textContent = practiceMessage;
  practiceMessage = '';
}

function renderResults() {
  if (!shown) {
    const state = loadDay(today);
    if (!state.best) return go('');
    shown = { day: today, run: state.best, previous: null, fresh: false };
  }
  const { day, run, previous, fresh } = shown;
  $('#resDay').textContent = `Game #${dayNumber(day)} · ${longDate(day)} · ${NAMES[levelFor(day)]}`;
  $('#resTotal').textContent = formatTime(run.total);
  const verdict = $('#resVerdict');
  verdict.textContent = run.passed ? 'PASS' : 'FAIL';
  verdict.className = `d-stamp ${run.passed ? 'pass' : 'fail'}`;

  const callout = $('#resBest');
  const newBest = fresh && previous && beats(run, previous);
  callout.classList.toggle('d-new', !!newBest);
  if (!fresh) callout.textContent = day === today ? 'Your best run today' : 'Your best run';
  else if (!previous) callout.textContent = day === today ? 'First run of the day. Can you beat it?' : 'First run on this day. Can you beat it?';
  else if (newBest) {
    callout.textContent = previous.passed !== run.passed ? 'New best: your first pass'
      : grade2s(run) < grade2s(previous) ? 'New best: fewer faults' : `New best, ${formatTime(previous.total - run.total)} faster`;
  } else callout.textContent = `Your best is still ${formatTime(previous.total)} ${previous.passed ? 'PASS' : 'FAIL'}`;

  $('#resRounds').replaceChildren(...run.rounds.flatMap((r) => [
    h('tr', {},
      h('td', { textContent: NAMES[r.level] ?? r.level }),
      h('td', { textContent: countGrade(r.faults, 2) }),
      h('td', { textContent: countGrade(r.faults, 3) }),
      h('td', { textContent: formatTime(r.total) })),
    ...(r.faults.length ? [h('tr', { className: 'd-faults' }, h('td', { colSpan: 4 }, ...faultLines(r.faults)))] : []),
  ]));
  $('#shareMsg').textContent = '';
  showRank(day);
}

let rankToken = 0;
async function showRank(day) {
  const token = ++rankToken;
  const line = $('#resRank');
  line.textContent = 'Checking your rank...';
  let text;
  try {
    const { board, refusal } = await freshBoard(day);
    const you = board.you;
    const best = loadDay(day).best;
    if (!you) text = refusal ? `${refusal}.` : '';
    else {
      text = `You are ${ordinal(you.rank)} of ${board.players}${day === today ? ' today' : ' on this day'}`;
      // say which time is ranked if it is not the best one on this device
      text += best && Math.abs(best.total - you.total) > 100 ? ` with ${formatTime(you.total)}.` : '.';
    }
  } catch (err) {
    console.warn(err);
    text = pending()[day] ? 'Leaderboard offline. Your best time will be sent later.' : 'Leaderboard offline.';
  }
  if (token === rankToken) line.textContent = text;
}

async function share() {
  if (!shown) return;
  const { day, run } = shown;
  const squares = run.rounds.map((r) => (!isPass(r.faults) ? '🟥' : r.faults.length ? '🟨' : '🟩')).join('');
  const text = `DriveFlow Daily #${dayNumber(day)}: ${NAMES[levelFor(day)]}\n${squares}\n${formatTime(run.total)} ${run.passed ? 'PASS' : 'FAIL'}\n${SHARE_URL}`;
  const msg = $('#shareMsg');
  if (navigator.share) {
    try { await navigator.share({ text }); return; } catch (err) { if (err.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(text);
    msg.textContent = 'Copied. Paste it anywhere.';
  } catch {
    const area = h('textarea', { value: text });
    document.body.append(area);
    area.select();
    msg.textContent = document.execCommand('copy') ? 'Copied. Paste it anywhere.' : 'Could not copy on this browser.';
    area.remove();
  }
}

function renderPractice() {
  $('#practiceMsg').textContent = practiceMessage;
  practiceMessage = '';
  $('#practiceList').replaceChildren(...schedule.practice.filter((id) => CLASSICS.includes(id)).map((id) => {
    const button = h('button', { type: 'button', className: 'd-card', onclick: () => practice(id) });
    button.append(picture(id), h('span', { textContent: NAMES[id] }));
    return h('li', {}, button);
  }));
}

const views = {
  '': renderHome,
  results: renderResults,
  practice: renderPractice,
  how: () => {},
  archive: renderArchive,
  leaderboard: () => {
    const day = boardOf ?? today;
    $('#boardDay').replaceChildren(h('span', { textContent: `${longDate(day)} · ${NAMES[levelFor(day)]}` }), h('span', { textContent: `Game #${dayNumber(day)}` }));
    showBoard(day);
  },
};

function render() {
  if (playing) return;
  today = dayKey();
  const name = Object.hasOwn(views, route()) ? route() : '';
  for (const view of document.querySelectorAll('.d-view')) view.hidden = view.id !== `v-${name || 'home'}`;
  app.classList.toggle('on-home', !name);
  views[name]();
  freshSchedule();
  if (background) background.fit();
  else background = createScene($('#hero'));
}

// ---- playing ----
function enterGame() {
  background?.dispose(); // one WebGL context at a time on phones
  background = null;
  app.hidden = true;
  document.activeElement?.blur?.(); // so Space and Enter don't press a hidden button
  window.scrollTo(0, 0);
  document.body.style.overflow = 'hidden';
}
function leaveGame(name) {
  playing = false;
  app.hidden = false;
  document.body.style.overflow = '';
  if (route() === name) render();
  else location.hash = name;
  window.scrollTo(0, 0);
  flushScores();
}

// the round's result, null if the player left, or { error } if it broke
async function play(options) {
  try {
    return await playRound({ mount: document.body, ...options });
  } catch (err) {
    console.error(err);
    document.querySelector('body > .stage')?.remove();
    delete window.__round;
    return { error: true };
  }
}
const LOAD_ERROR = 'That round could not load. Check your connection and try again.';

async function playDaily(day = dayKey()) {
  if (playing) return;
  if (typeof day !== 'string') day = dayKey(); // called straight from a click
  playing = true; // block double taps while loading
  await freshSchedule(); // never start a game that has just been swapped out
  const level = await loadLevel(levelFor(day));
  if (!level) {
    playing = false;
    if (day === dayKey()) homeMessage = LOAD_ERROR; else practiceMessage = LOAD_ERROR;
    return go(day === dayKey() ? '' : 'archive');
  }
  enterGame();
  const result = await play({ level, seed: `daily:${day}`, label: day === dayKey() ? "Today's challenge" : `Game #${dayNumber(day)}` });
  if (!result || result.error) {
    if (result?.error) { if (day === dayKey()) homeMessage = LOAD_ERROR; else practiceMessage = LOAD_ERROR; }
    return leaveGame(day === dayKey() ? '' : 'archive');
  }
  finishRun(day, [result]);
  leaveGame('results');
}

async function practice(id) {
  if (playing) return;
  playing = true;
  const level = await loadLevel(id);
  if (!level) {
    playing = false;
    practiceMessage = LOAD_ERROR;
    return render();
  }
  enterGame();
  const result = await play({ level, seed: `practice:${Date.now()}:${randomInt(1e9)}` });
  if (result?.error) practiceMessage = LOAD_ERROR;
  else if (result) {
    const n = result.faults.length;
    practiceMessage = `${NAMES[id]}: ${formatTime(result.total)}, ${n ? `${n} ${n === 1 ? 'fault' : 'faults'}` : 'clean'}.`;
  }
  leaveGame('practice');
}

// ---- start ----
// keyboard help only where there is likely a keyboard
const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
const setInput = () => app.classList.toggle('has-keys', fine.matches);
fine.addEventListener('change', setInput);
setInput();

app.addEventListener('click', (e) => {
  const target = e.target.closest('[data-go]');
  if (!target) return;
  if (target.dataset.go === 'results') shown = null; // from the front page: show the best run
  if (target.dataset.go === 'leaderboard') boardOf = route() === 'results' && shown ? shown.day : null;
  go(target.dataset.go);
});
$('#play').onclick = () => playDaily(today);
$('#again').onclick = () => playDaily(shown?.day ?? today);
$('#share').onclick = share;
window.addEventListener('hashchange', () => {
  if (playing) return;
  render();
  window.scrollTo(0, 0);
  $('.d-view:not([hidden]) h1')?.focus({ preventScroll: true });
});
window.addEventListener('online', () => { loadSchedule(); flushScores(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !playing) freshSchedule(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) render(); });
setInterval(() => {
  if (playing) return;
  if (dayKey() !== today) return render();
  $('#countdown').textContent = untilMidnight();
}, 1000);

render();
loadSchedule();
flushScores();
document.fonts?.ready.then(() => background?.fit());

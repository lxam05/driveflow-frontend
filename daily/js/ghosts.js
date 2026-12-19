// Admin only: the game again, as a spectator. A day's drivers replay on the real level in the real cars;
// fly the camera round with WASD, pick who to show, and record it.
import * as THREE from '../vendor/three.module.min.js';
import { makeKit } from './engine/kit.js';
import { createView } from './engine/view.js';
import { Round } from './engine/round.js';
import { seededRng } from './engine/math.js';
import { decodeGhost, ghostAt, ghostSeconds, LEFT, RIGHT, BRAKE } from './engine/ghost.js';
import { NAMES } from './catalogue.js';

const $ = (id) => document.getElementById(id);
const STEP = 1 / 60;
const LINGER = 1.5; // seconds a finished car stays unless "keep finished" is on

// ---- who is asking ----
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const API = local ? 'http://localhost:8080' : 'https://driving-test-backend-production.up.railway.app';
async function get(path) {
  let token = null;
  try { token = localStorage.getItem('auth_token'); } catch { /* blocked */ }
  if (!token) return location.replace('../login.html');
  const res = await fetch(`${API}/admin/${path}`, { headers: { Authorization: `Bearer ${token}` } });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401) return location.replace('../login.html');
  if (!res.ok) throw new Error(res.status === 403 ? "This account isn't an admin." : body.error || `HTTP ${res.status}`);
  return body;
}

async function unpack(base64) {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return decodeGhost(new Uint8Array(await new Response(stream).arrayBuffer()));
}

// ---- the scene ----
const view = createView(THREE, $('world'));
const baseKit = makeKit(THREE);
// the learner aids (dotted line, target boxes) would only clutter a video
const kit = { ...baseKit, guide: () => new THREE.Group(), targetZone: () => new THREE.Group() };

// ---- state ----
let level = null, round = null, world = null, simTime = 0;
let players = [], labels = new THREE.Group();
const fleet = new THREE.Group(); // the drivers' cars
let time = 0, playing = false, followed = null, centre = { x: 0, z: 0 }, spread = 40;
let roam = null, lastLook = { x: 0, z: 0 }; // where the free camera is looking
const held = new Set(); // movement keys down now
let recorder = null, videoSize = null, loadToken = 0;
view.scene.add(labels, fleet);

const duration = () => Math.max(1, ...players.filter((p) => p.on && p.ghost).map((p) => ghostSeconds(p.ghost)));

function buildWorld(day) {
  view.seeAll();
  if (world) {
    view.scene.remove(world);
    world.traverse((o) => o.geometry?.dispose());
  }
  world = new THREE.Group();
  view.scene.add(world);
  // same seed as the players had, so the street and its traffic match
  round = new Round(level, { THREE, kit, scene: world, rng: seededRng(`daily:${day}:${level.id}`) });
  round.started = true;
  simTime = 0;
}

// run the lights, traffic and people on to `t`; there is no player in this world, so their car is parked far off
function simulate(t) {
  if (t < simTime - STEP) buildWorld($('day').value);
  while (simTime + STEP <= t) {
    round.elapsed += STEP;
    Object.assign(round.car, { x: 1e4, z: 1e4, v: 0 });
    round.instance.update?.(STEP);
    simTime += STEP;
  }
}

function label(p, text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '600 40px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 36;
  canvas.height = 60;
  ctx.font = font;
  ctx.fillStyle = 'rgba(17,16,15,.82)';
  ctx.beginPath();
  ctx.roundRect(0, 0, canvas.width, 60, 16);
  ctx.fill();
  ctx.fillStyle = `#${p.color.getHexString()}`;
  ctx.fillRect(14, 50, canvas.width - 28, 5);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 18, 28);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, sizeAttenuation: false, transparent: true }));
  sprite.scale.set((0.028 * canvas.width) / 60, 0.028, 1);
  sprite.center.set(0.5, 0);
  return sprite;
}
function clearLabels() {
  for (const s of labels.children) { s.material.map.dispose(); s.material.dispose(); }
  labels.clear();
  for (const p of players) p.label = null;
}

function clearCars() {
  for (const p of players) p.car = null;
  fleet.traverse((o) => o.geometry?.dispose());
  fleet.clear();
}

const pose = {};
// put every chosen car where it was at `time`; returns the middle of the ones still driving
function drawCars(dt) {
  const mode = $('names').value, stay = $('stay').checked;
  let sx = 0, sz = 0, driving = 0;
  let target = null;
  const named = [], shown = [];
  for (const p of players) {
    const show = !!p.ghost && p.on && (stay || time <= ghostSeconds(p.ghost) + LINGER);
    if (p.label) p.label.visible = false;
    if (p.car) p.car.visible = show;
    if (!show) continue;
    if (!p.car) {
      p.car = kit.car({ color: p.color.getHex(), lPlates: true });
      fleet.add(p.car);
    }
    ghostAt(p.ghost, time, pose);
    const still = ghostAt(p.ghost, time + 0.1, {}), speed = Math.hypot(still.x - pose.x, still.z - pose.z) * 10;
    const ahead = (still.x - pose.x) * Math.sin(pose.h) + (still.z - pose.z) * Math.cos(pose.h);
    const state = { x: pose.x, z: pose.z, h: pose.h, v: playing ? Math.sign(ahead) * speed : 0 };
    kit.syncCar(p.car, state, dt, { indicator: pose.flags & LEFT ? 'left' : pose.flags & RIGHT ? 'right' : null, braking: !!(pose.flags & BRAKE), time });
    p.car.position.y = (players.length - p.rank) * 0.0005; // cars on the same spot: the better placed one on top
    const chosen = p === followed;
    if (chosen) target = state;
    shown.push(state);
    if (time <= ghostSeconds(p.ghost)) { sx += pose.x; sz += pose.z; driving++; }
    if (mode !== 'off') named[chosen ? 'unshift' : 'push']({ p, x: pose.x + Math.sin(pose.h) * 1.3, z: pose.z + Math.cos(pose.h) * 1.3 });
  }
  placeLabels(named, mode);
  $('driving').textContent = driving;
  return { one: target, shown, pack: driving ? { x: sx / driving, z: sz / driving } : null };
}

// Best placed driver first, and a label only where it would not cover one already there, so a bunch of cars
// stays readable. The names appear as the drivers spread out.
const spot = new THREE.Vector3();
function placeLabels(list, mode) {
  const width = $('world').clientWidth, height = $('world').clientHeight;
  // a sprite that ignores distance is this many pixels tall per unit of its scale
  const unit = (height / 2) * view.camera.projectionMatrix.elements[5];
  const taken = [];
  for (const { p, x, z } of list) {
    spot.set(x, 2.2, z).project(view.camera);
    if (spot.z > 1 || Math.abs(spot.x) > 1 || Math.abs(spot.y) > 1) continue;
    if (!p.label) { p.label = label(p, mode === 'rank' ? `#${p.rank}` : p.name); labels.add(p.label); }
    const sx = ((spot.x + 1) / 2) * width, sy = ((1 - spot.y) / 2) * height;
    const hw = (p.label.scale.x * unit) / 2, hh = p.label.scale.y * unit;
    if (taken.some(([ox, oy, ow]) => Math.abs(sx - ox) < hw + ow && Math.abs(sy - oy) < hh)) continue;
    taken.push([sx, sy, hw]);
    p.label.visible = true;
    p.label.position.set(x, 2.2, z);
  }
}

// ---- playback ----
function setPlaying(on) {
  playing = on && !!round;
  $('play').textContent = playing ? 'Pause' : 'Play';
  if (!playing && recorder) stopRecording();
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const ms = last ? Math.min(now - last, 100) : 16, dt = ms / 1000;
  last = now;
  if (!round) return;
  if (playing) {
    time += dt * Number($('speed').value);
    const end = duration() + LINGER;
    if (time >= end) { time = end; setPlaying(false); }
    simulate(time);
    $('scrub').value = time;
  }
  $('clock').textContent = `${time.toFixed(1)}s`;
  fly(dt);
  const at = drawCars(dt);
  const mode = $('focus').value;
  const target = (mode === 'free' && roam) || (mode === 'one' && at.one) || (mode === 'pack' && at.pack) || centre;
  lastLook = { x: target.x, z: target.z };
  view.update({ x: target.x, z: target.z, h: at.one?.h ?? Math.PI }, dt, target);
  // further out, the haze moves back with the camera
  const far = view.camera.position.distanceTo(new THREE.Vector3(target.x, 0, target.z));
  view.scene.fog.near = Math.max(46, far * 1.3);
  view.scene.fog.far = Math.max(125, far * 3);
  if (videoSize) holdVideoSize();
  // keep the followed car (or, roaming, whatever is in the middle of the screen) in sight
  const watch = mode === 'one' && at.one ? [at.one] : mode === 'pack' || mode === 'free'
    ? at.shown.filter((c) => Math.hypot(c.x - target.x, c.z - target.z) < 9).slice(0, 6) : [];
  view.seeThrough(world, watch);
  view.render();
  if (!recorder) view.adapt(ms);
}

function seek(t) {
  time = Math.max(0, Math.min(t, duration() + LINGER));
  $('scrub').value = time;
}

// ---- camera ----
function aim() {
  const base = round.instance.camera ?? { mode: 'angled', yaw: Math.PI, pitch: 0.9, dist: 40 };
  const mode = $('focus').value;
  // the overview looks down more steeply, so tall buildings don't hide the road
  view.setCamera({ ...base, ahead: 0, maxZoom: 3.5, ...(mode === 'all' ? { pitch: 1.2, dist: Math.max(38, spread * 1.15) } : { dist: base.dist * (mode === 'pack' ? 0.85 : 0.65) }) });
}

// ---- flying the camera ----
const MOVES = { KeyW: [1, 0], ArrowUp: [1, 0], KeyS: [-1, 0], ArrowDown: [-1, 0], KeyD: [0, 1], ArrowRight: [0, 1], KeyA: [0, -1], ArrowLeft: [0, -1] };
function fly(dt) {
  const fast = held.has('ShiftLeft') || held.has('ShiftRight') ? 2.6 : 1;
  view.turn(((held.has('KeyQ') ? 1 : 0) - (held.has('KeyE') ? 1 : 0)) * 1.6 * dt);
  let forward = 0, right = 0;
  for (const code of held) if (MOVES[code]) { forward += MOVES[code][0]; right += MOVES[code][1]; }
  if (!forward && !right) return;
  // the first press lets go of whatever was being followed, from exactly where the camera is
  if ($('focus').value !== 'free' || !roam) { roam = { ...lastLook }; $('focus').value = 'free'; }
  const yaw = view.heading(), step = (18 * fast * dt) / Math.max(1, Math.hypot(forward, right));
  roam.x = Math.max(-110, Math.min(110, roam.x + (Math.sin(yaw) * forward - Math.cos(yaw) * right) * step));
  roam.z = Math.max(-110, Math.min(110, roam.z + (Math.cos(yaw) * forward + Math.sin(yaw) * right) * step));
}

// ---- the list ----
const h = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
function changed() {
  $('scrub').max = duration() + LINGER;
  if (time > duration() + LINGER) { seek(0); simulate(0); }
  const have = players.filter((p) => p.ghost);
  $('status').textContent = have.length
    ? `Showing ${have.filter((p) => p.on).length} of ${have.length} ghosts${players.length > have.length ? ` · ${players.length - have.length} without a ghost` : ''}`
    : players.length ? `${players.length} drivers, but none has a ghost. Only runs driven since recording began can be replayed.` : 'Nobody has driven this day yet.';
}
function renderList() {
  const term = $('search').value.trim().toLowerCase();
  $('list').replaceChildren(...players.filter((p) => p.name.toLowerCase().includes(term)).map((p) => {
    const box = h('input', { type: 'checkbox', checked: p.on, disabled: !p.ghost });
    box.onchange = () => { p.on = box.checked; changed(); };
    const dot = h('i');
    dot.style.background = `#${p.color.getHexString()}`;
    const row = h('li', {}, h('label', {}, box, dot,
      h('span', { className: 'who', textContent: `${p.rank}. ${p.name}` }),
      h('small', { className: p.passed ? '' : 'fail', textContent: `${(p.total / 1000).toFixed(1)}s${p.passed ? '' : ' fail'}` })));
    if (p.ghost) {
      const follow = h('button', { type: 'button', textContent: 'Follow', ariaPressed: String(p === followed) });
      follow.onclick = () => {
        followed = p === followed ? null : p;
        if (followed) followed.on = true;
        $('focus').value = followed ? 'one' : 'all';
        aim();
        renderList();
        changed();
      };
      row.append(follow);
    }
    return row;
  }));
}

// ---- loading a day ----
async function load(day) {
  const token = ++loadToken;
  setPlaying(false);
  $('status').textContent = 'Loading…';
  const data = await get(`games/ghosts?day=${encodeURIComponent(day)}`);
  const loaded = (await import(`./levels/${data.level}.js`)).default;
  const list = await Promise.all(data.players.map(async (p, i) => ({
    ...p,
    ghost: p.ghost ? await unpack(p.ghost).catch(() => null) : null,
    on: true,
    color: new THREE.Color().setHSL((0.58 + i * 0.618034) % 1, 0.75, 0.55),
  })));
  if (token !== loadToken) return;
  clearLabels();
  clearCars();
  level = loaded;
  players = list;
  followed = list.find((p) => p.ghost) ?? null; // open on the best driver, the way they saw it
  roam = null;
  time = 0;
  $('title').textContent = NAMES[data.level] ?? data.level;
  $('focus').value = followed ? 'one' : 'all';
  $('search').value = '';
  buildWorld(day);
  // look at the middle of everywhere anyone drove
  const xs = [], zs = [];
  for (const p of players) if (p.ghost) for (let i = 0; i < p.ghost.count; i += 5) { xs.push(p.ghost.x[i]); zs.push(p.ghost.z[i]); }
  const middle = (v) => (v.length ? (v.reduce((a, b) => Math.min(a, b)) + v.reduce((a, b) => Math.max(a, b))) / 2 : 0);
  centre = { x: middle(xs), z: middle(zs) };
  const span = (v) => (v.length ? v.reduce((a, b) => Math.max(a, b)) - v.reduce((a, b) => Math.min(a, b)) : 0);
  spread = Math.max(span(xs), span(zs));
  aim();
  seek(0);
  renderList();
  changed();
}

// ---- recording ----
// the canvas is held at 1080p while recording, whatever the window does
function holdVideoSize() {
  const [w, h] = videoSize, canvas = view.renderer.domElement;
  if (canvas.width === w && canvas.height === h) return;
  view.renderer.setPixelRatio(1);
  view.renderer.setSize(w, h, false);
}
function startRecording() {
  const canvas = view.renderer.domElement;
  const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find((t) => window.MediaRecorder?.isTypeSupported(t));
  if (!type) { $('status').textContent = 'This browser cannot record. Use Chrome, or record the screen.'; return; }
  const ratio = view.renderer.getPixelRatio();
  const wide = 2 * Math.round((540 * $('world').clientWidth) / $('world').clientHeight); // video sizes must be even
  videoSize = $('portrait').checked ? [1080, 1920] : [wide, 1080];
  holdVideoSize();
  const chunks = [];
  const media = new MediaRecorder(canvas.captureStream(60), { mimeType: type, videoBitsPerSecond: 12e6 });
  media.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  media.onstop = () => {
    videoSize = null;
    view.renderer.setPixelRatio(ratio);
    view.renderer.setSize($('world').clientWidth, $('world').clientHeight, false);
    const url = URL.createObjectURL(new Blob(chunks, { type }));
    h('a', { href: url, download: `ghosts-${$('day').value}.${type.includes('mp4') ? 'mp4' : 'webm'}` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  seek(0);
  simulate(0);
  recorder = media;
  media.start();
  setPlaying(true);
  $('record').textContent = 'Stop and save';
  $('record').classList.add('on');
}
function stopRecording() {
  const media = recorder;
  recorder = null;
  media?.stop();
  $('record').textContent = 'Record video';
  $('record').classList.remove('on');
}

// ---- controls ----
const toggle = () => {
  if (!playing && time >= duration() + LINGER) { seek(0); simulate(0); }
  setPlaying(!playing);
};
$('play').onclick = toggle;
$('record').onclick = () => (recorder ? setPlaying(false) : startRecording());
$('scrub').oninput = () => { setPlaying(false); time = Number($('scrub').value); };
$('scrub').onchange = () => simulate(time); // traffic catches up once you let go
$('focus').onchange = () => {
  if ($('focus').value === 'free') { roam = { ...lastLook }; $('focus').blur(); return; }
  $('focus').blur();
  if ($('focus').value === 'one' && !followed) {
    followed = players.find((p) => p.ghost && p.on) ?? null;
    renderList();
  }
  aim();
};
$('angle').onclick = () => view.cycle();
$('names').onchange = clearLabels;
$('portrait').onchange = () => document.body.classList.toggle('portrait', $('portrait').checked);
$('clean').onclick = () => document.body.classList.add('clean');
$('search').oninput = renderList;
$('drivers').onclick = () => {
  $('panel').hidden = !$('panel').hidden;
  $('drivers').ariaExpanded = String(!$('panel').hidden);
};
document.querySelector('.picks').onclick = (e) => {
  const pick = e.target.closest('button')?.dataset.pick;
  if (!pick) return;
  const withGhost = players.filter((p) => p.ghost);
  const rule = { all: () => true, none: () => false, top: (p) => withGhost.indexOf(p) < 10, passed: (p) => p.passed, failed: (p) => !p.passed }[pick];
  for (const p of withGhost) p.on = rule(p);
  renderList();
  changed();
};
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.target.matches?.('input[type="search"], select')) return;
  if (MOVES[e.code] || e.code === 'KeyQ' || e.code === 'KeyE' || e.code.startsWith('Shift')) {
    // arrows still move the time slider when it has the keyboard
    if (!(e.target.matches?.('input[type="range"]') && e.code.startsWith('Arrow'))) { e.preventDefault(); held.add(e.code); }
  }
  if (e.code === 'Space') { e.preventDefault(); e.target.blur?.(); toggle(); }
  if (e.code === 'KeyV') view.cycle();
  if (e.code === 'KeyH') document.body.classList.toggle('clean');
  if (e.code === 'Escape') document.body.classList.remove('clean');
});
window.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', () => held.clear());

async function start() {
  const { days } = await get('games/ghosts');
  const select = $('day');
  select.replaceChildren(...days.map((d) => h('option', { value: d.day, textContent: `#${d.number} · ${d.day} · ${NAMES[d.level] ?? d.level} (${d.ghosts})` })));
  const asked = new URLSearchParams(location.search).get('day');
  select.value = days.some((d) => d.day === asked) ? asked : (days.find((d) => d.ghosts) ?? days[0]).day;
  const open = () => load(select.value).catch(fail);
  select.onchange = () => { history.replaceState(null, '', `?day=${select.value}`); open(); };
  await open();
}
function fail(err) {
  console.error(err);
  $('status').textContent = err.message;
}
requestAnimationFrame(frame);
start().catch(fail);

// The home page's "today's game" card: which game is on, its picture, and the time left until the next one.
import { INFO, defaultLevel } from './daily/js/catalogue.js';

// Titles live in a file the iOS app reads too, so a new junction needs no app update
let TITLES = {};
const card = document.getElementById('dailyCard');
const now = () => new Date();
// all in Irish time, the same as the game
const dayKey = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Dublin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now());
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* blocked */ } };

let shownDay = null;
function show(id, day) {
  if (!Object.hasOwn(TITLES, id)) return;
  document.getElementById('dailyCardTitle').textContent = TITLES[id];
  document.getElementById('dailyCardImg').src = `daily/img/${id}.jpg`;
  card.querySelector('a').setAttribute('aria-label', `Play today's driving test game: ${INFO[id].blurb}`);
  shownDay = day;
}

// The server says which game is on; without it, the built-in order
async function load() {
  const day = dayKey();
  TITLES = await fetch('daily/cards.json').then((res) => res.json()).catch(() => ({}));
  const number = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2026, 11, 19)) / 864e5) + 1;
  show(read('df_daily_schedule')?.days?.[day] ?? defaultLevel(number), day);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const api = local ? 'http://localhost:8080' : 'https://driving-test-backend-production.up.railway.app';
  try {
    const res = await fetch(`${api}/game/daily/schedule`, { signal: AbortSignal.timeout(6000) });
    if (res.ok) show((await res.json()).days?.[day], day);
  } catch { /* offline: keep the built-in order */ }
}

function tick() {
  const [h, m, s] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Dublin', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .format(now()).split(':').map(Number);
  const left = 86400 - (h * 3600 + m * 60 + s);
  const clock = [left / 3600, (left / 60) % 60, left % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
  document.getElementById('dailyCardWhen').textContent = `New one in ${clock}`;
  document.getElementById('dailyCardBar').style.width = `${(left / 86400) * 100}%`;
  if (shownDay && shownDay !== dayKey()) { shownDay = dayKey(); load(); }
}

// One pop-up at a time: the card waits until the cookie question is answered and the map is scrolled past
function showWhenReady() {
  let answered = null;
  try { answered = localStorage.getItem('driveflow_cookie_consent'); } catch { answered = 'blocked'; }
  if (!answered || scrollY < innerHeight * 0.8) return;
  removeEventListener('scroll', showWhenReady);
  removeEventListener('driveflow:cookie-consent', showWhenReady);
  card.hidden = false;
}

// Closing it hides it until the next game
card.hidden = true;
if (read('df_daily_card_closed') !== dayKey()) {
  load();
  tick();
  setInterval(tick, 1000);
  addEventListener('scroll', showWhenReady, { passive: true });
  addEventListener('driveflow:cookie-consent', showWhenReady);
  showWhenReady();
}
document.getElementById('dailyCardClose').addEventListener('click', () => {
  card.hidden = true;
  write('df_daily_card_closed', dayKey());
});

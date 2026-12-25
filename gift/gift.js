/* Shared by the page that buys a gift and the page that opens one */
const API = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://localhost:8080'
  : 'https://driving-test-backend-production.up.railway.app';
const $ = (id) => document.getElementById(id);
const token = () => localStorage.getItem('auth_token');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

async function api(path, body) {
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token() && { Authorization: `Bearer ${token()}` }) },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // An expired login is the same as no login
    const signedOut = res.status === 401 || (res.status === 403 && /token/i.test(data.error || ''));
    if (signedOut) localStorage.removeItem('auth_token');
    throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), { status: res.status, reason: data.reason, signedOut });
  }
  return data;
}

function drive(car, on) {
  car.drive(on);
  $('scene').classList.toggle('moving', on);
}

// The car rolls in from the left, then brakes
function arrive(car) {
  if (calm) return;
  $('scene').classList.add('arrive');
  drive(car, true);
  setTimeout(() => { drive(car, false); car.shake(); }, 900);
}

// Scraps of the chosen paper thrown up from the car
function scraps(colours, count) {
  if (calm) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:999';
  document.body.append(canvas);
  const ratio = devicePixelRatio || 1, W = innerWidth, H = innerHeight, ctx = canvas.getContext('2d');
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.scale(ratio, ratio);
  const box = $('car').getBoundingClientRect();
  const bits = Array.from({ length: count }, (_, i) => ({
    x: box.left + box.width * (0.2 + Math.random() * 0.6), y: box.top + box.height * (0.3 + Math.random() * 0.4),
    vx: (Math.random() - 0.5) * 16, vy: -5 - Math.random() * 11, size: 6 + Math.random() * 9,
    angle: Math.random() * 6, spin: (Math.random() - 0.5) * 0.35, colour: colours[i % colours.length]
  }));
  const start = performance.now();
  let last = start;
  requestAnimationFrame(function frame(now) {
    const age = now - start, step = Math.min((now - last) / 16.7, 3);
    last = now;
    ctx.clearRect(0, 0, W, H);
    if (age > 2800) return canvas.remove();
    ctx.globalAlpha = Math.min(1, (2800 - age) / 700);
    for (const b of bits) {
      b.vx *= Math.pow(0.97, step);
      b.vy = Math.min(b.vy + 0.38 * step, 4.5);
      b.x += b.vx * step; b.y += b.vy * step; b.angle += b.spin * step;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.scale(1, Math.cos(b.angle * 2)); // flutter
      ctx.fillStyle = b.colour;
      ctx.fillRect(-b.size / 2, -b.size / 3, b.size, b.size / 1.5);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  });
}

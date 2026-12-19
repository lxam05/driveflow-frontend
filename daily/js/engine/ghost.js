// A run's "ghost": where the car was ten times a second, so it can be played back later.
// Stored as whole numbers (centimetres, 1/1024ths of a turn, lamp flags), each as the change since the last
// sample, packed into as few bytes as it needs. A one minute run is about 2 KB before the server compresses it.
import { wrapAngle } from './math.js';

export const RATE = 10; // samples a second; playback blends between them
export const MAX_SAMPLES = 6000; // ten minutes; a longer run is saved without a ghost
const TURN = 1024;
export const LEFT = 1, RIGHT = 2, BRAKE = 4;

export function createRecorder() {
  const out = [];
  let last = [0, 0, 0, 0], count = 0, closed = false;
  const write = (v) => {
    let n = v >= 0 ? v * 2 : -v * 2 - 1; // small either way round stays small
    while (n > 127) { out.push((n & 127) | 128); n >>>= 7; }
    out.push(n);
  };
  const push = (car, flags) => {
    if (count > MAX_SAMPLES) return;
    const h = ((Math.round((car.h / (Math.PI * 2)) * TURN) % TURN) + TURN) % TURN;
    const now = [Math.round(car.x * 100), Math.round(car.z * 100), h, flags];
    let turn = h - last[2];
    if (turn > TURN / 2) turn -= TURN;
    if (turn < -TURN / 2) turn += TURN;
    [now[0] - last[0], now[1] - last[1], turn, flags - last[3]].forEach(write);
    last = now;
    count++;
  };
  return {
    start(car, flags) { if (!count) push(car, flags); },
    // call after every step; `done` adds where the car ended up
    sample(time, car, flags, done) {
      if (closed) return;
      while (count && count <= MAX_SAMPLES && time * RATE >= count) push(car, flags);
      if (done) { push(car, flags); closed = true; }
    },
    encode() {
      if (count < 2 || count > MAX_SAMPLES) return null;
      let text = '';
      for (let i = 0; i < out.length; i += 4096) text += String.fromCharCode(...out.slice(i, i + 4096));
      return btoa(text);
    },
  };
}

// bytes -> { count, x, z, h, flags }
export function decodeGhost(bytes) {
  const values = [];
  let n = 0, shift = 0;
  for (const b of bytes) {
    n += (b & 127) * 2 ** shift;
    if (b & 128) { shift += 7; continue; }
    values.push(n % 2 ? -(n + 1) / 2 : n / 2);
    n = shift = 0;
  }
  const count = Math.floor(values.length / 4);
  const x = new Float32Array(count), z = new Float32Array(count), h = new Float32Array(count), flags = new Uint8Array(count);
  let px = 0, pz = 0, ph = 0, pf = 0;
  for (let i = 0; i < count; i++) {
    px += values[i * 4]; pz += values[i * 4 + 1]; ph += values[i * 4 + 2]; pf += values[i * 4 + 3];
    x[i] = px / 100; z[i] = pz / 100; h[i] = (ph / TURN) * Math.PI * 2; flags[i] = pf;
  }
  return { count, x, z, h, flags };
}

export const ghostSeconds = (g) => (g.count - 1) / RATE;

// where the ghost was `t` seconds into its run
export function ghostAt(g, t, into = {}) {
  const at = Math.max(0, Math.min(g.count - 1, t * RATE));
  const i = Math.min(g.count - 2, Math.floor(at)), k = at - i;
  // a big jump is the car being put back at the start: cut, don't glide
  const f = Math.hypot(g.x[i + 1] - g.x[i], g.z[i + 1] - g.z[i]) > 3 ? Math.round(k) : k;
  into.x = g.x[i] + (g.x[i + 1] - g.x[i]) * f;
  into.z = g.z[i] + (g.z[i + 1] - g.z[i]) * f;
  into.h = g.h[i] + wrapAngle(g.h[i + 1] - g.h[i]) * f;
  into.flags = g.flags[k < 0.5 ? i : i + 1];
  return into;
}

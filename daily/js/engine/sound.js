// Every sound in a round, made on the spot with Web Audio: no files to download. Kept quiet on purpose.
// It works out what to play by watching the round each frame, so most levels need nothing of their own.
// The few things it cannot see, a level puts on the round: `revs` (0..1, clutch and gas), `stalled`, `crossing`.
import { isPass } from './round.js';
const KEY = 'df_daily_sound';
const TOOT = /in front of|priority|give way|without giving/i;

export function createSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let muted = false;
  try { muted = localStorage.getItem(KEY) === 'off'; } catch { /* blocked */ }
  let ctx = null, master = null, noise = null, engine = null, road = null, traffic = null, whine = null, air = null;

  // browsers only let sound start from a tap or key press, so this is called from those
  function wake() {
    if (!AudioContext || muted) return;
    if (!ctx) build();
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
  }

  function build() {
    ctx = new AudioContext();
    master = gainNode(0.8, ctx.createDynamicsCompressor());
    master.next.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0, last = 0; i < data.length; i++) data[i] = last = last * 0.6 + (Math.random() * 2 - 1) * 0.4;

    // engine: two low voices a fifth-ish apart through a soft filter
    const body = ctx.createBiquadFilter();
    body.type = 'lowpass';
    body.frequency.value = 220;
    engine = gainNode(0, body);
    body.connect(master);
    engine.voices = [['sawtooth', 1], ['triangle', 0.5]].map(([type, ratio]) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = 36 * ratio;
      o.connect(engine);
      o.start();
      return { o, ratio };
    });
    engine.filter = body;
    road = hiss('lowpass', 500);
    traffic = hiss('bandpass', 340);
    air = hiss('lowpass', 260);
    // the faint whine of reverse gear
    whine = gainNode(0, master);
    whine.osc = ctx.createOscillator();
    whine.osc.type = 'triangle';
    whine.osc.connect(whine);
    whine.osc.start();
  }

  function gainNode(value, to) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(to);
    g.next = to;
    return g;
  }
  function hiss(type, frequency) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    source.loop = true;
    filter.type = type;
    filter.frequency.value = frequency;
    source.connect(filter);
    const g = gainNode(0, master);
    filter.connect(g);
    source.start();
    return g;
  }
  const ease = (param, value, time = 0.08) => param.setTargetAtTime(value, ctx.currentTime, time);

  // one short note or puff of noise that fades away by itself
  function tone(frequency, length, volume, { type = 'sine', at = 0, to = null } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = gainNode(0, master);
    o.type = type;
    o.frequency.setValueAtTime(frequency, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g);
    o.start(t);
    o.stop(t + length + 0.02);
  }
  function puff(frequency, length, volume, { type = 'bandpass', at = 0, q = 1, to = null } = {}) {
    const t = ctx.currentTime + at, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = gainNode(0, master);
    source.buffer = noise;
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(frequency, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    source.connect(filter);
    filter.connect(g);
    source.start(t, Math.random());
    source.stop(t + length + 0.02);
  }

  const SOUNDS = {
    button: () => tone(620, 0.05, 0.05, { type: 'triangle' }),
    start: () => { for (let i = 0; i < 4; i++) puff(180, 0.07, 0.16, { at: i * 0.09 }); tone(42, 0.6, 0.09, { type: 'sawtooth', at: 0.36, to: 70 }); },
    tick: () => puff(2600, 0.025, 0.13, { q: 6 }),
    tock: () => puff(1700, 0.025, 0.1, { q: 6 }),
    stalk: () => puff(900, 0.04, 0.11, { q: 3 }),
    handbrakeOn: () => { for (let i = 0; i < 5; i++) puff(1500 + i * 90, 0.02, 0.1, { at: i * 0.045, q: 5 }); },
    handbrakeOff: () => { puff(1100, 0.05, 0.1, { q: 4 }); puff(350, 0.12, 0.08, { at: 0.04 }); },
    gear: () => { puff(420, 0.06, 0.16, { q: 2 }); puff(1300, 0.03, 0.07, { at: 0.05, q: 4 }); },
    brakes: () => { tone(2100, 0.18, 0.008, { to: 1800 }); puff(3000, 0.16, 0.025, { q: 8 }); },
    settle: () => puff(160, 0.14, 0.09),
    check: () => { puff(500, 0.32, 0.07, { to: 1800, q: 1.5 }); tone(880, 0.09, 0.025, { at: 0.02 }); },
    kerb: () => { tone(90, 0.16, 0.2, { to: 50 }); puff(300, 0.1, 0.14); tone(75, 0.12, 0.12, { at: 0.11, to: 45 }); },
    thud: () => { tone(110, 0.24, 0.25, { to: 40 }); puff(700, 0.14, 0.18, { type: 'lowpass' }); puff(2400, 0.08, 0.04, { at: 0.02 }); },
    bell: () => { for (const at of [0, 0.16]) { tone(2350, 0.35, 0.04, { at }); tone(3520, 0.25, 0.018, { at }); } },
    horn: () => { for (const [at, length] of [[0.15, 0.16], [0.4, 0.3]]) for (const f of [405, 510]) tone(f, length, 0.045, { type: 'square', at }); },
    fault: () => { tone(330, 0.14, 0.06, { type: 'triangle' }); tone(247, 0.24, 0.06, { type: 'triangle', at: 0.12 }); },
    good: () => { tone(784, 0.16, 0.04); tone(1047, 0.24, 0.035, { at: 0.09 }); },
    pass: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.45, 0.06, { at: i * 0.11 })),
    fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.4, 0.06, { type: 'triangle', at: i * 0.16 })),
    stall: () => { tone(60, 0.5, 0.16, { type: 'sawtooth', to: 22 }); for (let i = 0; i < 3; i++) puff(200, 0.09, 0.14, { at: 0.12 + i * 0.13 }); },
    beep: () => tone(1000, 0.035, 0.022, { type: 'square' }),
    bird: () => { const f = 2600 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 3; i++) tone(f, 0.07, 0.012, { at: i * 0.11, to: f * (1.15 + Math.random() * 0.2) }); },
  };
  const play = (name) => { if (ctx && !muted && ctx.state === 'running') SOUNDS[name]?.(); };

  // ---- watching a round ----
  let seen = null;
  const fresh = () => ({ indicator: null, blink: null, hb: null, checks: 0, faults: 0, ratings: 0, done: false, started: false, gear: 0, v: 0, braked: false, beepAt: 0, birdAt: 3, others: new WeakMap(), time: 0 });

  // nearest moving car, so traffic can be heard going by
  function passing(round, dt) {
    let loudness = 0;
    const me = round.car.box();
    for (const ob of round.instance.obstacles ?? []) {
      const was = seen.others.get(ob);
      seen.others.set(ob, { x: ob.x, z: ob.z });
      if (!was || !dt || /pedestrian|cyclist/.test(ob.name)) continue;
      const speed = Math.hypot(ob.x - was.x, ob.z - was.z) / dt;
      if (speed > 1 && speed < 40) loudness = Math.max(loudness, Math.min(1, speed / 9) / (1 + (Math.hypot(ob.x - me.x, ob.z - me.z) / 9) ** 2));
    }
    return loudness;
  }

  function fault(f) {
    if (/cyclist/i.test(f.message)) { play('bell'); play('thud'); }
    else if (/^bumped/i.test(f.message)) play('thud');
    else if (/kerb/i.test(f.message)) play('kerb');
    else if (TOOT.test(f.message)) play('horn');
    else play('fault');
  }

  function update(round, dt, paused) {
    if (!ctx) return;
    seen ??= fresh();
    const car = round.car, running = !paused && !round.done, speed = Math.abs(car.v);
    const idle = running && !round.stalled ? 1 : 0;
    const revs = round.revs ?? (round.input.drive ? 0.25 : 0);
    const pitch = 34 + speed * 13 + revs * 30;
    for (const v of engine.voices) ease(v.o.frequency, pitch * v.ratio, 0.12);
    ease(engine.filter.frequency, 170 + speed * 80 + revs * 260);
    ease(engine.gain, idle * (0.028 + revs * 0.022 + Math.min(speed, 4) * 0.005), 0.15);
    ease(road.gain, idle * Math.min(speed, 4) * 0.028);
    ease(whine.gain, idle && car.v < -0.05 ? 0.012 : 0);
    ease(whine.osc.frequency, 420 + speed * 260);
    ease(air.gain, paused ? 0 : 0.035, 0.6);
    ease(traffic.gain, paused ? 0 : passing(round, dt) * 0.22, 0.15);
    if (paused) return;

    seen.time += dt;
    if (seen.time > seen.birdAt) { play('bird'); seen.birdAt = seen.time + 5 + Math.random() * 9; }
    if (round.started && !seen.started) play('start');
    seen.started = round.started;

    // indicator: the stalk, then tick-tock in step with the lamps
    if (round.indicator !== seen.indicator) { play('stalk'); seen.indicator = round.indicator; seen.blink = null; }
    const blink = round.indicator && !round.done ? Math.floor(round.elapsed * 2.8) % 2 : null;
    if (blink !== null && blink !== seen.blink) play(blink === 0 ? 'tick' : 'tock');
    seen.blink = blink;

    if (seen.hb !== null && car.handbrake !== seen.hb && !round.done) play(car.handbrake ? 'handbrakeOn' : 'handbrakeOff');
    seen.hb = car.handbrake;

    const gear = car.v > 0.08 ? 1 : car.v < -0.08 ? -1 : 0;
    if (gear && gear !== seen.gear) { if (gear < 0 || seen.gear < 0) play('gear'); seen.gear = gear; }

    const braking = round.input.brake && !round.done;
    if (braking && !seen.braked && speed > 1.2) play('brakes');
    seen.braked = braking;
    if (seen.v > 0.25 && speed <= 0.02 && !round.done) play('settle');
    seen.v = speed;

    if ((round.checks ?? 0) > seen.checks) play('check');
    seen.checks = round.checks ?? 0;
    for (const f of round.faults.slice(seen.faults)) fault(f);
    seen.faults = round.faults.length;
    if (round.ratings.length > seen.ratings) play('good');
    seen.ratings = round.ratings.length;

    // the pedestrian crossing ticks while the green man is showing
    if (round.crossing && seen.time > seen.beepAt) { play('beep'); seen.beepAt = seen.time + 0.14; }
    if (round.stalled && !seen.stalled) play('stall');
    seen.stalled = round.stalled;

    if (round.done && !seen.done) play(isPass(round.faults) ? 'pass' : 'fail');
    seen.done = round.done;
  }

  const onHidden = () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); };
  document.addEventListener('visibilitychange', onHidden);

  return {
    wake, play, update,
    reset() { seen = null; },
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch { /* blocked */ }
      if (muted) ctx?.suspend(); else wake();
      return muted;
    },
    // for tests: how loud it is right now
    get context() { return ctx; },
    get output() { return master; },
    dispose() {
      document.removeEventListener('visibilitychange', onHidden);
      ctx?.close();
      ctx = null;
    },
  };
}

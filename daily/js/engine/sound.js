// Every sound in a round: short recordings from ../../sounds, played through Web Audio. Kept quiet on purpose.
// It works out what to play by watching the round each frame, so most levels need nothing of their own.
// The few things it cannot see, a level puts on the round: `revs` (0..1, clutch and gas), `stalled`, `crossing`.
import { isPass } from './round.js';
const KEY = 'df_daily_sound';
const TOOT = /in front of|priority|give way|without giving/i;
const FILES = new URL('../../sounds/', import.meta.url);

// how loud each one-off is. The files are all levelled the same, so these numbers are the whole mix.
const VOLUME = {
  button: 0.16, start: 0.28, tick: 0.14, tock: 0.12, stalk: 0.14, handbrakeOn: 0.18, handbrakeOff: 0.16,
  gear: 0.2, brakes: 0.08, settle: 0.12, check: 0.12, kerb: 0.3, thud: 0.34, bell: 0.16, horn: 0.16,
  fault: 0.2, good: 0.18, pass: 0.26, fail: 0.24, stall: 0.3, beep: 0.07, bird1: 0.07, bird2: 0.07, bird3: 0.08,
};
const LOOPS = ['engine', 'road', 'traffic', 'air', 'reverse'];

export function createSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  let muted = false;
  try { muted = localStorage.getItem(KEY) === 'off'; } catch { /* blocked */ }
  let ctx = null, master = null, loops = null;
  const clips = {};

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

    // the running sounds start silent; update() brings them up and down
    const engineTone = ctx.createBiquadFilter();
    engineTone.type = 'lowpass';
    engineTone.frequency.value = 600;
    engineTone.connect(master);
    loops = Object.fromEntries(LOOPS.map((name) => [name, { gain: gainNode(0, name === 'engine' ? engineTone : master), source: null }]));
    loops.engine.tone = engineTone;

    // a sound that fails to load is simply left out
    const own = ctx;
    for (const name of [...Object.keys(VOLUME), ...LOOPS]) {
      fetch(new URL(`${name}.mp3`, FILES))
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(res.status)))
        .then((data) => new Promise((done, failed) => own.decodeAudioData(data, done, failed)))
        .then((buffer) => {
          if (ctx !== own) return;
          if (!LOOPS.includes(name)) { clips[name] = buffer; return; }
          const source = ctx.createBufferSource();
          source.buffer = seamless(buffer);
          source.loop = true;
          source.connect(loops[name].gain);
          source.start();
          loops[name].source = source;
        })
        .catch(() => { /* offline or blocked */ });
    }
  }

  // an MP3 has a sliver of silence at each end, so trim it and fold the tail into the start to loop without a gap
  function seamless(buffer) {
    const rate = buffer.sampleRate, edge = Math.round(rate * 0.06), blend = Math.round(rate * 0.3);
    const length = buffer.length - edge * 2 - blend;
    const out = ctx.createBuffer(buffer.numberOfChannels, length, rate);
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const from = buffer.getChannelData(c).subarray(edge, buffer.length - edge), to = out.getChannelData(c);
      to.set(from.subarray(0, length));
      for (let i = 0; i < blend; i++) {
        const a = (i / blend) * Math.PI / 2;
        to[i] = from[i] * Math.sin(a) + from[length + i] * Math.cos(a);
      }
    }
    return out;
  }

  function gainNode(value, to) {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(to);
    g.next = to;
    return g;
  }
  const ease = (param, value, time = 0.08) => param.setTargetAtTime(value, ctx.currentTime, time);

  // one recording, played once; `vary` nudges the pitch so repeats do not sound stamped out
  function clip(name, { at = 0, vary = 0 } = {}) {
    if (!clips[name]) return;
    const source = ctx.createBufferSource();
    source.buffer = clips[name];
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * vary;
    source.connect(gainNode(VOLUME[name], master));
    source.start(ctx.currentTime + at);
  }

  const SPECIAL = {
    button: () => clip('button', { vary: 0.03 }),
    horn: () => clip('horn', { at: 0.15 }),
    bird: () => clip(`bird${1 + Math.floor(Math.random() * 3)}`, { vary: 0.08 }),
  };
  const play = (name) => { if (ctx && !muted && ctx.state === 'running') (SPECIAL[name] ?? (() => clip(name)))(); };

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
    const { engine, road, traffic, air, reverse } = loops;
    // the engine recording is played faster as the car works harder
    if (engine.source) ease(engine.source.playbackRate, 0.9 + Math.min(speed, 6) * 0.07 + revs * 0.3, 0.12);
    ease(engine.tone.frequency, 600 + speed * 150 + revs * 700);
    ease(engine.gain.gain, idle * (0.07 + revs * 0.06 + Math.min(speed, 4) * 0.012), 0.15);
    ease(road.gain.gain, idle * Math.min(speed, 4) * 0.025);
    ease(reverse.gain.gain, idle && car.v < -0.05 ? 0.04 : 0);
    if (reverse.source) ease(reverse.source.playbackRate, 0.9 + Math.min(speed, 4) * 0.08);
    ease(air.gain.gain, paused ? 0 : 0.08, 0.6);
    ease(traffic.gain.gain, paused ? 0 : passing(round, dt) * 0.3, 0.15);
    if (paused) return;

    seen.time += dt;
    if (seen.time > seen.birdAt) { play('bird'); seen.birdAt = seen.time + 6 + Math.random() * 10; }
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
    // for tests: how loud it is right now, and which recordings have loaded
    get context() { return ctx; },
    get output() { return master; },
    get loaded() { return [...Object.keys(clips), ...LOOPS.filter((name) => loops?.[name].source)]; },
    dispose() {
      document.removeEventListener('visibilitychange', onHidden);
      ctx?.close();
      ctx = null;
    },
  };
}

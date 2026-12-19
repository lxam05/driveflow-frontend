import { test } from 'node:test';
import assert from 'node:assert/strict';
import level from '../js/levels/turnabout.js';
import { makeRound, run, STEP } from './harness.js';
import { approach, offset, wrapAngle, seededRng } from '../js/engine/math.js';
import { Car, SPEC } from '../js/engine/car.js';

const HEADING_N = Math.PI;
const SEEDS = Array.from({ length: 150 }, (_, i) => `seed-${i}`);
const ids = (round) => round.faults.map((f) => f.id);

// steering that best keeps the leading end of the car on the dotted path, plus metres of path left
function follow(round) {
  const { car } = round, path = round.instance.path(), gear = round.instance.gear;
  const lead = gear > 0 ? SPEC.wheelbase + SPEC.front : -SPEC.rear;
  const nearest = (c) => {
    const p = offset(c.x, c.z, c.h, lead);
    let best = 0, d = Infinity;
    path.forEach(([x, z], i) => { const n = Math.hypot(x - p.x, z - p.z); if (n < d) { d = n; best = i; } });
    return { d, i: best };
  };
  let steer = car.wheel, score = Infinity;
  for (let s = -1; s <= 1.001; s += 0.125) {
    const c = new Car(car.x, car.z, car.h);
    let sum = 0;
    for (let k = 0; k < 6; k++) { Object.assign(c, { wheel: s, v: gear * 0.15 }); c.move(1); sum += nearest(c).d; }
    if (sum < score) { score = sum; steer = s; }
  }
  const left = (path.length - 1 - nearest(car).i) * 0.15;
  return { steer: left > 0.5 ? steer : car.wheel, left };
}

// Does what glows, follows the dots. `long` > 0 overshoots each marker, < 0 stops short.
function driver({ react = 0.2, noise = 0, long = () => 0, sag = 0, rng = seededRng('d') } = {}) {
  let held = 0, wait = 0, past = 0, over = long(), steer = 0, gone = 0, there = false;
  return (round) => {
    const { input } = round;
    const next = [round.instance.next() ?? []].flat();
    if (held) { // pedal down until the marker, give or take
      const f = follow(round);
      steer = f.steer + (noise ? (rng() - 0.5) * noise : 0);
      input.wheel = approach(input.wheel, Math.max(-1, Math.min(1, steer)), 1.45 * STEP);
      input.wheel -= input.wheel * sag * Math.abs(round.car.v) * STEP; // lets the wheel self-centre
      gone += Math.abs(round.car.v) * STEP;
      there ||= f.left < 0.35 - Math.min(over, 0) && gone > 0.7; // even a short stop moves a bit
      if (there) past += Math.abs(round.car.v) * STEP;
      const inSpace = round.instance.next() === null && round.instance.final && f.left < 0.6;
      if (round.instance.gear !== held || (there && past >= Math.max(over, 0)) || inSpace) {
        held = 0; input.drive = 0; wait = 0; past = 0; gone = 0; there = false; over = long();
      }
      return;
    }
    input.drive = 0;
    if (Math.abs(round.car.v) > 0.01) return;
    wait += STEP;
    if (wait < react) return;
    if (next.includes('right')) { round.setIndicator('right'); wait = 0; }
    else if (next.includes('check')) { round.check(); wait = 0; }
    else if (next.length) {
      const want = follow(round).steer;
      if (next.includes('wheel') && Math.abs(input.wheel - want) > 0.01) input.wheel = approach(input.wheel, want, 1.45 * STEP);
      else { held = round.instance.gear; input.drive = held; }
    }
  };
}

const facingBack = (round) => Math.abs(wrapAngle(round.car.h)) < 0.53 && round.car.box().x > 0.2;

test('good driver: three moves, zero faults, under 30 s', () => {
  const moves = {};
  let slowest = 0;
  for (const seed of SEEDS) {
    const round = makeRound(level, seed);
    run(round, 60, { each: driver() });
    assert.ok(round.done, `${seed} x=${round.car.x.toFixed(2)} h=${round.car.h.toFixed(2)}`);
    assert.deepEqual(round.faults, [], seed);
    assert.ok(facingBack(round), seed);
    moves[round.instance.movements] = (moves[round.instance.movements] ?? 0) + 1;
    slowest = Math.max(slowest, round.time);
  }
  assert.deepEqual(Object.keys(moves), ['3']);
  assert.ok(slowest < 30, `slowest ${slowest}`);
});

test('clumsy beginner (slow, rough, wheel drifting, sloppy stops) still finishes', () => {
  let kerbed = 0, most = 0;
  for (const seed of SEEDS) {
    const rng = seededRng(`clumsy-${seed}`);
    const round = makeRound(level, seed);
    run(round, 140, { each: driver({ react: 0.9, noise: 0.6, sag: 0.1, long: () => rng.range(-1.2, 0.8), rng }) });
    assert.ok(round.done, `${seed} x=${round.car.x.toFixed(2)} h=${round.car.h.toFixed(2)}`);
    assert.ok(ids(round).every((i) => /^(kerb|bump)-/.test(i)), `${seed} ${ids(round)}`);
    if (round.faults.length) kerbed++;
    most = Math.max(most, round.instance.movements);
  }
  assert.ok(kerbed < SEEDS.length * 0.1, `${kerbed} rounds with faults`);
  console.log('clumsy: rounds with a fault', kerbed, 'most moves', most);
});

test('stopping well short or long is recovered with extra moves', () => {
  for (const over of [-2.5, -1.2, 1, 2]) {
    for (const seed of SEEDS.slice(0, 40)) {
      const round = makeRound(level, seed);
      run(round, 140, { each: driver({ long: () => over }) });
      assert.ok(round.done, `${seed} ${over}`);
      assert.ok(ids(round).every((i) => /^(kerb|bump)-/.test(i)), `${seed} ${over} ${ids(round)}`);
    }
  }
});

test('never stuck: after random button mashing, following the glow still finishes', () => {
  for (const [i, seed] of SEEDS.entries()) {
    const round = makeRound(level, seed), rng = seededRng(`mash-${i}`);
    let t = 0;
    run(round, rng.range(5, 25), {
      each: (r) => {
        if (--t < 0) { t = rng.range(20, 150); r.input.drive = rng.pick([-1, 0, 1]); r.input.wheel = rng.pick([-1, 0, 1]); }
      },
    });
    round.input.drive = 0;
    run(round, 140, { each: driver() });
    assert.ok(round.done, `${seed} x=${round.car.x.toFixed(2)} h=${round.car.h.toFixed(2)}`);
  }
});

test('glow goes signal, check, wheel, D, check, wheel, R, check, wheel, D', () => {
  const round = makeRound(level);
  const drive = driver(), seen = [];
  run(round, 60, {
    each: (r) => {
      drive(r);
      const n = [r.instance.next() ?? []].flat();
      if (n.length === 1 && seen.at(-1) !== n[0]) seen.push(n[0]);
    },
  });
  assert.deepEqual(seen.slice(0, 9), ['right', 'check', 'wheel', 'd', 'check', 'wheel', 'r', 'check', 'wheel']);
  assert.equal(seen.at(-1), 'd');
});

test('missed checks fault once each', () => {
  const round = makeRound(level);
  Object.assign(round.input, { wheel: 1, drive: 1 });
  run(round, 2);
  assert.deepEqual(ids(round), ['check-start', 'signal']);
  for (const drive of [-1, 1, -1]) {
    Object.assign(round.input, { drive: 0 });
    run(round, 1);
    Object.assign(round.input, { drive, wheel: drive });
    run(round, 0.6);
  }
  assert.deepEqual(ids(round), ['check-start', 'signal', 'check-reverse']);
});

test('kerb and wall bump', () => {
  const round = makeRound(level);
  round.check();
  round.input.drive = 1; // straight ahead, then into the wall with the wheel over
  round.input.wheel = 0.6;
  run(round, 12);
  assert.ok(ids(round).includes('kerb-1'));
  assert.ok(ids(round).some((i) => i.startsWith('bump-')));
});

test('driving straight down the street never plans a move past the road-works barrier', () => {
  for (const seed of SEEDS.slice(0, 20)) {
    const round = makeRound(level, seed);
    round.setIndicator('right');
    round.check();
    let beyond = 0;
    run(round, 40, { each: (r) => { r.input.drive = 1; r.input.wheel = 0; if (r.instance.path().some(([, z]) => Math.abs(z) > 32)) beyond++; } });
    assert.equal(beyond, 0, `${seed}: the dots went past the barrier`);
    // and from the barrier the glow still leads somewhere
    round.input.drive = 0;
    run(round, 3);
    assert.ok(round.instance.path().length > 4, seed);
  }
});

test('wandering off the plan makes a fresh plan, so the red marker stays near the car', () => {
  const round = makeRound(level, 'seed-7');
  round.setIndicator('right');
  round.check();
  run(round, 12, { each: (r) => { r.input.drive = 1; r.input.wheel = 0; } });
  const end = round.instance.path().at(-1);
  assert.ok(Math.hypot(end[0] - round.car.x, end[1] - round.car.z) < 14, 'marker is a long way from the car');
});

test('every change of direction needs a full check, and the glow asks for it', () => {
  const round = makeRound(level);
  const drive = driver();
  const asks = (r) => r.instance.next() === 'check' && r.instance.gear < 0 && Math.abs(r.car.v) < 0.05;
  assert.ok(run(round, 60, { each: drive, until: asks }), 'never asked for a check before reversing');
  assert.deepEqual(round.instance.lookDirs, ['left', 'rear', 'right', 'front']);
  assert.equal(round.instance.lookArc, 'full');
  // reversing without one costs a fault; the later forward move is scored, not faulted
  Object.assign(round.input, { wheel: -1, drive: -1 });
  run(round, 1);
  assert.ok(ids(round).includes('check-reverse'));
});

test('from anywhere on the street, following the glow still gets you turned round', () => {
  const rng = seededRng('anywhere');
  const bad = [];
  for (let i = 0; i < 60; i++) {
    const round = makeRound(level, `seed-${i}`);
    const { car } = round;
    const south = i % 3 === 0; // facing back already, but on the wrong side of the road
    const x = south ? rng.range(-3.5, -0.5) : rng.range(-3.5, 3.5), z = rng.range(-18, 18);
    const h = south ? rng.pick([0, 0.3, -0.3]) : rng.pick([HEADING_N, HEADING_N + 0.4, HEADING_N - 0.4]);
    Object.assign(car, { x, z, h, v: 0 });
    round.instance.replan?.(1);
    const trace = []; const dr = driver();
    run(round, 140, { each: (r) => { dr(r); const k = `${r.instance.gear}${r.instance.final ? 'F' : ''} ${r.car.x.toFixed(1)},${r.car.z.toFixed(1)} h${r.car.h.toFixed(1)} -> ${r.instance.path().at(-1).map((n) => n.toFixed(1))}`; if (trace.at(-1) !== k && trace.length < 14 && Math.abs(r.car.v) < 0.02) trace.push(k); } });
    if (process.env.TRACE && i === Number(process.env.TRACE)) console.log(trace.join('\n'));
    if (!round.done || round.instance.movements > 12) bad.push(`${i}: x=${x.toFixed(1)} z=${z.toFixed(1)} h=${h.toFixed(1)} done=${round.done} moves=${round.instance.movements}`);
  }
  assert.deepEqual(bad, []);
});

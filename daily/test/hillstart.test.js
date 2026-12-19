import test from 'node:test';
import assert from 'node:assert/strict';
import level from '../js/levels/hillstart.js';
import { makeRound, run } from './harness.js';

const SEEDS = Array.from({ length: 120 }, (_, i) => `seed-${i}`);
const ids = (r) => r.faults.map((f) => f.id);
const gas = (r, on) => { r.input.drive = on ? 1 : 0; };
const bite = (r) => r.instance.state.s.bite;
const ready = (seed) => {
  const r = makeRound(level, seed);
  r.setIndicator('right');
  r.check();
  run(r, 4); // the car has gone by
  return r;
};
const toGreen = (r) => { gas(r, true); run(r, 5, { until: (x) => bite(x) >= 0.55 }); };

// does only what glows, `lag` seconds after it starts glowing
function follow(r, lag = () => 0) {
  let seen = '', wait = 0, holding = false;
  run(r, 60, {
    each: () => {
      const next = String(r.instance.next());
      if (next !== seen) { seen = next; wait = lag(); }
      if ((wait -= 1 / 60) > 0) return;
      if (next === 'right') r.setIndicator('right');
      else if (next === 'check') r.check();
      else if (next === 'd') holding = true;
      else if (next === 'hb') r.action('handbrake');
      else if (next === 'null') holding = false;
      if (next === 'right' || next === 'check' || next === 'hb') seen = '';
      gas(r, holding);
    },
  });
}

test('following the glow finishes clean and quickly on 120 days', () => {
  for (const seed of SEEDS) {
    const r = makeRound(level, seed);
    follow(r);
    assert.ok(r.done, `${seed} did not finish`);
    assert.deepEqual(ids(r), [], seed);
    assert.ok(r.time < 20, `${seed} took ${r.time}`);
  }
});

test('a slow, clumsy beginner still finishes clean', () => {
  for (const [i, seed] of SEEDS.entries()) {
    const r = makeRound(level, seed);
    let n = i;
    follow(r, () => 0.2 + ((n = (n * 7 + 3) % 11) / 11) * 0.7);
    assert.ok(r.done, `${seed} did not finish`);
    assert.deepEqual(ids(r), [], seed);
  }
});

test('letting go of GAS to tap the handbrake, then holding it again, works', () => {
  const r = ready('one-thumb');
  toGreen(r);
  gas(r, false);
  run(r, 0.2);
  r.action('handbrake');
  run(r, 0.8);
  gas(r, true);
  run(r, 10);
  assert.ok(r.done);
  assert.deepEqual(ids(r), []);
});

test('no traffic or movement before the first input', () => {
  const r = makeRound(level, 'a');
  run(r, 20);
  assert.equal(r.car.z, 0);
  assert.ok(!r.instance.state.pass.on);
});

test('the needle rises while GAS is held and falls when released', () => {
  const r = ready('a');
  gas(r, true);
  run(r, 1);
  const high = bite(r);
  gas(r, false);
  run(r, 0.5);
  assert.ok(high > 0.2 && bite(r) < high);
});

test('early release rolls back a bit, and can be retried', () => {
  for (const seed of SEEDS) {
    const r = ready(seed);
    r.action('handbrake');
    run(r, 0.5);
    r.action('handbrake');
    assert.deepEqual(ids(r), ['rollback-1'], seed);
    assert.ok(r.car.z > 0.1 && r.car.z <= 1);
    toGreen(r);
    r.action('handbrake');
    run(r, 10);
    assert.ok(r.done, seed);
    assert.deepEqual(ids(r), ['rollback-1'], seed);
  }
});

test('left alone after an early release, the handbrake comes back on', () => {
  const r = ready('b');
  r.action('handbrake');
  run(r, 10);
  assert.ok(r.car.handbrake && r.car.z <= 1);
  assert.deepEqual(ids(r), ['rollback-1']);
});

test('holding GAS too long stalls, restarts by itself, and can be retried', () => {
  const r = ready('c');
  gas(r, true);
  run(r, 8, { until: (x) => x.instance.state.s.stall > 0 });
  assert.deepEqual(ids(r), ['stall-1']);
  gas(r, false);
  run(r, 1.2);
  assert.equal(r.instance.state.s.stall, 0);
  toGreen(r);
  r.action('handbrake');
  run(r, 10);
  assert.ok(r.done);
  assert.deepEqual(ids(r), ['stall-1']);
});

test('no signal and no check cost 5s each', () => {
  const r = makeRound(level, 'd');
  r.start();
  run(r, 4);
  toGreen(r);
  r.action('handbrake');
  run(r, 10);
  assert.ok(r.done);
  assert.deepEqual(r.faults.map((f) => [f.id, f.grade]), [['no-signal', 2], ['no-check', 2]]);
});

test('pulling out in front of the car costs 15s and the car waits', () => {
  for (const seed of SEEDS) {
    const r = makeRound(level, seed);
    r.setIndicator('right');
    r.check();
    toGreen(r);
    r.action('handbrake');
    let braked = false;
    run(r, 10, { each: (x) => { braked ||= x.instance.state.pass.braking; } });
    assert.ok(r.done && braked, seed);
    assert.deepEqual(r.faults.map((f) => [f.id, f.grade]), [['give-way', 3]], seed);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import level from '../js/levels/reverse.js';
import { SPEC } from '../js/engine/car.js';
import { clamp, wrapAngle, seededRng } from '../js/engine/math.js';
import { makeRound, run, STEP } from './harness.js';

const SEEDS = Array.from({ length: 150 }, (_, i) => `seed-${i}`);

// wheel position that would take the tail to a point `look` metres further along the dots
function aim(round, look) {
  const { path } = round.instance, car = round.car;
  const [[ax, az], [bx, bz]] = path.slice(-2);
  const d = Math.hypot(bx - ax, bz - az);
  const pts = [...path, [bx + ((bx - ax) / d) * 8, bz + ((bz - az) / d) * 8]];
  const dense = pts.slice(1).flatMap(([x1, z1], i) => {
    const [x0, z0] = pts[i];
    const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1);
    return Array.from({ length: n }, (_, k) => [x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n]);
  });
  const dist = ([x, z]) => Math.hypot(x - car.x, z - car.z);
  let near = 0;
  dense.forEach((p, i) => { if (dist(p) < dist(dense[near])) near = i; });
  const [tx, tz] = dense[Math.min(dense.length - 1, near + Math.round(look / 0.1))];
  const alpha = wrapAngle(Math.atan2(tx - car.x, tz - car.z) - (car.h + Math.PI));
  const curve = (2 * Math.sin(alpha)) / dist([tx, tz]);
  return clamp(Math.atan(SPEC.wheelbase * curve) / SPEC.maxSteer, -1, 1);
}

const good = (round) => {
  if (round.indicator !== 'left') round.setIndicator('left');
  if (!round.checks) round.check();
  round.input.wheel = aim(round, 1.6);
  round.input.drive = -1;
};

// reacts half a second late, turns the wheel in rough jerks and lifts off now and then
function clumsy(seed) {
  const rng = seededRng(seed), queue = [];
  let tick = 0, held = 0;
  return (round) => {
    if (round.indicator !== 'left') round.setIndicator('left');
    if (!round.checks) round.check();
    if (tick % 30 === 0) held = clamp(aim(round, 2) + rng.range(-0.2, 0.2), -1, 1);
    queue.push(held);
    if (queue.length > 30) round.input.wheel = queue.shift();
    round.input.drive = tick % 200 < 160 ? -1 : 0;
    tick++;
  };
}

const play = (seed, each) => {
  const round = makeRound(level, seed);
  run(round, 90, { each });
  return round;
};
const ids = (round) => round.faults.map((f) => f.id);

test('following the dots finishes every layout with no faults', () => {
  const times = SEEDS.map((seed) => {
    const round = play(seed, good);
    assert.ok(round.done, `${seed} did not finish`);
    assert.deepEqual(ids(round), [], `${seed}: ${ids(round)}`);
    return round.time;
  });
  console.log(`clean runs ${times.length}, ${Math.min(...times).toFixed(1)}s to ${Math.max(...times).toFixed(1)}s`);
});

test('a clumsy beginner still finishes, cleanly', () => {
  for (const seed of SEEDS) {
    const round = play(seed, clumsy(seed));
    assert.ok(round.done, `${seed} did not finish`);
    assert.deepEqual(ids(round), [], `${seed}: ${ids(round)}`);
  }
});

test('turning a bit early or late on half lock works', () => {
  for (const seed of SEEDS.slice(0, 50)) {
    for (const late of [-0.8, 0, 0.8]) {
      const round = play(seed, (r) => {
        if (r.indicator !== 'left') r.setIndicator('left');
        if (!r.checks) r.check();
        const turned = wrapAngle(Math.PI - r.car.h);
        r.input.wheel = r.car.z > late - r.instance.geo.R && turned < Math.PI / 2 - 0.08 ? -0.5 : 0;
        r.input.drive = -1;
      });
      assert.ok(round.done && !round.faults.length, `${seed} ${late}: ${round.done} ${ids(round)}`);
    }
  }
});

test('finishing happens once and says nothing afterwards', () => {
  const round = play('seed-1', good);
  const { time, log } = round, lines = log.length;
  for (let i = 0; i < 300; i++) round.step(STEP);
  assert.equal(log.length, lines);
  assert.equal(round.time, time);
  assert.ok(Math.abs(round.car.v) < 0.01);
  assert.equal(log.filter((l) => /^\[G[123]\]/.test(l)).length, 0);
});

test('missed turn or overshoot can be put right by driving forward', () => {
  const round = makeRound(level, 'seed-2');
  round.setIndicator('left');
  round.check();
  run(round, 30, { each: (r) => { r.input.drive = -1; }, until: (r) => r.car.z > 2 });
  assert.equal(round.instance.next(), 'd');
  round.input.drive = 0;
  run(round, 30, { each: (r) => { r.input.drive = 1; }, until: (r) => r.car.z < -r.instance.geo.R - 1 });
  run(round, 2, { each: (r) => { r.input.drive = 0; } });
  run(round, 60, { each: good });
  assert.ok(round.done);
});

test('moving without checking', () => {
  const round = play('seed-3', (r) => { good(r); r.checks = 1; });
  assert.deepEqual(ids(round), []);
  const blind = play('seed-3', (r) => { if (r.indicator !== 'left') r.setIndicator('left'); r.input.wheel = aim(r, 1.6); r.input.drive = -1; });
  assert.deepEqual(ids(blind), ['observe']);
  assert.ok(blind.done);
});

test('hitting the kerb', () => {
  const round = play('seed-4', (r) => { if (r.indicator !== 'left') r.setIndicator('left'); if (!r.checks) r.check(); r.input.wheel = -1; r.input.drive = -1; });
  assert.ok(ids(round).includes('kerb-1'), ids(round).join());
});

test('the glow and instruction start with the left signal, then CHECK, then R', () => {
  const round = makeRound(level);
  assert.equal(round.instance.next(), 'left');
  round.setIndicator('left');
  assert.equal(round.instance.next(), 'check');
  round.check();
  assert.equal(round.instance.next(), 'r');
  for (const line of level.brief) assert.ok(line.length < 60, line);
});

test('running out of time ends the round', () => {
  const round = makeRound(level);
  round.start();
  run(round, 160);
  assert.ok(round.done);
  assert.deepEqual(ids(round), ['timeout']);
});

test('no signal is a fault, and staying near the dots scores better than wandering', () => {
  const blind = play('seed-5', (r) => { if (!r.checks) r.check(); r.input.wheel = aim(r, 1.6); r.input.drive = -1; });
  assert.deepEqual(ids(blind), ['signal']);
  const tidy = play('seed-5', good);
  const wide = play('seed-5', (r) => { if (r.indicator !== 'left') r.setIndicator('left'); if (!r.checks) r.check(); r.input.wheel = clamp(aim(r, 1.6) * 0.5, -1, 1); r.input.drive = -1; });
  const kerb = (r) => r.ratings.find((x) => x.id === 'kerb')?.quality ?? 1;
  assert.ok(tidy.ratings.length === 3 && kerb(tidy) > 0.8, JSON.stringify(tidy.ratings));
  assert.ok(!wide.done || kerb(wide) <= kerb(tidy));
  assert.equal(tidy.result().time, Math.round((tidy.time + tidy.ratings.reduce((a, r) => a + r.seconds, 0)) * 1000));
});

test('the corner bar reads the middle when you are on the dots', () => {
  const round = makeRound(level, 'seed-6');
  const log = [];
  round.hud.gauge = (id, label, value) => { if (id === 'corner') log.push(value); };
  run(round, 90, { each: good });
  assert.ok(round.done);
  const off = log.filter((v) => Math.abs(v - 0.5) > 0.1).length;
  assert.ok(off / log.length < 0.1, `${off} of ${log.length} readings were off the middle`);
});

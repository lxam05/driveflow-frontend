import { test } from 'node:test';
import assert from 'node:assert/strict';
import level from '../js/levels/junction.js';
import { makeRound, run, STEP } from './harness.js';
import { clamp, wrapAngle, seededRng, HEADING } from '../js/engine/math.js';
import { SPEC } from '../js/engine/car.js';

const SEEDS = Array.from({ length: 200 }, (_, i) => `seed-${i}`);
const ids = (r) => r.faults.map((f) => f.id);
const find = (pred) => SEEDS.find((s) => pred(makeRound(level, s).instance.info));

// wheel position that follows the dotted line
function steer(r, path) {
  const { car } = r;
  const pts = [];
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1], [bx, bz] = path[i];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2);
    for (let j = 0; j < n; j++) pts.push([ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]);
  }
  let i = 0, best = Infinity;
  pts.forEach(([x, z], k) => { const d = Math.hypot(x - car.x, z - car.z); if (d < best) { best = d; i = k; } });
  while (i < pts.length - 1 && Math.hypot(pts[i][0] - car.x, pts[i][1] - car.z) < 2) i++;
  const [x, z] = pts[i];
  const alpha = wrapAngle(car.h - Math.atan2(x - car.x, z - car.z));
  return clamp(Math.atan2(2 * SPEC.wheelbase * Math.sin(alpha), Math.hypot(x - car.x, z - car.z)) / SPEC.maxSteer, -1, 1);
}

// presses whatever glows. `skip` ignores one kind of prompt.
function follow(seed, { skip = [], path } = {}) {
  const r = makeRound(level, seed);
  run(r, 100, {
    each: () => {
      const next = [r.instance.next() ?? []].flat();
      for (const side of ['left', 'right']) if (next.includes(side)) r.setIndicator(side);
      if (next.includes('check') && !skip.includes('check')) r.check();
      // forgets the signal just before pulling out
      if (skip.includes('signal') && r.car.z - 3.45 < 5 && next.includes('d')) r.indicator = null;
      const cancelled = skip.includes('signal') && r.indicator === null && r.car.z - 3.45 < 5 && r.instance.clear();
      r.input.drive = next.includes('d') || cancelled || (next.includes('check') && skip.includes('check')) ? 1 : 0;
      r.input.wheel = steer(r, path ?? r.instance.path);
    },
  });
  return r;
}

test('doing what glows is clean on every seed, in 10-30 seconds', () => {
  const seen = new Set();
  let waited = 0;
  for (const seed of SEEDS) {
    const r = follow(seed);
    const { dir, sign } = r.instance.info;
    seen.add(`${dir}/${sign}`);
    assert.ok(r.done, seed);
    assert.deepEqual(ids(r), [], `${seed} ${dir} ${sign}`);
    assert.ok(r.time > 7 && r.time < 30, `${seed} ${r.time}`);
    if (r.log.includes('Car coming, wait.')) waited++;
  }
  assert.equal(seen.size, 4);
  assert.equal(waited, SEEDS.length);
});

// late reactions, wobbly keyboard-style steering
test('a clumsy beginner still finishes, almost always cleanly', () => {
  let faulted = 0;
  for (const seed of SEEDS.slice(0, 120)) {
    const r = makeRound(level, seed);
    const rng = seededRng(`clumsy-${seed}`);
    const lag = rng.range(0.4, 0.9);
    let seen = [], wait = 0, acted = [], wheel = 0, t = 0;
    run(r, 120, {
      each: () => {
        const next = [r.instance.next() ?? []].flat();
        if (next.join() !== seen.join()) { seen = next; wait = lag; }
        wait -= STEP;
        if (wait <= 0 && acted !== seen) {
          acted = seen;
          for (const side of ['left', 'right']) if (acted.includes(side)) r.setIndicator(side);
          if (acted.includes('check')) r.check();
        }
        r.input.drive = acted.includes('d') ? 1 : 0;
        t += STEP;
        if (t > 0.25) { t = 0; wheel = steer(r, r.instance.path) + rng.range(-0.25, 0.25); }
        r.input.wheel += clamp(wheel - r.input.wheel, -1.45 * STEP, 1.45 * STEP);
      },
    });
    assert.ok(r.done, `${seed} at ${r.car.x.toFixed(1)},${r.car.z.toFixed(1)}`);
    assert.ok(r.faults.every((f) => /^(kerb-|wrong-side)/.test(f.id)), `${seed}: ${r.faults.map((f) => f.id)}`); // wobbly steering can clip a kerb, nothing worse
    if (r.faults.length) faulted++;
  }
  assert.ok(faulted <= 20, `${faulted} faulted`);
});

test('no signal, no check', () => {
  assert.deepEqual(ids(follow('seed-1', { skip: ['signal'] })), ['signal']);
  assert.ok(ids(follow('seed-2', { skip: ['check'] })).includes('check'));
});

function barge(seed) {
  const r = makeRound(level, seed);
  r.setIndicator(r.instance.info.dir);
  run(r, 60, { each: () => { r.input.drive = 1; r.input.wheel = steer(r, r.instance.path); } });
  return r;
}

test('barging through: STOP (stop signs only), no check, in front of a car', () => {
  for (const sign of ['stop', 'yield']) {
    for (const dir of ['left', 'right']) {
      const r = barge(find((i) => i.sign === sign && i.dir === dir));
      assert.ok(r.done);
      assert.equal(ids(r).includes('stop'), sign === 'stop');
      assert.ok(ids(r).includes('check'));
      assert.equal(r.faults.find((f) => f.id === 'give-way')?.grade, 3);
    }
  }
});

test('finishing on the wrong side', () => {
  for (const dir of ['left', 'right']) {
    const seed = find((i) => i.dir === dir);
    const path = makeRound(level, seed).instance.path.map(([x, z]) => [x, Math.abs(x) > 3 ? (dir === 'left' ? -2.25 : 2.25) : z]);
    const r = follow(seed, { path });
    assert.ok(r.done);
    assert.equal(r.faults.find((f) => f.id === 'wrong-side')?.grade, 3, ids(r).join());
  }
});

test('nothing moves before the first touch', () => {
  const r = makeRound(level, 'still');
  const before = r.instance.obstacles.map((o) => o.x);
  run(r, 5);
  assert.deepEqual(r.instance.obstacles.map((o) => o.x), before);
});

test('miles off puts you back; the clock ends a round left alone', () => {
  const r = makeRound(level, 'away');
  const start = r.car.z;
  r.input.drive = -1;
  run(r, 30, { until: () => r.log.some((l) => l.includes('Off course')) });
  assert.equal(r.car.z, start);
  assert.equal(r.car.h, HEADING.N);
  r.input.drive = 0;
  assert.ok(run(r, 160));
  assert.deepEqual(ids(r), ['timeout']);
});

test('poking out in front of a stopped car never deadlocks', () => {
  for (const seed of SEEDS.slice(0, 40)) {
    const r = makeRound(level, seed);
    let sat = 0;
    run(r, 90, {
      each: () => {
        const sit = r.car.z - 3.45 < 3 && sat < 15;
        if (sit) sat += STEP;
        r.input.drive = sit ? 0 : 1;
        r.input.wheel = steer(r, r.instance.path);
      },
    });
    assert.ok(r.done, seed);
  }
});

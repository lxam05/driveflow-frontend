import { test } from 'node:test';
import assert from 'node:assert/strict';
import level from '../js/levels/airton.js';
import { makeRound, run, STEP } from './harness.js';
import { clamp, wrapAngle, HEADING } from '../js/engine/math.js';
import { SPEC } from '../js/engine/car.js';

const ids = (r) => r.faults.map((f) => f.id);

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
  while (i < pts.length - 1 && Math.hypot(pts[i][0] - car.x, pts[i][1] - car.z) < 2.5) i++;
  const [x, z] = pts[i];
  const alpha = wrapAngle(car.h - Math.atan2(x - car.x, z - car.z));
  return clamp(Math.atan2(2 * SPEC.wheelbase * Math.sin(alpha), Math.hypot(x - car.x, z - car.z)) / SPEC.maxSteer, -1, 1);
}

// presses whatever glows
function follow({ skip = [], path, seed = 'a' } = {}) {
  const r = makeRound(level, seed);
  run(r, 120, {
    each: () => {
      const next = [r.instance.next() ?? []].flat();
      if (next.includes('left') && !skip.includes('signal')) r.setIndicator('left');
      if (next.includes('check') && !skip.includes('check')) r.check();
      r.input.drive = next.includes('d') || (skip.includes('signal') && next.includes('left')) || (skip.includes('check') && next.includes('check')) ? 1 : 0;
      r.input.wheel = steer(r, path ?? r.instance.path);
    },
  });
  return r;
}

test('doing what glows is clean, and waits for the green', () => {
  const r = follow();
  assert.ok(r.done, `${r.car.x.toFixed(1)},${r.car.z.toFixed(1)} ${r.log.slice(-3)}`);
  assert.deepEqual(ids(r), []);
  assert.ok(r.time > 14 && r.time < 40, String(r.time));        // green is at 13 s
  console.log('clean run', r.time.toFixed(1), JSON.stringify(r.result().ratings));
  assert.ok(r.log.some((l) => /Red/.test(l)));
  assert.ok(r.log.some((l) => /still crossing/.test(l)), 'a pedestrian holds you on the green');
});

test('barging on red is a red light, grade 3', () => {
  const r = makeRound(level, 'barge');
  r.setIndicator('left');
  run(r, 40, { each: () => { r.input.drive = 1; r.input.wheel = steer(r, r.instance.path); } });
  assert.ok(ids(r).includes('red-light'));
  assert.equal(r.faults.find((f) => f.id === 'red-light').grade, 3);
});

test('no signal, no check', () => {
  assert.ok(ids(follow({ skip: ['signal'] })).includes('signal'));
  assert.ok(ids(follow({ skip: ['check'] })).includes('check'));
});

test('right lane at the line is a lane fault', () => {
  const r = makeRound(level, 'lane');
  const path = r.instance.path.map(([x, z]) => [z > 12 ? -1.8 : x, z]);
  assert.ok(ids(follow({ path })).includes('lane'));
});

test('nothing moves before the first touch', () => {
  const r = makeRound(level, 'still');
  const before = r.instance.obstacles.map((o) => o.x);
  run(r, 5);
  assert.deepEqual(r.instance.obstacles.map((o) => o.x), before);
});

test('the clock ends a round left alone', () => {
  const r = makeRound(level, 'idle');
  r.input.drive = 0;
  r.setIndicator('left');
  assert.ok(run(r, 160));
  assert.deepEqual(ids(r), ['timeout']);
});

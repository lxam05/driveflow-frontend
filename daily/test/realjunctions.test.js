import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRound, run } from './harness.js';
import { clamp, wrapAngle } from '../js/engine/math.js';
import { SPEC } from '../js/engine/car.js';

const IDS = ['finglas', 'dunlaoghaire', 'wilton', 'naas', 'navan', 'dundalk', 'raheny', 'waterford', 'mulhuddart', 'mallow', 'wexford', 'woodview', 'castlemungret', 'clybaun', 'gorey'];
const levels = Object.fromEntries(await Promise.all(IDS.map(async (id) => [id, (await import(`../js/levels/${id}.js`)).default])));
const ids = (r) => r.faults.map((f) => f.id);

// wheel position that follows the dotted line, never skipping back along it
function driver(r) {
  const pts = [], path = r.instance.path;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1], [bx, bz] = path[i];
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2);
    for (let j = 0; j < n; j++) pts.push([ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n]);
  }
  return () => {
    const { car } = r;
    let i = 0, best = Infinity;
    pts.forEach(([x, z], k) => { const d = Math.hypot(x - car.x, z - car.z); if (d < best) { best = d; i = k; } });
    while (i < pts.length - 1 && Math.hypot(pts[i][0] - car.x, pts[i][1] - car.z) < 2.5) i++;
    const [x, z] = pts[i];
    const alpha = wrapAngle(car.h - Math.atan2(x - car.x, z - car.z));
    return clamp(Math.atan2(2 * SPEC.wheelbase * Math.sin(alpha), Math.hypot(x - car.x, z - car.z)) / SPEC.maxSteer, -1, 1);
  };
}

// presses whatever glows
function follow(id, { skip = [], seed = 'a', delay = 0 } = {}) {
  const r = makeRound(levels[id], seed);
  const wheel = driver(r);
  r.input.drive = 0;
  if (delay) { r.start(); run(r, delay); }
  run(r, 160, {
    each: () => {
      const next = [r.instance.next() ?? []].flat();
      for (const side of ['left', 'right']) {
        if (next.includes(side) && !skip.includes('signal')) r.setIndicator(side);
      }
      if (next.includes('check') && !skip.includes('check')) r.check();
      const skipped = (skip.includes('signal') && (next.includes('left') || next.includes('right'))) || (skip.includes('check') && next.includes('check'));
      r.input.drive = next.includes('d') || skipped ? 1 : 0;
      r.input.wheel = wheel();
    },
  });
  return r;
}
const where = (r) => `${r.car.x.toFixed(1)},${r.car.z.toFixed(1)} ${JSON.stringify(r.faults)} ${r.log.slice(-4)}`;

for (const id of IDS) {
  test(`${id}: doing what glows is clean`, () => {
    for (const delay of [0, 6, 13, 21]) {
      const r = follow(id, { delay });
      assert.ok(r.done, `after ${delay}s: ${where(r)}`);
      assert.deepEqual(ids(r), [], `after ${delay}s: ${where(r)}`);
      if (!delay) console.log(id, 'clean run', r.time.toFixed(1), JSON.stringify(r.result().ratings.map((x) => x.word)));
    }
  });

  test(`${id}: no look around is a fault`, () => {
    assert.ok(ids(follow(id, { skip: ['check'] })).includes('check'));
  });

  test(`${id}: nothing moves before the first touch, and the clock ends an idle round`, () => {
    const r = makeRound(levels[id], 'still');
    const before = JSON.stringify(r.instance.obstacles.map((o) => [o.x, o.z]));
    r.input.drive = 0;
    run(r, 5);
    assert.equal(JSON.stringify(r.instance.obstacles.map((o) => [o.x, o.z])), before);
    r.start();
    assert.ok(run(r, 160));
    assert.ok(ids(r).includes('timeout'), where(r));
  });
}

test('barging through each junction is punished', () => {
  for (const [id, fault] of [['dunlaoghaire', 'stop'], ['navan', 'red-light'], ['wexford', 'stop'], ['mulhuddart', 'red-light']]) {
    const r = makeRound(levels[id], 'barge');
    const wheel = driver(r);
    run(r, 40, { each: () => { r.input.drive = 1; r.input.wheel = wheel(); } });
    assert.ok(ids(r).includes(fault), `${id}: ${where(r)}`);
  }
});

test('signal faults', () => {
  for (const id of ['finglas', 'dunlaoghaire', 'wilton', 'navan', 'dundalk', 'raheny', 'waterford', 'mulhuddart', 'mallow', 'wexford', 'woodview', 'castlemungret', 'gorey']) assert.ok(ids(follow(id, { skip: ['signal'] })).includes('signal'), id);
  for (const id of ['naas', 'clybaun']) assert.ok(ids(follow(id, { skip: ['signal'] })).includes('exit-signal'), id);
});

// pulls out the moment `when(car)` is true of some car, and says whether that was a failure to give way
function pullOut(id, when) {
  const { lineZ, ring } = { waterford: { lineZ: 14.3, ring: [-0.2, 0.7] } }[id];
  const r = makeRound(levels[id], 'a');
  const wheel = driver(r);
  r.setIndicator('left');
  const bearing = (o) => Math.atan2(o.x - ring[0], ring[1] - o.z); // 0 = north of the centre, clockwise
  let waiting = true;
  run(r, 90, {
    each: () => {
      if (r.car.z - lineZ < 6 && waiting) waiting = !r.instance.obstacles.some((o) => Math.hypot(o.x - ring[0], o.z - ring[1]) < 19 && when(bearing(o)));
      r.input.drive = r.car.z - lineZ < 6 && waiting ? 0 : 1;
      r.input.wheel = wheel();
    },
    until: () => r.car.z < lineZ - 3,
  });
  assert.ok(!waiting, 'a car came round');
  return ids(r).includes('yield');
}

test('waterford: pulling out behind a car that has gone past is fine, pulling out in front of one is not', () => {
  // the way in joins the roundabout at a bearing of about -2.1 (south west)
  assert.equal(pullOut('waterford', (b) => b > -2.0 && b < -1.8), false);
  assert.equal(pullOut('waterford', (b) => b > -3.1 && b < -2.9), true);
});

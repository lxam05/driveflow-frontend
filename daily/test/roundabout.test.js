import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import level from '../js/levels/roundabout.js';
import { makeRound, run, STEP } from './harness.js';
import { SPEC } from '../js/engine/car.js';
import { wrapAngle, clamp, seededRng } from '../js/engine/math.js';

const Q = Math.PI / 2;

function follower() {
  let path, at = 0;
  return (round, p = round.instance.path(), look = 2) => {
    const car = round.car;
    const d = (i) => Math.hypot(p[i][0] - car.x, p[i][1] - car.z);
    const fresh = p !== path;
    if (fresh) { path = p; at = 0; }
    for (let i = at + 1; i < Math.min(p.length, fresh ? p.length / 2 : at + 12); i++) if (d(i) < d(at)) at = i;
    let j = at;
    while (j < p.length - 1 && d(j) < look) j++;
    const alpha = wrapAngle(Math.atan2(p[j][0] - car.x, p[j][1] - car.z) - car.h);
    return clamp(-Math.atan((2 * SPEC.wheelbase * Math.sin(alpha)) / Math.max(1, d(j))) / SPEC.maxSteer, -1, 1);
  };
}

// Does whatever glows and follows the dots. `o` drops individual good habits.
function drive(round, o = {}) {
  const steer = follower();
  return run(round, o.seconds ?? 90, {
    each: () => {
      const next = round.instance.next();
      round.input.wheel = steer(round);
      if (next.includes('check') && !o.noCheck) round.check();
      for (const side of ['left', 'right']) if (next.includes(side) && !o.noSignal?.(side, round)) round.setIndicator(side);
      // stop short of the line until it is clear
      const wait = !o.barge && !next.includes('d') && !next.includes('check') && round.car.z < round.instance.info.R_OUT + 6;
      round.input.drive = wait ? 0 : 1;
    },
  });
}

const ids = (round) => round.faults.map((f) => f.id);
const seedFor = (exit) => {
  for (let i = 0; i < 100; i++) if (makeRound(level, `e${i}`).instance.info.exit === exit) return `e${i}`;
  throw new Error('no seed');
};

test('a good driver finishes clean on 200 daily layouts', () => {
  const seen = new Set(), times = [], bad = [];
  for (let i = 0; i < 200; i++) {
    const seed = `2027-day-${i}`;
    const round = makeRound(level, seed);
    seen.add(round.instance.info.exit);
    drive(round);
    if (!round.done || round.faults.length) bad.push({ seed, exit: round.instance.info.exit, f: ids(round) });
    times.push(round.time);
  }
  assert.deepEqual(bad.slice(0, 5), [], `${bad.length} bad`);
  assert.deepEqual([...seen].sort(), [1, 2, 3]);
  assert.ok(Math.max(...times) < 40, `slowest ${Math.max(...times)}`);
  console.log('drive time', Math.min(...times).toFixed(1), '-', Math.max(...times).toFixed(1));
});

test('a clumsy beginner (slow to react, rough noisy steering) still finishes', () => {
  let worst = 0, total = 0;
  for (let i = 0; i < 100; i++) {
    const round = makeRound(level, `c${i}`), rng = seededRng(`n${i}`), steer = follower();
    let wheel = 0, t = 0, seenNext, since = 0;
    run(round, 100, {
      each: () => {
        t += STEP;
        const next = round.instance.next();
        if (String(next) !== seenNext) { seenNext = String(next); since = t; }
        if (t % 0.4 < STEP) wheel = clamp(steer(round, undefined, 2.5) + rng.range(-0.25, 0.25), -1, 1);
        round.input.wheel += clamp(wheel - round.input.wheel, -1.45 * STEP, 1.45 * STEP);
        if (t - since > 0.6) {
          if (next.includes('check')) round.check();
          for (const side of ['left', 'right']) if (next.includes(side)) { round.setIndicator(side); seenNext = undefined; }
        }
        round.input.drive = next.length ? 1 : 0;
      },
    });
    assert.ok(round.done && !ids(round).includes('timeout'), `c${i} ${ids(round)}`);
    worst = Math.max(worst, round.time);
    total += round.faults.length;
  }
  console.log('clumsy: slowest', worst.toFixed(1), 'faults per run', total / 100);
});

test('not checking', () => {
  const round = makeRound(level, seedFor(2));
  drive(round, { noCheck: true });
  assert.ok(ids(round).includes('check'), ids(round).join());
  assert.ok(round.done);
});

test('driving in front of the car is +15s', () => {
  let caught = 0;
  for (let i = 0; i < 30; i++) {
    const round = makeRound(level, `y${i}`);
    drive(round, { barge: true });
    assert.ok(round.done, `y${i} stuck`);
    if (round.faults.some((f) => f.id === 'yield' && f.grade === 3)) caught++;
  }
  assert.ok(caught >= 15, `caught ${caught}/30`);
});

test('missing signals are one fault only', () => {
  for (const exit of [1, 2, 3]) {
    const round = makeRound(level, seedFor(exit));
    drive(round, { noSignal: () => true });
    assert.deepEqual(ids(round), ['signal']);
  }
});

test('signalling on the way in to go straight is a fault', () => {
  const round = makeRound(level, seedFor(2));
  round.setIndicator('left');
  drive(round, { noSignal: (next, r) => r.indicator === next }); // never switches it off
  assert.deepEqual(ids(round), ['signal']);
});

test('the wrong exit just carries on round, with no penalty', () => {
  for (const [exit, wrong] of [[1, 2], [2, 1], [3, 1], [3, 2]]) {
    const round = makeRound(level, seedFor(exit));
    const other = makeRound(level, seedFor(wrong)).instance.path();
    const steer = follower();
    let again = false;
    run(round, 90, {
      each: () => {
        const next = round.instance.next();
        if (round.log.some((l) => l.includes('Go round again'))) again = true;
        round.input.wheel = steer(round, again ? round.instance.path() : other);
        if (next.includes('check')) round.check();
        for (const side of ['left', 'right']) if (next.includes(side)) round.setIndicator(side);
        round.input.drive = next.length ? 1 : 0;
      },
    });
    assert.ok(again && round.done, `${exit}/${wrong}`);
    assert.deepEqual(ids(round), [], `${exit}/${wrong}`);
  }
});

test('passing your exit says go round again and still finishes clean', () => {
  const round = makeRound(level, seedFor(1));
  const steer = follower();
  const { R_T } = round.instance.info;
  const circle = Array.from({ length: 90 }, (_, i) => [R_T * Math.sin(-0.6 - i * 0.07), R_T * Math.cos(-0.6 - i * 0.07)]);
  const missing = [...round.instance.path().slice(0, 30), ...circle];
  let past = false;
  run(round, 90, {
    each: () => {
      const next = round.instance.next();
      if (round.log.includes('Go round again')) past = true;
      round.input.wheel = steer(round, past ? round.instance.path() : missing);
      if (next.includes('check')) round.check();
      if (next.includes('left')) round.setIndicator('left');
      round.input.drive = next.length ? 1 : 0;
    },
  });
  assert.ok(past && round.done);
  assert.deepEqual(ids(round), []);
});

test('turning right (anticlockwise) does not count as taking the exit', () => {
  const round = makeRound(level, seedFor(3));
  const { R_T, R_OUT } = round.instance.info;
  const path = [];
  for (let z = R_OUT + 7; z > R_T + 3; z -= 0.6) path.push([-2.75, z]);
  for (let a = 0; a < 1.6; a += 0.07) path.push([R_T * Math.sin(a), R_T * Math.cos(a)]);
  for (let x = R_T + 1; x < 22; x += 0.6) path.push([x, 1]);
  const steer = follower();
  round.instance.obstacles.length = 0;
  run(round, 20, { each: () => { round.input.wheel = steer(round, path); round.input.drive = 1; } });
  assert.ok(!round.done);
});

test('kerb and island are forgiving but count; car can be bumped', () => {
  const round = makeRound(level, 'a');
  const { R_IN } = round.instance.info;
  assert.ok(round.instance.isRoad(R_IN - 0.4, 0));
  assert.ok(!round.instance.isRoad(0, 0));
  const o = round.instance.obstacles[0];
  round.car.place(o.x - Math.sin(o.h) * 5, o.z - Math.cos(o.h) * 5, o.h);
  round.input.drive = 1;
  round.car.v = 3.8;
  run(round, 2);
  assert.ok(round.faults.some((f) => f.message === 'Bumped a car'), ids(round).join());
});

test('holding D and nothing else never soft-locks', () => {
  for (let i = 0; i < 20; i++) {
    const round = makeRound(level, `d${i}`);
    round.input.drive = 1;
    run(round, 160);
    assert.ok(round.done, `d${i}`);
  }
});

test('the whole roundabout is on screen, clear of the controls, on laptop and phone', () => {
  for (const [w, h] of [[1400, 850], [375, 812], [768, 1024], [812, 375]]) {
    let root;
    const round = makeRound({ ...level, build: (ctx) => { root = ctx.scene; return level.build(ctx); } }, 'a');
    const { camera: cfg, focus, info } = round.instance;
    // the same placement as the engine's view.update
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.5, 260);
    const d = cfg.dist * clamp((0.95 * h) / w, 1, 1.75), ahead = cfg.ahead - (w / h < 0.8 ? 2.5 : 0);
    const look = new THREE.Vector3(focus().x, 0, focus().z - ahead);
    camera.position.set(look.x, Math.sin(cfg.pitch) * d, look.z + Math.cos(cfg.pitch) * d);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    info.ground.onBeforeRender({ domElement: { clientWidth: w, clientHeight: h } }, root, camera);
    for (let a = 0; a < 4 * Q; a += 0.2) {
      const p = new THREE.Vector3(info.R_OUT * Math.sin(a), 0, info.R_OUT * Math.cos(a)).project(camera);
      const x = ((p.x + 1) / 2) * w, y = ((1 - p.y) / 2) * h;
      assert.ok(x > 0 && x < w && y > 50 && y < h - 80, `${w}x${h}: ${x.toFixed()},${y.toFixed()}`);
    }
    const s = new THREE.Vector3(round.car.x, 0, round.car.z).project(camera);
    assert.ok(Math.abs(s.x) < 1 && Math.abs(s.y) < 1, `${w}x${h} car`);
  }
});

test('scenery stays light', () => {
  let root, n = 0;
  makeRound({ ...level, build: (ctx) => { root = ctx.scene; return level.build(ctx); } }, 'a');
  const count = (o) => { if (o.userData.wheels) return; if (o.isMesh) n++; o.children.forEach(count); };
  count(root);
  assert.ok(n < 150, `${n} meshes`);
});

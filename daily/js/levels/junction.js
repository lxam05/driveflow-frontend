// Junction: signal, drive up to the line, CHECK, let the car go by, turn along the dots.
// Minor road runs north-south (player heads north), major road east-west along z = 0.
// Ireland drives on the left: the near (south) lane is westbound, so its traffic comes from the RIGHT.
import { makeScenery } from '../engine/scenery.js';
import { HEADING, approach, boxCorners, wrapAngle, distToPath, sideOfPath, centred } from '../engine/math.js';

const HALF = 4.5;          // wide roads: 4.5 m lanes
const LANE = 2.25;         // lane centre
const CORNER = 4;          // kerb radius at the junction mouth
const LINE_Z = 5;          // stop / yield line
const OUT = 4;             // nose past this = pulled out
const NEAR_LINE = 8;       // nose closer than this: time to let go of D
const STOP_ZONE = 9;       // a stop anywhere from OUT to here counts
const APPROACH_SPEED = 2.6;
const FINISH_X = 11;

// straight up the left lane, one big easy curve, straight along the correct lane
function drivingLine(dir, startZ) {
  const s = dir === 'left' ? -1 : 1;
  const R = dir === 'left' ? 5.5 : 8;
  const exitZ = dir === 'left' ? LANE : -LANE;
  const zc = exitZ + R;
  const pts = [[-LANE, startZ]];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * (Math.PI / 2);
    pts.push([-LANE + s * R * (1 - Math.cos(a)), zc - R * Math.sin(a)]);
  }
  pts.push([s * (FINISH_X + 4), exitZ]);
  return pts;
}

export default {
  id: 'junction',
  name: 'Junction',
  brief: [
    'Signal, then drive up and stop at the line.',
    'Press {CHECK}: look left and right. If a car is coming, wait.',
    'Follow the dots and stay on the left.',
  ],
  build({ THREE, kit, scene, rng, round, car, hud }) {
    const C = kit.C;
    const dir = rng.pick(['left', 'right']);
    const signKind = rng.pick(['stop', 'yield']);
    const DIR = dir.toUpperCase();
    const sx = dir === 'left' ? -1 : 1;
    const startZ = rng.range(19.5, 22);
    car.place(-LANE, startZ, HEADING.N);

    // ---------- road ----------
    const sc = makeScenery(kit);
    const seed = Math.floor(rng.range(1, 9000));
    kit.ground(scene);
    kit.slab(scene, { x0: -90, z0: -HALF, x1: 90, z1: HALF }, C.road, 0);
    kit.slab(scene, { x0: -HALF, z0: HALF, x1: HALF, z1: 62 }, C.road, 0);
    kit.roadPatch(scene, { x0: -90, z0: -HALF, x1: 90, z1: HALF }, { seed: 3 });
    kit.roadPatch(scene, { x0: -HALF, z0: HALF, x1: HALF, z1: 62 }, { seed: 5 });
    const PW = 4.5; // north pavement width
    const PS = CORNER; // south and minor-road pavement width
    for (const s of [-1, 1]) {
      const arc = [];
      for (let i = 0; i <= 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
        arc.push([s * (HALF + CORNER - CORNER * Math.cos(a)), HALF + CORNER + CORNER * Math.sin(a)]);
      }
      kit.poly(scene, [[s * HALF, HALF], ...arc], C.road, 0.001);
      kit.poly(scene, [...arc, [s * (HALF + CORNER), HALF + CORNER]], C.path, 0.01);
      kit.kerb(scene, [[s * 70, HALF + 0.09], ...arc.map(([x, z]) => [x + s * 0.06, z + 0.06]), [s * (HALF + 0.09), 62]]);
      // footpaths: main road south side, minor road side
      const [xa, xb] = s < 0 ? [-70, -HALF - CORNER] : [HALF + CORNER, 70];
      kit.pavement(scene, { x0: xa, z0: HALF, x1: xb, z1: HALF + PS });
      const [ya, yb] = s < 0 ? [-HALF - PS, -HALF] : [HALF, HALF + PS];
      kit.pavement(scene, { x0: ya, z0: HALF + CORNER, x1: yb, z1: 62 });
      kit.line(scene, [s * 8.8, HALF - 0.3], [s * 70, HALF - 0.3], { color: C.yellow, double: true, width: 0.08 });
      kit.line(scene, [s * (HALF - 0.3), 12.5], [s * (HALF - 0.3), 62], { color: C.yellow, double: true, width: 0.08 });
    }
    kit.pavement(scene, { x0: -70, z0: -HALF - PW, x1: 70, z1: -HALF });
    kit.kerb(scene, [[-70, -HALF - 0.09], [70, -HALF - 0.09]]);
    kit.line(scene, [-70, -HALF + 0.3], [70, -HALF + 0.3], { color: C.yellow, double: true, width: 0.08 });

    kit.line(scene, [-40, 0], [40, 0], { dash: [2, 3] });
    kit.line(scene, [-90, 0], [-40, 0], { dash: [2, 3] });
    kit.line(scene, [40, 0], [90, 0], { dash: [2, 3] });
    kit.line(scene, [0, LINE_Z], [0, 16]);
    kit.line(scene, [0, 16], [0, 62], { dash: [2, 2.5] });
    if (signKind === 'stop') {
      kit.line(scene, [-HALF, LINE_Z], [0, LINE_Z], { width: 0.3 });
    } else {
      kit.line(scene, [-HALF, LINE_Z], [0, LINE_Z], { width: 0.25, dash: [1, 0.4] });
      const t = [[-3.1, 6.2], [-1.4, 6.2], [-LANE, 8.8]]; // give-way triangle, point towards the driver
      for (let i = 0; i < 3; i++) kit.line(scene, t[i], t[(i + 1) % 3], { width: 0.18 });
    }
    // road paint and street covers
    kit.paint(scene, 'arrow', -LANE, 36, HEADING.N);
    kit.paint(scene, 'arrow', -LANE, 50, HEADING.N);
    kit.paint(scene, 'zebra', -26, 0, 0, { w: 4, l: 8.8 });
    kit.paint(scene, 'manhole', 1.3, 26, 0);
    kit.paint(scene, 'manhole', 14, 1.4, 0);
    kit.paint(scene, 'manhole', -33, -1.2, 0);
    for (const [x, z] of [[-3.9, 23], [3.9, 40], [-18, 3.8], [32, 3.8], [-40, -3.8], [17, -3.8]]) kit.paint(scene, 'drain', x, z, 0);

    // ---------- sign ----------
    const signMesh = kit.sign(scene, -5.6, 6, 0, signKind);
    if (signKind === 'yield') {
      // point-down triangle (the kit draws it point-up)
      for (const m of signMesh.children) if (m.geometry.type === 'CylinderGeometry') m.rotation.z = 0;
    }
    kit.postBox(scene, 5.6, 11);

    // ---------- the town ----------
    const obstacles = [];
    // north side of the main road: a run of shopfronts and a pub, facing the camera
    sc.townRow(scene, { from: [-70, -HALF - PW], to: [12, -HALF - PW], side: 'left', seed: seed + 1, depth: 9 });
    sc.townRow(scene, { from: [32, -HALF - PW], to: [70, -HALF - PW], side: 'left', seed: seed + 2, depth: 9 });
    // car park between them with a billboard behind
    kit.slab(scene, { x0: 12, z0: -22, x1: 32, z1: -HALF - PW }, 0x77736d, 0.004);
    kit.roadPatch(scene, { x0: 12, z0: -22, x1: 32, z1: -HALF - PW }, { seed: 11, wear: false, lift: 0.006, count: 8 });
    kit.line(scene, [12.4, -22], [12.4, -HALF - PW], { width: 0.1, color: C.white });
    const models = ['hatchback', 'saloon', 'estate', 'suv', 'smallCar', 'van', 'pickup'];
    const bayCols = [0xe9e8e3, 0x3f6f9a, 0xa84040, 0x2d2f33, 0xcfc3a5, 0x3f6f52, 0xb9b6ae, 0x6b6f77];
    for (let i = 0; i < 5; i++) {
      const bx = 15 + i * 3.8;
      kit.paint(scene, 'bay', bx, -15.5, 0, { w: 3.2, l: 5.4 });
      if (i === 2) continue; // one free bay
      const face = rng.chance(0.5) ? Math.PI : 0;
      const car = kit.parkedCar(scene, bx + rng.range(-0.2, 0.2), face ? -13 : -18, face, { model: rng.pick(models), color: rng.pick(bayCols), seed: seed + i });
      obstacles.push(car.obstacle);
    }
    sc.hedge(scene, [12, -22.4], [32, -22.4], { height: 1.4, seed });
    sc.billboard(scene, 22, -23.5, 0, { w: 7, height: 2.8, design: seed % 2 });
    sc.bollard(scene, 12.6, -HALF - PW - 0.4, 0); sc.bollard(scene, 31.4, -HALF - PW - 0.4, 0);
    // south of the main road: two-storey houses behind front gardens
    sc.houseRow(scene, { from: [-70, HALF + PS], to: [-HALF - PS, HALF + PS], side: 'right', seed: seed + 3 });
    sc.houseRow(scene, { from: [HALF + PS, HALF + PS], to: [70, HALF + PS], side: 'right', seed: seed + 4 });
    // the minor road: terraces, semis and detached houses
    sc.houseRow(scene, { from: [-HALF - PS, 21], to: [-HALF - PS, 64], side: 'right', seed: seed + 5 });
    sc.houseRow(scene, { from: [HALF + PS, 21], to: [HALF + PS, 64], side: 'left', seed: seed + 6 });
    // hedge and trees close the far ends of the main road and back of the town
    sc.treeLine(scene, [-90, -26], [90, -26], 10, seed + 7, { scale: 1.1 });
    sc.treeLine(scene, [-90, -34], [90, -34], 12, seed + 8, { scale: 1.3 });
    sc.treeLine(scene, [70, -8], [95, -8], 8, seed + 9);
    sc.treeLine(scene, [-70, -8], [-95, -8], 8, seed + 10);
    sc.treeLine(scene, [70, 11], [95, 11], 8, seed + 11);
    sc.treeLine(scene, [-70, 11], [-95, 11], 8, seed + 12);
    sc.treeLine(scene, [-70, 34], [-70, 70], 8, seed + 13);
    sc.treeLine(scene, [70, 34], [70, 70], 8, seed + 14);
    sc.treeLine(scene, [-10, 74], [10, 74], 6, seed + 15);
    sc.treeLine(scene, [-8.4, 10], [-8.4, 21], 8, seed + 16, { scale: 0.7 });

    // street furniture and people
    for (const x of [-60, -44, -12, 8, 38, 54, 66]) sc.lampPost(scene, x, -HALF - 0.6, 0);
    for (const x of [-56, -36, -18, 20, 44, 62]) sc.lampPost(scene, x, HALF + 0.6, Math.PI);
    for (const z of [14, 30, 46, 60]) { sc.lampPost(scene, -HALF - 0.6, z, Math.PI / 2); sc.lampPost(scene, HALF + 0.6, z + 8, -Math.PI / 2); }
    sc.busShelter(scene, -15, -HALF - 3, 0, { len: 3.4 });
    sc.bench(scene, -20, -HALF - 3.6, 0);
    sc.bin(scene, -11.5, -HALF - 1.2); sc.bin(scene, 40, -HALF - 1.2); sc.bin(scene, -30, HALF + 1.2);
    sc.hydrant(scene, 24.5, HALF + 1.2, 0);
    sc.cabinet(scene, -12, HALF + 2.2, Math.PI);
    sc.flowerTubs(scene, 46, -HALF - 1.6, 0, { n: 3, seed });
    sc.flowerTubs(scene, -48, -HALF - 1.6, 0, { n: 2, seed: seed + 1 });
    sc.bollard(scene, -23.5, -HALF - 0.4, 0); sc.bollard(scene, -28.5, -HALF - 0.4, 0);
    const waiting = [[-16.4, -HALF - 3.1, Math.PI], [-14.2, -HALF - 3.4, Math.PI], [-13.6, -HALF - 2.2, 0.4], [-6, -HALF - 2.5, 0.5], [28, -HALF - 2.4, 3.6], [29.4, -HALF - 2.6, 2.4], [48, -HALF - 3, 3.14],
      [-34, HALF + 1.8, 0.2], [-35.1, HALF + 2.0, 0.9], [34, HALF + 2.2, 2.8], [-6.6, 24, 1.4], [7, 15, 4.6], [6.3, 38, 0.3]];
    waiting.forEach(([x, z, h], i) => sc.pedestrian(scene, x, z, h, { seed: seed + i, pose: i % 4 === 3 ? 'bag' : i % 5 === 2 ? 'walk' : 'stand' }));
    sc.skyline(scene, { radius: 220, seed });

    // ---------- guides ----------
    const finishZone = kit.targetZone(scene, sx * (FINISH_X + 1.5), dir === 'left' ? LANE : -LANE, HEADING.E, 3.6, 4, 0x59d98e);

    // ---------- traffic: one or two slow cars ----------
    const speed = rng.range(3.6, 4.2);
    const distance = rng.range(16, 18);
    const second = rng.chance(0.5);
    const colours = [0xb04a3f, 0xe9e8e3, 0xd6b13a, 0x7d5bb0, 0x3f6f9a, 0x3f6f52];
    const MODELS = kit.vehicles.MODELS;
    // d = direction of travel along x; a right turn's second car comes from the other side
    const plan = [{ d: -1, s: -distance }];
    if (second) plan.push(dir === 'right' ? { d: 1, s: -distance - 5 } : { d: -1, s: -distance - 9 });
    const traffic = plan.map(({ d, s }, i) => {
      const model = rng.pick(['hatchback', 'saloon', 'estate', 'suv', 'van', 'smallCar']);
      const spec = MODELS[model];
      const { mesh } = kit.trafficCar(scene, 500, 0, 0, { model, color: rng.pick(colours), seed: seed + i });
      const mid = (spec.wb + spec.fo - spec.ro) / 2; // rear axle to middle of the body
      const hl = (spec.wb + spec.fo + spec.ro) / 2, hw = spec.W / 2;
      const z = d < 0 ? LANE : -LANE;
      const ob = { x: 500, z, h: d < 0 ? HEADING.W : HEADING.E, hw, hl, name: 'a car' };
      return { mesh, d, z, from: s, s, v: speed, max: speed, hl, hw, mid, ob, active: false };
    });

    function place(e, dt) {
      const x = e.d * e.s;
      e.ob.x = e.active ? x : 500;
      e.mesh.visible = e.active;
      kit.syncCar(e.mesh, { x: x - e.d * e.mid, z: e.z, h: e.ob.h, v: e.v, steerAngle: 0 }, dt, { braking: e.v < e.max - 0.5, time: round.elapsed });
    }

    // ---------- state ----------
    // how well the car follows the ideal line: 1 on it, falling to 0 about 2.5 m off
    const quality = (d) => Math.max(0, 1 - Math.max(0, d - 0.5) / 2);
    let lineSum = 0, lineTime = 0;
    const fresh = () => ({ stopFront: null, stopped: false, checked: false, emerged: false, spawned: false, inLane: new Set() });
    let st = fresh();
    let lookedAt = -10;
    for (const e of traffic) place(e, 0);

    const extent = () => {
      const pts = boxCorners(car.box());
      const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z);
      return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
    };
    const front = () => extent().minZ;

    // a car is out of the way once it has gone by, or has stopped to let you out
    const passed = (e) => !e.active || e.s > 6;
    const clear = () => traffic.every((e) => passed(e) || e.v < 0.3);
    const atLine = () => front() < NEAR_LINE || st.stopped;
    const turned = () => Math.abs(wrapAngle(car.h - (dir === 'left' ? HEADING.W : HEADING.E))) < 0.2;

    function moveTraffic(dt, ext) {
      for (const e of traffic) {
        if (!e.active) continue;
        let limit = Infinity;
        // stop for the player if the player is in this car's lane and ahead of it
        if (ext.minZ < e.z + e.hw + 0.2 && ext.maxZ > e.z - e.hw - 0.2) {
          const rear = e.d > 0 ? ext.minX : -ext.maxX;
          if (e.s + e.hl <= rear + 0.01) limit = rear - e.hl - 1;
        }
        for (const o of traffic) {
          if (o !== e && o.active && o.d === e.d && o.s > e.s) limit = Math.min(limit, o.s - o.hl - e.hl - 2);
        }
        const wanted = Math.max(0, Math.min(e.max, (limit - e.s) * 2));
        const next = Math.min(e.s + wanted * dt, limit);
        e.v = Math.max(0, (next - e.s) / dt);
        e.s = next;
        if (e.s > 45) e.active = false;
        place(e, dt);
      }
    }

    // judged once, at the moment the nose first goes into a lane
    function giveWay(ext) {
      for (const [d, inside] of [[-1, ext.minZ < 3.6 && ext.maxZ > 0.5], [1, ext.minZ < -0.3 && ext.maxZ > -4]]) {
        if (!inside || st.inLane.has(d)) continue;
        st.inLane.add(d);
        for (const e of traffic) {
          if (!e.active || e.d !== d || e.v < 0.3) continue;
          const rear = d > 0 ? ext.minX : -ext.maxX;
          const past = e.s - e.hl > (d > 0 ? ext.maxX : -ext.minX);
          if (!past && rear - (e.s + e.hl) < e.max * 2.5) round.fault('give-way', 3, 'You pulled out in front of a car');
        }
      }
    }

    // miles off: put them back at the start, clock still running
    function putBack(message) {
      hud.toast(message);
      car.place(-LANE, startZ, HEADING.N);
      st = fresh();
      for (const e of traffic) {
        Object.assign(e, { active: false, s: e.from, v: e.max });
        place(e, 0);
      }
    }

    function rules() {
      const ext = extent();
      if (!st.emerged && Math.abs(car.v) < 0.15 && ext.minZ >= OUT && ext.minZ <= STOP_ZONE) {
        st.stopped = true;
        st.stopFront ??= ext.minZ;
      }

      if (!st.emerged && ext.minZ < OUT && Math.abs(car.x) < HALF + CORNER) {
        st.emerged = true;
        if (round.indicator !== dir) round.fault('signal', 2, 'No signal');
        if (signKind === 'stop' && !st.stopped) round.fault('stop', 3, 'Did not stop at the STOP sign');
        if (!st.checked) round.fault('check', 2, 'Did not check before pulling out');
        // nose just behind the line is spot on; stopping miles back, or on the line, costs time
        const gap = (st.stopFront ?? ext.minZ + 2.5) - LINE_Z;
        round.rate('line', 'Stopping at the line', 1 - Math.max(0, Math.abs(gap - 0.8) - 0.5) / 3, 3);
      }
      giveWay(ext);

      const body = car.box();
      if (car.x * sx > FINISH_X && Math.abs(car.z) < 6.5) {
        const rightSide = dir === 'left' ? body.z > -0.3 : body.z < 0.3;
        if (!rightSide) round.fault('wrong-side', 3, 'Finished on the wrong side of the road');
        hud.instruction('Well done!');
        const wanted = dir === 'left' ? LANE : -LANE;
        round.rate('line', 'Following the line', lineTime ? lineSum / lineTime : 1, 4);
        round.rate('lane', 'Lane position', 1 - Math.max(0, Math.abs(car.z - wanted) - 0.4) / 1.6, 2);
        round.finish();
      } else if (round.time > 150) {
        round.fault('timeout', 3, 'Ran out of time');
        round.finish();
      } else if (car.x * sx < -14) {
        putBack(`Wrong way. Turn ${DIR} this time.`);
      } else if (Math.abs(car.x) > 24 || car.z < -13 || car.z > startZ + 12) {
        putBack('Off course. Back to the start.');
      }
    }

    function next() {
      if (round.done) return null;
      if (st.emerged) return front() < OUT && !turned() ? ['d', 'wheel'] : 'd';
      if (round.indicator !== dir) return dir;
      if (!atLine()) return 'd';
      if (signKind === 'stop' && !st.stopped) return null;
      if (!st.checked) return 'check';
      return clear() ? 'd' : null;
    }

    function instruct() {
      if (st.emerged) {
        if (car.x * sx < -5) return `Wrong way! Turn ${DIR}.`;
        return turned() ? 'Keep going to the green box.' : `Steer ${dir}, along the dots.`;
      }
      if (round.indicator !== dir) return `Signal ${DIR}: press ${dir === 'left' ? '{SIGL}' : '{SIGR}'}.`;
      if (!atLine()) return signKind === 'stop' ? 'Hold {D}. Stop at the line.' : 'Hold {D} up to the line.';
      if (signKind === 'stop' && !st.stopped) return 'Let go of {D} to stop.';
      if (!st.checked) return signKind === 'stop' ? 'Press {CHECK}: look left and right.' : 'Let go of {D} and press {CHECK}.';
      return clear() ? `All clear. Drive and turn ${DIR}.` : 'Car coming, wait.';
    }

    const path = drivingLine(dir, startZ);
    // the tarmac: the main road, the minor road, and the rounded corners between them (wheels past this hit the kerb)
    const isRoad = (x, z) => {
      if (Math.abs(z) <= HALF) return true;
      if (z < 0) return false;
      if (Math.abs(x) <= HALF) return true;
      const ax = Math.abs(x);
      if (ax <= HALF + CORNER && z <= HALF + CORNER) return Math.hypot(ax - (HALF + CORNER), z - (HALF + CORNER)) >= CORNER;
      return false;
    };
    const api = {
      camera: { mode: 'angled', yaw: HEADING.N + 0.3, pitch: 0.8, dist: 40, ahead: 8 },
      controls: { wheel: true, d: 'D', r: true, hb: false, check: true, indicators: true },
      obstacles: [...traffic.map((e) => e.ob), ...obstacles],
      path,
      next,
      isRoad,
      lookArc: 'front',
      lookDirs: ['left', 'front', 'right'],
      info: { dir, sign: signKind, cars: traffic.length },
      clear,
      // letting go of D brakes firmly, and the approach is kept slow
      drive(dt, input) {
        car.update(dt, input.drive ? input : { ...input, brake: true });
        if (!st.emerged && front() < 13 && car.v > APPROACH_SPEED) car.v = approach(car.v, APPROACH_SPEED, 6 * dt);
      },
      // the camera simply follows the car, so a check never moves it
      focus() {
        return { x: car.x + Math.sin(car.h) * 1.5, z: car.z + Math.cos(car.h) * 1.5 };
      },
      onCheck() {
        if (st.emerged || front() > 14) return;
        lookedAt = round.elapsed;
        st.checked = true;
        const coming = traffic.find((e) => !passed(e));
        hud.toast(coming ? `Checked left and right: car coming from the ${coming.d < 0 ? 'right' : 'left'}. Wait for it.` : 'Checked left and right: clear. Pull out.');
      },
      update(dt) {
        if (round.done) return;
        if (round.started) {
          if (!st.spawned && front() < 11) {
            st.spawned = true;
            for (const e of traffic) e.active = true;
          }
          moveTraffic(dt, extent());
        }
        rules();
        if (round.started && !round.done && Math.abs(car.v) > 0.2) {
          const q = quality(distToPath(path, car.x, car.z));
          lineSum += q * dt;
          lineTime += dt;
          hud.gauge('line', 'Road position', centred(-sideOfPath(path, car.x, car.z), 2.5), [0.4, 0.6]);
        }
        finishZone.scale.x = 1 + Math.sin(round.elapsed * 4) * 0.05;
        if (!round.done) hud.instruction(instruct());
      },
    };
    api.update(0);
    return api;
  },
};

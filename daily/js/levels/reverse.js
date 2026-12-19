// Reverse around the corner: check once, hold R, steer left along the dots, stop in the yellow box.
//
// Geometry: the major road is 0 <= x <= 8, heading north on the left (x = 0 is its left kerb).
// The side road leaves westwards, 0 <= z <= W. The corner is a quarter circle of radius R
// centred on (-R, -R), so the point of turn is at z = -R and the curve ends at x = -R.
import { HEADING, lerp, wrapAngle, boxCorners, centred } from '../engine/math.js';
import { makeScenery } from '../engine/scenery.js';

const MAJOR_W = 8, ROAD_END = 70, SIDE_END = 45, PAVE = 1.8, ARC_STEPS = 16;
const LANE = 1.9; // the dotted path: middle of the car, this far out from the kerb
// finish box: s = metres past the end of the curve, t = metres out from the side road kerb
const BOX = { s0: -0.5, s1: 7, t0: 0.05, t1: 5 };
const STOP_S = 4.6; // fully inside and this far back: the car stops by itself
const MAX_ANGLE = (25 * Math.PI) / 180;
const TIME_LIMIT = 150;

export default {
  id: 'reverse',
  name: 'Corner reverse',
  brief: [
    'Signal left ({SIGL}), then press {CHECK}.',
    'Hold {R}, steer left along the dots. Check again.',
    'Stop in the yellow box, near the kerb but not on it.',
  ],

  build({ THREE, kit, scene, rng, round, car, hud }) {
    // ---- today's layout ----
    const R = rng.range(5.4, 5.85); // about half lock all the way round
    const R2 = rng.range(3.5, 4.5);
    const W = rng.range(8, 9);
    const runUp = rng.range(1.5, 3.5);
    const parkedZ = -R - rng.range(10, 14);
    const parkedColor = rng.pick([kit.C.red, kit.C.green, 0xe8e6e0]);
    const firstDoor = rng.int(0, 3);

    function isRoad(x, z) {
      if (x >= 0) return x <= MAJOR_W;
      if (z >= 0 && z <= W) return true;
      // the two curved corners widen the mouth of the side road
      if (z < 0) return z >= -R && x >= -R && Math.hypot(x + R, z + R) >= R;
      return z <= W + R2 && x >= -R2 && Math.hypot(x + R2, z - W - R2) >= R2;
    }

    car.place(LANE, -R - runUp, HEADING.N);

    // ---- road, pavements and kerbs (all built from the same numbers as isRoad) ----
    const arc = (cx, cz, r, a0, a1) => Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
      const a = lerp(a0, a1, i / ARC_STEPS);
      return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
    });
    // near and far kerb lines, moved `d` metres into the pavement
    const nearEdge = (d) => [[-d, -ROAD_END], ...arc(-R, -R, R - d, 0, Math.PI / 2), [-SIDE_END, -d]];
    const farEdge = (d) => [[-d, ROAD_END], ...arc(-R2, W + R2, R2 - d, 0, -Math.PI / 2), [-SIDE_END, W + d]];
    const eastEdge = (d) => [[MAJOR_W + d, -ROAD_END], [MAJOR_W + d, ROAD_END]];

    // ---- ground, road, pavements and kerbs (all built from the same numbers as isRoad) ----
    const S = makeScenery(kit);
    const { C } = kit;
    const tint = new THREE.Color();
    const shade = (hex, f) => tint.setHex(hex).multiplyScalar(f).getHex();
    const at = (cx, cz, r, a) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r];

    kit.ground(scene);
    kit.poly(scene, [[MAJOR_W, -ROAD_END], [MAJOR_W, ROAD_END], ...farEdge(0), ...nearEdge(0).reverse()], C.road, 0.004);
    kit.roadPatch(scene, { x0: 0, z0: -ROAD_END, x1: MAJOR_W, z1: ROAD_END }, { seed: 11 });
    kit.roadPatch(scene, { x0: -SIDE_END, z0: 0, x1: -R2 - 1, z1: W }, { seed: 5, wear: false });

    // paving slabs: straight runs, plus a ring of slabs round each rounded corner
    kit.pavement(scene, { x0: -PAVE, z0: -ROAD_END, x1: 0, z1: -R });
    kit.pavement(scene, { x0: -SIDE_END, z0: -PAVE, x1: -R, z1: 0 });
    kit.pavement(scene, { x0: -SIDE_END, z0: W, x1: -R2, z1: W + PAVE });
    kit.pavement(scene, { x0: -PAVE, z0: W + R2, x1: 0, z1: ROAD_END });
    kit.pavement(scene, { x0: MAJOR_W, z0: -ROAD_END, x1: MAJOR_W + PAVE, z1: ROAD_END });
    function pavedArc(cx, cz, r0, r1, a0, a1) {
      const nA = 8, polys = [];
      for (let i = 0; i < nA; i++) {
        const u0 = lerp(a0, a1, i / nA), u1 = lerp(a0, a1, (i + 1) / nA);
        polys.push({ p: [at(cx, cz, r0, u0), at(cx, cz, r1, u0), at(cx, cz, r1, u1), at(cx, cz, r0, u1)], c: C.pathJoint, y: 0.01 });
        const g = 0.02, f = 0.965 + 0.07 * ((i * 37) % 7) / 6, mid = (r0 + r1) / 2;
        for (const [ra, rb] of [[r0, mid], [mid, r1]]) {
          const k0 = u0 + g / ((ra + rb) / 2), k1 = u1 - g / ((ra + rb) / 2);
          polys.push({ p: [at(cx, cz, ra + g, k0), at(cx, cz, rb - g, k0), at(cx, cz, rb - g, k1), at(cx, cz, ra + g, k1)], c: shade(C.path, f + (ra === r0 ? 0 : 0.025)), y: 0.014 });
        }
      }
      kit.flat(scene, polys);
    }
    pavedArc(-R, -R, R - PAVE, R, 0, Math.PI / 2);
    pavedArc(-R2, W + R2, R2 - PAVE, R2, -Math.PI / 2, 0);
    for (const edge of [nearEdge, farEdge, eastEdge]) kit.kerb(scene, edge(0.09));

    // markings: centre lines, the give-way line, Irish double yellows where nobody parks
    kit.line(scene, [MAJOR_W / 2, -34], [MAJOR_W / 2, 34], { dash: [2, 2.5] });
    kit.line(scene, [-R - 8.5, W / 2 + 0.2], [-R - 40, W / 2 + 0.2], { dash: [1.5, 2.5] });
    kit.line(scene, [-0.25, 0.2], [-0.25, W / 2], { dash: [0.6, 0.35], width: 0.16 }); // yield line
    kit.line(scene, [0.3, -ROAD_END], [0.3, -R - 12], { color: C.yellow, double: true, width: 0.08 });
    kit.line(scene, [0.3, W + R2 + 4], [0.3, ROAD_END], { color: C.yellow, double: true, width: 0.08 });
    for (const [kind, x, z, h] of [
      ['manhole', 5.8, -14, 0], ['manhole', 5.6, 22, 0], ['manhole', -R - 31, W - 2.3, 0], ['manhole', 3.2, -44, 0],
      ['drain', 7.65, -22, 0], ['drain', 7.65, 31, 0], ['drain', 0.45, -40, 0], ['drain', -R - 21, 0.35, 0], ['drain', -R - 25, W - 0.35, 0],
      ['arrow', 6, 40, HEADING.S], ['arrow', 2.1, -52, HEADING.N], ['arrow', 6, -50, HEADING.S],
    ]) kit.paint(scene, kind, x, z, h, kind === 'arrow' ? { color: C.white } : {});

    // ---- the street: houses with gardens on every side, trees behind them ----
    S.houseRow(scene, { from: [-R - 0.5, -PAVE], to: [-52, -PAVE], side: 'right', seed: 21 + firstDoor, garden: 3.4 });
    S.houseRow(scene, { from: [-PAVE, -52], to: [-PAVE, -17.5], side: 'right', seed: 33 + firstDoor, garden: 3.4 });
    S.houseRow(scene, { from: [-15, W + PAVE], to: [-52, W + PAVE], side: 'left', seed: 45 + firstDoor, garden: 3.4 });
    S.houseRow(scene, { from: [-PAVE, W + R2 + 2.5], to: [-PAVE, 52], side: 'right', seed: 57 + firstDoor, garden: 3.4 });
    S.houseRow(scene, { from: [MAJOR_W + PAVE, -52], to: [MAJOR_W + PAVE, 52], side: 'left', seed: 69 + firstDoor, garden: 3.4 });

    // the little green inside the corner and the one across the road
    for (let i = 0; i < 5; i++) {
      const a0 = (i / 5) * (Math.PI / 2), a1 = ((i + 1) / 5) * (Math.PI / 2), rh = R - PAVE - 0.7;
      S.hedge(scene, at(-R, -R, rh, a0), at(-R, -R, rh, a1), { seed: 70 + i });
    }
    S.hedge(scene, [-2.5, -R], [-2.5, -17.2], { seed: 81 });
    S.tree(scene, -4.2, -R - 4.5, 0, { kind: 'round', s: 1.05, seed: 3 });
    S.tree(scene, -4.4, -13.5, 0, { kind: 'ornamental', s: 1, seed: 4 });
    S.tree(scene, -R - 0.6, -R - 0.4, 0, { kind: 'ornamental', s: 0.85, seed: 8 });
    S.bench(scene, -R + 1.7, -R + 1.7, Math.PI * 0.25 + Math.PI, { len: 1.6 });
    for (let i = 0; i < 3; i++) {
      const rh = R2 - PAVE - 0.35;
      S.hedge(scene, at(-R2, W + R2, rh, -(i / 3) * (Math.PI / 2)), at(-R2, W + R2, rh, -((i + 1) / 3) * (Math.PI / 2)), { seed: 90 + i });
    }
    S.hedge(scene, [-2.5, W + R2], [-2.5, W + R2 + 1.5], { seed: 94 });
    S.hedge(scene, [-R2 - 0.5, W + PAVE + 0.7], [-14.5, W + PAVE + 0.7], { seed: 95 });
    S.tree(scene, -8.5, W + 5.2, 0, { kind: 'round', s: 1.05, seed: 6 });
    S.tree(scene, -4.8, W + 7.3, 0, { kind: 'ornamental', s: 0.9, seed: 7 });
    S.bench(scene, -11, W + 3.6, HEADING.N, { len: 1.7 });

    // street trees on the pavements and a second line of trees behind the gardens
    S.treeLine(scene, [9.35, -52], [9.35, 52], 15, 5);
    S.treeLine(scene, [-R - 14, -1.35], [-56, -1.35], 13, 6);
    S.treeLine(scene, [-18, W + PAVE - 0.45], [-56, W + PAVE - 0.45], 13, 9);
    S.treeLine(scene, [27, -52], [27, 52], 10, 12, { scale: 1.3 });
    S.treeLine(scene, [-20, -54], [-20, -26], 9, 14, { scale: 1.3 });
    S.treeLine(scene, [-56, -21], [-24, -21], 9, 15, { scale: 1.3 });
    S.treeLine(scene, [-56, W + 20], [-20, W + 20], 9, 16, { scale: 1.3 });
    S.treeLine(scene, [-20, 27], [-20, 54], 9, 17, { scale: 1.3 });

    // lamp posts, bins, post box, signs, people
    for (const z of [-34.7, -17.3, 0, 17.3, 34.7]) S.lampPost(scene, 9.3, z, HEADING.W);
    for (const z of [-34, -20, 26, 44]) S.lampPost(scene, -1.3, z, HEADING.E);
    for (const x of [-R - 18, -R - 36]) S.lampPost(scene, x, -1.4, HEADING.S);
    for (const x of [-31, -45]) S.lampPost(scene, x, W + 1.4, HEADING.N);
    S.bin(scene, 9.55, -12);
    S.bin(scene, 9.5, 19);
    S.bin(scene, -R - 9.5, -1.55);
    S.bin(scene, -16.5, W + 1.5);
    S.postBox(scene, -1.0, -R - 3.2, HEADING.E);
    S.cabinet(scene, 9.5, 28, HEADING.W);
    for (const z of [-30, 6]) S.bollard(scene, 9.45, z);
    kit.sign(scene, -R - 0.7, -0.9, HEADING.W, 'yield');
    kit.sign(scene, 8.7, 36, HEADING.S, 'speed');
    S.pedestrian(scene, 9.0, -18, HEADING.N, { pose: 'walk', seed: 3 });
    S.pedestrian(scene, 9.3, 14, HEADING.S, { pose: 'bag', seed: 8 });
    S.pedestrian(scene, 9.4, 15.2, HEADING.S, { pose: 'stand', seed: 11 });
    S.pedestrian(scene, -R - 13, -0.9, HEADING.W, { pose: 'walk', seed: 14 });
    S.pedestrian(scene, -26, W + 0.9, HEADING.E, { pose: 'bag', seed: 5 });
    S.pedestrian(scene, -0.9, -26, HEADING.N, { pose: 'stand', seed: 20 });
    S.pedestrian(scene, -0.9, 34, HEADING.S, { pose: 'walk', seed: 23 });

    // parked cars: (x, z) is the middle of the car
    const MODELS = kit.vehicles.MODELS;
    const park = (x, z, h, model, o = {}) => {
      const m = MODELS[model], mid = (m.wb + m.fo - m.ro) / 2;
      return kit.parkedCar(scene, x - Math.sin(h) * mid, z - Math.cos(h) * mid, h, { model, ...o });
    };
    const parkedModel = rng.pick(['hatchback', 'saloon', 'estate', 'suv']);
    const obstacles = [park(MAJOR_W - 1.1, parkedZ, HEADING.S, parkedModel, { color: parkedColor }).obstacle];
    // none of these is an obstacle: they sit well clear of the route and the box
    const parkRow = [
      [6.9, -40, HEADING.S, 'van', 1], [6.9, -31, HEADING.S, 'suv', 2], [6.95, 9, HEADING.S, 'saloon', 3], [6.9, 15, HEADING.S, 'smallCar', 4],
      [6.9, 28, HEADING.S, 'estate', 5], [6.95, 44, HEADING.S, 'pickup', 6],
      [1.15, 24, HEADING.N, 'hatchback', 7], [1.15, 36, HEADING.N, 'suv', 8], [1.15, 47, HEADING.N, 'smallCar', 9],
      [-R - 18.5, 1.0, HEADING.E, 'saloon', 10], [-R - 27, 1.0, HEADING.E, 'hatchback', 11], [-R - 38, 1.0, HEADING.E, 'van', 12],
      [-R - 7.5, W - 0.95, HEADING.W, 'estate', 13], [-R - 15, W - 0.95, HEADING.W, 'smallCar', 14], [-R - 22.5, W - 0.95, HEADING.W, 'hatchback', 15], [-R - 36, W - 0.95, HEADING.W, 'suv', 16],
    ];
    for (const [x, z, h, model, seed] of parkRow) park(x, z, h, model, { seed: seed * 17 + firstDoor });

    S.skyline(scene, { radius: 220, seed: 4 });

    // ---- finish box and the dotted path into it ----
    const boxMid = { x: -R - (BOX.s0 + BOX.s1) / 2, z: (BOX.t0 + BOX.t1) / 2 };
    kit.targetZone(scene, boxMid.x, boxMid.z, HEADING.E, BOX.t1 - BOX.t0, BOX.s1 - BOX.s0);
    {
      // stronger box over the new road paint: brighter fill, dark outline under a thick yellow border
      const x0 = -R - BOX.s1, x1 = -R - BOX.s0, z0 = BOX.t0, z1 = BOX.t1;
      kit.slab(scene, { x0, z0, x1, z1 }, 0xffd93d, 0.032, { transparent: true, opacity: 0.34, depthWrite: false });
      const bar = (cx, cz, w, d, c, y) => ({ p: [[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]], c, y });
      const edge = (w, c, y) => [
        bar((x0 + x1) / 2, z0, x1 - x0 + w, w, c, y), bar((x0 + x1) / 2, z1, x1 - x0 + w, w, c, y),
        bar(x0, (z0 + z1) / 2, w, z1 - z0 + w, c, y), bar(x1, (z0 + z1) / 2, w, z1 - z0 + w, c, y),
      ];
      kit.flat(scene, [...edge(0.5, 0x2b2d31, 0.036), ...edge(0.26, C.yellow, 0.048)]);
    }
    const path = [
      [LANE, -R - runUp],
      ...arc(-R, -R, R + LANE, 0, Math.PI / 2),
      [-R - STOP_S, LANE],
    ];

    const inBox = () => boxCorners(car.box()).every(({ x, z }) => {
      const s = -R - x;
      return s >= BOX.s0 && s <= BOX.s1 && z >= BOX.t0 && z <= BOX.t1;
    });

    // ---- what to do now ----
    // signed metres off the dotted line: negative = nearer the kerb, positive = wider. The dots run up the road
    // (z < -R), round the quarter circle, then straight along the side road (x < -R).
    const offLine = () => {
      if (car.z < -R) return car.x - LANE;
      if (car.x < -R) return car.z - LANE;
      return Math.hypot(car.x + R, car.z + R) - R - LANE;
    };
    let moved = false, checksAtStart = 0, off = 0, offTime = 0;
    function advice() {
      const turned = wrapAngle(HEADING.N - car.h); // 0 at the start, 90 degrees when round
      const s = -R - car.x;
      if (!moved && round.indicator !== 'left') return ['Signal left: press {SIGL}', 'left'];
      if (!round.checks && !moved) return ['Press {CHECK} before you move', 'check'];
      if (turned < 0.5 && car.z > 1.5) return ['Missed the turn: drive forward', 'd'];
      if (s > STOP_S + 0.5) return ['Too far: drive forward into the box', ['d', 'wheel']];
      if (s > 2.5 && Math.abs(wrapAngle(car.h - HEADING.E)) > MAX_ANGLE && Math.abs(car.v) < 0.1) {
        return ['Crooked: drive forward and try again', ['d', 'wheel']];
      }
      if (turned > 1.2) {
        const side = car.z > BOX.t1 - 1 ? 'Too wide: steer left into the box' : car.z < 1 ? 'Near the kerb: steer right a little' : null;
        return [side ?? 'Straighten up and reverse into the box', ['r', 'wheel']];
      }
      if (car.z < -R - 0.6 && turned < 0.2) return ['Hold {R} and follow the dots', 'r'];
      // how far out from the corner the middle of the axle is, compared with the dots
      const out = Math.hypot(car.x + R, car.z + R) - R - LANE;
      if (turned > 0.25 && out < -0.5) return ['Close to the kerb: steer a bit less', ['r', 'wheel']];
      if (turned > 0.1 && out > 0.7) return ['Going wide: steer more left', ['r', 'wheel']];
      return ['Hold {R} and steer left along the dots', ['r', 'wheel']];
    }

    function update(dt = 0) {
      if (round.done) return; // everything below happens once, or only while driving

      const speed = Math.abs(car.v);
      if (!moved && speed > 0.1) {
        moved = true;
        checksAtStart = round.checks ?? 0;
        if (round.indicator !== 'left') round.fault('signal', 2, 'Moved off without signalling');
        if (!round.checks) round.fault('observe', 2, 'You moved off without checking');
      }
      // how far from the ideal line round the corner (the dots), averaged while reversing
      if (moved && car.v < -0.1) {
        // 1 on the ideal line round the corner, falling to 0 about 1.5 m away (too close to the kerb or too wide)
        const q = Math.max(0, 1 - Math.max(0, Math.abs(offLine()) - 0.3) / 1.2);
        off += q * dt;
        offTime += dt;
      }

      const straight = Math.abs(wrapAngle(car.h - HEADING.E)) <= MAX_ANGLE;
      if (straight && (speed < 0.35 || -R - car.x >= STOP_S) && inBox()) {
        hud.instruction('Parked. Nicely done!');
        const gap = Math.min(...boxCorners(car.box()).map((p) => p.z)); // between the car and the kerb
        const crooked = Math.abs(wrapAngle(car.h - HEADING.E)) / MAX_ANGLE;
        const looks = (round.checks ?? 0) - checksAtStart;
        round.rate('kerb', 'Staying near the corner', offTime ? off / offTime : 1, 4);
        round.rate('park', 'Parking position', 1 - Math.max(0, Math.abs(gap - 0.5) - 0.3) / 1.6 - crooked * 0.3, 3);
        round.rate('observe', 'Observation', looks >= 2 ? 1 : looks === 1 ? 0.7 : 0.2, 2);
        round.finish(); // also puts the brake on
        return;
      }
      // centred bar: left = hugging the kerb, right = swinging wide (before the corner: left/right of the approach line)
      const side = offLine();
      hud.gauge('corner', 'Corner position', centred(side, 1.5), [0.4, 0.6]);
      if (round.time > TIME_LIMIT) {
        round.fault('timeout', 3, 'Out of time');
        round.finish();
        return;
      }
      hud.instruction(advice()[0]);
    }

    hud.instruction(advice()[0]);
    hud.gauge('corner', 'Corner position', 0.5, [0.4, 0.6]);

    return {
      // looking north: the car reverses down the screen and steering left takes it screen-left
      camera: { mode: 'angled', yaw: HEADING.N, pitch: 0.92, dist: 38, ahead: 0 },
      focus: () => ({ x: -4.5, z: 2.2 - R }), // still camera with the whole manoeuvre in view
      controls: { wheel: true, d: 'D', r: true, hb: false, check: true, indicators: 'left' },
      next: () => (round.done ? null : advice()[1]),
      path,
      obstacles,
      isRoad,
      update,
      // read-only details for tests
      geo: { R, R2, W, runUp, LANE, BOX, STOP_S, nearEdge, farEdge, boxMid },
    };
  },
};

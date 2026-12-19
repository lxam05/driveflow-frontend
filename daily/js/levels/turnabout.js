// Turnabout: a three-point turn on a wide estate road, then stop on the left facing back.
// The road runs north-south (along z), centred on x = 0. Start: west side facing north. Finish: east side facing south.
// Each leg is planned from wherever the car really is, so short or long stops just change the next leg.
import { HEADING, wrapAngle, clamp, approach, offset, boxCorners, sideOfPath, centred } from '../engine/math.js';
import { Car, SPEC } from '../engine/car.js';
import { makeScenery } from '../engine/scenery.js';

const scenerys = new WeakMap();
const sceneryOf = (kit) => { if (!scenerys.has(kit)) scenerys.set(kit, makeScenery(kit)); return scenerys.get(kit); };

const MAX_FWD = 1.8, MAX_REV = 1.1; // slower than usual: easy to stop on a marker
const STEP_LEN = 0.15;              // spacing of planned path points
const ZMAX = 31.2;                  // the road-works barriers are at z = +-32: never plan past them
const FACING = 0.52;                // 30 degrees either way counts as facing back

// angle still to turn going round `spin` (1 clockwise, -1 anticlockwise) until facing south
const toGo = (h, spin) => { const e = spin * wrapAngle(h); return e < -1.6 ? e + 2 * Math.PI : e; };

export default {
  id: 'turnabout',
  name: 'Turnabout',
  brief: [
    'Signal right ({SIGR}), then turn the car round and stop on the left.',
    'Follow the dots. Stop at each red marker.',
    'Press {CHECK} (a full look round) every time you change direction.',
  ],
  build({ THREE, kit, scene, rng, round, car, hud }) {
    const { C } = kit;
    const width = rng.range(9, 10), half = width / 2;
    const wallX = half + 2;
    const lane = half / 2;
    const obstacles = [];

    car.place(-(half - 1.6), 0, HEADING.N);

    // ---- road ----
    const Z = 60; // the street (and its scenery) runs this far each way
    const S = sceneryOf(kit);
    const seed = () => Math.floor(rng.range(1, 1e6));
    kit.ground(scene);
    kit.slab(scene, { x0: -half, z0: -Z, x1: half, z1: Z }, C.road, 0);
    kit.roadPatch(scene, { x0: -half, z0: -Z, x1: half, z1: Z }, { seed: seed(), count: 40 });
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-wallX, -half - 0.18] : [half + 0.18, wallX];
      kit.pavement(scene, { x0: a, z0: -Z, x1: b, z1: Z }, { kerb: s < 0 ? 'x1' : 'x0' });
      kit.box(scene, 0.3, 0.75, 2 * Z, 0xdcd5c4, s * wallX, 0, 0, { cast: false });
      kit.box(scene, 0.4, 0.08, 2 * Z, 0xb9b4a9, s * wallX, 0.75, 0, { cast: false });
      obstacles.push({ x: s * wallX, z: 0, h: 0, hw: 0.15, hl: Z, name: 'a garden wall' });
    }
    for (const z of [-32, 32]) { // road works close both ends
      kit.box(scene, width - 0.4, 0.25, 0.15, C.red, 0, 0.55, z);
      for (const x of [-half + 0.6, 0, half - 0.6]) kit.cone(scene, x, z + (z < 0 ? 0.5 : -0.5));
      obstacles.push({ x: 0, z, h: 0, hw: half, hl: 0.15, name: 'the road-works barrier' });
    }

    // ---- road paint: yellow kerb lines, white bays where cars park, a broken centre line ----
    // kerb side of each bay run: [from, to] in z. Yellow everywhere else.
    const bays = { [-1]: [[-57, -35], [36, 44]], 1: [[-58, -37], [37, 45]] };
    for (const s of [-1, 1]) {
      let z0 = -Z;
      for (const [a, b] of [...bays[s], [Z, Z]]) {
        kit.line(scene, [s * (half - 0.3), z0], [s * (half - 0.3), a], { color: C.yellow, double: true, width: 0.08, gap: 0.09 });
        z0 = b;
      }
    }
    for (const [a, b] of [[-Z, -16], [16, Z]]) kit.line(scene, [0, a], [0, b], { dash: [2, 3], width: 0.1 });
    kit.paint(scene, 'manhole', 1.4, -9, 0);
    kit.paint(scene, 'manhole', -1.9, 13, 0);
    kit.paint(scene, 'drain', half - 0.55, 9, 0);
    kit.paint(scene, 'drain', -half + 0.55, -12, 0);

    // ---- both sides of the street: houses, gardens, trees, lamps, bins, people ----
    for (const s of [-1, 1]) {
      const x = s * (wallX + 0.2);
      S.houseRow(scene, { from: [x, -Z + 6], to: [x, Z - 2], side: s < 0 ? 'right' : 'left', seed: seed(), garden: 3.2 });
      S.treeLine(scene, [s * (wallX + 1.5), -Z + 4], [s * (wallX + 1.5), Z], 15, seed(), { kinds: ['ornamental', 'round'], scale: 0.75 });
      S.treeLine(scene, [s * (wallX + 17), -Z - 6], [s * (wallX + 17), Z + 6], 9, seed(), { kinds: ['round', 'round', 'poplar'], scale: 1.35 });
      for (let z = -Z + 8; z < Z - 4; z += 16) {
        const zz = z + (s < 0 ? 0 : 8);
        S.lampPost(scene, s * (wallX + 0.5), zz, s < 0 ? Math.PI / 2 : -Math.PI / 2, { height: 6.8, arm: 2.3 });
      }
    }
    const furniture = (make, x, z, h, hw, name) => {
      make(scene, x, z, h);
      obstacles.push({ x, z, h: 0, hw, hl: hw, name });
    };
    furniture(S.bin, -(wallX - 0.45), -21, 0, 0.3, 'a bin');
    furniture(S.bin, wallX - 0.45, 12, 0, 0.3, 'a bin');
    furniture(S.bin, wallX - 0.45, 13, 0, 0.3, 'a bin');
    furniture(S.postBox, (rng.chance(0.5) ? 1 : -1) * (wallX - 0.45), rng.range(15, 22) * (rng.chance(0.5) ? 1 : -1), 0, 0.3, 'a post box');
    S.hydrant(scene, -(wallX - 0.3), 9, 0);

    // people on the pavements, and a dog walker
    const px = half + 0.95;
    S.pedestrian(scene, -px, -4, Math.PI / 2, { seed: 3 });
    S.pedestrian(scene, -px, -3.2, Math.PI / 2, { seed: 8 });
    S.pedestrian(scene, px, 17, -Math.PI / 2, { seed: 14 });
    S.pedestrian(scene, px, -26, HEADING.S, { pose: 'bag', seed: 21 });
    S.pedestrian(scene, -px, -13, HEADING.N, { pose: 'walk', seed: 5 });
    dog(-px + 0.55, -14.6, HEADING.N);
    kit.box(scene, 0.02, 0.02, 1.0, 0x8a2f2f, -px + 0.3, 0.55, -13.7).rotation.y = -0.35;

    // parked cars: well clear of the turn, out at the ends of the street
    const parked = (side, z, model, color) => {
      const spec = kit.vehicles.MODELS[model], h = side < 0 ? HEADING.N : HEADING.S;
      const mid = offset(side * (half - 1.15), z, h, 0), axle = offset(mid.x, mid.z, h, -(((spec.ro + spec.wb + spec.fo) / 2) - spec.ro));
      obstacles.push(kit.parkedCar(scene, axle.x, axle.z, h, { model, color, seed: seed() }).obstacle);
    };
    // (beyond the road-works barriers: the car can never reach them)
    const lots = [[-1, -37.5, 'estate'], [-1, -43, 'suv'], [-1, -48.5, 'hatchback'], [-1, -54, 'saloon'], [-1, 39, 'saloon'],
      [1, -39.5, 'van'], [1, -45.5, 'smallCar'], [1, -51, 'pickup'], [1, 40, 'pickup']];
    for (const [side, z, model] of lots) { parked(side, z, model); kit.paint(scene, 'bay', side * (half - 1.15), z, 0, { w: 2.1, l: 5.0 }); }

    // street end and skyline
    S.billboard(scene, 0, -Z + 0.5, 0, { w: 8, height: 3.2, design: Math.floor(rng.range(0, 4)), seed: seed() });
    S.skyline(scene, { radius: 190, seed: seed() });

    function dog(x, z, h) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = h;
      const fur = 0xb98a54, dark = 0x6b4a2d;
      kit.box(g, 0.2, 0.22, 0.5, fur, 0, 0.2, 0);
      kit.box(g, 0.16, 0.18, 0.18, fur, 0, 0.36, 0.3);
      kit.box(g, 0.09, 0.08, 0.1, dark, 0, 0.36, 0.42);
      for (const sx of [-1, 1]) {
        kit.box(g, 0.04, 0.1, 0.06, dark, sx * 0.09, 0.4, 0.26);
        for (const lz of [-0.18, 0.18]) kit.box(g, 0.055, 0.2, 0.055, dark, sx * 0.07, 0, lz);
      }
      kit.box(g, 0.05, 0.05, 0.22, fur, 0, 0.36, -0.3).rotation.x = 0.7;
      kit.bake(g);
      scene.add(g);
    }

    // ---- finish space (always on screen) and the red stop marker ----
    // a small bay: a good turn ends with the car almost filling it
    const BAY = { x: lane, z: 3.3, w: 3.2, l: 7.2 };
    kit.targetZone(scene, BAY.x, BAY.z, 0, BAY.w, BAY.l, C.green);
    const marker = kit.targetZone(scene, 0, 0, 0, SPEC.width, car.length, C.red);
    marker.position.y = 0.02;

    // ---- planning a leg ----
    let reversed = false;
    const copy = () => new Car(car.x, car.z, car.h);
    const advance = (c, gear, steer) => { Object.assign(c, { wheel: steer, v: gear * STEP_LEN }); c.move(1); };
    const pose = (c) => ({ x: c.x, z: c.z, h: c.h });

    // steering for the last leg: full right until nearly round, then ease over to the left side
    const finishSteer = (c) => {
      const e = wrapAngle(c.h);
      return e > 0.5 ? 1 : clamp((e - clamp((lane - c.x) * 0.5, -0.5, 0.5)) * 2.5, -1, 1);
    };

    // straightening up while reversing: the same idea, with both signs flipped
    const reverseSteer = (c) => {
      const e = wrapAngle(c.h);
      return clamp(-(e + clamp((BAY.x - c.x) * 0.5, -0.5, 0.5)) * 2.5, -1, 1);
    };

    // one step of a planned move, refusing (false) if the body would run further into a garden wall
    function advanceClear(c, gear, steer) {
      const before = boxCorners(c.box());
      advance(c, gear, steer);
      return !boxCorners(c.box()).some((p, i) => (Math.abs(p.x) > wallX - 0.2 && Math.abs(p.x) > Math.abs(before[i].x) + 1e-4)
        || (Math.abs(p.z) > ZMAX && Math.abs(p.z) > Math.abs(before[i].z) + 1e-4));
    }

    // drive forward from here into the finish space; null if that would meet a kerb
    // `partial`: if there is no room to finish in one go, go as far as is safe (a shuffle across the road)
    function planFinish(partial = false) {
      const c = copy(), poses = [pose(c)];
      for (let n = 0; n < 100; n++) {
        advance(c, 1, finishSteer(c));
        if (Object.values(c.wheels()).some((p) => Math.abs(p.x) > half - 0.2) || boxCorners(c.box()).some((p) => Math.abs(p.z) > ZMAX)) {
          if (!partial) return null;
          const safe = poses.slice(0, Math.max(0, poses.length - 6)); // stop a little short of the kerb or barrier
          return safe.length >= 5 ? { gear: 1, final: false, follow: true, poses: safe } : null;
        }
        poses.push(pose(c));
        if (n >= 6 && c.box().x > lane - 0.4 && Math.abs(wrapAngle(c.h)) < 0.15 && c.box().z > BAY.z - 0.7) break;
      }
      return c.box().x > 0.5 && Math.abs(wrapAngle(c.h)) < 0.35 ? { gear: 1, final: true, poses } : null;
    }

    // a full-lock leg (normally right going forward, left in reverse), stopping well short of the kerb
    function planArc(gear) {
      const c = copy(), poses = [pose(c)];
      // still facing the way we started: turn across the road from whichever side we are on
      const facing = wrapAngle(c.h);
      const spin = Math.abs(facing) > 2.6 ? (c.x <= 0 ? 1 : -1) : Math.sign(facing) || 1;
      const steer = gear * spin;
      const e = toGo(c.h, spin), first = gear > 0 ? 1.4 : 0.87;
      const goal = e > first ? first : 0;
      for (let n = 0; n < 60 && toGo(c.h, spin) > goal; n++) {
        const before = Object.values(c.wheels());
        if (!advanceClear(c, gear, steer)) break;
        const tooClose = Object.values(c.wheels()).some((p, i) => Math.abs(p.x) > half - 0.45 && Math.abs(p.x) > Math.abs(before[i].x) + 1e-4);
        if (tooClose) break;
        poses.push(pose(c));
      }
      return { gear, final: false, poses, steer };
    }

    // jammed against a kerb or up on the path: the short move that gets the tyres back towards the middle
    function planEscape(gears) {
      let best, score = Infinity;
      for (const gear of gears) {
        for (const steer of [-1, 0, 1]) {
          const c = copy(), poses = [pose(c)];
          for (let n = 0; n < 10 && advanceClear(c, gear, steer); n++) poses.push(pose(c));
          if (poses.length < 5) continue;
          const out = Object.values(c.wheels()).reduce((sum, p) => sum + Math.abs(p.x), 0);
          if (out < score) { score = out; best = { gear, final: false, poses, steer }; }
        }
      }
      return best ?? planArc(gears[0]);
    }

    // facing back in the right lane but not in the bay: a short straight shuffle to its middle
    function planAdjust() {
      if (Math.abs(wrapAngle(car.h)) > 0.5 || car.box().x < 0.2) return null;
      const crooked = Math.abs(wrapAngle(car.h)) > 0.1 || Math.abs(car.box().x - BAY.x) > 0.35;
      // crooked or off to one side: drive forward and straighten up first
      if (crooked) {
        const c = copy(), poses = [pose(c)];
        for (let n = 0; n < 80; n++) {
          advance(c, 1, finishSteer(c));
          if (boxCorners(c.box()).some((p) => Math.abs(p.z) > ZMAX) || Object.values(c.wheels()).some((p) => Math.abs(p.x) > half - 0.2)) break;
          poses.push(pose(c));
          if (n >= 4 && Math.abs(wrapAngle(c.h)) < 0.08 && Math.abs(c.box().x - BAY.x) < 0.3) break;
        }
        if (poses.length >= 5) return { gear: 1, final: true, poses };
      }
      const dz = BAY.z - car.box().z, gear = dz >= 0 ? 1 : -1;
      const c = copy(), poses = [pose(c)];
      for (let n = 0; n < 60 && (n < 5 || n * STEP_LEN < Math.abs(dz)); n++) {
        if (!advanceClear(c, gear, gear > 0 ? finishSteer(c) : reverseSteer(c))) break;
        poses.push(pose(c));
      }
      return poses.length >= 5 ? { gear, final: true, poses } : null;
    }

    function plan(gear) {
      if (moved && !inBay()) { const adjust = planAdjust(); if (adjust) return adjust; }
      if (gear > 0 && (reversed || Math.abs(wrapAngle(car.h)) < 0.6)) {
        const finish = planFinish() ?? planFinish(true);
        if (finish) return finish;
      }
      return planArc(gear);
    }

    let leg, path, travelled;
    function setLeg(next) {
      leg = next;
      travelled = 0;
      // the dots follow whichever end of the car is leading
      const lead = leg.gear > 0 ? SPEC.wheelbase + SPEC.front : -SPEC.rear;
      path = leg.poses.map((p) => { const q = offset(p.x, p.z, p.h, lead); return [q.x, q.z]; });
      const end = new Car(leg.poses.at(-1).x, leg.poses.at(-1).z, leg.poses.at(-1).h).box();
      marker.position.x = end.x;
      marker.position.z = end.z;
      marker.rotation.y = end.h;
      marker.visible = !leg.final;
    }

    function replan(gear) {
      let next = plan(gear);
      if (next.poses.length < 5) { // no room that way: go the other way
        next = plan(-gear);
        if (next.poses.length < 5) next = planEscape([1, -1]);
      }
      setLeg(next);
    }

    // metres of the current leg still ahead of the car
    function remaining() {
      let best = 0, bestD = Infinity;
      leg.poses.forEach((p, i) => {
        const d = Math.hypot(p.x - car.x, p.z - car.z);
        if (d < bestD) { bestD = d; best = i; }
      });
      return (leg.poses.length - 1 - best) * STEP_LEN;
    }

    // ---- rules ----
    let moved = false, lastDir = 0, checkedStop = false, wasMoving = false, movements = 0, settled = 0, turns = 0, turnsChecked = 0, replanAt = -9;
    const stopErrors = [];
    let lineSum = 0, lineTime = 0;

    const stopped = () => Math.abs(car.v) < 0.05 && round.input.drive === 0;
    const inBay = () => boxCorners(car.box()).every((p) => Math.abs(p.x - BAY.x) <= BAY.w / 2 && Math.abs(p.z - BAY.z) <= BAY.l / 2);
    const inSpace = () => Math.abs(wrapAngle(car.h)) <= FACING && inBay()
      && Object.values(car.wheels()).every((p) => isRoad(p.x));
    // a full look round before the first move and before every change of direction
    const needsCheck = () => (!moved ? round.looks.length === 0 : leg.gear !== lastDir && !checkedStop);
    const wantedSteer = () => (leg.final && leg.gear < 0 ? reverseSteer(car) : leg.final || leg.follow ? finishSteer(car) : leg.steer);

    function next() {
      if (round.done || inSpace()) return null; // you're in: nothing to press
      const pedal = leg.gear > 0 ? 'd' : 'r';
      if (Math.abs(car.v) < 0.1) {
        if (!moved && round.indicator !== 'right') return 'right';
        if (needsCheck()) return 'check';
        return Math.abs(round.input.wheel - wantedSteer()) > (leg.final ? 0.6 : 0.3) ? 'wheel' : pedal;
      }
      if (remaining() < 0.35) return null; // let go
      return Math.abs(round.input.wheel - wantedSteer()) > (leg.final ? 0.6 : 0.4) ? ['wheel', pedal] : pedal;
    }

    function instruct() {
      if (round.done) return 'Turnabout done.';
      if (inSpace()) return stopped() ? 'Perfect. Hold it there.' : 'You are in. Let go to stop.';
      const still = Math.abs(car.v) < 0.1, what = next();
      if (what === 'right') return 'Signal right: press {SIGR}.';
      if (what === 'check') return `Press {CHECK} and look all round before you ${!moved ? 'move off' : leg.gear < 0 ? 'reverse' : 'drive forward'}.`;
      if (!still && what === null) return 'Let go to stop.';
      const side = wantedSteer() > 0 ? 'right' : 'left';
      if ([what].flat().includes('wheel')) {
        if (leg.final) return still ? `Steer ${side}, then hold ${leg.gear > 0 ? '{D}' : '{R}'}.` : `Steer ${side}.`;
        return wantedSteer() ? `Turn the wheel full ${side}.` : 'Straighten the wheel.';
      }
      const pedal = leg.gear > 0 ? '{D}' : '{R}';
      return leg.final ? `Hold ${pedal} into the green space.` : `Hold ${pedal}. Stop at the red marker.`;
    }

    const isRoad = (x) => Math.abs(x) <= half;

    function update(dt) {
      if (!round.done) {
        // only movement under the pedal counts, so a bounce off a wall is never "reversing"
        const dir = car.v * round.input.drive > 0 && Math.abs(car.v) > 0.15 ? Math.sign(car.v) : 0;
        if (dir && !wasMoving) { // the car has just set off from a stop
          if (dir !== lastDir) {
            if (!moved) {
              if (round.looks.length === 0) round.fault('check-start', 2, 'You did not check before moving off');
              if (round.indicator !== 'right') round.fault('signal', 2, 'You did not signal before moving off');
            } else {
              turns++;
              if (checkedStop) turnsChecked++;
              else if (dir < 0 && !reversed) round.fault('check-reverse', 2, 'You did not check before reversing');
            }
          }
          checkedStop = false;
        }
        wasMoving = dir !== 0;
        if (dir && dir !== lastDir) {
          moved = true;
          lastDir = dir;
          movements++;
          if (dir < 0) reversed = true;
          if (dir !== leg.gear) { // they chose the other way: follow along
            const own = plan(dir);
            setLeg(own.poses.length < 5 ? planEscape([dir]) : own);
          }
        }
        // wandered off the plan (driving down the street, say): plan again from where the car is
        if (dir && round.elapsed - replanAt > 0.8) {
          const near = Math.min(...leg.poses.map((p) => Math.hypot(p.x - car.x, p.z - car.z)));
          if (near > 2) { replanAt = round.elapsed; replan(dir); }
        }
        // how closely the car follows the dots: 1 on them, falling to 0 about 1.8 m off
        if (dir && !leg.final) {
          const off = Math.min(...leg.poses.map((p) => Math.hypot(p.x - car.x, p.z - car.z)));
          const q = Math.max(0, 1 - Math.max(0, off - 0.4) / 1.4);
          lineSum += q * dt;
          lineTime += dt;
          hud.gauge('line', 'Position on the dots', centred(-sideOfPath(leg.poses.map((p) => [p.x, p.z]), car.x, car.z), 1.8), [0.39, 0.61]);
        }
        travelled += Math.abs(car.v) * dt;

        if (stopped() && travelled > 0.25 && !inSpace()) {
          // stopped well short: finish the leg; otherwise on to the next one
          if (!leg.final) { const end = leg.poses.at(-1); stopErrors.push(Math.min(3, Math.hypot(car.x - end.x, car.z - end.z))); }
          if (remaining() > 1) replan(leg.gear);
          else replan(leg.final && planFinish()?.poses.length > 4 ? 1 : -leg.gear);
        }

        settled = stopped() && moved && inSpace() ? settled + dt : 0;
        if (settled >= 0.8) {
          const mean = stopErrors.length ? stopErrors.reduce((a, b) => a + b, 0) / stopErrors.length : 0;
          round.rate('markers', 'Stopping on the markers', 1 - Math.max(0, mean - 0.3) / 1.5, 3);
          round.rate('finish', 'Final position', 1 - Math.max(0, Math.abs(car.box().x - (lane + 0.1)) - 0.4) / 1.8 - (Math.abs(wrapAngle(car.h)) / FACING) * 0.25, 3);
          round.rate('line', 'Following the dots', lineTime ? lineSum / lineTime : 1, 3);
          round.rate('observe', 'Observation', turns ? turnsChecked / turns : 1, 3);
          round.finish();
        }
      }
      hud.instruction(instruct());
    }

    replan(1);
    hud.instruction('Signal right: press {SIGR}.');

    return {
      camera: { mode: 'angled', yaw: HEADING.N, pitch: 0.62, dist: 27, ahead: -1 },
      focus: () => ({ x: 0, z: car.z }),
      controls: { holdWheel: true, wheel: true, d: 'D', r: true, hb: false, check: true, indicators: true },
      lookArc: 'full',
      lookDirs: ['left', 'rear', 'right', 'front'],
      obstacles,
      isRoad,
      next,
      path: () => (round.done ? null : path),
      drive(dt, input) {
        car.update(dt, input);
        if (!input.drive) car.v = approach(car.v, 0, 2.5 * dt); // letting go stops promptly
        car.v = clamp(car.v, -MAX_REV, MAX_FWD);
      },
      onHit() { replan(-leg.gear); }, // blocked that way: point them the other way
      onCheck() { checkedStop = true; },
      update,
      replan, // for tests
      // read-only, for tests
      width,
      get gear() { return leg.gear; },
      get final() { return leg.final; },
      get movements() { return movements; },
    };
  },
};

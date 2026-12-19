// Hill start, made simple: signal right, CHECK, hold GAS to the biting point, tap the handbrake.
// No steering. drive() replaces the car physics. The collision world stays flat: the slope is visual
// (the scenery is tilted, the player's car mesh is pitched to match, and the hill slides down as it climbs).
import { HEADING, approach, clamp, seededRng } from '../engine/math.js';
import { makeScenery } from '../engine/scenery.js';

const START_X = -2.55;     // tight to the left kerb (driving north, left is west)
const LANE_X = -1.95;      // where the car ends up after moving out
const PASS_X = 0.2;        // the passing car straddles the centre line to get round us
const GOAL_Z = -4.5;
const BITE = [0.45, 0.8];  // the green zone on the gauge; 1 = stall
const RISE_FAST = 0.3, RISE_SLOW = 0.16, FALL = 0.35; // needle speed: it slows down in the green
const GRACE = 1.2;         // after a good release, this long to get back on the gas (one-finger players)
const ROLL_FAULT = 0.1, ROLL_RESCUE = 0.7, MAX_Z = 1;
const MAX_REPEATS = 3, TIME_LIMIT = 150;

// seven segment digits: a b c d e f g
const SEGMENTS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const SEG_BOX = { a: [0, 0.2, 0.2, 0.06], g: [0, 0, 0.2, 0.06], d: [0, -0.2, 0.2, 0.06], f: [-0.08, 0.1, 0.06, 0.2], b: [0.08, 0.1, 0.06, 0.2], e: [-0.08, -0.1, 0.06, 0.2], c: [0.08, -0.1, 0.06, 0.2] };

// kit.bake() ignores vertex colours of already-baked children, so houses and trees need this instead
function mergeSolid(THREE, group) {
  group.updateMatrixWorld(true);
  const toGroup = group.matrixWorld.clone().invert();
  const parts = [];
  group.traverse((m) => { if (m.isMesh && m.material.isMeshLambertMaterial && !m.material.transparent) parts.push(m); });
  const position = [], normal = [], color = [];
  for (const m of parts) {
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(toGroup.clone().multiply(m.matrixWorld));
    const p = geo.attributes.position, n = geo.attributes.normal, vc = geo.attributes.color, c = m.material.color;
    for (let i = 0; i < p.count; i++) {
      position.push(p.getX(i), p.getY(i), p.getZ(i));
      normal.push(n.getX(i), n.getY(i), n.getZ(i));
      if (vc) color.push(vc.getX(i), vc.getY(i), vc.getZ(i)); else color.push(c.r, c.g, c.b);
    }
    geo.dispose();
    m.removeFromParent();
  }
  const merged = new THREE.BufferGeometry();
  for (const [name, data] of [['position', position], ['normal', normal], ['color', color]]) merged.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
  const mesh = new THREE.Mesh(merged, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
}

export default {
  id: 'hillstart',
  name: 'Hill start',
  brief: [
    'Signal right ({SIGR}), then press {CHECK}.',
    'Hold {GAS} until the needle is in the green.',
    'Tap the {HB} and keep holding {GAS}.',
  ],
  build({ THREE, kit, scene, rng, round, car, hud }) {
    const C = kit.C;
    const gradient = rng.int(8, 18);                              // per cent
    const theta = 0.06 + (gradient / 100) * 0.8;                  // visual angle, a bit steeper than life
    const gravity = 9.81 * Math.sin(Math.atan(gradient / 100));   // m/s² pulling the car back
    const riseScale = rng.range(0.9, 1.1);
    const parkedGap = rng.range(1.8, 2.6);

    car.place(START_X, 0, HEADING.N);
    car.handbrake = true;

    // ---------- the hill ----------
    const hill = new THREE.Group();
    hill.rotation.x = theta;
    hill.scale.z = 1 / Math.cos(theta); // keeps scenery z identical to physics z
    scene.add(hill);

    kit.ground(hill);
    const S = makeScenery(kit);
    const art = seededRng(`hill-art:${gradient}:${Math.round(riseScale * 1000)}:${Math.round(parkedGap * 1000)}`);
    const tanT = Math.tan(theta);
    kit.slab(hill, { x0: -3.5, z0: -125, x1: 3.5, z1: 95 }, C.road, 0);
    kit.roadPatch(hill, { x0: -3.5, z0: -90, x1: 3.5, z1: 70 }, { seed: 11 });
    kit.pavement(hill, { x0: -5.1, z0: -125, x1: -3.5, z1: 95 }, { kerb: 'x1' });
    kit.pavement(hill, { x0: 3.5, z0: -125, x1: 5.1, z1: 95 }, { kerb: 'x0' });
    kit.line(hill, [0, -115], [0, 80], { dash: [2.5, 3], lift: 0.02 });
    // yellow double lines at the bus stop kerb
    kit.line(hill, [3.2, -26], [3.2, -2], { color: C.yellow, double: true, width: 0.08 });
    // red line just behind the rear bumper: roll over it and it is a fault
    kit.line(hill, [-3.4, 1], [-1.6, 1], { color: C.red, width: 0.14, lift: 0.025 });
    for (const z of [-34, -12, 17, 41]) kit.paint(hill, 'manhole', art.range(-0.9, 0.5), z, 0);
    for (const z of [-30, -9, 12, 30, -50]) { kit.paint(hill, 'drain', -3.2, z + art.range(-1, 1), 0); kit.paint(hill, 'drain', 3.2, z + 8, 0); }
    const goal = kit.targetZone(hill, LANE_X, GOAL_Z - 1.3, HEADING.N, 2.4, 2.4);
    const chevrons = [-4.2, -5.4, -6.6].map((z) => {
      const g = new THREE.Group();
      kit.line(g, [-0.5, 0.3], [0, -0.3], { width: 0.18, lift: 0 });
      kit.line(g, [0, -0.3], [0.5, 0.3], { width: 0.18, lift: 0 });
      g.position.set(LANE_X, 0.05, z);
      hill.add(g);
      return g;
    });

    // a level (upright) group standing on the slope: houses, trees and signs do not lean with the road
    const upright = (x, z, lift = 0) => {
      const g = new THREE.Group();
      g.position.set(x, lift, z);
      g.rotation.x = -theta;
      hill.add(g);
      return g;
    };
    const SX = 5.75; // house plots start here (behind the retaining wall)

    // low stone retaining walls along both pavements follow the slope
    {
      const g = new THREE.Group();
      for (const sg of [-1, 1]) {
        kit.box(g, 0.4, 0.6, 235, C.stone, sg * 5.45, 0, -10, { cast: false });
        kit.box(g, 0.5, 0.12, 235, 0xc6c1b4, sg * 5.45, 0.6, -10, { cast: false });
        for (let z = -118; z <= 90; z += 3.1) kit.box(g, 0.02, 0.5, 0.05, 0x7e7a71, sg * 5.24, 0.05, z, { cast: false });
      }
      kit.bake(g);
      hill.add(g);
    }

    // ---- house rows on both sides, stepping up the hill: one level plot (on a stone plinth) per house ----
    const walls = S.P.walls, roofs = S.P.roofs;
    const gstyles = ['wall', 'wall', 'hedge', 'fence'];
    let gapDone = false;
    function houseSide(sg) {
      const face = sg < 0 ? HEADING.E : HEADING.W;
      let z = 52;
      while (z > -112) {
        const r = art();
        let kind = 'terrace', count = 1;
        if (r < 0.55) count = art.int(3, 5);
        else if (r < 0.7) kind = 'semiD';
        else if (r < 0.88) kind = 'detached';
        else kind = 'gap';
        const roof = art.pick(roofs), gst = art.pick(gstyles), G = art.range(2.8, 3.8);
        let lastWall = -1;
        for (let i = 0; i < count; i++) {
          const seed = art.int(1, 99999), opts = { seed, garden: G, gstyle: gst, roof, divL: true, divR: true };
          let W, d = 7.5;
          if (kind === 'terrace') {
            W = art.range(5, 5.8); opts.w = W; opts.storeys = art() < 0.85 ? 2 : 3; d = 7.5;
            let wi; do wi = art.int(0, walls.length - 1); while (wi === lastWall); lastWall = wi; opts.wall = walls[wi];
          } else if (kind === 'semiD') { opts.w = art.range(5.3, 5.7); W = opts.w * 2; d = 8; opts.wall = art.pick(walls); }
          else if (kind === 'detached') { opts.w = art.range(7, 8); opts.garage = art() < 0.5; W = opts.w + (opts.garage ? 3.2 : 0); opts.wall = art.pick(walls); }
          else W = art.range(6, 8);
          const lift = (W / 2) * tanT + 0.3, depth = W * tanT + 0.3 + 0.35;
          const xc = sg * (SX + G + d / 2);
          const g = upright(xc, z - W / 2, lift);
          const front = -sg * (d / 2 + G), back = sg * (d / 2 + 6.5);
          const x0 = Math.min(front, back), x1 = Math.max(front, back);
          kit.box(g, x1 - x0, depth, W, art.pick([0xaaa59a, 0xb4aea1, 0xa09b91]), (x0 + x1) / 2, -depth, 0);
          kit.slab(g, { x0, x1, z0: -W / 2, z1: W / 2 }, S.P.lawn, 0.004);
          kit.box(g, 0.34, 0.1, W, 0xcfcabd, front, 0, 0, { cast: false });
          kit.box(g, 0.2, 0.9, W, S.P.hedge, back - sg * 0.1, 0, 0);
          if (kind === 'gap') {
            for (const tz of [-W * 0.25, W * 0.22]) S.tree(g, front * 0.35 + art.range(-0.5, 0.5), tz, 0, { kind: art.pick(['round', 'ornamental', 'conifer']), s: art.range(0.8, 1.3), seed: art.int(1, 999) });
            S.hedge(g, [front, -W / 2 + 0.3], [front, W / 2 - 0.3], { height: 1.0, seed });
            if (!gapDone && sg < 0 && z < -35) { gapDone = true; S.billboard(g, front * 0.5, 0, face - 0.25, { w: Math.min(6, W - 0.6), height: 2.4, design: art.int(0, 3), seed }); }
          } else {
            S[kind](g, 0, 0, face, opts);
            if (art() < 0.8) S.tree(g, back * 0.62, art.range(-W / 2 + 1.2, W / 2 - 1.2), 0, { kind: art.pick(['round', 'round', 'poplar', 'ornamental']), s: art.range(0.9, 1.4), seed });
          }
          mergeSolid(THREE, g);
          z -= W;
        }
      }
    }
    houseSide(-1);
    houseSide(1);

    // ---- street furniture ----
    for (let z = 30, i = 0; z > -112; z -= 21, i++) {
      const sg = i % 2 ? 1 : -1;
      if (sg > 0 && z < 30 && z > -2) continue; // keep the camera side clear
      S.lampPost(upright(sg * 4.75, z + art.range(-2, 2)), 0, 0, sg < 0 ? HEADING.E : HEADING.W);
    }
    for (const [x, z] of [[-4.75, 21], [-4.8, -28], [4.8, -36], [-4.8, -62], [4.8, -77]]) {
      S.tree(upright(x, z), 0, 0, 0, { kind: art.pick(['ornamental', 'round']), s: art.range(0.6, 0.85), seed: art.int(1, 99) });
    }
    for (const [x, z, h] of [[-5.0, 12, HEADING.E], [5.0, 23, HEADING.W], [-5.0, -20, HEADING.E], [5.0, -42, HEADING.W]]) S.bin(upright(x, z), 0, 0, h);
    S.postBox(upright(-4.4, rng.range(2.5, 5)), 0, 0);
    {
      // bus stop on the right pavement: shelter, bench, bollards, a few people waiting
      const bz = -13, g = upright(0, bz, 0.5);
      kit.box(g, 1.7, 0.8, 7.2, 0xc9c3b6, 4.35, -0.8, 0, { cast: false });
      S.busShelter(g, 3.85, 0, HEADING.W, { len: 3.4 });
      mergeSolid(THREE, g);
      S.bench(upright(4.8, bz + 5.8), 0, 0, HEADING.W);
      S.bollard(upright(3.75, bz - 4.4), 0, 0); S.bollard(upright(3.75, bz + 4.2), 0, 0);
      S.pedestrian(upright(4.2, bz + 0.5), 0, 0, HEADING.W, { pose: 'stand', seed: 5 });
      S.pedestrian(upright(4.4, bz - 0.7), 0, 0, HEADING.W, { pose: 'bag', seed: 9 });
    }
    S.pedestrian(upright(-4.3, 10), 0, 0, HEADING.N, { pose: 'walk', seed: 21 });
    S.pedestrian(upright(-4.6, -24), 0, 0, HEADING.S, { pose: 'bag', seed: 4 });
    S.pedestrian(upright(4.4, 16), 0, 0, HEADING.S, { pose: 'walk', seed: 33 });
    S.pedestrian(upright(4.6, -50), 0, 0, HEADING.N, { pose: 'stand', seed: 41 });
    S.skyline(scene, { seed: 5 });

    // warning sign: yellow diamond, wedge-shaped hill and the gradient
    const sign = upright(-4.5, rng.range(-7.6, -6.6));
    kit.box(sign, 0.09, 2.1, 0.09, C.hub);
    const face = new THREE.Group();
    face.position.set(0, 2.6, 0);
    face.rotation.y = HEADING.S + 0.75; // towards the driver, angled enough for the camera to read it
    sign.add(face);
    const diamond = (size, color, z) => {
      const m = kit.box(face, size, size, 0.04, color, 0, 0, 0, { cast: false });
      m.position.set(0, 0, z);
      m.rotation.z = Math.PI / 4;
    };
    diamond(1.5, C.tyre, 0);
    diamond(1.36, C.yellow, 0.02);
    const wedge = new THREE.Shape([[-0.5, 0.06], [0.5, 0.06], [0.5, 0.48]].map(([x, y]) => new THREE.Vector2(x, y)));
    const wedgeMesh = new THREE.Mesh(new THREE.ShapeGeometry(wedge), kit.mat(C.tyre));
    wedgeMesh.position.z = 0.05;
    face.add(wedgeMesh);
    const bar = (w, h, x, y, spin = 0) => {
      const m = kit.box(face, w, h, 0.02, C.tyre, 0, 0, 0, { cast: false });
      m.position.set(x, y, 0.06);
      m.rotation.z = spin;
    };
    const chars = String(gradient).split('');
    chars.forEach((ch, i) => {
      const cx = -0.32 + i * 0.26 + (chars.length === 1 ? 0.13 : 0);
      for (const s of SEGMENTS[Number(ch)]) {
        const [x, y, w, h] = SEG_BOX[s];
        bar(w, h, cx + x, y - 0.3);
      }
    });
    bar(0.05, 0.42, 0.3, -0.3, -0.55);
    bar(0.09, 0.09, 0.22, -0.18);
    bar(0.09, 0.09, 0.38, -0.42);

    // parked cars: a varied row down both kerbs (the lane ahead of the goal and the bus stop are kept clear)
    const parkedZ = 0.75 + parkedGap + 3.45;
    const models = ['hatchback', 'saloon', 'estate', 'smallCar', 'suv', 'van', 'pickup'];
    kit.parkedCar(hill, START_X, parkedZ, HEADING.N, { model: 'hatchback', color: rng.pick([C.red, C.slate, 0xe8e4da, C.green]) });
    const park = (x, z, h, i) => kit.parkedCar(hill, x + art.range(-0.05, 0.05), z, h, { model: models[(i + art.int(0, 6)) % models.length], seed: art.int(1, 9999) });
    let zw = parkedZ + 6.5, i = 0;
    for (; zw < 60; zw += art.range(5.4, 7.6), i++) if (art() < 0.8) park(START_X, zw, HEADING.N, i);
    for (zw = -17; zw > -100; zw -= art.range(5.6, 8.5), i++) if (art() < 0.75) park(START_X, zw, HEADING.N, i);
    for (zw = 62; zw > -105; zw -= art.range(5.6, 8.6), i++) {
      if (zw < -2 && zw > -30) continue; // bus stop
      if (art() < 0.72) park(2.45, zw, HEADING.S, i);
    }

    // exhaust puffs
    const puffGeo = new THREE.IcosahedronGeometry(0.16, 0);
    const puffs = [0, 1, 2, 3].map((i) => {
      const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color: 0xdfe3e6, transparent: true, opacity: 0, depthWrite: false }));
      hill.add(m);
      return { m, life: i / 4 };
    });

    // ---------- one car from behind; it passes early ----------
    const passSpeed = rng.range(7, 8);
    const passFrom = rng.range(16, 20); // metres behind when the player first touches something
    const passColor = rng.pick([C.red, C.yellow, 0xe8e4da, C.green, 0x8a4fb0]);
    const passMesh = kit.trafficCar(hill, PASS_X, passFrom, HEADING.N, { model: ['saloon', 'estate', 'suv', 'hatchback'][Math.floor(passSpeed * 10) % 4], color: passColor }).mesh;
    passMesh.visible = false;
    const pass = { x: PASS_X, z: passFrom, h: HEADING.N, v: passSpeed, steerAngle: 0, on: false, gone: false, braking: false };
    const carComing = () => !pass.gone && (!pass.on || pass.z - car.z > -3);

    function updateTraffic(dt) {
      if (!pass.on) {
        if (!round.started || pass.gone) return;
        Object.assign(pass, { on: true, z: car.z + passFrom });
        passMesh.visible = true;
      }
      const behind = pass.z - car.z;
      // someone pulled out on them: brake and wait
      pass.braking = !car.handbrake && car.v > 0.05 && behind > -3;
      pass.v = approach(pass.v, pass.braking ? 0 : passSpeed, (pass.braking ? 14 : 4) * dt);
      pass.z -= pass.v * dt;
      if (pass.z < car.z - 40) { pass.on = false; pass.gone = true; passMesh.visible = false; }
      kit.syncCar(passMesh, pass, dt, { braking: pass.braking, time: round.elapsed });
    }

    // ---------- the biting point ----------
    const s = { bite: 0, gas: false, stall: 0, stalls: 0, rolls: 0, rolling: false, anchorZ: 0, grace: 0, movedOff: false, pan: 0, panFor: 0 };
    const signalled = () => round.indicator === 'right';
    let checked = false;

    function stall() {
      s.stall = 1;
      s.stalls += 1;
      car.handbrake = true;
      if (s.stalls <= MAX_REPEATS) round.fault(`stall-${s.stalls}`, 2, 'You stalled');
    }

    function drive(dt, input) {
      if (round.done) { car.move(dt); return; }
      // once properly away the car carries itself to the finish, so letting go can't undo a good start
      if (!car.handbrake && car.z < -1.2) s.away = true;
      s.gas = (input.drive > 0 || !!s.away) && s.stall === 0;
      s.grace = Math.max(0, s.grace - dt);

      if (s.stall > 0) {
        s.stall = Math.max(0, s.stall - dt); // restarts by itself
        s.bite = approach(s.bite, 0, 2 * dt);
      } else if (s.gas) {
        if (!car.handbrake && s.bite >= BITE[0]) s.bite = approach(s.bite, 0.65, RISE_SLOW * dt); // driving: it settles
        else s.bite = Math.min(1, s.bite + (s.bite < BITE[0] ? RISE_FAST : RISE_SLOW) * riseScale * dt);
        if (car.handbrake && s.bite >= 1) stall();
      } else if (!s.grace) s.bite = Math.max(0, s.bite - FALL * dt);

      if (car.handbrake) car.v = 0;
      else if (s.bite >= BITE[0]) {
        car.v = s.gas ? approach(car.v, 2.4, (car.v < 0 ? 4 : 1.5) * dt) : approach(car.v, 0, 4 * dt);
      } else car.v = Math.max(-0.9, car.v - gravity * (1 - s.bite / BITE[0] * 0.6) * dt);

      // ease out from the kerb while going forward
      const angle = car.v > 0 ? clamp((LANE_X - car.x) * 0.3, 0, 0.13) : 0;
      if (car.v > 0) {
        car.h = HEADING.N - angle;
        car.wheel = clamp(angle * 2.5, 0, 1);
      }
      car.move(dt);
      if (car.z > MAX_Z) { car.z = MAX_Z; car.v = 0; }
    }

    // ---------- the four steps ----------
    // returns [instruction, control(s) to glow]
    function step() {
      if (s.stall > 0) return ['Stalled! It restarts by itself.', null];
      if (!car.handbrake) {
        if (car.v < -0.03) return ['Rolling back! Tap {HB}.', 'hb'];
        return ['Keep holding {GAS}.', 'd'];
      }
      if (!s.movedOff && !signalled()) return ['Signal right: press {SIGR}.', 'right'];
      if (!s.movedOff && !checked) return ['Press {CHECK} to look all round.', 'check'];
      if (!s.movedOff && carComing()) return ['A car is coming. Let it pass.', null];
      if (s.bite < BITE[0]) return ['Hold {GAS} until the needle is in the green.', 'd'];
      if (s.bite > BITE[1]) return ['Too high! Let go of {GAS} a moment.', null];
      return ['Green! Keep {GAS} held and tap {HB}.', 'hb'];
    }

    // ---------- animation (the player's car mesh belongs to the runner; find it beside our scene) ----------
    let carMesh = null;
    function animate(dt) {
      const t = round.elapsed;
      hill.position.y = car.z * Math.tan(theta);
      carMesh ??= scene.parent?.children.find((o) => o !== scene && o.userData?.wheels) ?? null;
      if (carMesh) {
        carMesh.rotation.order = 'YXZ';
        carMesh.rotation.x = -theta; // nose up
      }
      const body = carMesh?.userData.body;
      if (body) {
        const squat = clamp(s.bite / BITE[0], 0, 1);
        const shake = s.stall > 0 ? s.stall * 0.07 : 0.004 + (s.gas ? 0.004 : 0) + Math.max(0, s.bite - BITE[1]) * 0.2;
        body.rotation.x = -squat * 0.05 + Math.sin(t * 31) * shake * 0.5; // nose lifts as it bites
        body.rotation.z = Math.sin(t * 43) * shake * 0.6;
        body.position.y = -squat * 0.06 + Math.sin(t * 57) * shake;
      }
      for (const p of puffs) {
        p.life = (p.life + dt * (s.gas ? 1.8 : 0.6)) % 1;
        p.m.position.set(car.x - 0.45, 0.35 + p.life * 0.6, car.z + 0.9 + p.life * 1.2);
        p.m.scale.setScalar(0.5 + p.life * 1.3);
        p.m.material.opacity = s.stall > 0 ? 0 : (1 - p.life) * (s.gas ? 0.55 : 0.12);
      }
      chevrons.forEach((c, i) => { c.scale.setScalar(0.8 + 0.35 * Math.max(0, Math.sin(t * 5 - i * 1.1))); });
      goal.scale.x = 1 + Math.sin(t * 3) * 0.04;
    }

    return {
      camera: { mode: 'angled', yaw: HEADING.N + 0.3, pitch: 0.24, dist: 25, ahead: 7 },
      // the camera never moves on a check: the sweep on the ground shows where you looked (behind, for traffic on the hill)
      focus: () => ({ x: LANE_X, z: car.z - 1.4 }),
      controls: { wheel: false, d: 'GAS', r: false, hb: 'toggle', check: true, indicators: 'right' },
      next: () => step()[1],
      obstacles: [],
      drive,
      onCheck() {
        checked = true;
        s.panFor = 1.1;
        hud.toast(carComing() ? 'Checked behind: car coming up the hill. Let it pass.' : 'Checked behind: clear. Safe to move off.');
      },
      onAction(id) {
        if (round.done || id !== 'handbrake' || s.stall > 0) return;
        car.handbrake = !car.handbrake;
        car.v = 0;
        if (!car.handbrake && s.gas) { // released with the gas down: how close to the middle of the green?
          const mid = (BITE[0] + BITE[1]) / 2, half = (BITE[1] - BITE[0]) / 2;
          round.rate('bite', 'Biting point', 1 - Math.max(0, Math.abs(s.bite - mid) - half * 0.4) / (half * 1.6), 4);
        }
        s.anchorZ = car.z;
        s.rolling = false;
        s.grace = !car.handbrake && s.bite >= BITE[0] ? GRACE : 0;
      },
      update(dt) {
        updateTraffic(dt);
        s.panFor = Math.max(0, s.panFor - dt);
        s.pan = s.panFor > 0 ? 9 : 0;

        if (!round.done) {
          if (!s.movedOff && car.v > 0.05) {
            s.movedOff = true;
            if (!signalled()) round.fault('no-signal', 2, 'Moved off without signalling');
            if (!checked) round.fault('no-check', 2, 'Moved off without checking');
            if (carComing()) round.fault('give-way', 3, 'Pulled out in front of a car');
          }

          s.anchorZ = Math.min(s.anchorZ, car.z);
          const rolled = car.z - s.anchorZ;
          if (rolled > ROLL_FAULT && !s.rolling) {
            s.rolling = true;
            s.rolls += 1;
            if (s.rolls <= MAX_REPEATS) round.fault(`rollback-${s.rolls}`, 2, 'You rolled back');
          }
          if ((rolled > ROLL_RESCUE || car.z >= MAX_Z) && !car.handbrake) {
            car.handbrake = true;
            car.v = 0;
            s.anchorZ = car.z;
            s.rolling = false;
            hud.toast('Handbrake on. Try again.');
          }

          hud.instruction(step()[0]);
          hud.gauge('bite', s.stall > 0 ? 'Stalled!' : 'Biting point', s.bite, BITE);
          Object.assign(round, { revs: s.gas ? s.bite : 0, stalled: s.stall > 0 }); // for the engine sound

          if (car.z <= GOAL_Z && car.v > 0) {
            hud.instruction('Great hill start!');
            round.finish();
          } else if (round.time > TIME_LIMIT) {
            round.fault('timeout', 3, 'Ran out of time');
            car.handbrake = true;
            car.v = 0;
            round.finish();
          }
        }
        animate(dt);
      },
      // read-only view of the internals, for tests
      state: { s, gradient, pass, carComing, BITE },
    };
  },
};

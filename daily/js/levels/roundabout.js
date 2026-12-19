// Roundabout: CHECK right, follow the dots clockwise, take the yellow exit, signal when the button glows.
// Angles round the island use point = (r sin a, r cos a): a = 0 is the south arm (where you start)
// and clockwise driving makes `a` go DOWN. `prog` is how far round you are, clockwise from the south arm.
import { HEADING, offset, wrapAngle, boxesOverlap, seededRng } from '../engine/math.js';
import { makeScenery } from '../engine/scenery.js';

const R_OUT = 13.5;        // outer kerb
const ARM = 5.5;           // half width of each arm road (one lane each way)
const LANE = 2.75;         // lane centre, left of the arm's centre line
const FILLET = 5;          // rounded kerb corner
const GIVE = 0.6;          // how far a tyre may stray before it counts as a kerb
const LONG = 60;           // arm length
const START_Z = R_OUT + 7;
const FINISH = R_OUT + 2.5;
const TIME_LIMIT = 150;
const MERGE = -0.4;        // angle where a car from the south arm joins the ring
const Q = Math.PI / 2;
const TAU = Math.PI * 2;
const EXITS = {
  1: { nth: '1st', signal: 'left', h: HEADING.W },
  2: { nth: '2nd', signal: null, h: HEADING.N },
  3: { nth: '3rd', signal: 'right', h: HEADING.E },
};
const mod = (a) => ((a % TAU) + TAU) % TAU;
const polar = (r, a) => [r * Math.sin(a), r * Math.cos(a)];
// which arm a point belongs to: 0 south, 1 west (1st exit), 2 north (2nd), 3 east (3rd)
const armOf = (x, z) => (Math.abs(x) > Math.abs(z) ? (x < 0 ? 1 : 3) : z < 0 ? 2 : 0);

// The dotted line: up the left lane, left onto the ring, clockwise, left off at exit k.
function routes(k, R_T) {
  const rl = 5, cx = LANE + rl;
  const zl = Math.sqrt((R_T + rl) ** 2 - cx ** 2);
  const alpha = Math.asin(cx / (R_T + rl));
  const entry = [];
  for (let z = START_Z; z > zl; z -= 0.6) entry.push([-LANE, z]);
  for (let i = 0; i <= 10; i++) {
    const t = (i / 10) * (Q - alpha);
    entry.push([-cx + rl * Math.cos(t), zl - rl * Math.sin(t)]);
  }
  const turn = ([x, z]) => polar(Math.hypot(x, z), Math.atan2(x, z) - k * Q);
  const leave = entry.slice().reverse().map(([x, z]) => turn([-x, z]));
  const arc = (from, to) => {
    const out = [];
    for (let a = from; a > to; a -= 0.07) out.push(polar(R_T, a));
    return out;
  };
  const end = -k * Q + alpha;
  return {
    first: [...entry, ...arc(-alpha - 0.07, end), ...leave],
    loop: [...arc(end, end - TAU), ...leave], // once more round, then off
  };
}

export default {
  id: 'roundabout',
  name: 'Roundabout',
  brief: [
    'Press CHECK before you go in: you look ahead and to the right, where the traffic comes from.',
    'Follow the dots clockwise to the yellow exit.',
    'On the roundabout CHECK your mirror, then signal left to leave.',
  ],
  build({ THREE, kit, scene, rng, round, car, hud }) {
    const exit = rng.int(1, 3);
    const goal = EXITS[exit];
    const R_IN = rng.range(5.3, 5.8);      // central island
    const R_T = (R_IN + R_OUT) / 2;        // middle of the ring
    const speed = rng.range(1.7, 2.1);     // the other car is slow
    const route = routes(exit, R_T);

    car.place(-LANE, START_Z, HEADING.N);

    // ---------- road shape ----------
    const cx = ARM + FILLET;
    const cz = Math.sqrt((R_OUT + FILLET) ** 2 - cx ** 2);
    const tx = (cx * R_OUT) / (R_OUT + FILLET);
    const inCorner = (u, v) => u > ARM && u <= tx + GIVE && v <= cz + GIVE && Math.hypot(u - cx, v - cz) >= FILLET - GIVE;
    const isRoad = (x, z) => {
      const r = Math.hypot(x, z), a = Math.abs(x), b = Math.abs(z);
      if (r < R_IN - GIVE) return false;
      return r <= R_OUT + GIVE || a <= ARM + GIVE || b <= ARM + GIVE || inCorner(a, b) || inCorner(b, a);
    };

    // kerb line of the quadrant between the south and east arms; the others are mirror images
    const corner = [[ARM, LONG], [ARM, cz]];
    const endA = Math.atan2(-cz, -cx);
    for (let i = 1; i <= 5; i++) {
      const a = -Math.PI + ((endA + Math.PI) * i) / 5;
      corner.push([cx + FILLET * Math.cos(a), cz + FILLET * Math.sin(a)]);
    }
    const a0 = Math.atan2(cx, cz);
    for (let i = 1; i <= 4; i++) corner.push(polar(R_OUT, a0 + ((Q - 2 * a0) * i) / 4));
    corner.push(...corner.slice(0, 7).reverse().map(([x, z]) => [z, x]));

    // ---------- scenery ----------
    const ground = kit.ground(scene);
    // The engine camera has one distance for every screen, so fit the whole roundabout into the part of
    // the screen the controls leave free by adjusting the projection (not in the low chase view).
    const seen = [1, 2, 3].map((k) => polar(R_OUT + 3, -k * Q)).concat([[-LANE - 1, START_Z + 1], [LANE, START_Z + 1]]);
    const v3 = new THREE.Vector3();
    ground.frustumCulled = false;
    ground.onBeforeRender = (renderer, s, camera) => {
      camera.updateProjectionMatrix();
      if (camera.getWorldDirection(v3).y > -0.52) return; // chase view
      if (s.fog) { s.fog.near = 80; s.fog.far = 190; }
      const w = renderer.domElement.clientWidth || 1, h = renderer.domElement.clientHeight || 1;
      const top = h < 520 ? 55 : w < 900 ? 165 : 75;
      const bottom = h < 520 ? 90 : w < 640 ? 250 : h > w ? 170 : 100;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [x, z] of seen) {
        v3.set(x, 0, z).project(camera);
        x0 = Math.min(x0, v3.x); x1 = Math.max(x1, v3.x); y0 = Math.min(y0, v3.y); y1 = Math.max(y1, v3.y);
      }
      const lo = -1 + (2 * bottom) / h, hi = 1 - (2 * top) / h;
      const k = Math.min((2 - 16 / w) / (x1 - x0), (hi - lo) / (y1 - y0));
      const dx = (-k * (x0 + x1)) / 2, dy = (lo + hi - k * (y0 + y1)) / 2;
      const e = camera.projectionMatrix.elements;
      for (let i = 0; i < 16; i += 4) {
        e[i] = k * e[i] + dx * e[i + 3];
        e[i + 1] = k * e[i + 1] + dy * e[i + 3];
      }
    };

    // one mesh from many triangles keeps the draw calls low
    const tris = (verts, color, parent = scene) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, kit.mat(color, { side: THREE.DoubleSide }));
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const quad = (out, a, b, c, d) => out.push(...a, ...b, ...c, ...a, ...c, ...d);
    const stripe = (out, [x0, z0], [x1, z1], w, y = 0.02) => {
      const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = (-(z1 - z0) / l) * (w / 2), nz = ((x1 - x0) / l) * (w / 2);
      quad(out, [x0 + nx, y, z0 + nz], [x1 + nx, y, z1 + nz], [x1 - nx, y, z1 - nz], [x0 - nx, y, z0 - nz]);
    };
    const kerbOut = []; // every kerb in one mesh
    const kerbLine = (points) => {
      const out = kerbOut, H = 0.13;
      for (let i = 1; i < points.length; i++) {
        const [x0, z0] = points[i - 1], [x1, z1] = points[i];
        stripe(out, points[i - 1], points[i], 0.2, H);
        for (const s of [-0.1, 0.1]) {
          const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = (-(z1 - z0) / l) * s, nz = ((x1 - x0) / l) * s;
          quad(out, [x0 + nx, 0, z0 + nz], [x1 + nx, 0, z1 + nz], [x1 + nx, H, z1 + nz], [x0 + nx, H, z0 + nz]);
        }
      }
    };

    const outline = [];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      const pts = corner.map(([x, z]) => [x * sx, z * sz]);
      kerbLine(pts);
      outline.push(...(sx * sz > 0 ? pts : pts.slice().reverse()));
    }
    kit.poly(scene, outline, kit.C.road, 0);

    // your exit: yellow box, chevrons leading into it and a bouncing marker
    const lane = (ahead) => offset(0, 0, goal.h, ahead, -LANE);
    const zone = lane(FINISH + 0.5);
    kit.targetZone(scene, zone.x, zone.z, goal.h, 4.6, 5, kit.C.yellow);
    const chevrons = [0, 1].map((i) => {
      const g = new THREE.Group(), p = lane(R_OUT - 1.2 + i * 1.6);
      g.position.set(p.x, 0, p.z);
      g.rotation.y = goal.h;
      const v = [];
      stripe(v, [-1.1, -0.5], [0, 0.5], 0.4, 0.05);
      stripe(v, [0, 0.5], [1.1, -0.5], 0.4, 0.05);
      tris(v, kit.C.yellow, g);
      scene.add(g);
      return g;
    });
    const marker = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 4), kit.mat(kit.C.yellow));
    marker.rotation.x = Math.PI;
    marker.position.set(zone.x, 3, zone.z);
    scene.add(marker);

    // ---------- one slow car on the roundabout ----------
    for (let i = 0; i < 28; i++) rng(); // (keeps the draws below the same as before the scenery was redone)
    const pv = rng();
    const model = ['hatchback', 'saloon', 'estate', 'smallCar', 'suv'][Math.floor(pv * 5)];
    const looks = [0xb23a30, 0x3f6f52, 0xcf9d2a, 0xe9e8e3, 0x7a4f9a];
    const mid = (kit.vehicles.MODELS[model].wb + kit.vehicles.MODELS[model].fo - kit.vehicles.MODELS[model].ro) / 2;
    const mesh = kit.trafficCar(scene, 0, 0, 0, { model, color: looks[Math.floor((pv * 5 - Math.floor(pv * 5)) * 5)], seed: 5 }).mesh;
    const extras = [];
    const boxAt = (a, hw = 0.9, hl = 2.1) => {
      const [x, z] = polar(R_T, a);
      return { x, z, h: a - Q, hw, hl };
    };
    // it comes past your entry a few seconds after you set off
    const other = { a: MERGE + (speed * rng.range(2.5, 5)) / R_T, v: speed, stuck: 0 };
    const obstacle = { ...boxAt(other.a), name: 'a car', grade: 3 };
    const state = { steerAngle: Math.atan(2.6 / R_T) };
    const drawOther = (dt) => {
      Object.assign(obstacle, boxAt(other.a));
      const rear = offset(obstacle.x, obstacle.z, obstacle.h, -mid);
      Object.assign(state, { x: rear.x, z: rear.z, h: obstacle.h, v: other.v });
      kit.syncCar(mesh, state, dt, { braking: other.v < speed * 0.6, time: round.elapsed });
    };
    drawOther(0);

    // ---------- the streetscape (its own random stream: the gameplay draws above never change) ----------
    const dress = seededRng(rng.int(1, 999999));
    const sc = makeScenery(kit);
    const MODELS = kit.vehicles.MODELS;
    const FAMILY = ['hatchback', 'saloon', 'estate', 'smallCar', 'suv', 'hatchback', 'saloon', 'van', 'pickup'];
    const sd = () => dress.int(1, 99999);
    const pickModel = (list = FAMILY) => list[dress.int(0, list.length - 1)];
    // arm k: u across it (+ is the left of the way in), v along it outward from the island
    const at = (k, u, v) => {
      const c = Math.round(Math.cos(k * Q)), s = Math.round(Math.sin(-k * Q));
      return [u * c + v * s, -u * s + v * c];
    };
    const hdg = (k, du, dv) => { const [x, z] = at(k, du, dv); return Math.atan2(x, z); };
    const rectAt = (k, u0, v0, u1, v1) => {
      const [ax, az] = at(k, u0, v0), [bx, bz] = at(k, u1, v1);
      return { x0: Math.min(ax, bx), x1: Math.max(ax, bx), z0: Math.min(az, bz), z1: Math.max(az, bz) };
    };
    const KIND = ['houses', 'town', 'houses', 'retail'];
    const PW = (k) => (KIND[k] === 'town' ? 3.2 : 2.6); // footpath width
    const V0 = 24, V1 = 58;
    const g3 = (k, u, v, y) => { const [x, z] = at(k, u, v); return [x, y, z]; };
    const quadAt = (out, k, u0, v0, u1, v1, y) => quad(out, g3(k, u0, v0, y), g3(k, u1, v0, y), g3(k, u1, v1, y), g3(k, u0, v1, y));
    const lineAlong = (out, k, u, v0, v1, w, y = 0.02) => stripe(out, at(k, u, v0), at(k, u, v1), w, y);
    // a car whose middle sits at (u, v) in arm k, nose towards (du, dv)
    const carAt = (k, u, v, du, dv, model, extra = {}, live = false) => {
      const sp = MODELS[model], h = hdg(k, du, dv), mid = (sp.wb + sp.fo - sp.ro) / 2;
      const [x, z] = at(k, u, v);
      const make = live ? kit.trafficCar : kit.parkedCar;
      return make(scene, x - Math.sin(h) * mid, z - Math.cos(h) * mid, h, { model, seed: sd(), ...extra });
    };

    // footpaths: straight strips along the arms, curved ones round the corners
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
      kit.pavement(scene, rectAt(k, s * (ARM + 0.1), cz, s * (ARM + PW(k)), LONG), { lift: 0.012 });
    }
    const cornerPts = corner.slice(1, -1);
    const outer = cornerPts.map(([x, z]) => {
      let nx, nz;
      const r = Math.hypot(x, z), d1 = Math.hypot(cx - x, cz - z), d2 = Math.hypot(cz - x, cx - z);
      if (Math.abs(r - R_OUT) < 0.02) [nx, nz] = [x / r, z / r];
      else if (Math.abs(d1 - FILLET) < 0.02) [nx, nz] = [(cx - x) / d1, (cz - z) / d1];
      else if (Math.abs(d2 - FILLET) < 0.02) [nx, nz] = [(cz - x) / d2, (cx - z) / d2];
      else [nx, nz] = Math.abs(x - ARM) < 0.02 ? [1, 0] : [0, 1];
      return [x + nx * 2.6, z + nz * 2.6];
    });
    const pave = [];
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
      for (let i = 1; i < cornerPts.length; i++) {
        const P = (p) => [p[0] * sx, 0.012, p[1] * sz];
        const a = P(cornerPts[i - 1]), b = P(cornerPts[i]), c = P(outer[i]), d = P(outer[i - 1]);
        if (sx * sz > 0) quad(pave, a, b, c, d); else quad(pave, d, c, b, a);
      }
    }
    tris(pave, 0xd2c2a0);

    // paint and islands: give-way lines, splitter islands, zebras, arrows, yellows, manholes, drains
    const white = [], yellow = [], dark = [], tan = [];
    const ZV = (k) => (k === 0 ? 29 : 21.5);
    for (let k = 0; k < 4; k++) {
      for (let x = -ARM - 0.1; x < -0.4; x += 1.3) { // give-way dashes
        const zz = (u) => Math.sqrt(R_OUT ** 2 - u * u) + 0.25;
        stripe(white, at(k, x, zz(x)), at(k, x + 0.85, zz(x + 0.85)), 0.3);
      }
      quadAt(tan, k, -0.95, 15.1, 0.95, 25.5, 0.03); // raised splitter island
      const ring = [[-0.95, 15.1], [0.95, 15.1], [0.5, 25.5], [-0.5, 25.5]].map(([u, v]) => at(k, u, v));
      kerbLine([...ring, ring[0]]);
      const zv = ZV(k);
      for (const [a, b] of [[-ARM + 0.2, -1.1], [1.1, ARM - 0.2]]) {
        for (let j = 0; j < 4; j++) quadAt(white, k, a, zv - 1.6 + j * 1.0, b, zv - 1.6 + j * 1.0 + 0.55, 0.021);
      }
      for (let v = 31; v < 56; v += 3) lineAlong(white, k, 0, v, v + 1.8, 0.14);
      const av = k === 0 ? 38 : 29.5, au = -LANE, tip = av - 1.3;
      quadAt(white, k, au - 0.1, tip + 0.9, au + 0.1, av + 1.3, 0.021);
      white.push(...g3(k, au - 0.45, tip + 0.9, 0.021), ...g3(k, au + 0.45, tip + 0.9, 0.021), ...g3(k, au, tip, 0.021));
      for (const s of [-1, 1]) for (const o of [0.22, 0.42]) lineAlong(yellow, k, s * (ARM - o), cz + 0.3, 34, 0.1);
      const mh = at(k, 1.5, 43), man = Array.from({ length: 9 }, (_, i) => [mh[0] + Math.sin((i / 8) * TAU) * 0.36, mh[1] + Math.cos((i / 8) * TAU) * 0.36]);
      for (let i = 1; i < 8; i++) dark.push(man[0][0], 0.014, man[0][1], man[i][0], 0.014, man[i][1], man[i + 1][0], 0.014, man[i + 1][1]);
      for (const [u, v] of [[ARM - 0.55, 47], [-ARM + 0.55, 33]]) { const [x, z] = at(k, u, v); stripe(dark, [x - 0.3, z], [x + 0.3, z], 0.4, 0.014); }
    }
    tris(white, kit.C.white);
    tris(yellow, kit.C.yellow);
    tris(dark, 0x4d4e50);
    tris(tan, 0xcdbd9d);

    // the central island: planted ring, shrubs, a Celtic cross on steps, a chevron board for each approach
    {
      const g = new THREE.Group();
      const part = (geo, color, x, y, z, ry = 0) => {
        const m = new THREE.Mesh(geo, kit.mat(color));
        m.position.set(x, y, z);
        m.rotation.y = ry;
        m.castShadow = m.receiveShadow = true;
        g.add(m);
        return m;
      };
      const stone = 0xa8a49a, stoneHi = 0xc4c0b4, rf = R_IN - 1.5;
      part(new THREE.RingGeometry(rf - 0.7, rf + 0.7, 28).rotateX(-Math.PI / 2), 0x6b5240, 0, 0.05, 0);
      const FL = [0xd9677a, 0xf0c445, 0xf2efe6, 0xc9503f, 0x8d6bb8];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU, p = polar(rf + (i % 2 ? 0.28 : -0.28), a), h = 0.16 + dress() * 0.16;
        part(new THREE.BoxGeometry(0.34, h, 0.34), FL[(i >> 1) % FL.length], p[0], 0.05 + h / 2, p[1], a);
      }
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.2, p = polar(2.55, a), s = 0.5 + dress() * 0.3;
        part(new THREE.IcosahedronGeometry(s, 0), i % 3 ? 0x4d8a47 : 0x5f9a55, p[0], 0.05 + s * 0.35, p[1], a).scale.y = 0.7;
      }
      part(new THREE.CylinderGeometry(1.5, 1.6, 0.18, 8), stoneHi, 0, 0.14, 0);
      part(new THREE.CylinderGeometry(1.2, 1.3, 0.18, 8), stoneHi, 0, 0.32, 0);
      part(new THREE.BoxGeometry(0.95, 0.8, 0.95), stone, 0, 0.81, 0);
      part(new THREE.BoxGeometry(1.1, 0.12, 1.1), stoneHi, 0, 1.27, 0);
      part(new THREE.BoxGeometry(0.34, 2.6, 0.26), stone, 0, 2.55, 0);
      part(new THREE.BoxGeometry(1.5, 0.3, 0.26), stone, 0, 3.05, 0);
      part(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 12).rotateX(Math.PI / 2), stoneHi, 0, 3.07, 0);
      for (let k = 0; k < 4; k++) { // chevron boards: yellow with black chevrons, one facing each way in
        const b = new THREE.Group(), p = polar(R_IN - 0.6, -k * Q);
        b.position.set(p[0], 0, p[1]);
        b.rotation.y = -k * Q;
        g.add(b);
        const bp = (geo, color, x, y, z, rz = 0) => {
          const m = new THREE.Mesh(geo, kit.mat(color));
          m.position.set(x, y, z);
          m.rotation.z = rz;
          m.castShadow = true;
          b.add(m);
        };
        for (const x of [-0.5, 0.5]) bp(new THREE.BoxGeometry(0.08, 1.5, 0.08), 0x8d949c, x, 0.75, 0);
        bp(new THREE.BoxGeometry(1.7, 0.95, 0.07), 0x2a2e34, 0, 1.55, 0);
        bp(new THREE.BoxGeometry(1.6, 0.85, 0.08), kit.C.yellow, 0, 1.55, 0.015);
        for (const x of [-0.45, 0.35]) for (const sg of [-1, 1]) bp(new THREE.BoxGeometry(0.52, 0.13, 0.09), 0x1b1d21, x, 1.55 + sg * 0.14, 0.03, sg * 0.9);
      }
      kit.bake(g);
      scene.add(g);
      for (const [a, s, kind] of [[0.7, 0.8, 'ornamental'], [2.55, 0.85, 'ornamental'], [4.35, 0.55, 'round']]) {
        const p = polar(3.1, a);
        sc.tree(scene, p[0], p[1], 0, { kind, s, seed: sd() });
      }
    }
    kit.sign(scene, -ARM - 1, R_OUT + 3, 0, 'yield');
    for (const k of [1, 2, 3]) {
      const [x, z] = at(k, -ARM - 1, R_OUT + 3);
      kit.sign(scene, x, z, hdg(k, 0, 1), 'yield');
    }

    // buildings on both sides of every arm
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
      const line = (dv) => ({ from: at(k, s * (ARM + PW(k)), V0 + dv), to: at(k, s * (ARM + PW(k)), V1), side: s > 0 ? 'left' : 'right' });
      if (KIND[k] === 'town') sc.townRow(scene, { ...line(0), seed: sd(), depth: 9 });
      else if (KIND[k] === 'retail' && s < 0) sc.townRow(scene, { ...line(2), seed: sd(), depth: 9, setback: 10 });
      else sc.houseRow(scene, { ...line(0), seed: sd(), garden: 3.4 });
    }

    // the corner of each quadrant, between the arms
    for (const [sx, sz, style] of [[1, 1, 'shop'], [-1, 1, 'pub'], [-1, -1, 'shop'], [1, -1, 'shop']]) {
      sc.shopfront(scene, sx * 15.6, sz * 15.6, Math.atan2(-sx, -sz), { w: 6.5, d: 7, style, seed: sd() });
      sc.hedge(scene, [sx * 9.6, sz * 22.3], [sx * 22.3, sz * 22.3], { seed: sd() });
      sc.tree(scene, sx * 11, sz * 20.6, 0, { kind: dress() < 0.5 ? 'round' : 'ornamental', s: 0.9, seed: sd() });
      sc.tree(scene, sx * 20.6, sz * 11, 0, { kind: 'round', s: 0.95, seed: sd() });
    }

    // car park in front of the retail units: tarmac, painted bays, parked cars of different makes
    {
      const k = 3, u0 = -(ARM + PW(k)), depth = 10;
      const r = rectAt(k, u0 - 0.1, V0 + 2.8, u0 - depth, V1 - 0.5);
      kit.slab(scene, r, kit.C.road, 0.006);
      kit.roadPatch(scene, r, { seed: 11, wear: false, lift: 0.008 });
      const bays = [];
      for (let v = V0 + 4; v <= V1 - 0.8; v += 2.7) stripe(bays, at(k, u0 - depth + 5, v), at(k, u0 - depth + 0.5, v), 0.1, 0.02);
      stripe(bays, at(k, u0 - depth + 5, V0 + 4), at(k, u0 - depth + 5, V1 - 1.2), 0.1, 0.02);
      tris(bays, kit.C.white);
      for (let v = V0 + 5.35; v <= V1 - 1.5; v += 2.7) if (dress() < 0.68) carAt(k, u0 - depth + 2.6, v, -1, 0, pickModel(['hatchback', 'saloon', 'estate', 'smallCar', 'suv', 'hatchback']));
    }

    // cars waiting to come in, and a few driving out; they stay clear of the dotted line
    for (const k of [1, 2, 3]) {
      if (k !== exit && dress() < 0.85) {
        const model = pickModel(['hatchback', 'saloon', 'estate', 'smallCar', 'suv', 'van']);
        const sp = MODELS[model];
        const v = 14.9 + (sp.wb + sp.fo) - (sp.wb + sp.fo - sp.ro) / 2;
        extras.push(carAt(k, -LANE, v, 0, -1, model, {}, true).obstacle);
      }
    }
    for (let k = 0; k < 4; k++) if (k !== exit && dress() < 0.7) {
      extras.push(carAt(k, LANE, 34 + dress() * 16, 0, 1, pickModel(), {}, true).obstacle);
    }

    // street furniture in one mesh: lamp posts, belisha beacons, bins, keep-left bollards
    {
      const g = new THREE.Group();
      const part = (geo, color, x, y, z, rx = 0, ry = 0, parent = g) => {
        const m = new THREE.Mesh(geo, kit.mat(color));
        m.position.set(x, y, z);
        m.rotation.set(rx, ry, 0);
        m.castShadow = true;
        parent.add(m);
        return m;
      };
      const lamp = (x, z, h) => {
        const l = new THREE.Group();
        l.position.set(x, 0, z);
        l.rotation.y = h;
        g.add(l);
        part(new THREE.CylinderGeometry(0.16, 0.19, 0.6, 8), 0x7d858f, 0, 0.3, 0, 0, 0, l);
        part(new THREE.CylinderGeometry(0.06, 0.09, 6.6, 6), 0x5f7d62, 0, 3.3, 0, 0, 0, l);
        part(new THREE.BoxGeometry(0.1, 0.1, 1.3), 0x5f7d62, 0, 6.55, 0.6, 0, 0, l);
        part(new THREE.BoxGeometry(0.34, 0.1, 0.7), 0x44504a, 0, 6.5, 1.25, 0, 0, l);
        part(new THREE.BoxGeometry(0.28, 0.03, 0.58), 0xf6e7b0, 0, 6.43, 1.25, 0, 0, l);
      };
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
        for (const v of [k === 0 ? 33 : 24.5, 42, 54]) {
          const [x, z] = at(k, s * (ARM + 0.65), v + (s > 0 ? 0 : 3));
          lamp(x, z, hdg(k, -s, 0));
        }
        // belisha beacons either side of the zebra
        for (const dv of [-2.1, 2.1]) {
          const [x, z] = at(k, s * (ARM + 0.35), ZV(k) + dv);
          part(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6), 0xeeeeea, x, 1.2, z);
          part(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 6), 0x20242b, x, 0.6, z);
          part(new THREE.IcosahedronGeometry(0.17, 0), 0xf0a020, x, 2.5, z);
        }
        const [bx, bz] = at(k, s * (ARM + 1.4), V0 - 1.2);
        part(new THREE.CylinderGeometry(0.26, 0.23, 0.85, 8), 0x35573f, bx, 0.42, bz);
        part(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 8), 0x2a3a30, bx, 0.87, bz);
      }
      for (let k = 0; k < 4; k++) { // keep-left bollard on each splitter island
        const [x, z] = at(k, 0, 24.8);
        part(new THREE.CylinderGeometry(0.1, 0.12, 1.1, 6), 0xf1ede3, x, 0.58, z);
        part(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 12), 0x2f6fc0, x, 1.14, z);
      }
      kit.bake(g);
      scene.add(g);
    }

    // people on the footpaths, a bus stop, post boxes, a billboard
    {
      const SK = [0xc9503f, 0x3f6fa8, 0xe0b24a, 0x4f8a5a, 0xf2efe6, 0x8d6bb8, 0xd9877a];
      const poses = ['stand', 'walk', 'bag', 'stand'];
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
        if (dress() < 0.25) continue;
        const [x, z] = at(k, s * (ARM + 1.35 + dress() * 0.5), ZV(k) + (dress() < 0.5 ? -3.2 : 3.2));
        sc.pedestrian(scene, x, z, hdg(k, -s, 0) + (dress() - 0.5), { pose: poses[dress.int(0, 3)], shirt: SK[dress.int(0, SK.length - 1)], seed: sd() });
      }
      const [bx, bz] = at(1, ARM + 0.55, 38);
      sc.busShelter(scene, bx, bz, hdg(1, -1, 0));
      for (const [k, s, v] of [[2, 1, 28], [0, -1, 40]]) { const [x, z] = at(k, s * (ARM + 0.6), v); sc.postBox(scene, x, z, hdg(k, -s, 0)); }
      sc.billboard(scene, 33, -14, 0, { design: dress.int(0, 3), seed: sd() });
    }

    // trees behind the houses, then the hills and town on the skyline
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) sc.treeLine(scene, at(k, s * 31, 26), at(k, s * 31, 62), 10, sd(), { scale: 1.1 });
    sc.skyline(scene, { radius: 150, skirtInner: 110, seed: sd() });
    tris(kerbOut, kit.C.kerb);

    // is it coming from your right, too close to pull out in front of?
    const threat = () => {
      const s = mod(other.a - MERGE) * R_T; // metres to go to reach your entry
      return s < 2.1 + speed * 2.5 || s > TAU * R_T - 3.5;
    };

    // returns true if it had to brake hard for you
    function moveOther(dt) {
      const me = car.box();
      const onRing = Math.hypot(me.x, me.z) < R_OUT + 2;
      const myAngle = Math.atan2(me.x, me.z);
      const behindIt = mod(myAngle - other.a) < Math.PI;
      let want = speed, forced = false;
      if (onRing && behindIt && mod(myAngle - other.a) * R_T < 10) want = Math.max(speed, car.v + 0.8); // stay out of your way
      if (onRing && !behindIt) {
        for (let d = 0.4; d < 7; d += 0.4) {
          if (!boxesOverlap(boxAt(other.a - d / R_T, 1.05, 2.25), me)) continue;
          want = Math.min(speed, Math.max(0, d - 1.2));
          forced = want < speed * 0.4;
          break;
        }
      }
      other.v = want < other.v ? Math.max(want, other.v - 8 * dt) : Math.min(want, other.v + 3 * dt);
      const next = other.a - (other.v * dt) / R_T;
      // it never drives into you: if it cannot stop in time it stops dead
      if (boxesOverlap(boxAt(next, 1, 2.2), me) && !behindIt) other.v = 0;
      else other.a = next;
      other.stuck = other.v < 0.1 && boxesOverlap(boxAt(other.a, 1.2, 2.6), me) ? other.stuck + dt : 0;
      if (other.stuck > 4) Object.assign(other, { a: myAngle + Math.PI, stuck: 0 }); // never stay blocked
      drawOther(dt);
      return forced;
    }

    // ---------- rules ----------
    let entered = false, enteredAt = 0, prog = 0, lastAngle = 0, roundAgain = false, leftChecked = false;

    // which signal should be on right now
    const signalNow = () => {
      if (!entered) return goal.signal;
      return exit === 1 || prog > (exit - 1) * Q ? 'left' : null;
    };
    const missed = () => entered && (roundAgain || prog > exit * Q + 0.3) && armOf(car.x, car.z) !== exit;

    function enter(t) {
      entered = true;
      enteredAt = t;
      const mid = car.box();
      lastAngle = Math.atan2(mid.x, mid.z);
      prog = -lastAngle;
      if (!round.checkedWithin(8)) round.fault('check', 2, 'Did not check right');
      if (round.indicator !== goal.signal) round.fault('signal', 2, 'Wrong or missing signal');
      if (threat()) round.fault('yield', 3, 'Drove in front of a car');
    }

    // wrong way off: no penalty, you are put back on the ring to carry on round
    function goRound(arm) {
      const a = -arm * Q;
      const [x, z] = polar(R_T, a + 0.14);
      car.place(x, z, a - Q);
      prog -= wrapAngle(a - lastAngle); // keep the count of how far round you are
      lastAngle = a;
      roundAgain = true;
      other.a = a + Math.PI;
      drawOther(0);
      hud.toast('Go round again');
    }

    const nearLine = () => Math.hypot(...Object.values(offset(car.x, car.z, car.h, 3.45))) < R_OUT + 2.5;

    function next() {
      if (round.done) return null;
      const want = signalNow();
      const signal = round.indicator !== want ? want ?? round.indicator : null;
      let go = 'd';
      if (!entered && !round.checkedWithin(6)) go = 'check';
      else if (!entered && nearLine() && threat()) go = null; // wait
      return [signal, go].filter(Boolean);
    }

    function say() {
      const want = signalNow();
      if (!entered) {
        if (round.indicator !== want) return want ? `Signal ${want} for the ${goal.nth} exit` : 'Going straight: signal off';
        if (!round.checkedWithin(6)) return 'Press CHECK and look right';
        if (threat()) return 'Wait for the car on your right';
        return 'Clear. Drive on and turn left';
      }
      if (armOf(car.x, car.z) === exit && Math.hypot(car.x, car.z) > R_OUT - 1) {
        return want && round.indicator !== want ? 'Signal left now' : 'Drive into the yellow box';
      }
      if (want && round.indicator !== want) return round.lookedWithin('left', 8) ? 'Signal left now' : 'Check your mirror, then signal left';
      if (missed()) return 'Go round again';
      return `Follow the dots to the ${goal.nth} exit`;
    }

    function update(dt) {
      const t = round.elapsed;
      marker.position.y = 3 + Math.sin(t * 4) * 0.4;
      marker.rotation.y = t * 2;
      chevrons.forEach((c, i) => c.scale.setScalar(0.85 + 0.3 * Math.max(0, Math.sin(t * 5 - i * 1.3))));
      const forced = round.started ? moveOther(dt) : false;
      if (round.done) return;
      if (round.time > TIME_LIMIT) {
        round.fault('timeout', 3, 'Ran out of time');
        round.finish();
        return;
      }

      const mid = car.box();
      const r = Math.hypot(mid.x, mid.z);
      const arm = armOf(mid.x, mid.z);
      const nose = offset(car.x, car.z, car.h, 3.45);

      if (!entered && (Math.hypot(nose.x, nose.z) < R_OUT - 0.3 || (arm !== 0 && r > FINISH) || r > 30)) enter(t);
      if (entered) {
        if (forced && t - enteredAt < 3) round.fault('yield', 3, 'Drove in front of a car');
        const a = Math.atan2(mid.x, mid.z);
        prog -= wrapAngle(a - lastAngle);
        lastAngle = a;
        if (!leftChecked && arm === exit && r > R_OUT + 1.2 && prog > exit * Q - 0.6) {
          leftChecked = true;
          if (round.indicator !== 'left') round.fault('signal', 2, 'Wrong or missing signal');
        }
        if (arm === exit && r > FINISH && prog > exit * Q - 0.6) {
          hud.instruction('Nicely done!');
          round.finish();
          return;
        }
        if (r > R_OUT + 3.5) goRound(arm);
      }
      hud.instruction(say());
    }

    hud.instruction(say());

    return {
      // still camera over the middle; `ahead` cancels the engine's phone shift well enough once fitted
      camera: { mode: 'angled', yaw: HEADING.N, pitch: 0.85, dist: 48, ahead: 0 },
      focus: () => ({ x: 0, z: 2 }),
      controls: { wheel: true, d: 'D', r: true, hb: false, check: true, indicators: true },
      obstacles: [obstacle, ...extras],
      isRoad,
      // CHECK means different things here: going in, look ahead and to the right (traffic on the ring comes from there);
      // once on the ring, it is the left mirror and behind before you signal to leave
      lookDirs: () => (entered ? ['left', 'rear'] : ['front', 'right']),
      lookArc: () => (entered ? 'mirror' : 'frontRight'),
      onCheck() {
        if (round.done) return;
        if (!entered) hud.toast(threat() ? 'Looked right: a car is on the roundabout. Give way.' : 'Looked ahead and right: clear. Go.');
        else hud.toast('Mirror checked. Now signal left to leave.');
      },
      path: () => (missed() ? route.loop : route.first),
      next,
      update,
      // read-only facts for tests
      info: { exit, R_IN, R_OUT, R_T, FINISH, speed, other, threat, ground },
    };
  },
};

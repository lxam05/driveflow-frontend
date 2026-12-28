// Builds a playable level from a description of a real junction (see levels/finglas.js).
// Same rules as levels/airton.js: fixed timing from the first touch, deterministic traffic, the glow leads a clean run.
// Frame: the player starts heading north (-z); x is to their right. Road points come from OpenStreetMap,
// rotated so the approach points up the screen.
import { makeScenery } from './scenery.js';
import { drawSurroundings } from './surroundings.js';
import { HEADING, approach, boxCorners, distToPath, sideOfPath, centred, clamp, wrapAngle } from './math.js';

const RED = 0xff3b2a, AMBER = 0xffb020, GREEN = 0x37e87a;
const DIM = { red: 0x3b1511, amber: 0x3d2a08, green: 0x0f3a22 };
const CYCLE_RED = 0x9c4a40;
const CHECK_LASTS = 8; // seconds a look around stays good for

// ---- geometry ----
const segDist = (x, z, [ax, az], [bx, bz]) => distToPath([[ax, az], [bx, bz]], x, z);
function inPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// a path you can ask "where is s metres along?"
export function measure(pts) {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = at[at.length - 1];
  return {
    length,
    point(s) {
      const v = clamp(s, 0, length);
      let i = 1;
      while (i < pts.length - 1 && at[i] < v) i++;
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], t = (v - at[i - 1]) / (at[i] - at[i - 1] || 1);
      return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, h: Math.atan2(bx - ax, bz - az) };
    },
  };
}

// round every corner of a polyline with a curve that starts `cut` metres before it
export function smooth(pts, cut = 7) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const toward = (a) => {
      const d = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, k = Math.min(cut, d / 2) / d;
      return [c[0] + (a[0] - c[0]) * k, c[1] + (a[1] - c[1]) * k];
    };
    const a = toward(p), b = toward(n);
    for (let j = 0; j <= 12; j++) {
      const t = j / 12, u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// points along a circle, clockwise seen from above (the way traffic goes round a roundabout here)
export function arc(cx, cz, r, from, to) {
  while (to <= from) to += Math.PI * 2;
  const n = Math.ceil((to - from) / 0.2);
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n; // 0 = north of the centre
    return [cx + Math.sin(a) * r, cz - Math.cos(a) * r];
  });
}

// is the point anywhere near this road? A cheap look before measuring to every piece of it
const boxes = new WeakMap();
function nearRoad(road, x, z, reach) {
  let b = boxes.get(road);
  if (!b) {
    const xs = road.pts.map((p) => p[0]), zs = road.pts.map((p) => p[1]);
    boxes.set(road, b = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]);
  }
  return x >= b[0] - reach && x <= b[1] + reach && z >= b[2] - reach && z <= b[3] + reach;
}

export function onRoad(spec, x, z, margin = 0, except = null) {
  if ((spec.islands ?? []).some((p) => inPoly(x, z, p))) return false;
  const ring = spec.ring;
  if (ring) {
    const d = Math.hypot(x - ring.x, z - ring.z);
    if (d < ring.r) return false;
    if (d <= ring.R - margin && except !== ring) return true;
  }
  if ((spec.aprons ?? []).some((p) => p !== except && inPoly(x, z, p))) return true;
  return spec.roads.some((road) => road !== except && nearRoad(road, x, z, road.w / 2 - margin) && road.pts.some((p, i) => i && segDist(x, z, road.pts[i - 1], p) <= road.w / 2 - margin));
}

// ---- drawing ----
// short pieces running `off` metres to the right of a road's centre line, leaving out anything over another road
function pieces(spec, road, off, step = 1) {
  const m = measure(road.pts), out = [];
  const at = (s) => {
    const p = m.point(s);
    return [p.x - Math.cos(p.h) * off, p.z + Math.sin(p.h) * off];
  };
  for (let s = 0; s < m.length; s += step) {
    const a = at(s), b = at(Math.min(m.length, s + step));
    if (distToPath(spec.route, ...a) > 135) continue; // lost in the haze
    if (onRoad(spec, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.25, road)) continue;
    out.push({ a, b, s });
  }
  return out;
}

// Kerbs and painted lines are laid a metre at a time. Joined into one mesh they cost a phone one draw instead of hundreds.
function joined(THREE, scene, make) {
  const group = new THREE.Group(), data = { position: [], normal: [], color: [] };
  make(group);
  group.updateMatrixWorld(true);
  let material = null;
  group.traverse((m) => {
    if (!m.isMesh) return;
    material = m.material;
    const geo = m.geometry.applyMatrix4(m.matrixWorld);
    for (const name in data) for (const v of geo.attributes[name].array) data[name].push(v);
    geo.dispose();
  });
  if (!material) return;
  const geo = new THREE.BufferGeometry();
  for (const name in data) geo.setAttribute(name, new THREE.Float32BufferAttribute(data[name], 3));
  const mesh = new THREE.Mesh(geo, material);
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function drawRoads(THREE, kit, scene, spec) {
  const C = kit.C;
  const ribbon = (pts, w, color, lift) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], d = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / d) * (w / 2), nz = ((bx - ax) / d) * (w / 2);
      kit.poly(scene, [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], color, lift);
    }
    for (const [x, z] of pts.slice(1, -1)) kit.poly(scene, arc(x, z, w / 2, 0, Math.PI * 2), color, lift);
  };
  // two roads that end at the same spot meet at an angle: a disc there fills the wedge between them
  const joints = (roads, extra, colorOf, lift) => {
    const ends = roads.flatMap((r) => [r.pts[0], r.pts[r.pts.length - 1]].map((at) => ({ r, at })));
    ends.forEach(({ r, at }, i) => {
      const other = ends.find((e, j) => j > i && e.r !== r && Math.hypot(e.at[0] - at[0], e.at[1] - at[1]) < 0.3);
      if (other) kit.poly(scene, arc(...at, (Math.min(r.w, other.r.w) + extra) / 2, 0, Math.PI * 2), colorOf(r), lift);
    });
  };
  const paths = spec.roads.filter((r) => r.path !== false);
  for (const r of paths) ribbon(r.pts, r.w + 5.4, C.path, 0.004);
  joints(paths, 5.4, () => C.path, 0.004);
  const ring = spec.ring;
  if (ring) {
    kit.poly(scene, arc(ring.x, ring.z, ring.R + 2.7, 0, Math.PI * 2), C.path, 0.005);
    kit.poly(scene, arc(ring.x, ring.z, ring.R, 0, Math.PI * 2), C.road, 0.012);
  }
  for (const r of spec.roads) ribbon(r.pts, r.w, r.color ?? C.road, 0.012);
  joints(spec.roads, 0, (r) => r.color ?? C.road, 0.012);
  for (const p of spec.aprons ?? []) kit.poly(scene, p, C.road, 0.013);
  if (ring) {
    kit.poly(scene, arc(ring.x, ring.z, ring.r, 0, Math.PI * 2), C.grass, 0.03);
    kit.kerb(scene, arc(ring.x, ring.z, ring.r, 0, Math.PI * 2));
    joined(THREE, scene, (group) => {
      for (let i = 0; i < 90; i++) {
        const a = (i / 90) * Math.PI * 2, x = ring.x + Math.sin(a) * ring.R, z = ring.z - Math.cos(a) * ring.R;
        if (onRoad(spec, x, z, 0.25, ring)) continue;
        const x1 = ring.x + Math.sin(a + 0.07) * ring.R, z1 = ring.z - Math.cos(a + 0.07) * ring.R;
        kit.kerb(group, [[x, z], [x1, z1]]);
      }
    });
  }
  joined(THREE, scene, (group) => {
    for (const r of spec.roads) {
      for (const side of [-1, 1]) {
        if (r.path !== false) for (const p of pieces(spec, r, side * (r.w / 2 + 0.09))) kit.kerb(group, [p.a, p.b]);
        if (r.cycle) {
          const inner = r.w / 2 - r.cycle;
          for (const p of pieces(spec, r, side * (r.w / 2 - r.cycle / 2))) kit.line(group, p.a, p.b, { color: CYCLE_RED, width: r.cycle, lift: 0.016 });
          for (const p of pieces(spec, r, side * inner)) kit.line(group, p.a, p.b, { width: 0.1, lift: 0.024 });
        }
        if (r.yellow) for (const p of pieces(spec, r, side * (r.w / 2 - 0.35))) kit.line(group, p.a, p.b, { color: C.yellow, double: true, width: 0.08 });
      }
      if (r.centre) {
        for (const p of pieces(spec, r, r.centreAt ?? 0)) {
          if (r.centre === 'dash' && p.s % 6 >= 2.4) continue;
          kit.line(group, p.a, p.b, { lift: 0.024 });
        }
      }
    }
  });
  for (const p of spec.islands ?? []) {
    kit.poly(scene, p, 0xbdb9b0, 0.032);
    kit.kerb(scene, [...p, p[0]]);
  }
}

function makeSignals(THREE, kit, scene, spec) {
  const heads = { A: [], B: [] };
  for (const { group, x, z, h } of spec.signals ?? []) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = h;
    scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 3.3, 8), new THREE.MeshLambertMaterial({ color: 0x8d9199 }));
    pole.position.y = 1.65; pole.castShadow = true;
    g.add(pole);
    kit.box(g, 0.46, 1.16, 0.03, 0xf2f0ea, 0, 2.32, 0.02, { cast: false });
    kit.box(g, 0.3, 1.0, 0.26, 0x1b1d21, 0, 2.35, 0);
    const lamps = [['red', RED, 0.83], ['amber', AMBER, 0.5], ['green', GREEN, 0.17]].map(([name, on, y]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: DIM[name] }));
      m.position.set(0, 2.35 + y, 0.145);
      g.add(m);
      return { m, name, on };
    });
    heads[group].push((state) => {
      for (const l of lamps) l.m.material.color.setHex(state.includes(l.name) ? l.on : DIM[l.name]);
    });
  }
  return (lights) => { for (const g of ['A', 'B']) for (const set of heads[g]) set(lights[g]); };
}

function cyclistMesh(THREE, kit, scene) {
  const g = new THREE.Group();
  for (const z of [-0.55, 0.55]) {
    const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 6, 18).rotateY(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x1b1d21 }));
    w.position.set(0, 0.37, z);
    g.add(w);
  }
  kit.box(g, 0.07, 0.07, 1.1, 0x2a6fb0, 0, 0.55, 0);
  kit.box(g, 0.34, 0.6, 0.26, 0xf0d21e, 0, 0.95, -0.05); // hi-vis
  kit.box(g, 0.24, 0.24, 0.24, 0xd9a27c, 0, 1.58, 0.08);
  kit.box(g, 0.28, 0.12, 0.3, 0xffffff, 0, 1.8, 0.08);
  scene.add(g);
  return g;
}

export function realJunction(spec) {
  return {
    id: spec.id,
    name: spec.name,
    brief: spec.brief,
    build({ THREE, kit, scene, rng, round, car, hud }) {
      const sc = makeScenery(kit);
      const seed = Math.floor(rng.range(1, 9000));
      const start = spec.start;
      car.place(start.x, start.z, HEADING.N);
      const obstacles = [];

      // ---------- the place ----------
      kit.ground(scene, spec.ground);
      drawRoads(THREE, kit, scene, spec);
      drawSurroundings({ THREE, kit, scene, spec, seed, isRoad: (x, z, wider = 0) => onRoad(spec, x, z, -wider) });
      spec.decorate?.({ THREE, kit, scene, sc, seed });
      sc.skyline(scene, { radius: 220, seed });
      const showLights = makeSignals(THREE, kit, scene, spec);
      const phases = (t) => (spec.phases ? spec.phases(((spec.phaseStart ?? 0) + t) % spec.cycle) : { A: 'green', B: 'green' });

      // ---------- people and traffic ----------
      const colours = [0xb04a3f, 0xe9e8e3, 0xd6b13a, 0x7d5bb0, 0x3f6f9a, 0x3f6f52, 0xaeb4bb, 0x24272c];
      const movers = [];
      for (const [n, stream] of spec.traffic.entries()) {
        const path = measure(stream.pts);
        for (const [i, s0] of stream.at.entries()) {
          let mesh, hw, hl, mid, nose, spec3 = null;
          if (stream.cyclist) {
            mesh = cyclistMesh(THREE, kit, scene);
            hw = 0.35; hl = 0.9; mid = 0; nose = 0.9;
          } else {
            const model = rng.pick(['hatchback', 'saloon', 'estate', 'suv', 'van', 'smallCar']);
            spec3 = kit.vehicles.MODELS[model];
            mesh = kit.trafficCar(scene, 500, 0, 0, { model, color: rng.pick(colours), seed: seed + n * 10 + i }).mesh;
            hw = spec3.W / 2; hl = (spec3.wb + spec3.fo + spec3.ro) / 2; mid = (spec3.wb + spec3.fo - spec3.ro) / 2; nose = spec3.wb + spec3.fo;
          }
          const ob = { x: 500, z: 0, h: 0, hw, hl, name: stream.cyclist ? 'a cyclist' : 'a car' };
          obstacles.push(ob);
          movers.push({ stream, path, s: s0, v: stream.speed, mid, nose, len: hl * 2, hw, mesh, ob, cyclist: !!stream.cyclist });
        }
      }
      const walkers = (spec.walkers ?? []).map((w, i) => {
        const len = Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1]);
        const mesh = sc.pedestrian(scene, w.from[0], w.from[1], 0, { seed: seed + i, pose: w.pose ?? 'walk' });
        mesh.rotation.y = Math.atan2(w.to[0] - w.from[0], w.to[1] - w.from[1]);
        const ob = { x: 500, z: 0, h: 0, hw: 0.3, hl: 0.3, name: 'a pedestrian' };
        obstacles.push(ob);
        return { ...w, len, mesh, ob, T: 0 };
      });
      const walkerAt = (w, T) => {
        const s = (T - w.t0) * w.v;
        if (s <= 0 || s >= w.len) return null;
        return [w.from[0] + ((w.to[0] - w.from[0]) * s) / w.len, w.from[1] + ((w.to[1] - w.from[1]) * s) / w.len];
      };

      // ---------- state ----------
      let t0 = null, T = 0;
      let lights = phases(0);
      const fresh = () => ({ stopped: false, stopFront: null, crossed: false, committed: false, checkedAt: -99, exitSignalled: false });
      let st = fresh();
      let lineSum = 0, lineTime = 0;
      const path = smooth(spec.route, spec.cornerCut ?? 7);
      const quality = (d) => Math.max(0, 1 - Math.max(0, d - 0.5) / 2);

      const extent = () => {
        const pts = boxCorners(car.box());
        const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z);
        return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
      };
      const front = () => extent().minZ;
      const green = () => spec.control !== 'lights' || lights.A === 'green';
      const checked = () => round.elapsed - st.checkedAt <= CHECK_LASTS;
      const atLine = () => front() < spec.lineZ + 1.2;
      const inZone = (x, z) => spec.zones.some((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1);

      // How far along its path each stream is out of the player's way. A car that joins the player's line going the same
      // way is out of it once past the joining point: it is in front and driving away, and pulling out behind it is giving
      // way properly. A car that cuts across is out of it once its back end is clear of the line.
      const mine = measure(path);
      const ours = [];
      for (let d = 0; d < mine.length; d += 0.5) { const q = mine.point(d); if (q.z < spec.lineZ) ours.push(q); }
      const gone = new Map(spec.traffic.map((stream) => {
        const theirs = measure(stream.pts);
        let across = Infinity;
        for (let s = 0; s < theirs.length; s += 0.5) {
          const p = theirs.point(s);
          if (!inZone(p.x, p.z)) continue;
          for (const q of ours) {
            const d = Math.hypot(p.x - q.x, p.z - q.z);
            if (d < 1.5 && Math.abs(wrapAngle(p.h - q.h)) < 0.8) return [stream, { at: s, rear: false }];
            if (d < 2) across = s;
          }
        }
        return [stream, { at: across, rear: true }];
      }));
      const isGone = (m, middle) => { const g = gone.get(m.stream); return middle - (g.rear ? m.len / 2 : 0) > g.at; };

      // will anything be in the way in the next `spec.gap` seconds? The glow asks for a second more,
      // so a driver who goes the moment it says go is never caught out by a car arriving while they move off
      function clear(spare = 0) {
        for (let t = 0; t <= (spec.gap ?? 3.5) + spare; t += 0.25) {
          for (const m of movers) {
            const s = (m.s + m.v * t) % m.path.length;
            if (isGone(m, s + m.nose / 2)) continue;
            const p = m.path.point(s + m.nose / 2);
            if (inZone(p.x, p.z)) return false;
          }
          for (const w of walkers) {
            const p = walkerAt(w, T + t);
            if (p && inZone(p[0], p[1])) return false;
          }
        }
        return true;
      }

      // distance to the player along a car's own path, or null
      function playerAhead(m) {
        const b = car.box(), sin = Math.sin(b.h), cos = Math.cos(b.h);
        for (let d = 0; d <= 9; d += 0.5) {
          const p = m.path.point(m.s + m.nose + d);
          const dx = p.x - b.x, dz = p.z - b.z;
          if (Math.abs(dx * sin + dz * cos) <= b.hl + 0.2 && Math.abs(dx * cos - dz * sin) <= b.hw + m.hw) return d;
        }
        return null;
      }

      function place(m, dt) {
        const p = m.path.point(m.s);
        const rear = m.path.point(m.s + m.nose * 0.7);
        const h = Math.atan2(rear.x - p.x, rear.z - p.z) || p.h;
        m.ob.x = p.x + Math.sin(h) * m.mid;
        m.ob.z = p.z + Math.cos(h) * m.mid;
        m.ob.h = h;
        if (m.cyclist) { m.mesh.position.set(p.x, 0, p.z); m.mesh.rotation.y = h; } else kit.syncCar(m.mesh, { x: p.x, z: p.z, h, v: m.v, steerAngle: 0 }, dt, { braking: m.v < m.stream.speed - 0.8, time: round.elapsed });
      }

      function moveTraffic(dt) {
        for (const m of movers) {
          const L = m.path.length;
          let room = Infinity; // how far this one may still travel
          const stop = m.stream.stop;
          if (stop !== undefined) {
            const light = lights[m.stream.group], toLine = stop - (m.s + m.nose);
            const canStop = toLine > (m.v * m.v) / 7 + 0.4;
            if (toLine > -0.05 && (light === 'red' || light === 'redamber' || (light === 'amber' && canStop))) room = toLine - 0.6;
          }
          for (const o of movers) {
            if (o === m || o.stream !== m.stream) continue;
            const gap = (o.s - m.s + L) % L;
            room = Math.min(room, gap - o.len - 1.8);
          }
          const d = playerAhead(m);
          if (d !== null) room = Math.min(room, d - 1.2);
          const wanted = clamp(room * 1.4, 0, m.stream.speed);
          m.v = approach(m.v, wanted, (wanted > m.v ? 2.6 : 6) * dt);
          m.s = (m.s + Math.min(m.v * dt, Math.max(0, room))) % L;
          place(m, dt);
        }
      }

      function moveWalkers() {
        for (const w of walkers) {
          const p = walkerAt(w, T);
          w.mesh.visible = !!p;
          if (p) w.mesh.position.set(p[0], 0, p[1]);
          w.ob.x = p ? p[0] : 500;
          w.ob.z = p ? p[1] : 0;
        }
      }

      // ---------- rules ----------
      const needSignal = spec.indicator ?? null;
      const word = needSignal === 'left' ? 'left' : 'right';

      function rules() {
        const ext = extent();
        if (!st.crossed && Math.abs(car.v) < 0.15 && ext.minZ >= spec.lineZ - 0.3 && ext.minZ <= spec.lineZ + 4.5) {
          st.stopped = true;
          st.stopFront = ext.minZ;
        }
        if (!st.crossed && ext.minZ < spec.lineZ - 0.05 && Math.abs(car.x - spec.laneX) < 9) {
          st.crossed = true;
          if (needSignal && round.indicator !== needSignal) round.fault('signal', 2, `No signal: always signal ${word} before the junction`);
          if (!needSignal && round.indicator) round.fault('signal', 2, 'Wrong signal: no signal going in when you are going straight on');
          if (spec.control === 'lights') {
            if (lights.A === 'red' || lights.A === 'redamber') round.fault('red-light', 3, 'Red light: you must stop behind the line');
            else if (lights.A === 'amber') round.fault('amber', 2, 'Amber means stop, if you can do it safely');
          }
          if (spec.control === 'stop' && !st.stopped) round.fault('stop', 3, 'Stop sign: you must come to a full stop at the line');
          if (spec.laneOk && !spec.laneOk(car.x)) round.fault('lane', 2, spec.laneMsg);
          if (!checked()) round.fault('check', 2, spec.checkMsg ?? 'No look left and right before going');
          if (spec.control !== 'yield') {
            const gap = (st.stopFront ?? spec.lineZ + 2.5) - spec.lineZ;
            const mustStop = spec.control === 'stop';
            round.rate('line', 'Stopping at the line', st.stopped ? 1 - Math.max(0, Math.abs(gap - 0.6) - 0.5) / 3 : mustStop ? 0 : 0.55, 3);
          }
        }
        if (st.crossed && !st.committed && (spec.commit ? spec.commit(ext) : true)) {
          st.committed = true;
          if (!clear()) round.fault('yield', 3, spec.yieldMsg);
        }
        if (spec.exit && st.crossed && !st.exitSignalled && spec.exit.due(car)) {
          st.exitSignalled = true;
          if (round.indicator !== spec.exit.signal) round.fault('exit-signal', 2, spec.exit.msg);
        }

        if (st.crossed && Math.hypot(car.x - spec.finish.x, car.z - spec.finish.z) < 4.5) {
          hud.instruction('Well done!');
          const off = Math.abs(sideOfPath(path, car.x, car.z));
          round.rate('follow', 'Following the line', lineTime ? lineSum / lineTime : 1, 4);
          if (sideOfPath(path, car.x, car.z) < -2) round.fault('wrong-lane', 3, 'Finished on the wrong side of the road');
          round.rate('position', 'Lane position', 1 - Math.max(0, off - 0.6) / 1.6, 2);
          round.finish();
        } else if (round.time > 150) {
          round.fault('timeout', 3, 'Ran out of time');
          round.finish();
        } else if (distToPath(path, car.x, car.z) > 11) {
          hud.toast('Off course. Back to the start.');
          car.place(start.x, start.z, HEADING.N);
          st = fresh();
          round.indicator = null;
        }
      }

      const turning = () => {
        let i = 0, best = Infinity;
        path.forEach(([x, z], k) => { const d = Math.hypot(x - car.x, z - car.z); if (d < best) { best = d; i = k; } });
        const a = path[Math.min(i + 3, path.length - 1)], b = path[Math.max(0, Math.min(i + 3, path.length - 1) - 1)];
        return Math.abs(wrapAngle(Math.atan2(a[0] - b[0], a[1] - b[1]) - car.h)) > 0.25;
      };
      const go = (extra = []) => (turning() ? ['d', 'wheel', ...extra] : extra.length ? ['d', ...extra] : 'd');

      function next() {
        if (round.done) return null;
        if (!st.crossed) {
          if (needSignal && round.indicator !== needSignal) return needSignal;
          if (!needSignal && round.indicator) return round.indicator;
          if (!atLine()) return go();
          if (spec.control === 'stop' && !st.stopped) return null;
          if (!green()) return null;
          if (!checked()) return 'check';
          return spec.commit || clear(1) ? 'd' : null;
        }
        if (!st.committed && spec.holdAt?.(extent()) && !clear(1)) return null;
        if (spec.exit && spec.exit.soon(car) && round.indicator !== spec.exit.signal) return go([spec.exit.signal]);
        return go();
      }

      function instruct() {
        const t = spec.text;
        if (st.crossed) {
          if (!st.committed && spec.holdAt?.(extent()) && !clear(1)) return t.hold;
          if (spec.exit && spec.exit.soon(car) && round.indicator !== spec.exit.signal) return 'Signal left now: press {SIGL}.';
          return turning() ? 'Steer along the dots.' : 'Keep going to the green box.';
        }
        if (needSignal && round.indicator !== needSignal) return `Signal ${word}: press ${needSignal === 'left' ? '{SIGL}' : '{SIGR}'}.`;
        if (!needSignal && round.indicator) return 'Going straight on: cancel that signal.';
        if (!atLine()) return t.approach;
        if (spec.control === 'stop' && !st.stopped) return t.stop;
        if (!green()) return lights.A === 'amber' ? 'Amber: stop at the line.' : 'Red. Wait at the line for green.';
        if (!checked()) return t.check;
        return spec.commit || clear(1) ? t.go : t.wait;
      }

      // ---------- learner aids ----------
      kit.guide(scene, path);
      const laneHelp = kit.targetZone(scene, spec.laneX, spec.lineZ + 8, HEADING.N, 2.7, 10, 0x59d98e);
      const stopHelp = kit.targetZone(scene, spec.laneX, spec.lineZ + 0.9, HEADING.N, 2.7, 1.5, 0xffd54a);
      const finishZone = kit.targetZone(scene, spec.finish.x, spec.finish.z, spec.finish.h, 3.4, 4.2, 0x59d98e);
      const tipped = new Set();
      const tip = (id) => {
        const text = spec.tips[id];
        if (!text || tipped.has(id) || round.done) return;
        tipped.add(id);
        hud.toast(text);
      };

      const api = {
        camera: { mode: 'angled', yaw: HEADING.N + 0.2, pitch: 0.88, dist: 42, ahead: 7 },
        controls: { wheel: true, d: 'D', r: true, hb: false, check: true, indicators: true },
        obstacles,
        path,
        next,
        clear,
        isRoad: (x, z) => onRoad(spec, x, z),
        lookArc: 'front',
        lookDirs: ['left', 'front', 'right'],
        info: { dir: spec.turn, sign: spec.control, cars: movers.length },
        drive(dt, input) {
          car.update(dt, input.drive ? input : { ...input, brake: true });
          if (!st.crossed && front() < spec.lineZ + 9 && car.v > 2.8) car.v = approach(car.v, 2.8, 6 * dt);
        },
        focus() {
          return { x: car.x + Math.sin(car.h) * 1.5, z: car.z + Math.cos(car.h) * 1.5 };
        },
        onCheck() {
          if (!st.crossed && front() > spec.lineZ + 8) return;
          if (green()) st.checkedAt = round.elapsed;
          hud.toast(clear() ? 'Looked left and right: clear.' : 'Looked: something is coming. Wait.');
        },
        update(dt) {
          if (round.done) return;
          if (round.started && t0 === null) t0 = round.elapsed - dt;
          T = t0 === null ? 0 : round.elapsed - t0;
          lights = phases(T);
          showLights(lights);
          moveWalkers();
          if (round.started) moveTraffic(dt);
          rules();
          if (round.started && !round.done && Math.abs(car.v) > 0.2) {
            lineSum += quality(distToPath(path, car.x, car.z)) * dt;
            lineTime += dt;
            hud.gauge('line', 'Road position', centred(-sideOfPath(path, car.x, car.z), 2.5), [0.4, 0.6]);
          }
          laneHelp.visible = !st.crossed && front() > spec.lineZ + 4;
          stopHelp.visible = !st.crossed;
          stopHelp.scale.x = 1 + Math.sin(round.elapsed * 5) * 0.04;
          finishZone.scale.x = 1 + Math.sin(round.elapsed * 4) * 0.05;
          if (round.started && !st.crossed) {
            if (needSignal && round.indicator === needSignal) tip('signal');
            if (atLine()) tip('line');
            if (atLine() && green() && checked() && !clear()) tip('hazard');
          }
          if (st.crossed && turning()) tip('turn');
          if (!round.done) hud.instruction(instruct());
        },
      };
      showLights(lights);
      moveWalkers();
      for (const m of movers) place(m, 0);
      return api;
    },
  };
}

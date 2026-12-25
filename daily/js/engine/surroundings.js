// Draws what stands around a real junction: buildings with windows and roofs, front gardens, fields, woods, walls, hedges, parked cars.
// A level describes the place (levels/scenery/<id>.js) in the level's own metres; everything here is only for looks, nothing can be hit.
//
//   ground:    colour of the open ground, when it is not grass
//   buildings: { pts, h, kind, wall, roof, shape, front, garden, sign }
//              kind: house | bungalow | garage | shop | shed (industrial unit) | office | flats | school | church | barn
//              h: height of the walls. shape: 'gable' | 'flat' | 'hip'. front: [x, z] it faces (else the nearest road). garden: false for none.
//              wall, roof, sign: colours, when the usual mix for the kind is wrong
//   areas:     { pts, kind, trees, animals, color }
//              kind: grass | lawn | field | crop | wood | scrub | paved | path | gravel | water | pitch. trees: metres between trees.
//              later areas are drawn on top of earlier ones. animals: ['cow' | 'sheep' | 'bale', how many]
//   lines:     { pts, kind, h, color, gap }   kind: wall | stone | brick | hedge | hedgerow | fence | railing | palisade | post (posts and wire) | guardrail | trees (gap: metres apart)
//              kind 'cars': a row of parked cars along the line, side by side (gap: 2.6) or nose to tail (gap: 6, turn: 0); fill: how full, 0 to 1
//   trees:     [x, z, kind, size]             kind: round | tall | conifer | poplar | ornamental | bush
//   cars:      { x, z, h, model, color }      parked, off the road
// Anything that would land on a road is left out, so a hedge can be drawn straight across a gateway.
import { distToPath } from './math.js';

const FAR = 135;   // metres from the drive: past this the haze hides everything
const CLOSE = 45;  // nearer than this each building is its own piece, so it can go see-through on its own

const WALLS = {
  house: [0xf1ece0, 0xeee5d0, 0xf5f3ec, 0xe6dccb, 0xd9cfc0, 0xb06a52, 0xe9dcae, 0xd7dcdf],
  bungalow: [0xf5f3ec, 0xf1ece0, 0xeee5d0, 0xe6dccb], garage: [0xe6dccb, 0xd9d6cf],
  shop: [0xe9dfc8, 0xd9d6cf, 0xe8c8c0, 0xb8c4cc, 0xf0ece2, 0xa65f4a], shed: [0xaeb3b8, 0x9fb2c4, 0xc9ccd1, 0xd6d3ca],
  office: [0xc9ccd1, 0xd9d6cf, 0xb9a48c], flats: [0xd9d6cf, 0xb06a52, 0xe6dccb], school: [0xe6dccb, 0xb06a52, 0xd9d6cf], church: [0xa8a398], barn: [0xb9b6ae, 0x8f9a93],
};
const ROOFS = {
  house: [0x4f5663, 0x474d58, 0x5c5a62, 0x5b4a44], bungalow: [0x4f5663, 0x5c5a62, 0x6a4a3e], garage: [0x5c5a62], shop: [0x4f5663, 0x5c6066], shed: [0x8d959f, 0x7d8590, 0x9aa0a6],
  office: [0x6b6f77], flats: [0x6b6f77, 0x5c6066], school: [0x5c6066, 0x6b6f77], church: [0x474d58], barn: [0x7a4a3c, 0x6b7a72],
};
const FLAT = new Set(['office', 'flats']);
const PITCH = { house: 0.6, bungalow: 0.48, garage: 0.4, shop: 0.55, shed: 0.16, school: 0.35, church: 1.2, barn: 0.4 };
const GROUND = {
  grass: 0x7fa658, lawn: 0x78ad63, field: 0x8db35c, crop: 0xc2ad6b, wood: 0x4f7a3e, scrub: 0x6f8f4c,
  paved: 0x8a8782, path: 0xd4c4a2, gravel: 0xb5ab98, water: 0x5f8ea3, pitch: 0x6fae58,
};
const DOORS = [0x2f5d8a, 0x9a3b34, 0x2f6b4a, 0xd2a843, 0x25272c, 0x6b5a8a, 0x3f7f86];
const FASCIA = [0x2f5d4a, 0x7a2f3a, 0x2d4a6b, 0xb9863a, 0x3d3d44, 0x4a7a86];
const TRIM = 0xf4f1ea, GLASS = 0x40566b, GLASS_HI = 0x8fa9bd, PLINTH = 0x8e8a82, CAP = 0xd8d3c8;
const LEAF = [0x4d8a47, 0x5a9650, 0x437f46], LEAF_HI = 0x86b866, HEDGE = 0x4a7d3f, HEDGE_HI = 0x5f9450, TRUNK = 0x6b4f3a, BLOSSOM = [0xd99aa8, 0x9ec35a, 0x9a5a6a];

const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const gapOf = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
function random(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function inside(x, z, poly) {
  let yes = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) yes = !yes;
  }
  return yes;
}
const areaOf = (pts) => pts.reduce((sum, p, i) => { const q = pts[(i + 1) % pts.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;

// Triangles collected into one mesh. Every face gets a flat normal and one colour.
function makeBatch(THREE, material) {
  const position = [], normal = [], color = [], c = new THREE.Color();
  // a flat convex face [[x, y, z], ...]; `out` is roughly which way it looks
  function face(p, hex, out) {
    const [a, b, d] = p;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n);
    if (len < 1e-6) return;
    const flip = n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0;
    n = n.map((k) => (flip ? -k : k) / len);
    c.setHex(hex);
    for (let i = 1; i < p.length - 1; i++) {
      for (const q of flip ? [p[0], p[i + 1], p[i]] : [p[0], p[i], p[i + 1]]) {
        position.push(q[0], q[1], q[2]); normal.push(n[0], n[1], n[2]); color.push(c.r, c.g, c.b);
      }
    }
  }
  // upright rectangle from a to b (ground points), pushed `off` metres along the outward normal n
  function panel(a, b, y0, y1, hex, n, off = 0) {
    const [ax, az, bx, bz] = [a[0] + n[0] * off, a[1] + n[1] * off, b[0] + n[0] * off, b[1] + n[1] * off];
    face([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], hex, [n[0], 0, n[1]]);
  }
  // long box along a..b, w wide
  function bar(a, b, w, y0, y1, hex, top = hex) {
    const d = gapOf(a, b) || 1, nx = -(b[1] - a[1]) / d, nz = (b[0] - a[0]) / d, k = w / 2;
    const L = [a[0] + nx * k, a[1] + nz * k], M = [b[0] + nx * k, b[1] + nz * k], R = [a[0] - nx * k, a[1] - nz * k], S = [b[0] - nx * k, b[1] - nz * k];
    panel(L, M, y0, y1, hex, [nx, nz]);
    panel(R, S, y0, y1, hex, [-nx, -nz]);
    panel(L, R, y0, y1, hex, [-(b[0] - a[0]) / d, -(b[1] - a[1]) / d]);
    panel(M, S, y0, y1, hex, [(b[0] - a[0]) / d, (b[1] - a[1]) / d]);
    face([[L[0], y1, L[1]], [M[0], y1, M[1]], [S[0], y1, S[1]], [R[0], y1, R[1]]], top, [0, 1, 0]);
  }
  // copy of a ready-made shape { p, n } scaled and moved
  function stamp(shape, x, y, z, sx, sy, hex, turn = 0) {
    c.setHex(hex);
    const cos = Math.cos(turn), sin = Math.sin(turn);
    for (let i = 0; i < shape.p.length; i += 3) {
      const [px, py, pz] = [shape.p[i], shape.p[i + 1], shape.p[i + 2]], [nx, ny, nz] = [shape.n[i], shape.n[i + 1], shape.n[i + 2]];
      position.push(x + (px * cos + pz * sin) * sx, y + py * sy, z + (pz * cos - px * sin) * sx);
      normal.push(nx * cos + nz * sin, ny, nz * cos - nx * sin);
      color.push(c.r, c.g, c.b);
    }
  }
  function mesh(parent, { cast = true } = {}) {
    if (!position.length) return null;
    const geo = new THREE.BufferGeometry();
    for (const [name, data] of [['position', position], ['normal', normal], ['color', color]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
    const m = new THREE.Mesh(geo, material);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  return { face, panel, bar, stamp, mesh };
}

// Rectangles that cover a footprint, in the footprint's own axes: one roof each
function rectangles(pts) {
  let long = 0, angle = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], d = gapOf(p, q); if (d > long) { long = d; angle = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const local = pts.map(([x, z]) => [x * cos + z * sin, z * cos - x * sin]);
  const world = ([u, v]) => [u * cos - v * sin, u * sin + v * cos];
  const total = Math.abs(areaOf(local));
  const us = local.map((p) => p[0]), vs = local.map((p) => p[1]);
  const box = [Math.min(...us), Math.min(...vs), Math.max(...us), Math.max(...vs)];
  const size = (r) => (r[2] - r[0]) * (r[3] - r[1]);
  if (total / size(box) > 0.86) return { rects: [box], world, covered: 1 };
  const cuts = (list) => [...list].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 0.6);
  const U = cuts(us), V = cuts(vs), free = new Set();
  if (U.length > 14 || V.length > 14) return { rects: [], world, covered: 0 };
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) if (inside((U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2, local)) free.add(i * 100 + j);
  const all = new Set(free), rects = [];
  let covered = 0;
  while (free.size && rects.length < 5) {
    let best = null;
    for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < V.length - 1; j++) for (let k = i; k < U.length - 1; k++) for (let l = j; l < V.length - 1; l++) {
      let fits = true, fresh = 0;
      for (let a = i; a <= k && fits; a++) for (let b = j; b <= l; b++) {
        if (!all.has(a * 100 + b)) { fits = false; break; }
        if (free.has(a * 100 + b)) fresh += (U[a + 1] - U[a]) * (V[b + 1] - V[b]);
      }
      if (fits && fresh > (best?.fresh ?? 0)) best = { fresh, i, j, k, l };
    }
    if (!best || best.fresh < 3) break;
    for (let a = best.i; a <= best.k; a++) for (let b = best.j; b <= best.l; b++) free.delete(a * 100 + b);
    rects.push([U[best.i], V[best.j], U[best.k + 1], V[best.l + 1]]);
    covered += best.fresh;
  }
  return { rects, world, covered: covered / total };
}

export function drawSurroundings({ THREE, kit, scene, spec, seed = 1, isRoad = () => false }) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const batch = () => makeBatch(THREE, material);
  const tint = new THREE.Color();
  const shade = (hex, f) => { tint.setHex(hex); tint.r = Math.min(1, tint.r * f); tint.g = Math.min(1, tint.g * f); tint.b = Math.min(1, tint.b * f); return tint.getHex(); };
  const route = spec.route ?? [[0, 0], [0, -1]], roads = spec.roads ?? [], buildings = spec.buildings ?? [];
  const fromDrive = (x, z) => distToPath(route, x, z);
  const pick = (rng, list) => list[Math.floor(rng() * list.length) % list.length];

  // Loose things (trees, walls, cows) share a mesh with their neighbours: small squares near the drive, big ones further away
  const cells = new Map();
  function cellAt(x, z) {
    const near = fromDrive(x, z) < 30, size = near ? 9 : 34, key = `${near}:${Math.floor(x / size)}:${Math.floor(z / size)}`;
    if (!cells.has(key)) cells.set(key, batch());
    return cells.get(key);
  }
  const shapeOf = (geo) => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); return { p: [...g.attributes.position.array], n: [...g.attributes.normal.array] }; };
  const blobs = [1, 2, 3, 4].map((k) => {
    const geo = new THREE.IcosahedronGeometry(1, 0), p = geo.attributes.position, rng = random(k * 77), moved = new Map();
    for (let i = 0; i < p.count; i++) {
      const key = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
      if (!moved.has(key)) moved.set(key, [0, 0, 0].map(() => (rng() - 0.5) * 0.4));
      const o = moved.get(key);
      p.setXYZ(i, p.getX(i) + o[0], p.getY(i) + o[1], p.getZ(i) + o[2]);
    }
    return shapeOf(geo);
  });
  const trunk = shapeOf(new THREE.CylinderGeometry(0.6, 1, 1, 5, 1, true).translate(0, 0.5, 0)), cone = shapeOf(new THREE.ConeGeometry(1, 1, 7, 1, true).translate(0, 0.5, 0));

  const parked = [...(spec.cars ?? [])];

  // ---------- plants ----------
  function tree(x, z, kind = 'round', s = 1, rng = Math.random) {
    if (isRoad(x, z, kind === 'bush' ? 0.8 : 1) || fromDrive(x, z) > FAR) return;
    const b = cellAt(x, z), turn = rng() * 6.28, blob = () => pick(rng, blobs), leaf = shade(pick(rng, LEAF), 0.9 + rng() * 0.2);
    if (kind === 'bush') {
      b.stamp(blob(), x, 0.45 * s, z, 0.75 * s, 0.65 * s, shade(HEDGE, 0.9 + rng() * 0.3), turn);
      return;
    }
    if (kind === 'conifer') {
      b.stamp(trunk, x, 0, z, 0.16 * s, 1.2 * s, TRUNK);
      for (const [r, h, y, f] of [[1.5, 2.6, 0.8, 1], [1.15, 2.4, 2.2, 1.1], [0.8, 2.2, 3.6, 1.35]]) b.stamp(cone, x, y * s, z, r * s, h * s, shade(0x2f6140, f), turn);
      return;
    }
    if (kind === 'poplar') {
      b.stamp(trunk, x, 0, z, 0.18 * s, 1.6 * s, TRUNK);
      b.stamp(blob(), x, 3.2 * s, z, 1.0 * s, 2.4 * s, shade(0x3f7a4a, 0.9 + rng() * 0.2), turn);
      b.stamp(blob(), x, 5.2 * s, z, 0.7 * s, 1.8 * s, shade(0x3f7a4a, 1.2), turn);
      return;
    }
    if (kind === 'ornamental') {
      const c = pick(rng, BLOSSOM);
      b.stamp(trunk, x, 0, z, 0.1 * s, 1.5 * s, TRUNK);
      b.stamp(blob(), x, 2 * s, z, 1 * s, 0.95 * s, c, turn);
      b.stamp(blob(), x + 0.1 * s, 2.6 * s, z, 0.6 * s, 0.6 * s, shade(c, 1.12), turn);
      return;
    }
    const up = kind === 'tall' ? 1.3 : 1;
    b.stamp(trunk, x, 0, z, 0.22 * s, 2.2 * s * up, TRUNK);
    b.stamp(blob(), x, 3 * s * up, z, 1.6 * s, 1.5 * s * up, leaf, turn);
    b.stamp(blob(), x + 0.6 * s, 3.9 * s * up, z + 0.3 * s, 1.1 * s, 1.1 * s * up, shade(leaf, 1.08), turn + 1);
    b.stamp(blob(), x - 0.2 * s, 4.4 * s * up, z - 0.2 * s, 0.95 * s, 0.9 * s * up, shade(LEAF_HI, 0.9 + rng() * 0.15), turn + 2);
  }

  function animal(kind, x, z, rng) {
    if (isRoad(x, z, 2) || fromDrive(x, z) > FAR) return;
    const b = cellAt(x, z), a = rng() * 6.28, f = [Math.sin(a), Math.cos(a)], at = (d) => [x + f[0] * d, z + f[1] * d];
    if (kind === 'bale') {
      b.bar(at(-0.65), at(0.65), 1.25, 0, 1.2, 0xc9b06a, 0xd8c17c);
    } else if (kind === 'sheep') {
      b.bar(at(-0.5), at(0.45), 0.5, 0.35, 0.9, 0xf0ede2);
      b.bar(at(0.45), at(0.75), 0.24, 0.6, 0.95, 0x2f2c2a);
      b.bar(at(-0.4), at(0.35), 0.3, 0, 0.35, 0x3a3633);
    } else {
      const coat = pick(rng, [0x2b2624, 0x7a4a2c, 0xe9e4d8, 0x2b2624]);
      b.bar(at(-1), at(0.9), 0.7, 0.65, 1.4, coat, shade(coat, 1.2));
      b.bar(at(0.9), at(1.45), 0.36, 0.85, 1.4, coat === 0x2b2624 ? 0xe9e4d8 : coat);
      b.bar(at(-0.85), at(-0.6), 0.55, 0, 0.65, shade(coat, 0.8)); b.bar(at(0.55), at(0.8), 0.55, 0, 0.65, shade(coat, 0.8));
    }
  }

  // ---------- ground ----------
  function scatter(poly, step, rng, put) {
    const xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]);
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step) for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) {
      const px = x + (rng() - 0.5) * step * 0.8, pz = z + (rng() - 0.5) * step * 0.8;
      if (inside(px, pz, poly) && fromDrive(px, pz) < FAR && !blds.some((b) => gapOf(b.mid, [px, pz]) < b.reach && inside(px, pz, b.pts))) put(px, pz);
    }
  }
  // Areas all lie at one height, between the open ground (-0.02) and the footpaths (0.004), so one may run on beneath a road.
  // They are painted in order without marking their depth: later ones cover earlier ones and nothing flickers, however many there are.
  const AREA_Y = -0.0105, flatMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false });
  function drawArea(a, n) {
    const kind = GROUND[a.kind] ? a.kind : 'grass', color = GROUND[kind], rng = random(seed + n * 31 + 5);
    kit.poly(scene, a.pts, a.color ?? color, AREA_Y, { depthWrite: false }).renderOrder = 1 + n;
    const patches = makeBatch(THREE, flatMaterial);
    const step = { field: 9, crop: 7, grass: 8, scrub: 5, pitch: 0, gravel: 7, lawn: 8 }[kind];
    if (step) scatter(a.pts, step, rng, (x, z) => {
      const w = 1.2 + rng() * 2.6, d = 0.7 + rng() * 1.6, t = rng() * 3.14, c = Math.cos(t), s = Math.sin(t);
      const corners = [[-w, -d * 0.5], [-w * 0.3, -d], [w * 0.8, -d * 0.7], [w, d * 0.3], [w * 0.2, d], [-w * 0.8, d * 0.6]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]);
      if (corners.every(([u, v]) => inside(u, v, a.pts))) patches.face(corners.map(([u, v]) => [u, AREA_Y, v]), shade(a.color ?? color, 0.95 + rng() * 0.1), [0, 1, 0]);
    });
    const drawn = patches.mesh(scene, { cast: false });
    if (drawn) drawn.renderOrder = 1.5 + n;
    const gap = a.trees ?? { wood: 5.2, scrub: 7 }[kind];
    if (gap) scatter(a.pts, gap, rng, (x, z) => tree(x, z, kind === 'scrub' ? pick(rng, ['bush', 'bush', 'round']) : pick(rng, ['round', 'tall', 'round', 'tall', 'conifer', 'bush']), (kind === 'scrub' ? 0.8 : 1.05) + rng() * 0.5, rng));
    if (a.animals) {
      const [what, count] = a.animals, spots = [];
      scatter(a.pts, 6, rng, (x, z) => spots.push([x, z]));
      for (let i = 0; i < count && spots.length; i++) animal(what, ...spots.splice(Math.floor(rng() * spots.length), 1)[0], rng);
    }
  }

  // ---------- walls, hedges, fences ----------
  function drawLine(l, n) {
    const rng = random(seed + n * 17 + 3), k = l.kind ?? 'wall';
    if (k === 'cars') {
      for (let i = 1; i < l.pts.length; i++) {
        const [a, b] = [l.pts[i - 1], l.pts[i]], d = gapOf(a, b), h = Math.atan2(b[0] - a[0], b[1] - a[1]) + (l.turn ?? 90) * Math.PI / 180;
        for (let s = (l.gap ?? 2.6) / 2; s < d; s += l.gap ?? 2.6) if (rng() < (l.fill ?? 0.7)) { const [x, z] = lerp2(a, b, s / d); parked.push({ x, z, h: h + (rng() < 0.3 ? Math.PI : 0), centred: true }); }
      }
      return;
    }
    if (k === 'trees' || k === 'hedgerow') {
      const gap = l.gap ?? (k === 'trees' ? 8 : 6);
      for (let i = 1; i < l.pts.length; i++) {
        const d = gapOf(l.pts[i - 1], l.pts[i]);
        for (let s = gap / 2; s < d; s += gap * (0.8 + rng() * 0.4)) { const [x, z] = lerp2(l.pts[i - 1], l.pts[i], s / d); tree(x + (rng() - 0.5), z + (rng() - 0.5), l.tree ?? pick(rng, ['round', 'tall', 'round']), (l.size ?? 0.95) + rng() * 0.35, rng); }
      }
      if (k === 'trees') return;
    }
    const H = l.h ?? { wall: 0.9, stone: 1.1, brick: 1.1, hedge: 1.3, hedgerow: 1.7, fence: 1.5, railing: 1.2, palisade: 2.2, post: 1.1, guardrail: 0.75 }[k] ?? 1;
    const step = { hedge: 1.6, hedgerow: 1.8 }[k] ?? 2.4;
    for (let i = 1; i < l.pts.length; i++) {
      const total = gapOf(l.pts[i - 1], l.pts[i]), count = Math.max(1, Math.round(total / step));
      for (let j = 0; j < count; j++) {
        const a = lerp2(l.pts[i - 1], l.pts[i], j / count), b = lerp2(l.pts[i - 1], l.pts[i], (j + 1) / count), mid = lerp2(a, b, 0.5);
        if (isRoad(...a, 0.5) || isRoad(...b, 0.5) || isRoad(...mid, 0.5) || fromDrive(...mid) > FAR) continue;
        const g = cellAt(...mid);
        if (k === 'hedge' || k === 'hedgerow') {
          const w = k === 'hedge' ? 0.8 : 1.5, h = H * (0.88 + rng() * 0.24), c = shade(l.color ?? HEDGE, 0.92 + rng() * 0.16);
          g.bar(a, b, w, 0, h, c, l.color ? shade(l.color, 1.2) : HEDGE_HI);
        } else if (k === 'wall' || k === 'stone' || k === 'brick') {
          const c = l.color ?? { wall: 0xe6dfcf, stone: 0x9a968c, brick: 0xa9644e }[k];
          g.bar(a, b, k === 'stone' ? 0.4 : 0.24, 0, H, k === 'wall' ? c : shade(c, 0.92 + rng() * 0.16));
          g.bar(a, b, k === 'stone' ? 0.46 : 0.32, H, H + 0.07, k === 'stone' ? shade(c, 1.15) : CAP);
        } else if (k === 'fence') {
          g.bar(a, b, 0.07, 0.05, H, shade(l.color ?? 0x9a7a55, 0.92 + rng() * 0.16));
          g.bar(a, lerp2(a, b, 0.05), 0.14, 0, H + 0.08, shade(l.color ?? 0x9a7a55, 0.75));
        } else if (k === 'guardrail') {
          g.bar(a, b, 0.09, H - 0.32, H, l.color ?? 0xb9bec4); g.bar(a, lerp2(a, b, 0.05), 0.12, 0, H, 0x8d9199);
        } else if (k === 'post') {
          g.bar(a, lerp2(a, b, 0.05), 0.12, 0, H, l.color ?? 0x8a7355);
          for (const y of [0.4, 0.7, 1]) g.bar(a, b, 0.025, y * H - 0.03, y * H, 0x9a9a94);
        } else {
          const c = l.color ?? (k === 'palisade' ? 0x8d9199 : 0x2e3a33), bars = Math.max(3, Math.round(gapOf(a, b) / (fromDrive(...mid) < 40 ? 0.32 : 0.8)));
          for (const y of [0.18, 0.88]) g.bar(a, b, 0.05, y * H, y * H + 0.05, c);
          for (let q = 0; q < bars; q++) g.bar(lerp2(a, b, q / bars), lerp2(a, b, q / bars + 0.04 / gapOf(a, b)), 0.04, 0, H, c);
        }
      }
    }
  }

  // ---------- buildings ----------
  const blds = buildings.map((b, i) => {
    const pts = areaOf(b.pts) < 0 ? [...b.pts].reverse() : b.pts; // now [dz, -dx] points out of every wall
    const mid = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    return { ...b, i, pts, mid, reach: Math.max(...pts.map((p) => gapOf(p, mid))), kind: WALLS[b.kind] ? b.kind : 'house' };
  }).filter((b) => fromDrive(...b.mid) - b.reach < FAR);
  const indoors = (x, z, not) => blds.some((b) => b !== not && gapOf(b.mid, [x, z]) < b.reach && inside(x, z, b.pts));
  function nearestRoad(x, z) {
    let best = null;
    for (const r of roads) for (let i = 1; i < r.pts.length; i++) {
      const [a, b] = [r.pts[i - 1], r.pts[i]], dx = b[0] - a[0], dz = b[1] - a[1];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
      const at = [a[0] + dx * t, a[1] + dz * t], d = gapOf(at, [x, z]) - r.w / 2;
      if (!best || d < best.d) best = { d, at, road: r };
    }
    return best;
  }

  function windows(g, a, b, n, count, y, w, h, frame = TRIM) {
    for (let i = 0; i < count; i++) {
      const len = gapOf(a, b), t = (i + 0.5) / count, k = w / 2 / len, f = 0.09 / len;
      g.panel(lerp2(a, b, t - k - f), lerp2(a, b, t + k + f), y - 0.1, y + h + 0.09, frame, n, 0.03);
      g.panel(lerp2(a, b, t - k), lerp2(a, b, t + k), y, y + h * 0.55, GLASS, n, 0.06);
      g.panel(lerp2(a, b, t - k), lerp2(a, b, t + k), y + h * 0.55, y + h, GLASS_HI, n, 0.06);
    }
  }

  // one wall of a building; `front` is the side with the door or the shop window
  function dress(g, b, wall, front, rng, colour) {
    const { a, c, n, len } = wall, near = fromDrive(...b.mid) < 95;
    g.panel(a, c, 0, Math.min(0.35, b.h), b.kind === 'shed' || b.kind === 'barn' ? shade(colour, 0.8) : PLINTH, n, 0.025);
    if (!near || len < 1.8) return;
    const part = (s0, s1) => [lerp2(a, c, s0 / len), lerp2(a, c, s1 / len)];
    if (b.kind === 'shed') {
      g.panel(a, c, b.h - 0.9, b.h - 0.3, b.sign ?? shade(colour, 0.72), n, 0.03);
      if (!front) return;
      const doors = Math.max(1, Math.min(6, Math.floor(len / 9)));
      for (let i = 0; i < doors; i++) {
        const mid = ((i + 0.5) * len) / doors, w = Math.min(4, len / doors - 1), high = Math.min(4, b.h * 0.65);
        if (w < 1.5) continue;
        g.panel(...part(mid - w / 2 - 0.15, mid + w / 2 + 0.15), 0, high + 0.15, 0x5c6066, n, 0.04);
        g.panel(...part(mid - w / 2, mid + w / 2), 0, high, 0xd6d9dc, n, 0.07);
        for (let y = 0.6; y < high; y += 0.7) g.panel(...part(mid - w / 2, mid + w / 2), y, y + 0.06, 0xa9adb0, n, 0.085);
      }
      return;
    }
    if (b.kind === 'barn') {
      if (front && len > 4) g.panel(...part(len / 2 - 1.8, len / 2 + 1.8), 0, Math.min(3.4, b.h * 0.8), 0x3d403f, n, 0.05);
      return;
    }
    if (b.kind === 'church') {
      const count = Math.max(1, Math.floor(len / 3.4));
      windows(g, a, c, n, count, b.h * 0.3, 0.8, b.h * 0.45, 0xc9c4b8);
      if (front) g.panel(...part(len / 2 - 0.8, len / 2 + 0.8), 0, 2.6, 0x5a3f2c, n, 0.08);
      return;
    }
    if (b.kind === 'garage') {
      if (front && len > 2.4) g.panel(...part(len / 2 - 1.1, len / 2 + 1.1), 0, 2.05, 0xcfd2d4, n, 0.05);
      return;
    }
    if (b.kind === 'office') {
      for (let y = 0.9; y + 1.5 < b.h; y += 3.2) {
        g.panel(...part(0.5, len - 0.5), y, y + 1.6, GLASS, n, 0.04);
        g.panel(...part(0.5, len - 0.5), y + 1.0, y + 1.6, GLASS_HI, n, 0.06);
        for (let s = 0.5; s < len - 0.4; s += 2.4) g.panel(...part(s, s + 0.12), y, y + 1.6, TRIM, n, 0.08);
      }
      if (front && len > 5) g.panel(...part(len / 2 - 1.4, len / 2 + 1.4), 0, 2.6, 0x2f3f50, n, 0.1);
      return;
    }
    const storey = b.kind === 'school' ? 3.2 : 2.75, floors = Math.max(1, Math.round(b.h / storey)), high = b.h / floors;
    let from = 0;
    if (b.kind === 'shop' && front && len > 3) {
      const paint = b.sign ?? pick(rng, FASCIA), units = Math.max(1, Math.round(len / 7));
      for (let u = 0; u < units; u++) {
        const s0 = (u * len) / units + 0.25, s1 = ((u + 1) * len) / units - 0.25, door = s1 - 1.3, col = u ? pick(rng, FASCIA) : paint;
        g.panel(...part(s0, s1), 0, 2.45, shade(col, 0.8), n, 0.04);
        g.panel(...part(s0 + 0.2, door - 0.15), 0.5, 1.5, GLASS, n, 0.07);
        g.panel(...part(s0 + 0.2, door - 0.15), 1.5, 2.3, GLASS_HI, n, 0.07);
        g.panel(...part(door, s1 - 0.2), 0.05, 2.2, GLASS, n, 0.07);
        g.panel(...part(s0, s1), 2.45, 3.05, col, n, 0.16);
        g.panel(...part(s0 + 0.5, s1 - 0.5), 2.62, 2.86, TRIM, n, 0.18);
      }
      from = 1;
    }
    const side = !front && !wall.back, count = Math.max(1, Math.floor(len / (side ? 4.5 : b.kind === 'flats' || b.kind === 'school' ? 2.5 : 2.7)));
    const wide = Math.min({ bungalow: 1.6, school: 1.9, flats: 1.5 }[b.kind] ?? 1.15, len / count - 0.5);
    if (wide < 0.4) return;
    const doorAt = front && (b.kind === 'house' || b.kind === 'bungalow' || b.kind === 'flats' || b.kind === 'school') ? (b.kind === 'flats' || b.kind === 'school' ? Math.floor(count / 2) : rng() < 0.5 ? 0 : count - 1) : -1;
    for (let f = from; f < floors; f++) {
      const y = f * high + 0.95, h = Math.min(1.25, high - 1.35);
      if (h < 0.4) continue;
      if (f === 0 && doorAt >= 0) {
        const mid = ((doorAt + 0.5) * len) / count, col = pick(rng, DOORS);
        g.panel(...part(mid - 0.62, mid + 0.62), 0, 2.3, TRIM, n, 0.05);
        g.panel(...part(mid - 0.48, mid + 0.48), 0.1, 1.95, col, n, 0.08);
        g.panel(...part(mid - 0.48, mid + 0.48), 1.95, 2.2, GLASS_HI, n, 0.08);
        for (let i = 0; i < count; i++) if (i !== doorAt) windows(g, ...part((i * len) / count, ((i + 1) * len) / count), n, 1, y, wide, h);
      } else windows(g, a, c, n, count, y, wide, h);
    }
  }

  function roof(g, b, walls, colour, wallColour, rng) {
    const shape = b.shape ?? (FLAT.has(b.kind) || (b.kind === 'school' && b.h > 5) ? 'flat' : 'gable');
    const { rects, world, covered } = shape === 'flat' ? { covered: 0 } : rectangles(b.pts);
    const top = new THREE.ShapeGeometry(new THREE.Shape(b.pts.map(([x, z]) => new THREE.Vector2(x, -z))));
    const p = top.attributes.position, ix = top.index.array;
    const lid = (y, hex) => { for (let i = 0; i < ix.length; i += 3) g.face([0, 1, 2].map((k) => [p.getX(ix[i + k]), y, -p.getY(ix[i + k])]), hex, [0, 1, 0]); };
    lid(b.h, colour);
    top.dispose();
    if (covered < 0.7) {
      // flat roof: a parapet round it and something on top
      for (const w of walls) g.bar(w.a, w.c, 0.3, b.h - 0.05, b.h + 0.4, shade(wallColour, 0.95), CAP);
      if (Math.abs(areaOf(b.pts)) > 180 && inside(...b.mid, b.pts)) {
        const [x, z] = b.mid;
        g.bar([x - 2.2, z], [x + 2.2, z], 2.6, b.h, b.h + 1.5, 0xb5b8bb);
        g.bar([x + 4, z + 1], [x + 5.4, z + 1], 1.2, b.h, b.h + 0.8, 0x9aa0a6);
      }
      return;
    }
    const pitch = PITCH[b.kind] ?? 0.5, over = b.kind === 'shed' || b.kind === 'barn' ? 0.15 : 0.35;
    rects.forEach(([u0, v0, u1, v1], nth) => {
      const shared = (u, v) => { const [x, z] = world([u, v]); return indoors(x, z, b); }; // the house next door
      const joinU = [shared(u0 - 0.5, (v0 + v1) / 2), shared(u1 + 0.5, (v0 + v1) / 2)], joinV = [shared((u0 + u1) / 2, v0 - 0.5), shared((u0 + u1) / 2, v1 + 0.5)];
      let alongU = u1 - u0 >= v1 - v0;
      if ((joinU[0] || joinU[1]) !== (joinV[0] || joinV[1])) alongU = joinU[0] || joinU[1]; // a terrace has one ridge running through it
      const [l0, l1, w0, w1] = alongU ? [u0, u1, v0, v1] : [v0, v1, u0, u1], ends = alongU ? joinU : joinV;
      if (w1 - w0 < 1 || l1 - l0 < 1) return;
      const at = (l, w, y) => { const [x, z] = world(alongU ? [l, w] : [w, l]); return [x, y, z]; };
      const rise = Math.min(((w1 - w0) / 2) * pitch, b.kind === 'church' ? 9 : 4.5), low = b.h - over * pitch, mid = (w0 + w1) / 2, y = b.h + rise + 0.03;
      const e0 = l0 - (ends[0] ? 0 : over), e1 = l1 + (ends[1] ? 0 : over);
      const hip = shape === 'hip' ? Math.min((w1 - w0) / 2, (l1 - l0) / 2) : 0;
      const [r0, r1] = hip ? [l0 + hip, l1 - hip] : [e0, e1];
      const outW = at(0, 1, 0), zero = at(0, 0, 0), way = [outW[0] - zero[0], outW[2] - zero[2]], outL = at(1, 0, 0), wayL = [outL[0] - zero[0], outL[2] - zero[2]];
      g.face([at(e0, w0 - over, low), at(e1, w0 - over, low), at(r1, mid, y), at(r0, mid, y)], colour, [-way[0], 1, -way[1]]);
      g.face([at(e0, w1 + over, low), at(e1, w1 + over, low), at(r1, mid, y), at(r0, mid, y)], shade(colour, 1.06), [way[0], 1, way[1]]);
      if (hip) {
        g.face([at(e0, w0 - over, low), at(e0, w1 + over, low), at(r0, mid, y)], colour, [-wayL[0], 1, -wayL[1]]);
        g.face([at(e1, w0 - over, low), at(e1, w1 + over, low), at(r1, mid, y)], colour, [wayL[0], 1, wayL[1]]);
      } else {
        g.face([at(l0, w0, b.h), at(l0, w1, b.h), at(l0, mid, b.h + rise)], wallColour, [-wayL[0], 0, -wayL[1]]);
        g.face([at(l1, w0, b.h), at(l1, w1, b.h), at(l1, mid, b.h + rise)], wallColour, [wayL[0], 0, wayL[1]]);
      }
      const flat = ([x, , z]) => [x, z];
      g.bar(flat(at(r0, mid, 0)), flat(at(r1, mid, 0)), 0.24, y - 0.08, y + 0.05, shade(colour, 1.3));
      if (b.kind === 'shed' && l1 - l0 > 8) {
        for (let l = l0 + 3; l < l1 - 2; l += 6) for (const s of [-1, 1]) { // skylights
          const yAt = (w) => b.h + rise * (1 - Math.abs(w - mid) / ((w1 - w0) / 2)) + 0.07, a = mid + s * (w1 - w0) * 0.14, c = mid + s * (w1 - w0) * 0.36;
          g.face([at(l, a, yAt(a)), at(l + 1.2, a, yAt(a)), at(l + 1.2, c, yAt(c)), at(l, c, yAt(c))], 0xdfe6ea, [0, 1, 0]);
        }
      }
      if ((b.kind === 'house' || b.kind === 'bungalow') && !nth) {
        const s = rng() < 0.5 ? l0 + 0.5 : l1 - 0.5, brick = rng() < 0.5 ? 0xa9644e : wallColour;
        g.bar(flat(at(s - 0.3, mid, 0)), flat(at(s + 0.3, mid, 0)), 0.55, b.h + rise * 0.6, y + 0.75, brick, CAP);
        g.bar(flat(at(s - 0.1, mid, 0)), flat(at(s + 0.1, mid, 0)), 0.2, y + 0.75, y + 1.05, 0xc17a50);
      }
      if (b.kind === 'church' && !nth) { // bell gable
        g.bar(flat(at(l0 - 0.2, mid - 0.8, 0)), flat(at(l0 - 0.2, mid + 0.8, 0)), 0.5, b.h + rise * 0.8, y + 2, wallColour, CAP);
        g.bar(flat(at(l0 - 0.2, mid - 0.06, 0)), flat(at(l0 - 0.2, mid + 0.06, 0)), 0.12, y + 2, y + 3.1, CAP);
        g.bar(flat(at(l0 - 0.2, mid - 0.4, 0)), flat(at(l0 - 0.2, mid + 0.4, 0)), 0.12, y + 2.5, y + 2.66, CAP);
      }
    });
  }

  // lawn, drive and front wall between a house and the footpath
  function frontGarden(g, b, wall, rng) {
    const { a, c, n, len } = wall;
    if (len < 3.5 || fromDrive(...b.mid) > 85) return;
    const run = (t) => { // from the house towards the road until the back of the footpath
      const from = lerp2(a, c, t);
      for (let s = 0.4; s < 17; s += 0.3) {
        const p = [from[0] + n[0] * s, from[1] + n[1] * s];
        if (indoors(...p, b)) return null;
        if (isRoad(...p, 2.95)) return s < 1.6 ? null : p;
      }
      return null;
    };
    const w = Math.min(2.9, len * 0.45) / len, drive = rng() < 0.5 ? 0.02 : 0.98 - w;
    const ends = [0, drive, drive + w, 1].map(run);
    if (ends.some((p) => !p)) return;
    const at = (t) => lerp2(a, c, t), flat = (p, y, hex) => g.face(p.map(([x, z]) => [x, y, z]), hex, [0, 1, 0]);
    flat([a, at(drive), at(drive + w), c, ends[3], ends[2], ends[1], ends[0]].filter((p, i, l) => !i || gapOf(p, l[i - 1]) > 0.01), 0.0036, 0x78ad63);
    const out = (p) => [p[0] + n[0] * 0.3, p[1] + n[1] * 0.3];
    flat([at(drive), at(drive + w), out(ends[2]), out(ends[1])], 0.012, rng() < 0.5 ? 0xa9a59c : 0xb58f78);
    const hedge = rng() < 0.3, wallC = rng() < 0.75 ? 0xe6dfcf : 0xa9644e;
    for (const [p, q] of [[ends[0], ends[1]], [ends[2], ends[3]]]) {
      if (gapOf(p, q) < 0.6) continue;
      if (hedge) g.bar(p, q, 0.6, 0, 1.05, HEDGE, HEDGE_HI);
      else { g.bar(p, q, 0.22, 0, 0.7, wallC); g.bar(p, q, 0.3, 0.7, 0.77, CAP); }
    }
    for (const [p, q] of [[a, ends[0]], [c, ends[3]]]) g.bar(p, q, 0.16, 0, 0.75, hedge ? HEDGE : wallC);
    const deep = gapOf(at(drive + w / 2), lerp2(ends[1], ends[2], 0.5));
    if (deep > 5.6 && rng() < 0.6) {
      const h = Math.atan2(-n[0], -n[1]), mid = lerp2(at(drive + w / 2), lerp2(ends[1], ends[2], 0.5), 0.72);
      parked.push({ x: mid[0], z: mid[1], h });
    }
    const t = drive > 0.4 ? 0.2 : 0.8, spot = lerp2(at(t), t < 0.5 ? lerp2(ends[0], ends[1], 0.4) : lerp2(ends[2], ends[3], 0.6), 0.6);
    if (deep > 4 && rng() < 0.55) tree(...spot, pick(rng, ['ornamental', 'bush', 'bush', 'round']), 0.65 + rng() * 0.2, rng);
  }

  const shared = new Map();
  for (const b of blds) {
    const rng = random(seed + b.i * 101 + 11), away = fromDrive(...b.mid) - b.reach;
    let g;
    if (away < CLOSE) g = batch();
    else {
      const key = `${Math.floor(b.mid[0] / 36)}:${Math.floor(b.mid[1] / 36)}`;
      if (!shared.has(key)) shared.set(key, batch());
      g = shared.get(key);
    }
    const wallC = b.wall ?? pick(rng, WALLS[b.kind]), roofC = b.roof ?? pick(rng, ROOFS[b.kind]);
    const walls = b.pts.map((a, i) => {
      const c = b.pts[(i + 1) % b.pts.length], len = gapOf(a, c) || 1e-6, n = [(c[1] - a[1]) / len, -(c[0] - a[0]) / len], mid = lerp2(a, c, 0.5);
      return { a, c, n, len, mid, party: indoors(mid[0] + n[0] * 0.45, mid[1] + n[1] * 0.45, b) };
    }).filter((w) => w.len > 0.05);
    // the front is the long wall that looks most directly at the nearest road
    const road = b.front ? { at: b.front } : nearestRoad(...b.mid);
    let front = null, best = 0.25;
    if (road) for (const w of walls) {
      const d = gapOf(w.mid, road.at) || 1, facing = ((road.at[0] - w.mid[0]) * w.n[0] + (road.at[1] - w.mid[1]) * w.n[1]) / d;
      const score = facing * Math.min(1, w.len / 5);
      if (!w.party && w.len > 2.2 && score > best) { best = score; front = w; }
    }
    for (const w of walls) {
      w.back = front && w.n[0] * front.n[0] + w.n[1] * front.n[1] < -0.8;
      g.panel(w.a, w.c, 0, b.h, wallC, w.n);
      if (!w.party) dress(g, b, w, w === front, rng, wallC);
    }
    roof(g, b, walls, roofC, wallC, rng);
    if (front && b.garden !== false && (b.kind === 'house' || b.kind === 'bungalow')) frontGarden(g, b, front, rng);
    if (away < CLOSE) g.mesh(scene);
  }
  for (const g of shared.values()) g.mesh(scene);

  (spec.areas ?? []).forEach(drawArea);
  (spec.lines ?? []).forEach(drawLine);
  (spec.trees ?? []).forEach(([x, z, kind, s], i) => {
    const rng = random(seed + i * 13 + 7);
    tree(x, z, typeof kind === 'string' ? kind : i % 3 ? 'round' : 'tall', s ?? 0.9 + rng() * 0.45, rng);
  });
  const paints = [0xb04a3f, 0xe9e8e3, 0x3f6f9a, 0xaeb4bb, 0x24272c, 0x5c6570, 0xd9d9d4];
  parked.forEach((c, i) => {
    const f = [Math.sin(c.h), Math.cos(c.h)], at = (d) => [c.x + f[0] * (c.centred ? d - 1.3 : d), c.z + f[1] * (c.centred ? d - 1.3 : d)], away = fromDrive(c.x, c.z);
    if ([-0.8, 1.3, 3.4].some((d) => isRoad(...at(d), 0.8)) || away > FAR || indoors(...at(1.3))) return;
    const rng = random(seed + i * 29 + 1), color = c.color ?? pick(rng, paints), [x, z] = at(0);
    if (away < 24) { kit.parkedCar(scene, x, z, c.h, { model: c.model ?? pick(rng, ['hatchback', 'saloon', 'estate', 'suv', 'smallCar']), color, seed: seed + i }); return; }
    // further off a few boxes look the same and cost far less
    const g = cellAt(x, z), van = c.model === 'van';
    g.bar(at(-0.75), at(3.3), 1.72, 0.28, van ? 1.9 : 0.86, color);
    if (!van) { g.bar(at(-0.45), at(2.1), 1.5, 0.86, 1.4, GLASS, color); }
    for (const d of [-0.3, 2.3]) g.bar(at(d), at(d + 0.6), 1.8, 0, 0.6, 0x1d2127);
  });
  for (const g of cells.values()) g.mesh(scene);
}

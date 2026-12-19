// Low-poly Irish street kit. Everything is flat-shaded boxes and shapes: cheap on phones.
// makeKit(THREE) so the same code runs in the browser and in Node tests.
import { makeVehicles } from './vehicles.js';

export function makeKit(THREE) {
  const mats = new Map();
  const mat = (color, opts) => {
    const key = color + JSON.stringify(opts ?? {});
    if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, ...opts }));
    return mats.get(key);
  };
  const geos = new Map();
  const boxGeo = (w, h, d) => {
    const key = `${w},${h},${d}`;
    if (!geos.has(key)) geos.set(key, new THREE.BoxGeometry(w, h, d));
    return geos.get(key);
  };

  const C = {
    grass: 0x87ad5d, grassDark: 0x628f4a, verge: 0x7aa456, road: 0x716f6b, roadLight: 0x7e7b75, roadDark: 0x5f5e5c,
    path: 0xd4c4a2, pathJoint: 0xb5a584, kerb: 0xd2d0c8, kerbFace: 0xa3a099,
    white: 0xf4f2ea, yellow: 0xe9bf3a, red: 0xc84f3a, blue: 0x3f6fb8, green: 0x2f8a5a,
    postGreen: 0x1f6f45, stone: 0x9a968c, glass: 0x3f5368, tyre: 0x1d2127, hub: 0xc9ced6,
    slate: 0x4a515c, render: 0xeee8da,
  };

  // ---- ground helpers: smooth value noise in world space so neighbouring pieces tile seamlessly ----
  const hash = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  const vnoise = (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j;
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return hash(i, j) * (1 - u) * (1 - v) + hash(i + 1, j) * u * (1 - v) + hash(i, j + 1) * (1 - u) * v + hash(i + 1, j + 1) * u * v;
  };
  const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let vcMat = null;
  const vertexMat = () => (vcMat ??= new THREE.MeshLambertMaterial({ vertexColors: true }));

  // One flat mesh from convex polygons [{p:[[x,z],...], c:hex, y:lift}] (local coords, rotated by h at x,z)
  function flat(parent, polys, x = 0, z = 0, h = 0, { cast = false } = {}) {
    const pos = [], col = [], tmp = new THREE.Color();
    for (const { p, c, y = 0.01 } of polys) {
      tmp.setHex(c);
      for (let i = 1; i < p.length - 1; i++) {
        let [a, b, d] = [p[0], p[i], p[i + 1]];
        if ((b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]) < 0) [b, d] = [d, b];
        for (const q of [a, b, d]) { pos.push(q[0], y, q[1]); col.push(tmp.r, tmp.g, tmp.b); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = new THREE.Mesh(geo, vertexMat());
    m.position.set(x, 0, z);
    m.rotation.y = h;
    m.receiveShadow = true;
    m.castShadow = cast;
    parent.add(m);
    return m;
  }
  // rectangle polygon centred (cx,cz), width w (x) by depth d (z), heading a
  const rectP = (cx, cz, w, d, a = 0) => {
    const co = Math.cos(a), si = Math.sin(a);
    return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([lx, lz]) => [cx + lx * co + lz * si, cz - lx * si + lz * co]);
  };
  const shade = (hex, f) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return c.getHex(); };
  const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

  // Collapse the solid meshes under `group` into one, coloured per vertex: far fewer draw calls on phones.
  // Glowing (lamps) and see-through meshes are left alone because levels change them.
  let painted = null;
  function bake(group) {
    group.updateMatrixWorld(true);
    const toGroup = group.matrixWorld.clone().invert();
    const parts = [];
    group.traverse((m) => { if (m.isMesh && m.material.isMeshLambertMaterial && !m.material.transparent) parts.push(m); });
    if (parts.length < 2) return group;
    const position = [], normal = [], color = [];
    for (const m of parts) {
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      geo.applyMatrix4(toGroup.clone().multiply(m.matrixWorld));
      const p = geo.attributes.position, n = geo.attributes.normal, c = m.material.color;
      for (let i = 0; i < p.count; i++) {
        position.push(p.getX(i), p.getY(i), p.getZ(i));
        normal.push(n.getX(i), n.getY(i), n.getZ(i));
        color.push(c.r, c.g, c.b);
      }
      geo.dispose();
      m.removeFromParent();
    }
    const merged = new THREE.BufferGeometry();
    for (const [name, data] of [['position', position], ['normal', normal], ['color', color]]) merged.setAttribute(name, new THREE.Float32BufferAttribute(data, 3));
    painted ??= new THREE.MeshLambertMaterial({ vertexColors: true });
    const mesh = new THREE.Mesh(merged, painted);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return group;
  }

  // build several pieces, then add them to `parent` as a single mesh
  function baked(parent, make) {
    const group = new THREE.Group();
    make(group);
    bake(group);
    parent.add(...group.children);
  }

  // box sitting on the ground (y = bottom)
  function box(parent, w, h, d, color, x = 0, y = 0, z = 0, { cast = true, receive = true } = {}) {
    const m = new THREE.Mesh(boxGeo(w, h, d), mat(color));
    m.position.set(x, y + h / 2, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  }

  // flat slab on the ground covering a rect {x0,z0,x1,z1}; `lift` stacks layers without z-fighting.
  // Big opaque slabs get faint tonal variation (vertex colours) so roads and grass do not look flat.
  function slab(parent, r, color, lift = 0, opts) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2;
    let m;
    if (!opts && w * d > 30) {
      const sx = Math.max(1, Math.ceil(w / 5)), sz = Math.max(1, Math.ceil(d / 5));
      const geo = new THREE.PlaneGeometry(w, d, sx, sz);
      const p = geo.attributes.position, base = new THREE.Color(color), col = [];
      for (let i = 0; i < p.count; i++) {
        const wx = cx + p.getX(i), wz = cz - p.getY(i);
        const f = 0.95 + 0.1 * (vnoise(wx / 6, wz / 6) * 0.65 + vnoise(wx / 2.3 + 40, wz / 2.3) * 0.35);
        col.push(base.r * f, base.g * f, base.b * f);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      m = new THREE.Mesh(geo, vertexMat());
    } else m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, opts));
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, lift, cz);
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // flat polygon from [[x,z], ...]
  function poly(parent, points, color, lift = 0, opts) {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(color, opts));
    m.rotation.x = -Math.PI / 2;
    m.position.y = lift;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // painted line between two points; dash = [length, gap] for broken lines; double: two parallel lines
  // (Irish yellow kerb lines: { color: C.yellow, double: true, width: 0.08 })
  function line(target, [x0, z0], [x1, z1], { color = C.white, width = 0.12, dash = null, lift = 0.02, double = false, gap = 0.1 } = {}) {
    const len = Math.hypot(x1 - x0, z1 - z0), angle = Math.atan2(x1 - x0, z1 - z0);
    if (len < 0.01) return null;
    const [on, off] = dash ?? [len, 0];
    const offsets = double ? [-(gap + width) / 2, (gap + width) / 2] : [0];
    const polys = [];
    for (let s = 0; s < len - 0.01; s += on + off) {
      const l = Math.min(on, len - s), mid = s + l / 2;
      for (const o of offsets) polys.push({ p: rectP(o, mid, width, l, 0), c: color, y: lift });
    }
    return flat(target, polys, x0, z0, angle);
  }

  // raised kerb stones along a polyline [[x,z], ...]: light cap on a darker base strip (reads as a shaded face)
  function kerb(target, points, color = C.kerb) {
    baked(target, (parent) => {
    for (let i = 1; i < points.length; i++) {
      const [x0, z0] = points[i - 1], [x1, z1] = points[i];
      const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      box(parent, 0.3, 0.035, len + 0.04, C.kerbFace, mx, 0, mz, { cast: false }).rotation.y = a;
      box(parent, 0.2, 0.1, len + 0.04, mix(color, C.kerbFace, 0.35), mx, 0.035, mz, { cast: false }).rotation.y = a;
      box(parent, 0.18, 0.025, len + 0.04, color, mx, 0.135, mz, { cast: false }).rotation.y = a;
    }
    });
  }

  // Big ground plane with soft light/dark grass patches (vertex colours, still one mesh)
  function ground(parent, color = C.grass) {
    const geo = new THREE.PlaneGeometry(300, 300, 100, 100);
    const p = geo.attributes.position, base = new THREE.Color(color), dark = new THREE.Color(C.grassDark), col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = -p.getY(i);
      const f = 0.94 + 0.12 * (vnoise(x / 22, z / 22) * 0.6 + vnoise(x / 7, z / 7 + 9) * 0.4);
      c.copy(base).multiplyScalar(f);
      const patch = vnoise(x / 15 + 77, z / 15 + 31);
      if (patch > 0.55) c.lerp(dark, Math.min(0.35, (patch - 0.55) * 1.4));
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, vertexMat());
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.02;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // Footpath: tan slabs with dark joints (~0.9 m) and an optional kerb along one edge.
  // rect {x0,z0,x1,z1}; opts { lift = 0.01, kerb: 'x0'|'x1'|'z0'|'z1'|null (edge that meets the road) }
  function pavement(parent, r, { lift = 0.01, kerb: edge = null } = {}) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, nx = Math.max(1, Math.round(w / 0.9)), nz = Math.max(1, Math.round(d / 0.9));
    const sx = w / nx, sz = d / nz, gp = 0.025, polys = [{ p: rectP((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, w, d), c: C.pathJoint, y: lift }];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const f = 0.965 + 0.07 * hash(Math.floor(r.x0 / 0.9) + i, Math.floor(r.z0 / 0.9) + j);
      polys.push({ p: rectP(r.x0 + (i + 0.5) * sx, r.z0 + (j + 0.5) * sz, sx - gp, sz - gp), c: shade(C.path, f), y: lift + 0.004 });
    }
    flat(parent, polys);
    if (edge) {
      const e = { x0: [[r.x0, r.z0], [r.x0, r.z1]], x1: [[r.x1, r.z0], [r.x1, r.z1]], z0: [[r.x0, r.z0], [r.x1, r.z0]], z1: [[r.x0, r.z1], [r.x1, r.z1]] }[edge];
      const off = { x0: [-0.09, 0], x1: [0.09, 0], z0: [0, -0.09], z1: [0, 0.09] }[edge];
      kerb(parent, e.map(([x, z]) => [x + off[0], z + off[1]]));
    }
  }

  // Subtle dark/light asphalt patches and two tyre-wear strips down the long axis. rect {x0,z0,x1,z1}
  function roadPatch(parent, r, { seed = 7, wear = true, lift = 0.004, count = null } = {}) {
    const rand = rng(seed), w = r.x1 - r.x0, d = r.z1 - r.z0, polys = [];
    const n = count ?? Math.min(40, Math.round((w * d) / 25));
    for (let i = 0; i < n; i++) {
      const pw = 1.2 + rand() * 3.2, pd = 1.2 + rand() * 3.5;
      const cx = r.x0 + pw / 2 + rand() * Math.max(0, w - pw), cz = r.z0 + pd / 2 + rand() * Math.max(0, d - pd);
      polys.push({ p: rectP(cx, cz, Math.min(pw, w), Math.min(pd, d), (rand() - 0.5) * 0.5), c: rand() < 0.55 ? C.roadDark : C.roadLight, y: lift + (i % 4) * 0.0004 });
    }
    if (wear) {
      const alongZ = d >= w, len = alongZ ? d : w, cross = alongZ ? w : d, c0 = alongZ ? r.x0 : r.z0, a0 = alongZ ? r.z0 : r.x0;
      if (cross > 2.4) for (const f of [0.27, 0.73]) {
        const c = c0 + cross * f, mid = a0 + len / 2;
        polys.push({ p: alongZ ? rectP(c, mid, 0.75, len) : rectP(mid, c, len, 0.75), c: shade(C.road, 0.9), y: lift + 0.002 });
      }
    }
    return polys.length ? flat(parent, polys) : null;
  }

  // Grass verge strip {x0,z0,x1,z1}: slightly lighter yellow-green with a darker rim along its long edges.
  function verge(parent, r, { lift = 0.006 } = {}) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, alongZ = d >= w, t = 0.18;
    const polys = [{ p: rectP((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, w, d), c: C.verge, y: lift }];
    if (alongZ && w > 0.8) for (const x of [r.x0 + t / 2, r.x1 - t / 2]) polys.push({ p: rectP(x, (r.z0 + r.z1) / 2, t, d), c: shade(C.verge, 0.88), y: lift + 0.002 });
    if (!alongZ && d > 0.8) for (const z of [r.z0 + t / 2, r.z1 - t / 2]) polys.push({ p: rectP((r.x0 + r.x1) / 2, z, w, t), c: shade(C.verge, 0.88), y: lift + 0.002 });
    return flat(parent, polys);
  }

  // Road markings at (x,z), heading h (forward = sin h, cos h).
  // kind: 'arrow' | 'arrowLeft' | 'arrowRight' | 'bay' | 'stopLine' | 'sharks' (yield teeth) | 'zebra' | 'manhole' | 'drain'
  // opts: { color, w (width across), l (length), lift }
  function paint(parent, kind, x, z, h = 0, { color = C.white, w = null, l = null, lift = 0.022 } = {}) {
    const polys = [], y = lift;
    if (kind === 'arrow' || kind === 'arrowLeft' || kind === 'arrowRight') {
      const L = l ?? 2.6, W = w ?? 0.9;
      polys.push({ p: rectP(0, -L * 0.17, 0.22, L * 0.66), c: color, y });
      polys.push({ p: [[-W / 2, L * 0.16], [W / 2, L * 0.16], [0, L / 2]], c: color, y });
      if (kind !== 'arrow') {
        const s = kind === 'arrowLeft' ? -1 : 1; // arrowLeft bends to driver's left (-x when facing +z is right; mirror below)
        polys.length = 0;
        polys.push({ p: rectP(0, -L * 0.3, 0.22, L * 0.4), c: color, y });
        polys.push({ p: rectP(-s * W * 0.2, -L * 0.1, W * 0.5, 0.22, 0), c: color, y });
        polys.push({ p: [[-s * W * 0.4, -L * 0.1 + 0.4], [-s * W * 0.4, -L * 0.1 - 0.4], [-s * (W * 0.4 + 0.7), -L * 0.1]], c: color, y });
      }
    } else if (kind === 'bay') {
      const W = w ?? 2.5, L = l ?? 5, t = 0.1;
      polys.push({ p: rectP(-W / 2, 0, t, L), c: color, y }, { p: rectP(W / 2, 0, t, L), c: color, y }, { p: rectP(0, -L / 2, W + t, t), c: color, y });
    } else if (kind === 'stopLine') {
      polys.push({ p: rectP(0, 0, w ?? 3.2, l ?? 0.4), c: color, y });
    } else if (kind === 'sharks') {
      const W = w ?? 3.2, n = Math.max(2, Math.round(W / 0.6)), tw = W / n;
      for (let i = 0; i < n; i++) polys.push({ p: [[-W / 2 + i * tw + 0.04, 0], [-W / 2 + (i + 1) * tw - 0.04, 0], [-W / 2 + (i + 0.5) * tw, l ?? 0.6]], c: color, y });
    } else if (kind === 'zebra') {
      const W = w ?? 4, n = Math.max(2, Math.floor((l ?? 3.2) / 0.8));
      for (let i = 0; i < n; i++) polys.push({ p: rectP(0, (i - (n - 1) / 2) * 0.8, W, 0.45), c: color, y });
    } else if (kind === 'manhole' || kind === 'drain') {
      const s = kind === 'manhole' ? 0.34 : 0.22;
      const pts = kind === 'manhole' ? Array.from({ length: 10 }, (_, i) => [Math.cos((i / 10) * 6.283) * s, Math.sin((i / 10) * 6.283) * s]) : rectP(0, 0, s * 2.2, s * 2.8);
      polys.push({ p: pts, c: color === C.white ? 0x4d4e50 : color, y: 0.012 });
    }
    return flat(parent, polys, x, z, h);
  }

  // Car facing +z at rotation 0, origin at the middle of the rear axle. Right-hand drive.
  function car({ color = C.blue, lPlates = false } = {}) {
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    box(body, 1.8, 0.55, 4.2, color, 0, 0.3, 1.35);
    box(body, 1.66, 0.55, 2.2, color, 0, 0.85, 1.05);
    box(body, 1.69, 0.36, 2.0, C.glass, 0, 0.93, 1.05);
    box(body, 1.56, 0.36, 2.23, C.glass, 0, 0.93, 1.05);
    box(body, 1.71, 0.1, 1.1, color, 0, 1.36, 1.0); // roof, short so the glass shows from above
    // windscreen and rear window: sloped, pale glass that catches the light
    const pane = (len, tilt, y, z) => {
      const m = new THREE.Mesh(boxGeo(1.5, 0.05, len), mat(0xa9cde4));
      m.position.set(0, y, z);
      m.rotation.x = tilt;
      m.castShadow = false;
      body.add(m);
    };
    pane(0.68, 0.43, 1.27, 1.85);   // windscreen
    pane(0.58, -0.47, 1.26, 0.2);   // rear window
    // wing mirrors: housing on a short stalk
    for (const x of [-1, 1]) {
      box(body, 0.14, 0.05, 0.05, C.slate, x * 0.95, 0.98, 1.98, { cast: false });
      box(body, 0.1, 0.17, 0.26, C.slate, x * 1.06, 0.93, 2.0);
    }
    // driver (right-hand side = -x)
    box(body, 0.36, 0.38, 0.3, C.slate, -0.4, 0.85, 1.25, { cast: false });
    const lamp = (x, z, c) => {
      const m = new THREE.Mesh(boxGeo(0.34, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: c }));
      m.position.set(x, 0.68, z);
      body.add(m);
      return m;
    };
    lamp(0.55, 3.47, C.white); lamp(-0.55, 3.47, C.white);
    const brake = [lamp(0.58, -0.77, 0x7a1d16), lamp(-0.58, -0.77, 0x7a1d16)];
    const ind = { left: [lamp(0.82, 3.45, 0x8a5a12), lamp(0.84, -0.76, 0x8a5a12)], right: [lamp(-0.82, 3.45, 0x8a5a12), lamp(-0.84, -0.76, 0x8a5a12)] };
    for (const l of [...ind.left, ...ind.right]) l.scale.x = 0.55;
    box(body, 0.52, 0.13, 0.02, C.white, 0, 0.5, 3.46, { cast: false });
    box(body, 0.52, 0.13, 0.02, C.yellow, 0, 0.5, -0.76, { cast: false });
    if (lPlates) {
      for (const z of [3.47, -0.77]) {
        box(body, 0.26, 0.26, 0.015, C.white, 0.45, 0.34, z, { cast: false });
        box(body, 0.05, 0.17, 0.02, C.red, 0.49, 0.385, z, { cast: false });
        box(body, 0.13, 0.05, 0.02, C.red, 0.45, 0.385, z, { cast: false });
      }
    }
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14).rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 8).rotateZ(Math.PI / 2);
    const wheels = [];
    for (const [x, z] of [[0.8, 2.6], [-0.8, 2.6], [0.8, 0], [-0.8, 0]]) {
      const pivot = new THREE.Group(), spin = new THREE.Group();
      pivot.position.set(x, 0.34, z);
      const tyre = new THREE.Mesh(wheelGeo, mat(C.tyre));
      tyre.castShadow = true;
      spin.add(tyre, new THREE.Mesh(hubGeo, mat(C.hub)));
      box(spin, 0.27, 0.05, 0.26, C.slate, 0, -0.025, 0, { cast: false });
      pivot.add(spin);
      g.add(pivot);
      wheels.push({ pivot, spin, front: z > 1 });
    }
    bake(body);
    for (const w of wheels) bake(w.spin);
    g.userData = { body, wheels, brake, ind };
    return g;
  }

  // Match a car mesh to a physics car (or any {x,z,h,v,steerAngle})
  function syncCar(mesh, state, dt, { indicator = null, braking = false, time = 0 } = {}) {
    mesh.position.set(state.x, 0, state.z);
    mesh.rotation.y = state.h;
    for (const w of mesh.userData.wheels) {
      w.spin.rotation.x += ((state.v ?? 0) * dt) / 0.34;
      if (w.front) w.pivot.rotation.y = -(state.steerAngle ?? 0);
    }
    const blink = Math.floor(time * 2.8) % 2 === 0;
    for (const side of ['left', 'right']) {
      for (const l of mesh.userData.ind[side]) l.material.color.setHex(indicator === side && blink ? 0xffb020 : 0x8a5a12);
    }
    for (const l of mesh.userData.brake) l.material.color.setHex(braking ? 0xff3b28 : 0x7a1d16);
  }

  // Parked car. Returns { mesh, obstacle } — put obstacle in level.obstacles.
  function parkedCar(parent, x, z, h, color = C.red, name = 'a parked car') {
    const mesh = car({ color });
    mesh.position.set(x, 0, z);
    mesh.rotation.y = h;
    parent.add(mesh);
    // (x,z) is the rear axle; body centre is 1.35 m ahead
    return { mesh, obstacle: { x: x + Math.sin(h) * 1.35, z: z + Math.cos(h) * 1.35, h, hw: 0.9, hl: 2.1, name } };
  }

  // Irish house: rendered walls, slate roof, coloured door. Faces +z, rotate with h.
  function house(parent, x, z, h = 0, { wall = C.render, door = C.red, w = 6, d = 5 } = {}) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = h;
    box(g, w, 3.2, d, wall);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.3, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), mat(C.slate));
    roof.position.y = 3.2 + d * 0.31;
    roof.scale.y = 0.75;
    roof.position.y = 3.2 + d * 0.62 * 0.5 * 0.75;
    roof.castShadow = true;
    g.add(roof);
    box(g, 0.5, 1.2, 0.6, wall, w * 0.32, 4, 0);
    box(g, 1, 2.1, 0.1, door, 0, 0, d / 2);
    for (const sx of [-w * 0.3, w * 0.3]) {
      box(g, 1.25, 1.05, 0.08, C.white, sx, 1.1, d / 2);
      box(g, 1.05, 0.85, 0.12, C.glass, sx, 1.2, d / 2);
    }
    parent.add(bake(g));
    return g;
  }

  function tree(target, x, z, s = 1) {
    baked(target, (parent) => {
    box(parent, 0.3 * s, 1.1 * s, 0.3 * s, 0x6b4a32, x, 0, z);
    for (const [r, y] of [[1.1, 1.8], [0.8, 2.6]]) {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), mat(C.grassDark, { flatShading: true }));
      m.position.set(x, y * s, z);
      m.castShadow = true;
      parent.add(m);
    }
    });
  }

  // dry-stone wall between two points
  function wall(target, [x0, z0], [x1, z1], height = 0.8) {
    baked(target, (parent) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 0.8));
    const angle = Math.atan2(x1 - x0, z1 - z0);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, hh = height * (0.85 + ((i * 7) % 5) * 0.06);
      const m = box(parent, 0.45, hh, len / n - 0.04, i % 3 ? C.stone : 0x87837a, x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t);
      m.rotation.y = angle;
    }
    });
  }

  function cone(parent, x, z) {
    box(parent, 0.34, 0.05, 0.34, C.tyre, x, 0, z);
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 10), mat(0xff6a1f));
    m.position.set(x, 0.32, z);
    m.castShadow = true;
    parent.add(m);
  }

  function postBox(parent, x, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.25, 12), mat(C.postGreen));
    m.position.set(x, 0.62, z);
    m.castShadow = true;
    parent.add(m);
    box(parent, 0.6, 0.12, 0.6, C.postGreen, x, 1.22, z);
  }

  // Roadside sign. kind: 'yield' | 'stop' | 'warning' (yellow diamond) | 'speed'. Faces +z, rotate with h.
  function sign(parent, x, z, h, kind) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = h;
    box(g, 0.08, 1.9, 0.08, C.hub);
    const face = (radius, sides, color, spin, lift = 0) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.05, sides).rotateX(Math.PI / 2), mat(color));
      m.rotation.z = spin;
      m.position.set(0, 2.2, 0.06 + lift);
      g.add(m);
    };
    if (kind === 'yield') { face(0.55, 3, C.red, 0); face(0.36, 3, C.white, 0, 0.02); }
    else if (kind === 'stop') { face(0.48, 8, C.white, Math.PI / 8); face(0.43, 8, C.red, Math.PI / 8, 0.02); box(g, 0.5, 0.11, 0.02, C.white, 0, 2.15, 0.11); }
    else if (kind === 'speed') { face(0.45, 20, C.red, 0); face(0.34, 20, C.white, 0, 0.02); }
    else { face(0.55, 4, C.tyre, 0); face(0.49, 4, C.yellow, 0, 0.02); }
    parent.add(g);
    return g;
  }

  // Translucent box painted on the road showing where to end up
  function targetZone(parent, x, z, h, w, l, color = C.yellow) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = h;
    slab(g, { x0: -w / 2, z0: -l / 2, x1: w / 2, z1: l / 2 }, color, 0.03, { transparent: true, opacity: 0.28, depthWrite: false });
    for (const [a, b] of [[[-w / 2, -l / 2], [w / 2, -l / 2]], [[w / 2, -l / 2], [w / 2, l / 2]], [[w / 2, l / 2], [-w / 2, l / 2]], [[-w / 2, l / 2], [-w / 2, -l / 2]]]) {
      line(g, a, b, { color, width: 0.14, lift: 0.04 });
    }
    parent.add(g);
    return g;
  }

  // Dotted chevrons showing where to drive. points: [[x,z], ...]
  function guide(parent, points, color = 0xffffff) {
    const g = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthWrite: false });
    const shape = new THREE.Shape([[0, 0.28], [0.24, -0.14], [0, -0.02], [-0.24, -0.14]].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ShapeGeometry(shape).rotateX(Math.PI / 2);
    material.side = THREE.DoubleSide;
    let carry = 0.6;
    for (let i = 1; i < points.length; i++) {
      const [x0, z0] = points[i - 1], [x1, z1] = points[i];
      const len = Math.hypot(x1 - x0, z1 - z0);
      for (; carry < len; carry += 1.1) {
        const m = new THREE.Mesh(geo, material);
        m.position.set(x0 + ((x1 - x0) * carry) / len, 0.06, z0 + ((z1 - z0) * carry) / len);
        m.rotation.y = Math.atan2(x1 - x0, z1 - z0);
        g.add(m);
      }
      carry -= len;
    }
    parent.add(g);
    return g;
  }

  const kit = { THREE, C, mat, bake, guide, box, slab, poly, line, kerb, ground, pavement, roadPatch, verge, paint, flat, car, syncCar, parkedCar, house, tree, wall, cone, postBox, sign, targetZone };
  // car models live in vehicles.js (the inline car()/parkedCar() above are only a fallback reference)
  const vehicles = makeVehicles(kit);
  kit.vehicles = vehicles;
  kit.car = vehicles.playerCar;
  kit.parkedCar = vehicles.parkedCar;
  kit.trafficCar = vehicles.trafficCar;
  kit.bus = vehicles.bus;
  return kit;
}

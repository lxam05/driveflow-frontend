// Vehicle models for the Irish street kit. makeVehicles(kit) -> { playerCar, parkedCar, trafficCar, bus, MODELS, PALETTE }.
// Cars face +z, origin = middle of the REAR axle, driver on the right (-x). Everything is boxes and a few
// hulls (tapered prisms) in vertex colours, baked to one mesh per car (+ live lamps and wheels where needed).

const DARK = 0x3a3e45;      // bumpers, cladding
const ARCH = 0x23262b;      // wheel arches, underbody
const GLASS = 0x26323f;
const SHINE = 0x8fb0cc;
const TRIM = 0x15181c;

export const PALETTE = [
  0xe9e8e3, 0xe9e8e3, 0xe9e8e3, // white
  0xaeb4bb, 0xaeb4bb, 0xaeb4bb, // silver
  0x24272c, 0x24272c,           // black
  0x6d737c, 0x6d737c,           // grey
  0xb23a30,                     // red
  0x2c4a78,                     // dark blue
  0x3f6f52,                     // green
  0xcfc3a5,                     // beige
];

// All lengths in metres. ro/fo = rear/front overhang, wb = wheelbase; L = ro + wb + fo.
// cab = glass house: b = bottom (belt) z range, t = top (roof) z range. sF/sR = hood/boot slope length.
export const MODELS = {
  hatchback: { W: 1.8, ro: 0.75, wb: 2.6, fo: 0.85, r: 0.34, clr: 0.28, lowTop: 0.68, belt: 0.9, roof: 1.45, cab: { b0: -0.25, b1: 1.95, t0: 0.05, t1: 1.4 }, sF: 0.4, sR: 0.12 },
  saloon: { W: 1.8, ro: 0.95, wb: 2.75, fo: 1.0, r: 0.34, clr: 0.28, lowTop: 0.68, belt: 0.92, roof: 1.43, cab: { b0: 0.3, b1: 2.05, t0: 0.62, t1: 1.5 }, sF: 0.4, sR: 0.25 },
  estate: { W: 1.8, ro: 1.1, wb: 2.7, fo: 0.95, r: 0.34, clr: 0.28, lowTop: 0.68, belt: 0.92, roof: 1.5, cab: { b0: -0.9, b1: 2.0, t0: -0.82, t1: 1.45 }, sF: 0.4, sR: 0.1, rails: true },
  smallCar: { W: 1.68, ro: 0.7, wb: 2.5, fo: 0.8, r: 0.32, clr: 0.27, lowTop: 0.68, belt: 0.9, roof: 1.5, cab: { b0: -0.2, b1: 1.8, t0: 0.08, t1: 1.3 }, sF: 0.3, sR: 0.1 },
  suv: { W: 1.95, ro: 0.95, wb: 2.8, fo: 1.0, r: 0.39, clr: 0.36, lowTop: 0.86, belt: 1.12, roof: 1.78, cab: { b0: -0.55, b1: 2.1, t0: -0.45, t1: 1.65 }, sF: 0.3, sR: 0.08, rails: true, cladding: true },
  van: { kind: 'van', W: 1.95, ro: 1.0, wb: 3.2, fo: 1.1, r: 0.36, clr: 0.3, lowTop: 0.8, belt: 1.0, roof: 2.3, cab: { b0: 2.5, b1: 3.4, t0: 2.5, t1: 2.95 }, sF: 0.3, sR: 0 },
  pickup: { kind: 'pickup', W: 2.0, ro: 1.0, wb: 3.1, fo: 1.0, r: 0.38, clr: 0.34, lowTop: 0.8, belt: 1.02, roof: 1.78, cab: { b0: 1.4, b1: 2.8, t0: 1.6, t1: 2.25 }, sF: 0.3, sR: 0, cladding: true },
};

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hashSeed = (x, z) => Math.abs(Math.round(x * 73.1) * 92821 + Math.round(z * 51.7) * 68917 + 12345) >>> 0;

export function makeVehicles(kit) {
  const { THREE, C, mat, bake, box } = kit;

  // ---- primitives -------------------------------------------------------------------------------------
  // centre-based box
  function bx(parent, w, h, d, color, x, y, z, cast = false) {
    return box(parent, w, h, d, color, x, y - h / 2, z, { cast, receive: true });
  }

  // tapered prism: bottom rect b {z0,z1,w} at y0, top rect t at y1; flat-shaded, outward faces
  function hull(parent, color, y0, y1, b, t, material) {
    const p = [
      [-b.w / 2, y0, b.z0], [b.w / 2, y0, b.z0], [b.w / 2, y0, b.z1], [-b.w / 2, y0, b.z1],
      [-t.w / 2, y1, t.z0], [t.w / 2, y1, t.z0], [t.w / 2, y1, t.z1], [-t.w / 2, y1, t.z1],
    ];
    const c = [0, 0, 0];
    for (const v of p) { c[0] += v[0] / 8; c[1] += v[1] / 8; c[2] += v[2] / 8; }
    const quads = [[0, 1, 2, 3], [7, 6, 5, 4], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]];
    const pos = [];
    const tri = (a, bb, cc) => {
      const A = p[a], B = p[bb], Cc = p[cc];
      const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const m = [(A[0] + B[0] + Cc[0]) / 3 - c[0], (A[1] + B[1] + Cc[1]) / 3 - c[1], (A[2] + B[2] + Cc[2]) / 3 - c[2]];
      if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) [bb, cc] = [cc, bb];
      for (const i of [a, bb, cc]) pos.push(...p[i]);
    };
    for (const [a, b2, c2, d] of quads) { tri(a, b2, c2); tri(a, c2, d); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, material ?? mat(color));
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  // flat bar between two points in the (y,z) plane at x; w across x, th across the bar
  function strut(parent, color, x, w, [y0, z0], [y1, z1], th, off = 0, hint = null) {
    const dy = y1 - y0, dz = z1 - z0, len = Math.hypot(dy, dz);
    const m = bx(parent, w, th, len + th * 0.3, color, x, (y0 + y1) / 2, (z0 + z1) / 2);
    m.rotation.x = -Math.atan2(dy, dz);
    if (off && hint) {
      let ny = dz / len, nz = -dy / len;
      if (ny * hint[0] + nz * hint[1] < 0) { ny = -ny; nz = -nz; }
      m.position.y += ny * off;
      m.position.z += nz * off;
    }
    return m;
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const tyreGeos = new Map();
  function wheelGeos(r) {
    if (!tyreGeos.has(r)) {
      tyreGeos.set(r, {
        tyre: new THREE.CylinderGeometry(r, r, 0.25, 10).rotateZ(Math.PI / 2),
        hub: new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.27, 8).rotateZ(Math.PI / 2),
      });
    }
    return tyreGeos.get(r);
  }
  function wheelParts(parent, r) {
    const g = wheelGeos(r);
    const tyre = new THREE.Mesh(g.tyre, mat(C.tyre));
    tyre.castShadow = true;
    parent.add(tyre, new THREE.Mesh(g.hub, mat(0xc4c9d1)));
    bx(parent, 0.27, 0.06, 0.2, 0x8c929b, 0, 0, 0); // hubcap bolt-ish bar, shows the spin
  }

  function paintColor(model, color, seed) {
    if (typeof color === 'number') return color;
    if (model === 'van') return 0xeeeeea;
    if (model === 'pickup') return 0xb3342b;
    const rng = mulberry32(seed);
    return PALETTE[Math.floor(rng() * PALETTE.length)];
  }

  // ---- the car builder --------------------------------------------------------------------------------
  function buildCar(spec, { color, lPlates = false, roofSign = false, live = true, transparentGlass = false, interior = false }) {
    const { W, ro, wb, fo, r, clr, lowTop, belt, roof, cab, sF, sR } = spec;
    const front = wb + fo, rear = -ro, hw = W / 2;
    const g = new THREE.Group();
    const body = new THREE.Group();
    g.add(body);
    const brake = [], ind = { left: [], right: [] };
    const van = spec.kind === 'van', pickup = spec.kind === 'pickup';

    // underbody shadow, lower body, bumpers
    bx(body, W - 0.3, 0.2, front - rear - 0.5, ARCH, 0, clr - 0.05, (front + rear) / 2);
    bx(body, W, lowTop - clr, front - rear - 0.24, color, 0, (lowTop + clr) / 2, (front + rear) / 2, true);
    bx(body, W - 0.02, 0.24, 0.24, DARK, 0, 0.39, front - 0.12, true);
    bx(body, W - 0.02, 0.24, 0.24, DARK, 0, 0.39, rear + 0.12, true);
    // side skirt
    for (const s of [-1, 1]) bx(body, 0.03, 0.08, wb - 0.5, DARK, s * (hw + 0.005), clr + 0.1, wb / 2);

    // deck (hood / boot slopes)
    const deckZ0 = pickup ? cab.b0 - 0.15 : van ? cab.b0 : rear + 0.12;
    hull(body, color, lowTop, belt,
      { z0: deckZ0, z1: front - 0.12, w: W },
      { z0: deckZ0 + (pickup || van ? 0 : sR), z1: front - 0.12 - sF, w: W - 0.14 });

    // glass house
    const gwB = W - 0.14, gwT = W - 0.2, roofTop = roof;
    const glassMat = transparentGlass
      ? new THREE.MeshLambertMaterial({ color: 0x9cc3df, transparent: true, opacity: 0.6, depthWrite: false })
      : mat(GLASS);
    const gy1 = roofTop - 0.06;
    if (van) {
      bx(body, W - 0.02, gy1 + 0.06 - lowTop, cab.b0 - (rear + 0.12) + 0.1, color, 0, (lowTop + roofTop) / 2, (rear + 0.12 + cab.b0 + 0.1) / 2, true);
    }
    const glass = hull(body, GLASS, belt, gy1, { z0: cab.b0, z1: cab.b1, w: gwB }, { z0: cab.t0, z1: cab.t1, w: gwT }, glassMat);
    if (transparentGlass) { glass.castShadow = false; }
    // roof
    hull(body, color, gy1, roofTop,
      { z0: cab.t0 - (van ? 0.1 : 0.05), z1: cab.t1 + 0.05, w: W - 0.14 },
      { z0: cab.t0 - (van ? 0.1 : 0.03), z1: cab.t1 + 0.03, w: W - 0.22 });

    // pillars (body colour) A, B, C
    const zAt = (f, s) => lerp(lerp(cab.b0, cab.t0, f), lerp(cab.b1, cab.t1, f), s);
    const sideX = (f) => lerp(gwB, gwT, f) / 2;
    const noRearGlass = van;
    for (const s of [-1, 1]) {
      const x = s * (sideX(0.5) + 0.02);
      strut(body, color, x, 0.08, [belt, cab.b1], [gy1, cab.t1], 0.1);
      if (!noRearGlass) strut(body, color, x, 0.08, [belt, cab.b0], [gy1, cab.t0], 0.1);
      const zb = zAt(0.5, spec.kind === 'estate' ? 0.55 : 0.5);
      if (!van) strut(body, color, x, 0.08, [belt, zAt(0, 0.5)], [gy1, zAt(1, 0.5)], 0.08);
      void zb;
      // glass highlight stripes on the side windows
      if (!van) {
        strut(body, SHINE, s * (sideX(0.5) + 0.01), 0.01, [lerp(belt, gy1, 0.12), zAt(0.12, 0.62)], [lerp(belt, gy1, 0.8), zAt(0.8, 0.76)], 0.07);
        strut(body, SHINE, s * (sideX(0.5) + 0.01), 0.01, [lerp(belt, gy1, 0.12), zAt(0.12, 0.17)], [lerp(belt, gy1, 0.8), zAt(0.8, 0.29)], 0.05);
      } else {
        strut(body, SHINE, s * (sideX(0.5) + 0.01), 0.01, [lerp(belt, gy1, 0.15), zAt(0.15, 0.55)], [lerp(belt, gy1, 0.8), zAt(0.8, 0.7)], 0.08);
      }
    }
    // windscreen + rear screen highlight
    strut(body, SHINE, -0.32, 0.5, [lerp(belt, gy1, 0.2), zAt(0.2, 1)], [lerp(belt, gy1, 0.78), zAt(0.78, 1)], 0.05, 0.012, [0.5, 1]);
    if (!van && !pickup) strut(body, SHINE, 0.3, 0.4, [lerp(belt, gy1, 0.25), zAt(0.25, 0)], [lerp(belt, gy1, 0.75), zAt(0.75, 0)], 0.05, 0.012, [0.5, -1]);
    // roof rails
    if (spec.rails) for (const s of [-1, 1]) bx(body, 0.05, 0.05, cab.t1 - cab.t0 - 0.1, TRIM, s * (W / 2 - 0.2), roofTop + 0.03, (cab.t0 + cab.t1) / 2);

    // mirrors
    for (const s of [-1, 1]) {
      bx(body, 0.05, 0.05, 0.05, TRIM, s * (hw + 0.03), belt + 0.06, cab.b1 - 0.02);
      bx(body, 0.2, 0.15, 0.13, interior ? TRIM : color, s * (hw + 0.12), belt + 0.09, cab.b1 - 0.02, true); // wing mirror, dark on the player's car so it reads
      if (interior) bx(body, 0.012, 0.11, 0.1, SHINE, s * (hw + 0.12), belt + 0.11, cab.b1 + 0.05);
    }

    // wheel arches (darker patches on the body side), door lines, handles
    const wheelZ = [0, wb];
    for (const s of [-1, 1]) {
      for (const wz of wheelZ) {
        const top = lowTop + 0.03, bot = clr + 0.02;
        bx(body, 0.03, top - bot, r * 2 + 0.16, spec.cladding ? DARK : ARCH, s * (hw + 0.012), (top + bot) / 2, wz);
      }
      const zB = zAt(0, 0.5);
      const dl = (z) => bx(body, 0.014, lowTop - 0.34 + 0.06, 0.025, TRIM, s * (hw + 0.004), (lowTop + 0.34 + 0.06) / 2, z);
      if (pickup) { dl(cab.b1 - 0.1); dl(cab.b0 + 0.6); }
      else if (van) { dl(cab.b0 - 0.05); dl(0.9); dl(-0.2); }
      else { dl(cab.b1 - 0.06); dl(zB); dl(cab.b0 + 0.08); }
      bx(body, 0.02, 0.04, 0.16, 0x9aa0a8, s * (hw + 0.008), lowTop - 0.03, van ? cab.b0 - 0.4 : zB + 0.24);
      if (!van && !pickup) bx(body, 0.02, 0.04, 0.16, 0x9aa0a8, s * (hw + 0.008), lowTop - 0.03, zB - 0.28);
    }

    // front face: grille, badge, headlights, indicators; rear face: brake lights, indicators
    const lampY = Math.min(lowTop - 0.08, 0.6);
    bx(body, 0.62, 0.17, 0.04, TRIM, 0, lampY, front - 0.12 + 0.012);
    bx(body, 0.12, 0.07, 0.05, 0xc9ced6, 0, lampY, front - 0.12 + 0.02);
    for (const s of [-1, 1]) bx(body, 0.34, 0.14, 0.05, 0xf2eed6, s * (hw - 0.36), lampY, front - 0.12 + 0.012);
    const mkLamp = (x, z, w, h, onOff, arr) => {
      if (live) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshBasicMaterial({ color: onOff }));
        m.position.set(x, lampY, z);
        body.add(m);
        arr.push(m);
      } else bx(body, w, h, 0.05, onOff, x, lampY, z);
    };
    for (const s of [-1, 1]) {
      const side = s > 0 ? ind.left : ind.right;
      mkLamp(s * (hw - 0.1), front - 0.12 + 0.012, 0.15, 0.13, 0x8a5a12, side);
      mkLamp(s * (hw - 0.1), rear + 0.12 - 0.012, 0.15, 0.13, 0x8a5a12, side);
      mkLamp(s * (hw - 0.34), rear + 0.12 - 0.012, 0.34, 0.15, 0x7a1d16, brake);
    }
    // plates: white at the front, yellow at the rear
    bx(body, 0.5, 0.17, 0.02, C.white, 0, 0.39, front + 0.003);
    bx(body, 0.5, 0.17, 0.02, C.yellow, 0, 0.39, rear - 0.003);
    if (lPlates) {
      for (const [z, d] of [[front + 0.003, 1], [rear - 0.003, -1]]) {
        bx(body, 0.25, 0.25, 0.02, C.white, 0.42, 0.39, z);
        bx(body, 0.05, 0.17, 0.025, C.red, 0.46, 0.39, z + 0.002 * d);
        bx(body, 0.12, 0.05, 0.025, C.red, 0.42, 0.33, z + 0.002 * d);
      }
    }
    if (roofSign) {
      const zc = (cab.t0 + cab.t1) / 2;
      bx(body, 0.5, 0.13, 0.22, C.white, 0, roofTop + 0.065, zc, true);
      for (const [dz, d] of [[0.115, 1], [-0.115, -1]]) bx(body, 0.1, 0.09, 0.012, C.red, 0, roofTop + 0.07, zc + dz * d * 1);
    }

    // body-type extras
    if (van) {
      for (const s of [-1, 1]) bx(body, 0.012, 0.13, 2.9, 0x2b5ea8, s * (hw + 0.006), 1.2, 0.95);
      bx(body, 0.012, 1.5, 0.025, TRIM, 0, (lowTop + roofTop) / 2, rear + 0.12 - 0.012 + 0.0); // rear door split (flush)
      for (const s of [-1, 1]) bx(body, 0.7, 0.55, 0.012, GLASS, s * 0.44, 1.6, rear + 0.12 - 0.01);
      bx(body, W - 0.1, 0.07, 0.1, DARK, 0, roofTop - 0.02, rear + 0.14);
    }
    if (pickup) {
      const bz0 = rear + 0.12, bz1 = cab.b0 - 0.15;
      bx(body, W - 0.22, 0.03, bz1 - bz0, 0x2a2d32, 0, lowTop + 0.015, (bz0 + bz1) / 2); // bed liner
      for (const s of [-1, 1]) bx(body, 0.1, 0.34, bz1 - bz0, color, s * (hw - 0.05), lowTop + 0.17, (bz0 + bz1) / 2, true);
      bx(body, W - 0.02, 0.32, 0.1, color, 0, lowTop + 0.16, bz0 + 0.05, true);   // tailgate
      bx(body, W - 0.02, 0.5, 0.12, color, 0, lowTop + 0.25, bz1 - 0.06, true);   // headboard behind cab
      bx(body, W - 0.3, 0.04, 0.05, TRIM, 0, lowTop + 0.34, bz0 + 0.1);
    }

    // dark interior floor + driver / seats / steering wheel (player only)
    if (interior) {
      const zc = lerp(cab.b0, cab.b1, 0.5);
      bx(body, gwB - 0.16, 0.02, cab.b1 - cab.b0 - 0.3, 0x1d2025, 0, belt + 0.015, (cab.b0 + cab.b1) / 2);
      bx(body, W - 0.4, 0.2, 0.34, 0x23262b, 0, belt + 0.1, cab.b1 - 0.34);         // dashboard
      for (const s of [-1, 1]) {
        bx(body, 0.42, 0.12, 0.46, 0x2b2f36, s * 0.42, belt + 0.07, zc - 0.05);       // seat base
        bx(body, 0.42, 0.5, 0.1, 0x2b2f36, s * 0.42, belt + 0.3, zc - 0.32);          // seat back
      }
      bx(body, 0.34, 0.4, 0.26, 0x4a515c, -0.42, belt + 0.36, zc - 0.12);             // driver torso
      bx(body, 0.2, 0.2, 0.2, 0xe0b08c, -0.42, belt + 0.66, zc - 0.12);               // head
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 10), mat(0x15171b));
      wheel.rotation.x = -1.13;
      wheel.position.set(-0.42, belt + 0.3, cab.b1 - 0.62);
      body.add(wheel);
      bx(body, 0.07, 0.04, 0.07, 0xc9ced6, -0.42, belt + 0.3, cab.b1 - 0.62 - 0.02);
    }

    // wheels
    const wheels = [];
    const wx = hw - 0.09;
    for (const [x, z] of [[wx, wb], [-wx, wb], [wx, 0], [-wx, 0]]) {
      if (live) {
        const pivot = new THREE.Group(), spin = new THREE.Group();
        pivot.position.set(x, r, z);
        wheelParts(spin, r);
        pivot.add(spin);
        g.add(pivot);
        wheels.push({ pivot, spin, front: z > 1, mesh: null });
      } else {
        const wg = new THREE.Group();
        wg.position.set(x, r, z);
        wheelParts(wg, r);
        body.add(wg);
      }
    }
    bake(body);
    for (const w of wheels) { bake(w.spin); }
    g.userData = { body, wheels, brake, ind, spec };
    return g;
  }

  // ---- public builders --------------------------------------------------------------------------------
  function playerCar({ color = C.blue, lPlates = false } = {}) {
    return buildCar(MODELS.hatchback, { color, lPlates, roofSign: lPlates, live: true, transparentGlass: true, interior: true });
  }

  function obstacleOf(spec, x, z, h, name) {
    const front = spec.wb + spec.fo, rear = -spec.ro;
    const mid = (front + rear) / 2;
    return { x: x + Math.sin(h) * mid, z: z + Math.cos(h) * mid, h, hw: spec.W / 2, hl: (front - rear) / 2, name };
  }

  function place(parent, x, z, h, o, live) {
    const model = MODELS[o.model] ? o.model : 'hatchback';
    const spec = MODELS[model];
    const seed = o.seed ?? hashSeed(x, z);
    const color = paintColor(model, o.color, seed);
    const mesh = buildCar(spec, { color, live, lPlates: false });
    mesh.position.set(x, 0, z);
    mesh.rotation.y = h;
    mesh.userData.model = model;
    parent.add(mesh);
    return { mesh, obstacle: obstacleOf(spec, x, z, h, o.name ?? 'a parked car') };
  }

  // parkedCar(parent, x, z, h, { model, color, seed, name })  or the old  (parent, x, z, h, color, name)
  function parkedCar(parent, x, z, h, a = {}, name) {
    const o = a && typeof a === 'object' ? a : { color: a, name };
    return place(parent, x, z, h, o, false);
  }
  // same, but with working lamps and wheels so kit.syncCar can drive it
  function trafficCar(parent, x, z, h, a = {}, name) {
    const o = a && typeof a === 'object' ? a : { color: a, name };
    return place(parent, x, z, h, { ...o, name: o.name ?? 'a car' }, true);
  }

  // Simple Irish city bus (double-decker), 10.6 m long. Same userData contract as the cars (wheels are baked, so none animate).
  function bus({ color = 0x2f5fa8 } = {}) {
    const g = new THREE.Group(), body = new THREE.Group();
    g.add(body);
    const W = 2.5, z0 = -2.2, z1 = 8.4, zc = (z0 + z1) / 2, L = z1 - z0;
    bx(body, W - 0.4, 0.3, L - 0.8, ARCH, 0, 0.3, zc);
    bx(body, W, 1.0, L, color, 0, 0.9, zc, true);
    bx(body, W - 0.02, 0.85, L - 0.04, 0xe8c640, 0, 1.85, zc, true);
    const gl = [2.45, 3.6];
    for (const s of [-1, 1]) for (const y of gl) {
      bx(body, 0.02, 0.62, L - 1.0, GLASS, s * (W / 2 + 0.005), y, zc);
      for (let z = z0 + 1.2; z < z1 - 0.8; z += 1.5) bx(body, 0.03, 0.66, 0.1, color, s * (W / 2 + 0.008), y, z);
    }
    bx(body, W, 1.2, L, color, 0, 3.9, zc, true);
    bx(body, W - 0.06, 0.12, L - 0.2, 0xe9e8e3, 0, 4.55, zc, true);
    bx(body, W - 0.04, 0.6, 0.02, GLASS, 0, 2.9, z1 + 0.005);
    bx(body, W - 0.04, 0.55, 0.02, GLASS, 0, 3.85, z1 + 0.005);
    bx(body, 1.2, 0.22, 0.03, 0x15181c, 0, 4.3, z1 + 0.012);
    bx(body, 1.2, 0.5, 0.02, 0x23262b, 0, 3.5, z0 - 0.004);
    bx(body, W - 0.1, 0.4, 0.22, DARK, 0, 0.45, z1 - 0.1);
    bx(body, W - 0.1, 0.4, 0.22, DARK, 0, 0.45, z0 + 0.1);
    bx(body, 0.5, 0.17, 0.02, C.white, 0, 0.62, z1 + 0.012);
    bx(body, 0.5, 0.17, 0.02, C.yellow, 0, 0.62, z0 - 0.004);
    for (const s of [-1, 1]) {
      bx(body, 0.34, 0.2, 0.04, 0xf2eed6, s * 0.85, 1.1, z1 + 0.01);
      bx(body, 0.3, 0.2, 0.04, 0x9b2a20, s * 0.85, 1.1, z0 - 0.01);
      bx(body, 0.02, 1.3, 0.8, GLASS, s * (W / 2 + 0.006), 1.3, 7.3);
      for (const wz of [0, 5.2]) {
        bx(body, 0.03, 0.85, 1.2, ARCH, s * (W / 2 + 0.012), 0.75, wz);
        const w = new THREE.Group();
        w.position.set(s * (W / 2 - 0.15), 0.5, wz);
        const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 10).rotateZ(Math.PI / 2), mat(C.tyre));
        tyre.castShadow = true;
        w.add(tyre, new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 8).rotateZ(Math.PI / 2), mat(0xc4c9d1)));
        body.add(w);
      }
    }
    bake(body);
    g.userData = { body, wheels: [], brake: [], ind: { left: [], right: [] } };
    return g;
  }

  return { playerCar, parkedCar, trafficCar, bus, MODELS, PALETTE };
}

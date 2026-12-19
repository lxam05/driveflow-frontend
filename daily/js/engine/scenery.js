// Scenery: baked low-poly houses, shops, trees, street furniture, people and a distant skyline.
// makeScenery(kit) with kit = makeKit(THREE). Every builder is (parent, x, z, heading, options) and adds ONE baked mesh
// (rows and lines add a few chunks). Heading h: the object's front faces (sin h, cos h). World is XZ, metres.
// Line builders take (parent, from, to, options) with from/to = [x, z].
export function makeScenery(kit) {
  const { THREE, box, slab, bake, mat } = kit;
  const K = { box, slab };

  // ---- palette: mid-saturation, slightly muted ------------------------------------------------
  const P = {
    walls: [0xeee5d0, 0xf3f0e8, 0xf0dc9c, 0xeccbc4, 0xbfc4c6, 0xcfdccb, 0xc9d6e0],
    townWalls: [0xe9dfc8, 0xe8c8c0, 0xb8c4cc, 0xc4d1b8, 0xd9c48f, 0xa65f4a, 0xf0ece2, 0xc9b8cc],
    brick: 0xa9644e, brickDark: 0x8d4f3f,
    roofs: [0x4f5663, 0x555d6a, 0x474d58, 0x5c5a62],
    ridge: 0x6b7280, gutter: 0x3c4148, trim: 0xf4f1ea, sill: 0xcbc6ba, plinth: 0x8e8a82,
    glassLo: 0x40566b, glassHi: 0x8fa9bd, glassDeep: 0x2f3f50, curtain: 0xd8d0be,
    doors: [0x2f5d8a, 0x9a3b34, 0x2f6b4a, 0xd2a843, 0x25272c, 0x6b5a8a, 0x3f7f86],
    gold: 0xc7a24a, stone: 0xb9b4a9, cap: 0xd8d3c8, pot: 0xc17a50,
    lawn: 0x78ad63, hedge: 0x4a7d3f, hedgeHi: 0x5f9450, paving: 0xbdb7a9, drive: 0xa9a59c, iron: 0x2f3438, gwall: 0xe6dfcf,
    trunk: 0x6b4f3a, leaf: [0x4d8a47, 0x5a9650, 0x437f46], leafHi: 0x86b866, poplar: 0x3f7a4a, conifer: 0x2f6140, coniferHi: 0x4a8057,
    blossom: [0xd99aa8, 0x9ec35a, 0x9a5a6a, 0xe0b24a], pit: 0x7d8c62,
    flowers: [0xd9677a, 0xf0c445, 0xf2efe6, 0xc9503f, 0x8d6bb8],
    skin: [0xf1c8a5, 0xd9a47c, 0xb97d56, 0x8a5a3c, 0xf4d3b8],
    shirts: [0xc9503f, 0x3f6fa8, 0xe0b24a, 0x4f8a5a, 0xf2efe6, 0x8d6bb8, 0xd9877a, 0x2f3a4f],
    trousers: [0x2d3a52, 0x3a3f46, 0x6a7a8a, 0x5a4a3a, 0x20242b],
    hair: [0x2b2118, 0x5a3b22, 0xa9743a, 0xd9b45c, 0x8a8a8a, 0x1b1b1e, 0xa24b2a],
    shops: [0x2f5d4a, 0x7a2f3a, 0x2d4a6b, 0xb9863a, 0x3d3d44, 0x4a7a86, 0x8a4b5a],
    awnings: [0xc9503f, 0x3f6fa8, 0x4f8a5a, 0xe0b24a, 0x8a4b5a],
    cream: 0xf1ead6,
    metal: 0x7d858f, postRed: 0xb32a26, green: 0x5f7d62, timber: 0x9a7a55, timberDark: 0x6e5236, white: 0xf3f1ea,
    // far away: hazy, close to the sky colour
    hillFar: 0x9fb3b0, hillNear: 0xa3bd9c, farBuild: [0xb9bfc7, 0xc7c2b8, 0xbcc4cb, 0xc4b9b0, 0xb3bcc2], farTree: 0x7da080, skirt: 0x86ad73,
  };

  // ---- small helpers ----------------------------------------------------------------------------
  const rngOf = (seed = 1) => {
    let a = ((+seed || 1) * 2654435761) >>> 0 || 1;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const tmpC = new THREE.Color();
  const shade = (hex, f) => {
    tmpC.setHex(hex);
    tmpC.r = Math.min(1, tmpC.r * f); tmpC.g = Math.min(1, tmpC.g * f); tmpC.b = Math.min(1, tmpC.b * f);
    return tmpC.getHex();
  };
  const M = (c) => mat(c);

  function put(g, geo, color, x, y, z, rotY = 0) {
    const m = new THREE.Mesh(geo, M(color));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  // cylinder standing on y
  const cyl = (g, rt, rb, h, sides, color, x, y, z) => put(g, new THREE.CylinderGeometry(rt, rb, h, sides), color, x, y + h / 2, z);
  // disc facing +z (axis along z), centre at y
  const disc = (g, r, t, color, x, y, z, sides = 16) => put(g, new THREE.CylinderGeometry(r, r, t, sides).rotateX(Math.PI / 2), color, x, y, z);

  // gable prism: ridge along x, base on y, w x d footprint, height h. caps=true closes the gable ends.
  const prismCache = new Map();
  function prismGeo(w, h, d) {
    const key = `${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)}`;
    if (prismCache.has(key)) return prismCache.get(key);
    const A = [-w / 2, 0, -d / 2], B = [w / 2, 0, -d / 2], C = [w / 2, 0, d / 2], D = [-w / 2, 0, d / 2];
    const R1 = [-w / 2, h, 0], R2 = [w / 2, h, 0];
    const tris = [[D, C, R2], [D, R2, R1], [B, A, R1], [B, R1, R2], [C, B, R2], [A, D, R1]];
    const pos = [];
    for (const t of tris) for (const v of t) pos.push(...v);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    prismCache.set(key, geo);
    return geo;
  }
  const prism = (g, w, h, d, color, x, y, z, rotY = 0) => put(g, prismGeo(w, h, d), color, x, y, z, rotY);

  // faceted blob: jittered icosahedron, shared vertices move together so faces stay flat
  function blob(g, r, color, x, y, z, rng, { sy = 1, detail = 0, jit = 0.2 } = {}) {
    const geo = new THREE.IcosahedronGeometry(r, detail);
    const p = geo.attributes.position, seen = new Map();
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      let o = seen.get(key);
      if (!o) { o = [(rng() - 0.5) * 2 * r * jit, (rng() - 0.5) * 2 * r * jit, (rng() - 0.5) * 2 * r * jit]; seen.set(key, o); }
      p.setXYZ(i, p.getX(i) + o[0], p.getY(i) * sy + o[1], p.getZ(i) + o[2]);
    }
    geo.computeVertexNormals();
    return put(g, geo, color, x, y, z);
  }

  // new group at (x,z) heading h, filled by build(g), baked, added to parent
  function obj(parent, x, z, h, build) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = h;
    build(g);
    bake(g);
    parent.add(g);
    return g;
  }
  // group for a line from -> to; local +z runs along the line
  function along(parent, from, to, build) {
    const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz);
    const g = new THREE.Group();
    g.position.set(from[0], 0, from[1]);
    g.rotation.y = Math.atan2(dx, dz);
    build(g, len);
    bake(g);
    parent.add(g);
    return g;
  }
  // after baking a chunk of sub-groups, drop the now-empty sub-groups
  function flatten(g) {
    for (const c of [...g.children]) if (!c.isMesh) g.remove(c);
  }

  // ====================================================================================================
  // HOUSES
  // ====================================================================================================
  const SH = 2.65; // storey height

  function win(g, x, y, zf, ww, hh, rng, o = {}) {
    const trim = o.trim ?? P.trim;
    K.box(g, ww + 0.26, 0.08, 0.2, P.sill, x, y - 0.12, zf + 0.05);
    K.box(g, ww + 0.16, hh + 0.16, 0.1, trim, x, y - 0.08, zf);
    const curtain = !o.noCurtain && rng() < 0.22;
    K.box(g, ww, hh * 0.55, 0.14, curtain ? P.curtain : (rng() < 0.3 ? P.glassDeep : P.glassLo), x, y, zf);
    K.box(g, ww, hh * 0.45, 0.14, P.glassHi, x, y + hh * 0.55, zf);
    K.box(g, 0.06, hh, 0.18, trim, x, y, zf);
    if (o.lintel) K.box(g, ww + 0.34, 0.14, 0.16, P.sill, x, y + hh + 0.1, zf);
  }

  function door(g, x, zf, rng, o = {}) {
    const col = o.door ?? pick(rng, P.doors);
    K.box(g, 1.5, 0.3, 0.55, P.stone, x, 0, zf + 0.27);
    K.box(g, 1.2, 2.25, 0.12, P.trim, x, 0.3, zf);
    K.box(g, 0.95, 1.65, 0.16, col, x, 0.3, zf);
    K.box(g, 0.95, 0.3, 0.16, P.glassHi, x, 1.98, zf);
    K.box(g, 0.07, 0.07, 0.1, P.gold, x + 0.3, 1.2, zf + 0.04);
    K.box(g, 0.25, 0.06, 0.1, P.gold, x, 1.45, zf + 0.04);
    if (o.porch) {
      K.box(g, 1.8, 0.15, 1.1, P.stone, x, 0, zf + 0.55);
      for (const s of [-1, 1]) K.box(g, 0.1, 2.3, 0.1, P.trim, x + s * 0.8, 0.15, zf + 1.0);
      K.box(g, 1.9, 0.12, 1.2, shade(o.roof ?? P.roofs[0], 1.1), x, 2.45, zf + 0.55);
    }
  }

  // front garden over x in [xa, xb], from z0 to the boundary zb. gaps: [[x0,x1,'gate'|'drive'], ...]
  function garden(g, xa, xb, z0, zb, rng, o) {
    const style = o.gstyle ?? 'wall';
    const gaps = (o.gaps ?? []).slice().sort((a, b) => a[0] - b[0]);
    K.slab(g, { x0: xa, x1: xb, z0, z1: zb }, P.lawn, 0.012);
    for (const [a, b, kind] of gaps) {
      if (kind === 'drive') K.slab(g, { x0: a, x1: b, z0, z1: zb + 0.3 }, P.drive, 0.02);
      else K.slab(g, { x0: (a + b) / 2 - 0.5, x1: (a + b) / 2 + 0.5, z0, z1: zb + 0.3 }, P.paving, 0.02);
    }
    // wall/hedge/fence segments between gaps
    const segs = [];
    let cur = xa;
    for (const [a, b, kind] of gaps) {
      if (a > cur + 0.05) segs.push([cur, a]);
      cur = Math.max(cur, b);
      if (kind === 'gate') {
        for (const px of [a - 0.12, b + 0.12]) {
          K.box(g, 0.3, 0.95, 0.3, P.gwall, px, 0, zb);
          K.box(g, 0.38, 0.07, 0.38, P.cap, px, 0.95, zb);
        }
        K.box(g, b - a, 0.75, 0.04, P.iron, (a + b) / 2, 0.12, zb);
        K.box(g, b - a, 0.05, 0.06, P.iron, (a + b) / 2, 0.84, zb);
      }
    }
    if (xb > cur + 0.05) segs.push([cur, xb]);
    for (const [a, b] of segs) {
      const len = b - a, mx = (a + b) / 2;
      if (style === 'wall') {
        K.box(g, len, 0.65, 0.2, P.gwall, mx, 0, zb);
        K.box(g, len + 0.04, 0.06, 0.28, P.cap, mx, 0.65, zb);
      } else if (style === 'hedge') {
        K.box(g, len, 1.05, 0.65, P.hedge, mx, 0, zb);
        K.box(g, len - 0.1, 0.12, 0.55, P.hedgeHi, mx, 1.05, zb);
      } else if (style === 'fence') {
        K.box(g, len, 0.05, 0.05, P.trim, mx, 0.25, zb);
        K.box(g, len, 0.05, 0.05, P.trim, mx, 0.7, zb);
        const n = Math.max(2, Math.round(len / 0.4));
        for (let i = 0; i < n; i++) K.box(g, 0.07, 0.9, 0.03, P.trim, a + ((i + 0.5) * len) / n, 0, zb + 0.03);
      }
    }
    if (o.divR) K.box(g, 0.1, 0.9, zb - z0, P.gwall, xb, 0, (z0 + zb) / 2);
    if (o.divL) K.box(g, 0.1, 0.9, zb - z0, P.gwall, xa, 0, (z0 + zb) / 2);
    // a little colour: flower bed + bush
    if (rng() < 0.7) {
      const fx = xa + 0.6 + rng() * Math.max(0.1, xb - xa - 1.2), fz = z0 + 0.45;
      const skip = gaps.some(([a, b]) => fx > a - 0.9 && fx < b + 0.9);
      if (!skip) {
        K.box(g, 1.1, 0.1, 0.4, 0x5b4636, fx, 0.012, fz);
        for (let i = 0; i < 5; i++) K.box(g, 0.14, 0.18, 0.14, pick(rng, P.flowers), fx - 0.45 + i * 0.22, 0.1, fz + (rng() - 0.5) * 0.2);
      }
    }
  }

  function chimney(g, x, z, baseY, topY, brick, rng, pots = 2) {
    K.box(g, 0.6, topY - baseY, 0.5, brick, x, baseY, z);
    K.box(g, 0.74, 0.1, 0.64, P.cap, x, topY, z);
    for (let i = 0; i < pots; i++) cyl(g, 0.07, 0.09, 0.3 + rng() * 0.1, 6, P.pot, x + (i - (pots - 1) / 2) * 0.22, topY + 0.1, z);
  }

  // gable roof over x range centred cx, width w; returns ridge y
  function gableRoof(g, cx, w, d, H, wall, roofCol, { ovx = 0.25, pitch = 0.55 } = {}) {
    const ov = 0.45, h = (d / 2 + ov) * pitch;
    prism(g, w + 2 * ovx, h, d + 2 * ov, roofCol, cx, H - 0.12, 0);
    prism(g, w, (h * (d / 2)) / (d / 2 + ov), d, wall, cx, H, 0);
    K.box(g, w + 2 * ovx + 0.04, 0.1, 0.22, shade(roofCol, 1.35), cx, H - 0.12 + h - 0.05, 0);
    for (const s of [1, -1]) K.box(g, w + 2 * ovx, 0.09, 0.1, P.gutter, cx, H - 0.22, s * (d / 2 + ov - 0.02));
    return H - 0.12 + h;
  }
  const downpipe = (g, x, zf, H) => K.box(g, 0.07, H - 0.3, 0.07, P.gutter, x, 0.3, zf + 0.06);

  // walls + plinth + string courses for one block
  function shell(g, cx, w, d, storeys, wall) {
    const H = storeys * SH;
    K.box(g, w + 0.04, 0.35, d + 0.04, P.plinth, cx, 0, 0);
    K.box(g, w, H - 0.35, d, wall, cx, 0.35, 0);
    for (let i = 1; i < storeys; i++) K.box(g, w + 0.06, 0.1, d + 0.06, P.trim, cx, i * SH - 0.05, 0);
    return H;
  }

  // windows + door for one house front (face at z = d/2). Returns door x.
  function unitFront(g, cx, w, d, storeys, rng, o) {
    const zf = d / 2;
    const n = Math.max(1, Math.round(w / 2.4)), cw = w / n;
    const dc = o.doorCol ?? (o.doorSide === 'left' ? 0 : o.doorSide === 'right' ? n - 1 : rng() < 0.5 ? 0 : n - 1);
    let doorX = cx;
    for (let ci = 0; ci < n; ci++) {
      const x = cx - w / 2 + (ci + 0.5) * cw;
      const ww = Math.min(1.15, cw - 0.9);
      if (ci === dc) { door(g, x, zf, rng, o); doorX = x; }
      else if (o.bay && storeys > 0) {
        K.box(g, cw - 0.5, 2.1, 0.55, o.wall, x, 0.35, zf + 0.275);
        win(g, x, 0.85, zf + 0.55, Math.min(1.8, cw - 0.9), 1.25, rng, { noCurtain: false });
        K.box(g, cw - 0.3, 0.12, 0.75, P.ridge, x, 2.45, zf + 0.35);
      } else win(g, x, 0.95, zf, o.wide ? Math.min(1.8, cw - 0.6) : ww, 1.25, rng);
      for (let s = 1; s < storeys; s++) win(g, x, s * SH + 0.85, zf, ww, 1.3, rng, { lintel: o.lintel });
    }
    return doorX;
  }

  const widthOf = (kind, o) => (kind === 'semiD' ? o.w * 2 : kind === 'detached' && o.garage ? o.w + 3.2 : o.w);

  const BUILD = {
    terrace(g, o, rng) {
      const { w, d, storeys, wall } = o;
      const H = shell(g, 0, w, d, storeys, wall);
      const doorX = unitFront(g, 0, w, d, storeys, rng, o);
      const ridge = gableRoof(g, 0, w, d, H, wall, o.roof, { ovx: o.ovx ?? 0.04 });
      chimney(g, w / 2 - 0.4, 0, H - 0.6, ridge + 0.7, o.chimneyBrick ?? P.brick, rng, 1 + Math.floor(rng() * 3));
      downpipe(g, w / 2 - 0.1, d / 2, H);
      if (o.garden > 0) garden(g, -w / 2, w / 2, d / 2 + 0.55, d / 2 + o.garden, rng, { ...o, gaps: [[doorX - 0.55, doorX + 0.55, 'gate']] });
      return { w, d };
    },
    semiD(g, o, rng) {
      const { w, d, storeys } = o;
      const ra = rng, wallB = o.wall2 ?? shade(o.wall, 0.96);
      const H = shell(g, -w / 2, w, d, storeys, o.wall);
      shell(g, w / 2, w, d, storeys, wallB);
      const dA = unitFront(g, -w / 2, w, d, storeys, ra, { ...o, doorSide: 'right', bay: true });
      const dB = unitFront(g, w / 2, w, d, storeys, ra, { ...o, wall: wallB, doorSide: 'left', door: undefined, bay: true });
      const ridge = gableRoof(g, 0, w * 2, d, H, o.wall, o.roof, { pitch: 0.55 });
      for (const x of [-w, 0, w]) chimney(g, x + (x === 0 ? 0 : x > 0 ? -0.5 : 0.5), 0, H - 0.6, ridge + 0.7, o.chimneyBrick ?? P.brick, rng, 2);
      downpipe(g, -w + 0.1, d / 2, H); downpipe(g, w - 0.1, d / 2, H);
      if (o.garden > 0) {
        garden(g, -w, 0, d / 2 + 0.55, d / 2 + o.garden, rng, { ...o, divL: true, divR: true, gaps: [[dA - 0.55, dA + 0.55, 'gate']] });
        garden(g, 0, w, d / 2 + 0.55, d / 2 + o.garden, rng, { ...o, divR: true, gaps: [[dB - 0.55, dB + 0.55, 'gate']] });
      }
      return { w: w * 2, d };
    },
    bungalow(g, o, rng) {
      const { w, d, wall } = o;
      const H = shell(g, 0, w, d, 1, wall);
      const doorX = unitFront(g, 0, w, d, 1, rng, { ...o, wide: true, doorCol: 1, porch: true });
      const ridge = gableRoof(g, 0, w, d, H, wall, o.roof, { ovx: 0.5, pitch: 0.42 });
      chimney(g, w / 2 - 1.2, 0.5, H - 0.6, ridge + 0.6, o.chimneyBrick ?? P.brick, rng, 2);
      downpipe(g, w / 2 - 0.1, d / 2, H);
      if (o.garden > 0) garden(g, -w / 2 - 0.4, w / 2 + 0.4, d / 2 + 1.2, d / 2 + o.garden, rng, { ...o, divL: true, divR: true, gaps: [[doorX - 0.55, doorX + 0.55, 'gate']] });
      return { w, d };
    },
    detached(g, o, rng) {
      const { w, d, storeys, wall } = o, gw = o.garage ? 3.2 : 0, T = w + gw, cx = -T / 2 + w / 2;
      const H = shell(g, cx, w, d, storeys, wall);
      const bw = 3.4, bx = cx - w / 2 + bw / 2 + 0.35, zf = d / 2 + 1.1;
      // projecting gable bay
      K.box(g, bw + 0.04, 0.35, 1.14, P.plinth, bx, 0, d / 2 + 0.55);
      K.box(g, bw, H - 0.35, 1.1, wall, bx, 0.35, d / 2 + 0.55);
      win(g, bx, 0.95, zf, 1.7, 1.25, rng);
      for (let s = 1; s < storeys; s++) win(g, bx, s * SH + 0.85, zf, 1.5, 1.3, rng);
      const ridge = gableRoof(g, cx, w, d, H, wall, o.roof, { ovx: 0.35, pitch: 0.5 });
      const hc = (bw / 2 + 0.25) * 0.62, L = d / 2 + 1.5;
      prism(g, L, hc, bw + 0.5, o.roof, bx, H - 0.12, L / 2, Math.PI / 2);
      prism(g, 1.2, (hc * (bw / 2)) / (bw / 2 + 0.25), bw, wall, bx, H, d / 2 + 0.5, Math.PI / 2);
      // remaining front: door + window
      const x0 = bx + bw / 2 + 0.35, x1 = cx + w / 2, n = 2, cw = (x1 - x0) / n;
      let doorX = x1 - cw / 2;
      for (let i = 0; i < n; i++) {
        const x = x0 + (i + 0.5) * cw;
        if (i === n - 1) { door(g, x, d / 2, rng, { ...o, porch: rng() < 0.5 }); doorX = x; }
        else win(g, x, 0.95, d / 2, 1.1, 1.25, rng);
        for (let s = 1; s < storeys; s++) win(g, x, s * SH + 0.85, d / 2, 1.1, 1.3, rng);
      }
      chimney(g, cx + w / 2 - 0.9, 0, H - 0.6, ridge + 0.7, o.chimneyBrick ?? P.brick, rng, 3);
      chimney(g, cx - w / 2 + 0.9, 0, H - 0.6, ridge + 0.6, o.chimneyBrick ?? P.brick, rng, 2);
      downpipe(g, cx + w / 2 - 0.1, d / 2, H);
      const gaps = [[doorX - 0.55, doorX + 0.55, 'gate']];
      if (o.garage) {
        const gx = T / 2 - gw / 2, dg = d - 1.5, gz = d / 2 - 1.5;
        K.box(g, gw, 2.5, dg, wall, gx, 0, -0.75);
        K.box(g, gw + 0.3, 0.14, dg + 0.4, P.ridge, gx, 2.5, -0.75);
        K.box(g, 2.6, 2.0, 0.08, 0xcfd2d4, gx, 0, gz);
        for (const y of [0.5, 1.0, 1.5]) K.box(g, 2.6, 0.04, 0.1, 0xa9adb0, gx, y, gz);
        gaps.push([gx - 1.5, gx + 1.5, 'drive']);
        K.slab(g, { x0: gx - 1.5, x1: gx + 1.5, z0: gz, z1: d / 2 + o.garden + 0.3 }, P.drive, 0.02);
      }
      if (o.garden > 0) garden(g, -T / 2 - 0.3, T / 2 + 0.3, d / 2 + 1.2, d / 2 + o.garden, rng, { ...o, divL: true, divR: true, gaps });
      return { w: T, d };
    },
  };

  function houseOpts(kind, o, rng) {
    const base = {
      terrace: { w: 5.4, d: 7.5, storeys: 2 },
      semiD: { w: 5.6, d: 8, storeys: 2 },
      bungalow: { w: 9.5, d: 7, storeys: 1 },
      detached: { w: 8, d: 7.5, storeys: 2 },
    }[kind];
    const r = {
      ...base, ...o,
      w: o.width ?? o.w ?? base.w,
      wall: o.colour ?? o.wall ?? pick(rng, P.walls),
      roof: o.roof ?? pick(rng, P.roofs),
      garden: o.garden ?? 3.4,
      storeys: o.storeys ?? base.storeys,
      gstyle: o.gstyle ?? pick(rng, ['wall', 'wall', 'hedge', 'fence']),
      chimneyBrick: o.chimneyBrick ?? (rng() < 0.5 ? P.brick : P.brickDark),
      garage: o.garage ?? (kind === 'detached' && rng() < 0.55),
    };
    return r;
  }

  const houseBuilder = (kind) => (parent, x, z, h = 0, o = {}) => {
    const rng = rngOf(o.seed ?? 1);
    const opts = houseOpts(kind, o, rng);
    const g = obj(parent, x, z, h, (gg) => { BUILD[kind](gg, opts, rng); });
    g.userData.plot = { kind, w: widthOf(kind, opts), d: opts.d, garden: opts.garden };
    return g;
  };

  // ---- shared frontage layout -------------------------------------------------------------------
  function frameOf(from, to) {
    const dx = to[0] - from[0], dz = to[1] - from[1], len = Math.hypot(dx, dz) || 1e-6;
    const fx = dx / len, fz = dz / len;
    return { len, fx, fz, lx: fz, lz: -fx }; // left vector of travel = (cos h, -sin h) = (fz, -fx)
  }
  const sideSign = (side) => (side === 'right' || side === -1 ? -1 : 1);

  // items: [{ w, d, setback, build(g), kind, info }] laid end to end; returns placed list
  function layout(parent, from, to, side, items, chunk = 6) {
    const F = frameOf(from, to), sg = sideSign(side);
    const bx = F.lx * sg, bz = F.lz * sg; // away from the road
    const hf = Math.atan2(-bx, -bz);
    const placed = [];
    let s = 0, cg = null, n = 0;
    for (const it of items) {
      if (!cg || n >= chunk) { if (cg) { bake(cg); flatten(cg); parent.add(cg); } cg = new THREE.Group(); n = 0; }
      const cs = s + it.w / 2, back = it.setback + it.d / 2;
      const px = from[0] + F.fx * cs + bx * back, pz = from[1] + F.fz * cs + bz * back;
      if (it.build) {
        const sub = new THREE.Group();
        sub.position.set(px, 0, pz);
        sub.rotation.y = hf;
        it.build(sub);
        cg.add(sub);
        n++;
      }
      placed.push({ kind: it.kind, x: px, z: pz, h: hf, w: it.w, d: it.d, setback: it.setback });
      s += it.w;
    }
    if (cg) { bake(cg); flatten(cg); parent.add(cg); }
    return placed;
  }

  function hedgeInto(g, len, h = 1.1, w = 0.65, rng = Math.random) {
    const n = Math.max(1, Math.round(len / 1.3));
    for (let i = 0; i < n; i++) {
      const hh = h * (0.9 + rng() * 0.2), l = len / n;
      K.box(g, w, hh, l + 0.02, P.hedge, 0, 0, (i + 0.5) * l);
      K.box(g, w - 0.1, 0.12, l - 0.08, P.hedgeHi, 0, hh, (i + 0.5) * l);
    }
  }

  function houseRow(parent, { from, to, side = 'left', seed = 1, garden: gd = 3.4, storeys, style } = {}) {
    const rng = rngOf(seed), F = frameOf(from, to);
    const items = [];
    let remaining = F.len, lastWall = null;
    const wallPick = () => { let c; do c = pick(rng, P.walls); while (c === lastWall); lastWall = c; return c; };
    const addHouse = (kind, o) => {
      const opts = houseOpts(kind, { garden: gd, ...o }, rng);
      const W = widthOf(kind, opts), roofSeed = rng();
      items.push({
        kind, w: W, d: opts.d, setback: gd,
        build: (g) => BUILD[kind](g, opts, rngOf(Math.floor(roofSeed * 1e6) + 7)),
      });
      remaining -= W;
    };
    const addGap = (w) => {
      const gseed = rng();
      items.push({
        kind: 'gap', w, d: 2, setback: gd,
        build: (g) => {
          const r = rngOf(Math.floor(gseed * 1e6));
          K.slab(g, { x0: -w / 2, x1: w / 2, z0: -1, z1: gd + 1 }, P.lawn, 0.012);
          const hg = new THREE.Group();
          hg.position.set(-w / 2 + 0.2, 0, 0); hg.rotation.y = 0;
          const a = new THREE.Group(); a.position.set(0, 0, 0);
          hedgeInto(a, gd - 0.2, 1.2, 0.7, r); a.position.set(-w / 2 + 0.35, 0, 0.9); g.add(a);
          const b = new THREE.Group(); hedgeInto(b, gd - 0.2, 1.2, 0.7, r); b.position.set(w / 2 - 0.35, 0, 0.9); g.add(b);
          treeInto(g, 0, 2.2, pick(r, ['round', 'ornamental', 'round']), 0.8 + r() * 0.5, r);
        },
      });
      remaining -= w;
    };
    let guard = 0;
    while (remaining > 4.5 && guard++ < 200) {
      const r = rng();
      const st = storeys ?? (rng() < 0.85 ? 2 : 3);
      if (r < 0.4 && remaining > 5 * 3) {
        const k = Math.min(Math.floor(remaining / 5.6), 3 + Math.floor(rng() * 4));
        const rs = pick(rng, P.roofs), sw = style ?? undefined;
        for (let i = 0; i < k; i++) {
          const w = 5 + rng() * 1.0;
          addHouse('terrace', { w, wall: wallPick(), roof: rs, storeys: st, divL: i === 0, divR: true, gstyle: sw ?? 'wall' });
        }
      } else if (r < 0.62 && remaining > 11.5) addHouse('semiD', { wall: wallPick(), storeys: 2, w: 5.4 + rng() * 0.5 });
      else if (r < 0.8 && remaining > 8.2) addHouse('detached', { wall: wallPick(), storeys: 2, garage: remaining > 11.5 ? undefined : false });
      else if (r < 0.9 && remaining > 10) addHouse('bungalow', { wall: wallPick() });
      else if (remaining > 7) addGap(3.5 + rng() * 3);
      else break;
    }
    if (remaining > 1) {
      // fill the last bit with hedge so the frontage is continuous
      items.push({
        kind: 'filler', w: remaining, d: 1, setback: gd,
        build: (g) => { const a = new THREE.Group(); hedgeInto(a, remaining, 1.1, 0.7, rng); a.position.set(-remaining / 2 + 0.35, 0, gd - 0.35); a.rotation.y = 0; g.add(a); },
      });
    }
    return layout(parent, from, to, side, items, 5);
  }

  // ====================================================================================================
  // TOWN
  // ====================================================================================================
  const GH = 3.6, UH = 3.0; // ground and upper storey heights
  function buildShop(g, o, rng) {
    const { w, d, storeys, wall } = o;
    const style = o.style ?? 'shop';
    const paint = o.paint ?? pick(rng, P.shops);
    const H = GH + (storeys - 1) * UH;
    const zf = d / 2;
    K.box(g, w, H, d, wall, 0, 0, 0);
    K.box(g, w + 0.04, 0.3, d + 0.04, P.plinth, 0, 0, 0);
    // pilasters
    for (const s of [-1, 1]) K.box(g, 0.45, GH - 0.1, 0.2, paint, s * (w / 2 - 0.225), 0, zf + 0.05);
    const sd = rng() < 0.5 ? -1 : 1, dw = 1.15, margin = 0.45;
    const dx = sd * (w / 2 - margin - dw / 2 - 0.1);
    const inner = dx - sd * (dw / 2 + 0.15), outer = -sd * (w / 2 - margin);
    const ww = Math.abs(outer - inner), wx = (inner + outer) / 2;
    // stall riser + display window
    K.box(g, ww + 0.2, 0.7, 0.14, paint, wx, 0.15, zf);
    K.box(g, ww + 0.2, 2.2, 0.12, style === 'pub' ? P.timberDark : P.trim, wx, 0.7, zf - 0.02);
    K.box(g, ww, 1.0, 0.16, P.glassLo, wx, 0.8, zf);
    K.box(g, ww, 1.1, 0.16, P.glassHi, wx, 1.8, zf);
    for (const t of [-1 / 3, 1 / 3]) K.box(g, 0.07, 2.1, 0.2, style === 'pub' ? P.timberDark : P.trim, wx + t * ww, 0.8, zf);
    // display goods peeking behind glass: short coloured blocks on the riser
    for (let i = 0; i < 4; i++) K.box(g, 0.35 + rng() * 0.3, 0.3 + rng() * 0.3, 0.08, pick(rng, P.flowers), wx - ww / 2 + 0.4 + i * (ww / 4), 0.85, zf + 0.09);
    // door
    K.box(g, dw + 0.2, 2.55, 0.13, paint, dx, 0.15, zf);
    K.box(g, dw - 0.1, 1.5, 0.16, P.glassLo, dx, 0.2, zf + 0.01);
    K.box(g, dw - 0.1, 0.8, 0.16, P.glassHi, dx, 1.7, zf + 0.01);
    K.box(g, 0.05, 2.2, 0.2, P.trim, dx, 0.2, zf + 0.01);
    K.box(g, 0.08, 0.3, 0.1, P.gold, dx + 0.35, 1.0, zf + 0.1);
    K.box(g, dw + 0.8, 0.15, 0.6, P.stone, dx, 0, zf + 0.3);
    // fascia sign board with text-free lettering bars
    K.box(g, w - 0.2, 0.8, 0.18, paint, 0, GH - 0.65, zf + 0.04);
    const lc = shade(paint, 2.6), nb = 2 + Math.floor(rng() * 3);
    let lx = -w / 2 + 0.9;
    for (let i = 0; i < nb && lx < w / 2 - 1.2; i++) {
      const bw = Math.min(0.8 + rng() * 1.4, w / 2 - 0.7 - lx);
      K.box(g, bw, 0.34, 0.04, lc, lx + bw / 2, GH - 0.42, zf + 0.15);
      lx += bw + 0.35;
    }
    K.box(g, w + 0.15, 0.14, 0.45, P.trim, 0, GH - 0.05, zf + 0.12);
    // awning
    if (o.awning && style !== 'pub') {
      const c1 = pick(rng, P.awnings), c2 = P.cream, n = Math.max(4, Math.round(w / 0.8)) , sw = (w - 0.4) / n;
      const proj = 1.3, drop = 0.5, ang = Math.atan2(drop, proj), len = Math.hypot(proj, drop);
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + 0.2 + (i + 0.5) * sw, col = i % 2 ? c2 : c1;
        const m = K.box(g, sw, 0.05, len, col, x, 2.78 - drop / 2, zf + proj / 2 + 0.05);
        m.rotation.x = ang;
        K.box(g, sw, 0.22, 0.04, col, x, 2.2, zf + proj + 0.05);
      }
    }
    if (style === 'pub') {
      // hanging sign bracket and lanterns
      K.box(g, 0.05, 0.05, 1.0, P.iron, w / 2 - 0.8, 3.1, zf + 0.5);
      K.box(g, 0.7, 0.55, 0.06, pick(rng, P.shops), w / 2 - 0.8, 2.5, zf + 0.9);
    }
    // upper floors
    const n = Math.max(2, Math.round(w / 2.0)), cw = w / n;
    for (let s = 1; s < storeys; s++) {
      const y0 = GH + (s - 1) * UH;
      K.box(g, w + 0.1, 0.12, 0.3, P.trim, 0, y0 - 0.06, zf + 0.04);
      for (let i = 0; i < n; i++) win(g, -w / 2 + (i + 0.5) * cw, y0 + 0.7, zf, Math.min(1.05, cw - 0.8), 1.7, rng, { lintel: true });
    }
    // cornice, parapet, flat roof, stacks
    K.box(g, w + 0.24, 0.26, 0.55, P.trim, 0, H - 0.26, zf + 0.12);
    K.box(g, w, 0.75, 0.25, wall, 0, H, zf - 0.12);
    K.box(g, w + 0.1, 0.08, 0.35, P.trim, 0, H + 0.75, zf - 0.12);
    K.box(g, w - 0.1, 0.12, d - 0.3, 0x5b5f66, 0, H, -0.1);
    for (const s of [-1, 1]) if (rng() < 0.8) chimney(g, s * (w / 2 - 0.7), -d / 4, H, H + 1.3 + rng() * 0.5, o.brickStack ?? P.brick, rng, 2 + Math.floor(rng() * 2));
    return { w, d, storeys };
  }

  function shopOpts(o, rng) {
    return {
      w: o.width ?? o.w ?? 5.5 + rng() * 2.5, d: o.d ?? 9, storeys: o.storeys ?? (rng() < 0.6 ? 2 : 3),
      wall: o.colour ?? o.wall ?? pick(rng, P.townWalls), awning: o.awning ?? rng() < 0.65,
      style: o.style, paint: o.paint, brickStack: rng() < 0.5 ? P.brick : P.brickDark,
    };
  }
  const shopfront = (parent, x, z, h = 0, o = {}) => {
    const rng = rngOf(o.seed ?? 1), opts = shopOpts(o, rng);
    const g = obj(parent, x, z, h, (gg) => buildShop(gg, opts, rng));
    g.userData.plot = { kind: 'shop', w: opts.w, d: opts.d };
    return g;
  };

  function townRow(parent, { from, to, side = 'left', seed = 1, depth = 9, setback = 0 } = {}) {
    const rng = rngOf(seed), F = frameOf(from, to);
    const items = [];
    let remaining = F.len, lastWall = null;
    let guard = 0;
    while (remaining > 4.2 && guard++ < 300) {
      const r = rng();
      if (r < 0.1 && remaining > 8) {
        // alley / yard gap
        const w = 3 + rng() * 1.5, gs = Math.floor(rng() * 1e6);
        items.push({
          kind: 'gap', w, d: depth, setback,
          build: (g) => {
            const rr = rngOf(gs);
            K.box(g, w, 0.9, 0.12, P.timber, 0, 0, depth / 2 - 0.1);
            for (let i = 0; i < 6; i++) K.box(g, 0.12, 1.0, 0.1, P.timberDark, -w / 2 + 0.2 + (i * (w - 0.4)) / 5, 0, depth / 2 - 0.1);
            K.slab(g, { x0: -w / 2, x1: w / 2, z0: -depth / 2, z1: depth / 2 }, P.drive, 0.012);
            cyl(g, 0.25, 0.25, 0.9, 8, P.green, (rr() - 0.5) * w * 0.5, 0, 0);
          },
        });
        remaining -= w;
        continue;
      }
      const o = shopOpts({ style: r < 0.2 ? 'pub' : 'shop', storeys: undefined }, rng);
      if (o.w > remaining) o.w = remaining;
      if (o.style === 'pub') { o.w = Math.min(remaining, 8 + rng() * 2); o.wall = pick(rng, [0x3f5a48, 0x6a3a3c, 0x2f4059]); o.awning = false; o.storeys = 2; }
      if (remaining - o.w < 3.8) o.w = remaining;
      let c; if (o.wall === lastWall) { c = pick(rng, P.townWalls); if (c !== lastWall) o.wall = c; } lastWall = o.wall;
      const rs = Math.floor(rng() * 1e6), opts = { ...o, d: depth };
      const asHouse = r > 0.9 && o.w < 7;
      items.push({
        kind: asHouse ? 'townhouse' : 'shop', w: o.w, d: depth, setback,
        build: asHouse
          ? (g) => BUILD.terrace(g, { w: opts.w, d: depth, storeys: 3, wall: opts.wall, roof: pick(rngOf(rs), P.roofs), garden: 0, ovx: 0.04 }, rngOf(rs))
          : (g) => buildShop(g, opts, rngOf(rs)),
      });
      remaining -= o.w;
    }
    return layout(parent, from, to, side, items, 4);
  }

  // ====================================================================================================
  // TREES & PLANTS
  // ====================================================================================================
  function treeInto(g, x, z, kind, s, rng) {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.rotation.y = rng() * 6.28;
    const leaf = shade(pick(rng, P.leaf), 0.92 + rng() * 0.16);
    cyl(t, 0.7 * s, 0.7 * s, 0.02, 8, P.pit, 0, 0.012, 0);
    if (kind === 'poplar') {
      cyl(t, 0.1 * s, 0.17 * s, 1.4 * s, 6, P.trunk, 0, 0, 0);
      const c = shade(P.poplar, 0.9 + rng() * 0.2);
      blob(t, 0.95 * s, c, 0, 2.3 * s, 0, rng, { sy: 2.0 });
      blob(t, 0.8 * s, c, 0, 3.9 * s, 0, rng, { sy: 1.9 });
      blob(t, 0.55 * s, shade(P.leafHi, 0.9), 0, 5.4 * s, 0, rng, { sy: 1.8 });
    } else if (kind === 'conifer') {
      cyl(t, 0.1 * s, 0.15 * s, 1.0 * s, 6, P.trunk, 0, 0, 0);
      const mk = (r, h, y, c) => put(t, new THREE.ConeGeometry(r * s, h * s, 7), c, 0, (y + h / 2) * s, 0);
      mk(1.5, 2.4, 0.8, P.conifer); mk(1.15, 2.2, 2.2, shade(P.conifer, 1.08)); mk(0.8, 2.0, 3.6, P.coniferHi);
    } else if (kind === 'ornamental') {
      cyl(t, 0.06 * s, 0.1 * s, 1.3 * s, 6, P.trunk, 0, 0, 0);
      const c = pick(rng, P.blossom);
      blob(t, 0.95 * s, c, 0, 1.9 * s, 0, rng, { jit: 0.16 });
      blob(t, 0.6 * s, shade(c, 1.12), 0.1 * s, 2.55 * s, 0, rng, { jit: 0.16 });
    } else {
      cyl(t, 0.13 * s, 0.22 * s, 1.8 * s, 6, P.trunk, 0, 0, 0);
      blob(t, 1.55 * s, leaf, 0, 3.0 * s, 0, rng, { jit: 0.2 });
      blob(t, 1.1 * s, shade(leaf, 1.05), 0.6 * s, 3.9 * s, 0.3 * s, rng, { jit: 0.2 });
      blob(t, 0.95 * s, shade(P.leafHi, 0.95 + rng() * 0.1), -0.1 * s, 4.3 * s, -0.1 * s, rng, { jit: 0.22 });
    }
    g.add(t);
  }
  const tree = (parent, x, z, h = 0, { kind = 'round', s = 1, seed = 1 } = {}) => obj(parent, 0, 0, 0, (g) => treeInto(g, x, z, kind, s, rngOf(seed)));

  function treeLine(parent, from, to, spacing = 9, seed = 1, { kinds, offset = 0, scale = 1 } = {}) {
    const rng = rngOf(seed), F = frameOf(from, to);
    const mix = kinds ?? ['round', 'round', 'round', 'poplar', 'ornamental'];
    const n = Math.max(1, Math.floor(F.len / spacing));
    const out = [];
    let g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5 + (rng() - 0.5) * 0.3) * F.len) / n;
      treeInto(g, from[0] + F.fx * t + F.lx * offset, from[1] + F.fz * t + F.lz * offset, pick(rng, mix), (0.85 + rng() * 0.35) * scale, rng);
      if (i % 6 === 5 || i === n - 1) { bake(g); flatten(g); parent.add(g); out.push(g); g = new THREE.Group(); }
    }
    return out;
  }

  const hedge = (parent, from, to, { height = 1.1, width = 0.7, seed = 1 } = {}) => along(parent, from, to, (g, len) => hedgeInto(g, len, height, width, rngOf(seed)));

  const bush = (parent, x, z, h = 0, { s = 1, seed = 1 } = {}) => obj(parent, x, z, h, (g) => {
    const rng = rngOf(seed), c = shade(P.hedge, 0.9 + rng() * 0.3);
    blob(g, 0.6 * s, c, 0, 0.45 * s, 0, rng, { sy: 0.85, jit: 0.18 });
    blob(g, 0.42 * s, shade(P.hedgeHi, 1.05), 0.4 * s, 0.35 * s, 0.2 * s, rng, { sy: 0.85, jit: 0.18 });
    blob(g, 0.35 * s, c, -0.38 * s, 0.3 * s, -0.1 * s, rng, { sy: 0.85, jit: 0.18 });
  });

  const flowerbed = (parent, x, z, h = 0, { w = 2.4, d = 0.9, seed = 1 } = {}) => obj(parent, x, z, h, (g) => {
    const rng = rngOf(seed);
    K.box(g, w + 0.16, 0.2, d + 0.16, P.stone, 0, 0, 0);
    K.box(g, w, 0.08, d, 0x5b4636, 0, 0.2, 0);
    const nx = Math.max(3, Math.round(w / 0.28)), nz = Math.max(2, Math.round(d / 0.3));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      if (rng() < 0.25) continue;
      K.box(g, 0.15, 0.1 + rng() * 0.2, 0.15, pick(rng, [...P.flowers, P.hedge]), -w / 2 + ((i + 0.5) * w) / nx + (rng() - 0.5) * 0.08, 0.26, -d / 2 + ((j + 0.5) * d) / nz);
    }
  });

  const grassTufts = (parent, x, z, h = 0, { n = 10, spread = 2, seed = 1 } = {}) => obj(parent, x, z, h, (g) => {
    const rng = rngOf(seed);
    for (let i = 0; i < n; i++) {
      const s = 0.7 + rng() * 0.7;
      put(g, new THREE.ConeGeometry(0.09 * s, 0.32 * s, 4), shade(P.hedgeHi, 0.9 + rng() * 0.3), (rng() - 0.5) * spread, 0.16 * s, (rng() - 0.5) * spread, rng() * 3);
    }
  });

  // ====================================================================================================
  // STREET FURNITURE
  // ====================================================================================================
  const lampPost = (parent, x, z, h = 0, { height = 6.5, arm = 1.3 } = {}) => obj(parent, x, z, h, (g) => {
    cyl(g, 0.15, 0.17, 0.6, 8, P.metal, 0, 0, 0);
    cyl(g, 0.055, 0.08, height, 6, P.green, 0, 0.1, 0);
    K.box(g, 0.1, 0.1, arm * 0.8, P.green, 0, height, arm * 0.4);
    const a = K.box(g, 0.08, 0.08, 0.7, P.green, 0, height - 0.28, 0.2); a.rotation.x = -0.6;
    K.box(g, 0.34, 0.1, 0.7, 0x44504a, 0, height - 0.1, arm);
    K.box(g, 0.28, 0.03, 0.58, 0xf6e7b0, 0, height - 0.13, arm);
  });

  const bin = (parent, x, z, h = 0) => obj(parent, x, z, h, (g) => {
    cyl(g, 0.26, 0.23, 0.85, 8, 0x35573f, 0, 0, 0);
    cyl(g, 0.28, 0.28, 0.08, 8, 0x2a3a30, 0, 0.85, 0);
    K.box(g, 0.2, 0.05, 0.03, 0x1b241e, 0, 0.62, 0.25);
  });

  const bench = (parent, x, z, h = 0, { len = 1.7 } = {}) => obj(parent, x, z, h, (g) => {
    for (let i = 0; i < 3; i++) K.box(g, len, 0.05, 0.12, P.timber, 0, 0.45, -0.22 + i * 0.15);
    for (let i = 0; i < 2; i++) { const b = K.box(g, len, 0.12, 0.04, P.timber, 0, 0.68 + i * 0.17, -0.36); b.rotation.x = 0.12; }
    for (const s of [-1, 1]) { K.box(g, 0.06, 0.45, 0.5, P.iron, s * (len / 2 - 0.1), 0, -0.05); K.box(g, 0.06, 0.45, 0.06, P.iron, s * (len / 2 - 0.1), 0.45, -0.37); }
  });

  const busShelter = (parent, x, z, h = 0, { len = 3.4, ad = true } = {}) => obj(parent, x, z, h, (g) => {
    const gl = 0xa9c0cc;
    K.box(g, len + 0.3, 0.1, 1.5, P.iron, 0, 2.5, -0.6);
    K.box(g, len + 0.3, 0.14, 0.1, P.postRed, 0, 2.6, 0.12);
    for (const s of [-1, 1]) { K.box(g, 0.08, 2.5, 0.08, P.iron, s * len / 2, 0, 0.0); K.box(g, 0.06, 2.3, 1.3, gl, s * len / 2, 0.1, -0.6); }
    K.box(g, len, 1.7, 0.05, gl, 0, 0.2, -1.3);
    K.box(g, len - 0.1, 0.55, 0.06, P.iron, 0, 1.9, -1.28);
    if (ad) {
      K.box(g, 1.1, 1.7, 0.1, 0x2a2f36, len / 2 + 0.7, 0.2, -0.6);
      K.box(g, 0.95, 1.5, 0.05, pick(rngOf(Math.floor(x * 31 + z)), [0x5fb0a8, 0xe0b24a, 0x8a9fd0]), len / 2 + 0.7, 0.3, -0.54);
      K.box(g, 0.6, 0.16, 0.05, P.white, len / 2 + 0.7, 1.3, -0.51);
      K.box(g, 0.4, 0.4, 0.05, 0xc9503f, len / 2 + 0.7, 0.6, -0.51);
    }
    for (let i = 0; i < 2; i++) K.box(g, 1.4, 0.05, 0.14, P.timber, -0.3 + i * 0, 0.45, -1.1);
    K.box(g, 0.1, 0.1, 0.05, P.iron, 0, 0.4, -1.12);
    // stop pole + flag
    cyl(g, 0.04, 0.04, 3.0, 6, P.metal, -len / 2 - 0.9, 0, 0.5);
    disc(g, 0.3, 0.04, 0x2f6fb5, -len / 2 - 0.9, 2.9, 0.54, 14);
    K.box(g, 0.34, 0.07, 0.03, P.white, -len / 2 - 0.9, 2.86, 0.58);
  });

  const bollard = (parent, x, z, h = 0) => obj(parent, x, z, h, (g) => {
    cyl(g, 0.08, 0.1, 0.85, 8, 0x3f444c, 0, 0, 0);
    cyl(g, 0.085, 0.085, 0.1, 8, P.white, 0, 0.6, 0);
    cyl(g, 0.09, 0.09, 0.03, 8, 0x30343a, 0, 0.85, 0);
  });

  const railings = (parent, from, to, { height = 1.0, color = 0x2e3a33 } = {}) => along(parent, from, to, (g, len) => {
    const n = Math.max(1, Math.round(len / 1.3));
    for (let i = 0; i <= n; i++) K.box(g, 0.07, height, 0.07, color, 0, 0, (i * len) / n);
    for (const y of [0.15, 0.5]) K.box(g, 0.04, 0.04, len, color, 0, y, len / 2);
    K.box(g, 0.06, 0.06, len, color, 0, height, len / 2);
    const bars = Math.round(len / 0.22);
    for (let i = 0; i < bars; i++) K.box(g, 0.025, height - 0.1, 0.025, color, 0, 0.08, ((i + 0.5) * len) / bars);
  });

  const fence = (parent, from, to, { kind = 'timber', seed = 1 } = {}) => along(parent, from, to, (g, len) => {
    const n = Math.max(1, Math.round(len / 2));
    if (kind === 'picket') {
      K.box(g, 0.04, 0.05, len, P.white, 0, 0.25, len / 2); K.box(g, 0.04, 0.05, len, P.white, 0, 0.7, len / 2);
      const m = Math.round(len / 0.3);
      for (let i = 0; i < m; i++) K.box(g, 0.03, 0.95, 0.09, P.white, 0, 0, ((i + 0.5) * len) / m);
    } else if (kind === 'rail') {
      for (let i = 0; i <= n; i++) K.box(g, 0.12, 1.2, 0.12, P.timberDark, 0, 0, (i * len) / n);
      for (const y of [0.35, 0.65, 0.95]) K.box(g, 0.06, 0.1, len, P.timber, 0, y, len / 2);
    } else {
      for (let i = 0; i <= n; i++) K.box(g, 0.12, 1.9, 0.12, P.timberDark, 0, 0, (i * len) / n);
      K.box(g, 0.05, 1.7, len, P.timber, 0.05, 0.1, len / 2);
      K.box(g, 0.06, 0.1, len, P.timberDark, 0.1, 1.75, len / 2);
    }
  });

  const postBox = (parent, x, z, h = 0) => obj(parent, x, z, h, (g) => {
    cyl(g, 0.24, 0.26, 1.15, 10, P.postRed, 0, 0, 0);
    cyl(g, 0.27, 0.24, 0.08, 10, shade(P.postRed, 0.75), 0, 1.15, 0);
    cyl(g, 0.2, 0.27, 0.12, 10, P.postRed, 0, 1.23, 0);
    cyl(g, 0.26, 0.27, 0.07, 10, shade(P.postRed, 0.8), 0, 0.12, 0);
    K.box(g, 0.34, 0.05, 0.05, 0x201a18, 0, 0.88, 0.24);
    K.box(g, 0.22, 0.12, 0.03, P.gold, 0, 0.55, 0.25);
  });

  const cabinet = (parent, x, z, h = 0) => obj(parent, x, z, h, (g) => {
    K.box(g, 1.25, 0.15, 0.55, P.plinth, 0, 0, 0);
    K.box(g, 1.2, 1.3, 0.5, P.green, 0, 0.15, 0);
    K.box(g, 1.24, 0.06, 0.54, shade(P.green, 0.8), 0, 1.45, 0);
    K.box(g, 0.02, 1.2, 0.03, 0x3b4d3d, 0, 0.2, 0.26);
    K.box(g, 0.05, 0.15, 0.03, P.iron, 0.12, 0.75, 0.27); K.box(g, 0.05, 0.15, 0.03, P.iron, -0.12, 0.75, 0.27);
  });

  // plain galvanised pole; levels attach sign faces at userData.mount (local y, z)
  const signpostMount = (parent, x, z, h = 0, { height = 2.6 } = {}) => {
    const g = obj(parent, x, z, h, (gg) => {
      cyl(gg, 0.04, 0.05, height, 6, P.metal, 0, 0, 0);
      cyl(gg, 0.055, 0.055, 0.05, 6, P.iron, 0, height, 0);
      K.box(gg, 0.12, 0.04, 0.12, P.iron, 0, 2.0, 0.04);
      K.box(gg, 0.12, 0.04, 0.12, P.iron, 0, 2.5, 0.04);
    });
    g.userData.mount = { y: height - 0.3, z: 0.08 };
    return g;
  };

  function bbFace(g, design, w, hh, zf, rng) {
    const bar = (bw, bh, x, y, c) => K.box(g, bw, bh, 0.03, c, x, y, zf);
    const wheel = (x, y, r) => { disc(g, r, 0.05, 0x23262b, x, y, zf + 0.04, 12); disc(g, r * 0.5, 0.06, P.metal, x, y, zf + 0.045, 8); };
    const x0 = -w / 2;
    if (design === 0) {
      bar(w, hh, 0, 0, 0x9fcfe0);
      bar(w, hh * 0.3, 0, 0, 0x6fa85a); bar(w, hh * 0.2, 0, 0, 0x4f5663);
      for (let i = 0; i < 6; i++) bar(0.8, 0.07, x0 + 0.7 + i * (w / 6), hh * 0.22 - 0.0, P.white);
      disc(g, 0.55, 0.03, 0xf2c88a, w * 0.3, hh * 0.78, zf + 0.03, 16);
      bar(0.28 * w, 0.28, x0 + 0.2 * w, hh * 0.84, P.white); bar(0.2 * w, 0.16, x0 + 0.17 * w, hh * 0.66, 0xf4f1ea);
      K.box(g, 1.7, 0.4, 0.06, 0xe0b24a, 0, hh * 0.3, zf + 0.04);
      K.box(g, 0.9, 0.34, 0.06, 0xe9e5d8, -0.1, hh * 0.3 + 0.38, zf + 0.04);
      wheel(-0.55, hh * 0.3, 0.2); wheel(0.55, hh * 0.3, 0.2);
    } else if (design === 1) {
      bar(w, hh, 0, 0, 0x2aa198);
      disc(g, hh * 0.38, 0.04, P.white, -w * 0.22, hh * 0.5, zf + 0.04, 18);
      bar(hh * 0.4, hh * 0.1, -w * 0.22 - 0.1, hh * 0.5, 0x2d4a6b); bar(hh * 0.1, hh * 0.38, -w * 0.22 + 0.1, hh * 0.5, 0x2d4a6b);
      bar(0.33 * w, 0.4, w * 0.2, hh * 0.65, P.white); bar(0.24 * w, 0.2, w * 0.17, hh * 0.38, 0xe0b24a); bar(0.16 * w, 0.2, w * 0.13, hh * 0.18, 0xf4f1ea);
    } else if (design === 2) {
      bar(w, hh, 0, 0, 0x2d3a52);
      const s = K.box(g, w * 1.3, hh * 0.18, 0.03, 0xe0b24a, 0, hh * 0.5, zf + 0.02); s.rotation.z = -0.28;
      K.box(g, hh * 0.45, hh * 0.45, 0.04, P.white, -w * 0.3, hh * 0.5, zf + 0.05);
      K.box(g, hh * 0.08, hh * 0.3, 0.05, 0xc9503f, -w * 0.3 - hh * 0.1, hh * 0.5, zf + 0.06); K.box(g, hh * 0.2, hh * 0.08, 0.05, 0xc9503f, -w * 0.3 - hh * 0.04, hh * 0.5 - hh * 0.1, zf + 0.06);
      bar(0.28 * w, 0.28, w * 0.28, hh * 0.75, P.white); bar(0.2 * w, 0.16, w * 0.24, hh * 0.18, 0xf4f1ea);
    } else {
      bar(w, hh, 0, 0, 0xf1ead6);
      bar(w * 0.52, hh * 0.18, -w * 0.18, hh * 0.28, 0x4f8a5a);
      const a = K.box(g, w * 0.2, hh * 0.16, 0.04, 0x4f8a5a, w * 0.14, hh * 0.38, zf + 0.04); a.rotation.z = 0.7;
      const b = K.box(g, w * 0.2, hh * 0.16, 0.04, 0x4f8a5a, w * 0.14, hh * 0.18, zf + 0.04); b.rotation.z = -0.7;
      bar(0.4 * w, 0.34, -w * 0.18, hh * 0.78, 0x2d3a52); bar(0.26 * w, 0.18, -w * 0.25, hh * 0.58, 0xc9503f);
    }
  }
  const billboard = (parent, x, z, h = 0, { w = 6, height = 2.6, design = 0, seed = 1 } = {}) => obj(parent, x, z, h, (g) => {
    const rng = rngOf(seed), y0 = 3.2;
    for (const s of [-1, 1]) K.box(g, 0.25, y0 + 0.2, 0.25, 0x555b63, s * (w / 2 - 0.9), 0, -0.2);
    K.box(g, w + 0.3, height + 0.3, 0.2, 0x2a2e34, 0, y0 - 0.15, 0);
    const face = new THREE.Group();
    face.position.set(0, y0, 0);
    g.add(face);
    bbFace(face, design % 4, w, height, 0.1, rng);
    K.box(g, w + 0.3, 0.1, 0.45, 0x2a2e34, 0, y0 + height + 0.15, 0.05);
    for (const s of [-1, 0, 1]) { K.box(g, 0.08, 0.08, 0.7, 0x555b63, s * w * 0.3, y0 + height + 0.15, 0.4); K.box(g, 0.3, 0.08, 0.14, 0xf0e8c8, s * w * 0.3, y0 + height + 0.17, 0.78); }
    K.box(g, w, 0.08, 0.4, 0x555b63, 0, y0 - 0.2, 0.25);
  });

  const flowerTubs = (parent, x, z, h = 0, { n = 3, spacing = 0.85, seed = 1 } = {}) => obj(parent, x, z, h, (g) => {
    const rng = rngOf(seed);
    for (let i = 0; i < n; i++) {
      const tx = (i - (n - 1) / 2) * spacing;
      cyl(g, 0.3, 0.24, 0.45, 8, i % 2 ? 0x8a6a4a : 0x9a9488, tx, 0, 0);
      cyl(g, 0.27, 0.27, 0.04, 8, 0x4a3a2c, tx, 0.43, 0);
      const c = pick(rng, P.flowers);
      blob(g, 0.3, shade(P.hedge, 1.1), tx, 0.6, 0, rng, { sy: 0.7, jit: 0.15 });
      for (let k = 0; k < 4; k++) K.box(g, 0.1, 0.1, 0.1, k % 2 ? c : pick(rng, P.flowers), tx + (rng() - 0.5) * 0.4, 0.7 + rng() * 0.1, (rng() - 0.5) * 0.4);
    }
  });

  const hydrant = (parent, x, z, h = 0) => obj(parent, x, z, h, (g) => {
    cyl(g, 0.13, 0.15, 0.65, 8, 0xb0382d, 0, 0, 0);
    cyl(g, 0.15, 0.15, 0.08, 8, 0xf2c230, 0, 0.62, 0);
    cyl(g, 0.1, 0.12, 0.08, 8, 0xf2c230, 0, 0.7, 0);
    K.box(g, 0.34, 0.09, 0.09, 0xb0382d, 0, 0.35, 0);
    // yellow marker plate on a post
    K.box(g, 0.05, 1.5, 0.05, P.metal, 0.5, 0, 0);
    K.box(g, 0.32, 0.42, 0.03, 0xf2c230, 0.5, 1.2, 0.04);
    K.box(g, 0.2, 0.05, 0.04, 0x25272c, 0.5, 1.4, 0.06); K.box(g, 0.05, 0.2, 0.04, 0x25272c, 0.43, 1.3, 0.06); K.box(g, 0.05, 0.2, 0.04, 0x25272c, 0.57, 1.3, 0.06);
  });

  // flat things on the road
  const manhole = (parent, x, z, h = 0, { r = 0.34, lift = 0.03 } = {}) => obj(parent, x, z, h, (g) => {
    put(g, new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.012, 16), 0x4a4e55, 0, lift, 0);
    put(g, new THREE.CylinderGeometry(r, r, 0.02, 16), 0x34383d, 0, lift + 0.006, 0);
    for (const a of [0, 1, 2]) { const m = K.box(g, r * 1.5, 0.012, 0.05, 0x4a4e55, 0, lift + 0.016, 0); m.rotation.y = a * Math.PI / 3; }
  });
  const drainCover = (parent, x, z, h = 0, { lift = 0.03 } = {}) => obj(parent, x, z, h, (g) => {
    K.box(g, 0.62, 0.014, 0.4, 0x4a4e55, 0, lift - 0.005, 0);
    K.box(g, 0.54, 0.02, 0.32, 0x2c2f34, 0, lift, 0);
    for (let i = 0; i < 4; i++) K.box(g, 0.04, 0.012, 0.3, 0x5a5f66, -0.2 + i * 0.133, lift + 0.02, 0);
  });

  // ====================================================================================================
  // PEOPLE
  // ====================================================================================================
  function pedestrian(parent, x, z, h = 0, o = {}) {
    const rng = rngOf(o.seed ?? Math.floor(Math.abs(x * 7 + z * 13)) + 1);
    const shirt = o.shirt ?? pick(rng, P.shirts), trousers = o.trousers ?? pick(rng, P.trousers);
    const hair = o.hair ?? pick(rng, P.hair), skin = o.skin ?? pick(rng, P.skin);
    const pose = o.pose ?? 'stand';
    const g = obj(parent, x, z, h, (gg) => {
      const walk = pose === 'walk' || pose === 'bag' ? 0.4 : 0.0;
      for (const s of [-1, 1]) {
        const leg = new THREE.Group();
        leg.position.set(s * 0.1, 0.82, 0);
        leg.rotation.x = s * walk;
        K.box(leg, 0.16, 0.8, 0.18, trousers, 0, -0.8, 0);
        K.box(leg, 0.17, 0.08, 0.28, 0x25272c, 0, -0.82, 0.05);
        gg.add(leg);
        const arm = new THREE.Group();
        arm.position.set(s * 0.29, 1.4, 0);
        arm.rotation.x = -s * walk * 0.9;
        if (pose === 'bag' && s === 1) arm.rotation.x = -0.15;
        K.box(arm, 0.12, 0.32, 0.13, shirt, 0, -0.32, 0);
        K.box(arm, 0.1, 0.28, 0.11, skin, 0, -0.6, 0);
        gg.add(arm);
        if (pose === 'bag' && s === 1) K.box(gg, 0.34, 0.36, 0.12, pick(rng, [0x8a4b5a, 0x2d4a6b, 0xb9863a]), 0.33, 0.52, 0.08);
      }
      K.box(gg, 0.44, 0.6, 0.24, shirt, 0, 0.82, 0);
      K.box(gg, 0.46, 0.06, 0.26, shade(trousers, 0.9), 0, 0.8, 0);
      K.box(gg, 0.09, 0.07, 0.09, skin, 0, 1.42, 0);
      K.box(gg, 0.21, 0.24, 0.22, skin, 0, 1.46, 0);
      K.box(gg, 0.23, 0.09, 0.24, hair, 0, 1.64, -0.005);
      K.box(gg, 0.23, 0.2, 0.07, hair, 0, 1.5, -0.1);
      for (const s of [-1, 1]) K.box(gg, 0.03, 0.03, 0.02, 0x25272c, s * 0.055, 1.55, 0.112);
    });
    g.userData.mesh = g.children.find((c) => c.isMesh) ?? g;
    return g;
  }

  // ====================================================================================================
  // SKYLINE
  // ====================================================================================================
  function skyline(parent, { radius = 220, seed = 1, skirt = true, skirtInner = 140 } = {}) {
    const rng = rngOf(seed), g = new THREE.Group();
    if (skirt) put(g, new THREE.RingGeometry(skirtInner, radius * 1.6, 40, 1).rotateX(-Math.PI / 2), P.skirt, 0, -0.06, 0);
    const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    const nH = 42;
    for (let i = 0; i < nH; i++) {
      for (const [layer, rr, col, hs] of [[0, 1.0, P.hillFar, 1.0], [1, 0.9, P.hillNear, 0.7]]) {
        const a = ((i + rng() * 0.8) / nH) * Math.PI * 2, [px, pz] = polar(a, radius * (rr + (rng() - 0.5) * 0.06));
        const sx = radius * (0.09 + rng() * 0.1), hh = radius * (0.04 + rng() * 0.07) * hs;
        const b = blob(g, 1, shade(col, 0.95 + rng() * 0.1), px, -hh * 0.2, pz, rng, { sy: 1, detail: 1, jit: 0.07 });
        b.scale.set(sx, hh, sx * (0.8 + rng() * 0.5));
        b.rotation.y = rng() * 3;
      }
    }
    // far town clusters with a spire or two, and tree clumps
    const clusters = 7;
    for (let c = 0; c < clusters; c++) {
      const a = ((c + rng() * 0.6) / clusters) * Math.PI * 2, base = radius * 0.8;
      const k = 3 + Math.floor(rng() * 5);
      for (let i = 0; i < k; i++) {
        const [px, pz] = polar(a + (rng() - 0.5) * 0.07, base + (rng() - 0.5) * 12);
        const w = 9 + rng() * 10, hh = 9 + rng() * 14, col = pick(rng, P.farBuild), d = 8 + rng() * 8;
        const b = K.box(g, w, hh, d, col, px, 0, pz); b.rotation.y = -a + rng() * 0.4;
        if (rng() < 0.5) { const r = prism(g, w + 1, 3 + rng() * 2, d + 1, shade(col, 0.78), px, hh, pz, -a + (b.rotation.y + a)); r.rotation.y = b.rotation.y; }
      }
      if (c % 3 === 0) {
        const [px, pz] = polar(a, base - 6);
        K.box(g, 6, 18, 6, 0xc3c1b8, px, 0, pz);
        put(g, new THREE.ConeGeometry(4.5, 12, 4), 0x8d97a3, px, 18 + 6, pz, 0.78);
      }
    }
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2, [px, pz] = polar(a, radius * (0.7 + rng() * 0.12));
      for (let k = 0; k < 4; k++) {
        const s = 1 + rng() * 1.2;
        put(g, new THREE.ConeGeometry(2.6 * s, 11 * s, 6), shade(P.farTree, 0.9 + rng() * 0.2), px + (rng() - 0.5) * 12, 5.5 * s, pz + (rng() - 0.5) * 12);
      }
    }
    bake(g);
    g.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
    parent.add(g);
    return g;
  }

  return {
    P,
    terrace: houseBuilder('terrace'), semiD: houseBuilder('semiD'), bungalow: houseBuilder('bungalow'), detached: houseBuilder('detached'),
    houseRow, shopfront, townRow,
    tree, treeLine, hedge, bush, flowerbed, grassTufts,
    lampPost, bin, bench, busShelter, bollard, railings, fence, postBox, cabinet, signpostMount, billboard, flowerTubs, hydrant, manhole, drainCover,
    pedestrian, skyline,
  };
}

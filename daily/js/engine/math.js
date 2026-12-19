// Shared maths. World is top-down on the XZ plane, metres.
// NORTH = -z, EAST = +x. A heading h points along (sin h, cos h) in (x, z).
// distance from a point to a line made of [x, z] points
export function distToPath(path, x, z) {
  let best = Infinity;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1], [bx, bz] = path[i];
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz;
    const t = len2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2)) : 0;
    best = Math.min(best, Math.hypot(x - (ax + t * dx), z - (az + t * dz)));
  }
  return best;
}

// signed distance to a path: positive when the point is to the LEFT of the way the path runs, negative on the right
export function sideOfPath(path, x, z) {
  let best = Infinity, side = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1], [bx, bz] = path[i];
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz;
    if (!len2) continue;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2));
    const px = x - (ax + t * dx), pz = z - (az + t * dz), d = Math.hypot(px, pz);
    if (d < best) { best = d; side = (px * dz - pz * dx) / Math.sqrt(len2); } // left of travel = (dz, -dx)
  }
  return side;
}

// needle position for a centred gauge: 0.5 in the middle, 0 or 1 at `range` metres off to either side
export const centred = (offset, range) => Math.max(0, Math.min(1, 0.5 + offset / (2 * range)));

export const HEADING = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export const forwardOf = (h) => ({ x: Math.sin(h), z: Math.cos(h) });
export const rightOf = (h) => ({ x: -Math.cos(h), z: Math.sin(h) }); // driver's right

// Point given `ahead` metres in front and `right` metres to the driver's right of (x, z, h)
export function offset(x, z, h, ahead, right = 0) {
  const f = forwardOf(h), r = rightOf(h);
  return { x: x + f.x * ahead + r.x * right, z: z + f.z * ahead + r.z * right };
}

export function seededRng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const rng = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (lo, hi) => lo + (hi - lo) * rng();
  rng.int = (lo, hi) => Math.floor(rng.range(lo, hi + 1));
  rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
  rng.chance = (p) => rng() < p;
  return rng;
}

// Oriented box: centre (x, z), heading h, half width hw (across), half length hl (along heading)
export function boxCorners(b) {
  return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, r]) => offset(b.x, b.z, b.h, a * b.hl, r * b.hw));
}

export function boxesOverlap(a, b) {
  const ca = boxCorners(a), cb = boxCorners(b);
  for (const h of [a.h, b.h]) {
    for (const axis of [forwardOf(h), rightOf(h)]) {
      const pa = ca.map((p) => p.x * axis.x + p.z * axis.z);
      const pb = cb.map((p) => p.x * axis.x + p.z * axis.z);
      if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
    }
  }
  return true;
}

export const pointInRect = (x, z, r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
export const rect = (x0, z0, x1, z1) => ({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) });

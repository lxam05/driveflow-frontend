// Real junction: Airton Road (L3001) turning left onto Belgard Road (R113), Tallaght. Signalised.
// Layout from OpenStreetMap (R113 is a dual carriageway, signals at the junction) and Google Street View (Sep 2024):
// Airton Road widens to a left lane and a right lane either side of a splitter island carrying the signal pole,
// a pedestrian crossing sits behind the stop line, and R113 southbound has two lanes and a red cycle lane at the kerb.
// Frame is the same as the other levels: the player heads north (-z). Real-world west = -z here, real-world south = -x.
//   z    7.5 .. 0     R113 southbound (traffic heads -x here): cycle lane, left lane, right lane
//   z    0 .. -6      central reserve (broken by the junction box)
//   z   -6 .. -16.5   R113 northbound (traffic heads +x): three lanes + cycle lane
//   z > 7.5           Airton Road, the arm the player starts on.  z < -16.5: Monarch Avenue, the arm opposite.
import { makeScenery } from '../engine/scenery.js';
import { drawSurroundings } from '../engine/surroundings.js';
import scenery from './scenery/airton.js';
import { HEADING, approach, boxCorners, wrapAngle, distToPath, sideOfPath, centred, clamp } from '../engine/math.js';

// ---- the road ----
const SB_KERB = 7.5, CYCLE_Z = 6.0, SB_LEFT = 4.5, SB_RIGHT = 1.5;   // southbound carriageway
const NB_KERB = -16.5, NB_LANES = [-7.5, -10.5, -13.5];               // northbound carriageway
const ARM_L = -6.4, ARM_R = 4.8;                                      // Airton Road at the junction mouth
const LANE_L = -4.9, LANE_R = -1.7;                                   // its approach lanes
const EXIT_X = 3.05;                                                  // its exit lane
const MON_L = -4.8, MON_R = 6.4;                                      // Monarch Avenue, mirrored
const TAPER_A = 32, TAPER_B = 48;                                     // Airton narrows to one lane each way between these
const LINE_Z = 13.6;                                                  // Airton stop line
const WALK_Z0 = 9.2, WALK_Z1 = 12.4, WALK_Z = 10.8;                   // pedestrian crossing on Airton
const R_LEFT = 8, R_RIGHT = 6;                                        // kerb radii at the mouth
const TURN_R = 7.5;                                                   // the line the player is shown
const FINISH_X = -28;

// ---- timing (seconds from the first touch) ----
// Belgard green runs out 6 s in. Airton gets red+amber at 11 s and green at 13 s for 14 s.
const CYCLE = 60, START_AT = 20;
function phases(p) {
  const A = p < 31 ? 'red' : p < 33 ? 'redamber' : p < 47 ? 'green' : p < 50 ? 'amber' : 'red';
  const B = p < 26 ? 'green' : p < 29 ? 'amber' : p < 52 ? 'red' : p < 54 ? 'redamber' : 'green';
  return { A, B, walk: p >= 18 && p < 26 };
}

const RED = 0xff3b2a, AMBER = 0xffb020, GREEN = 0x37e87a;
const DIM = { red: 0x3b1511, amber: 0x3d2a08, green: 0x0f3a22 };

// steer the player along: shift into the left lane, straight to the line, one smooth left turn
function drivingLine(startZ) {
  const pts = [];
  for (let z = startZ; z > 14; z -= 1) {
    const u = clamp((startZ - z) / 14, 0, 1), s = u * u * (3 - 2 * u);
    pts.push([-1.8 + (LANE_L + 1.8) * s, z]);
  }
  const zc = SB_LEFT + TURN_R;
  pts.push([LANE_L, zc]);
  for (let i = 1; i <= 20; i++) {
    const a = (i / 20) * (Math.PI / 2);
    pts.push([LANE_L - TURN_R * (1 - Math.cos(a)), zc - TURN_R * Math.sin(a)]);
  }
  pts.push([FINISH_X - 6, SB_LEFT]);
  return pts;
}

export default {
  id: 'airton',
  name: 'Airton Junction, Tallaght',
  brief: [
    'Signal left and get into the left lane.',
    'Stop at the line on red. Wait for green.',
    'Give way to anyone still crossing, then turn left into the left lane.',
  ],
  build({ THREE, kit, scene, rng, round, car, hud }) {
    const C = kit.C;
    const sc = makeScenery(kit);
    const seed = Math.floor(rng.range(1, 9000));
    const startZ = 40;
    car.place(-1.8, startZ, HEADING.N);
    const obstacles = [];
    const RED_SURFACE = 0x9c4a40;

    // ================= road =================
    kit.ground(scene);
    kit.slab(scene, { x0: -90, z0: NB_KERB, x1: 90, z1: SB_KERB }, C.road, 0);
    kit.roadPatch(scene, { x0: -90, z0: NB_KERB, x1: 90, z1: SB_KERB }, { seed: 3, wear: false, count: 30 });
    // Airton Road: two lanes at the junction, narrowing to one each way
    kit.poly(scene, [[ARM_L, SB_KERB - 0.1], [ARM_R, SB_KERB - 0.1], [ARM_R, TAPER_A], [3.6, TAPER_B], [3.6, 95], [-3.6, 95], [-3.6, TAPER_B], [ARM_L, TAPER_A]], C.road, 0.001);
    kit.roadPatch(scene, { x0: -3.6, z0: 48, x1: 3.6, z1: 95 }, { seed: 5 });
    kit.roadPatch(scene, { x0: ARM_L, z0: 7.5, x1: ARM_R, z1: 32 }, { seed: 6, wear: false, count: 10 });
    // Monarch Avenue opposite
    kit.slab(scene, { x0: MON_L, z0: -95, x1: MON_R, z1: NB_KERB + 0.1 }, C.road, 0.001);

    // rounded corners: tarmac in the spandrel, pavement outside it
    const fillet = (cx, cz, sx, sz, R) => {
      const arc = [];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * (Math.PI / 2);
        arc.push([cx + sx * R - sx * R * Math.cos(a), cz + sz * R - sz * R * Math.sin(a)]);
      }
      // arc runs from the arm edge (a=0) to the carriageway edge (a=90deg)
      kit.poly(scene, [[cx, cz], ...arc], C.road, 0.002);
      kit.poly(scene, [...arc, [cx + sx * R, cz + sz * R]], C.path, 0.01);
      kit.kerb(scene, arc.map(([x, z]) => [x + sx * 0.06, z + sz * 0.06]));
      return arc;
    };
    fillet(ARM_L, SB_KERB, -1, 1, R_LEFT);
    fillet(ARM_R, SB_KERB, 1, 1, R_RIGHT);
    fillet(MON_L, NB_KERB, -1, -1, R_RIGHT);
    fillet(MON_R, NB_KERB, 1, -1, R_RIGHT);

    // footpaths and kerbs
    const PW = 3;
    const bank = (x0, x1, z0, z1) => kit.pavement(scene, { x0, z0, x1, z1 });
    bank(-90, ARM_L - R_LEFT, SB_KERB, SB_KERB + PW);
    bank(ARM_R + R_RIGHT, 90, SB_KERB, SB_KERB + PW);
    bank(-90, MON_L - R_RIGHT, NB_KERB - PW, NB_KERB);
    bank(MON_R + R_RIGHT, 90, NB_KERB - PW, NB_KERB);
    kit.pavement(scene, { x0: ARM_L - PW, z0: SB_KERB + R_LEFT, x1: ARM_L, z1: TAPER_A });
    kit.pavement(scene, { x0: ARM_R, z0: SB_KERB + R_RIGHT, x1: ARM_R + PW, z1: TAPER_A });
    kit.pavement(scene, { x0: -3.6 - PW, z0: TAPER_B, x1: -3.6, z1: 95 });
    kit.pavement(scene, { x0: 3.6, z0: TAPER_B, x1: 3.6 + PW, z1: 95 });
    kit.pavement(scene, { x0: MON_L - PW, z0: -95, x1: MON_L, z1: NB_KERB - R_RIGHT });
    kit.pavement(scene, { x0: MON_R, z0: -95, x1: MON_R + PW, z1: NB_KERB - R_RIGHT });
    kit.kerb(scene, [[-90, SB_KERB + 0.09], [ARM_L - R_LEFT, SB_KERB + 0.09]]);
    kit.kerb(scene, [[ARM_R + R_RIGHT, SB_KERB + 0.09], [90, SB_KERB + 0.09]]);
    kit.kerb(scene, [[-90, NB_KERB - 0.09], [MON_L - R_RIGHT, NB_KERB - 0.09]]);
    kit.kerb(scene, [[MON_R + R_RIGHT, NB_KERB - 0.09], [90, NB_KERB - 0.09]]);
    kit.kerb(scene, [[ARM_L - 0.09, SB_KERB + R_LEFT], [ARM_L - 0.09, TAPER_A], [-3.69, TAPER_B], [-3.69, 95]]);
    kit.kerb(scene, [[ARM_R + 0.09, SB_KERB + R_RIGHT], [ARM_R + 0.09, TAPER_A], [3.69, TAPER_B], [3.69, 95]]);

    // central reserve of R113, a grass strip with a kerb either side, broken by the two side roads
    for (const [x0, x1] of [[-90, ARM_L - 0.4], [MON_R + 0.4, 90]]) {
      kit.verge(scene, { x0, z0: -6, x1, z1: 0 }, { lift: 0.03 });
      kit.kerb(scene, [[x0, 0], [x1, 0]]);
      kit.kerb(scene, [[x0, -6], [x1, -6]]);
    }
    // the splitter island on Airton Road
    const island = [[-0.1, 8.4], [1.3, 8.4], [1.3, 24], [0.6, 34], [-0.1, 24]];
    kit.poly(scene, island, 0xbdb9b0, 0.02);
    kit.kerb(scene, [...island, island[0]]);
    // hatching in the flare either side of the island (white diagonal bars)
    for (let z = 36; z < 48; z += 2.4) kit.line(scene, [-3.2, z], [-0.3, z - 1.2], { width: 0.18, lift: 0.021 });

    // red cycle lanes along both kerbs of R113
    for (const [x0, x1] of [[-90, 90]]) {
      kit.slab(scene, { x0, z0: CYCLE_Z, x1, z1: SB_KERB }, RED_SURFACE, 0.006);
      kit.slab(scene, { x0, z0: NB_KERB, x1, z1: NB_KERB + 1.5 }, RED_SURFACE, 0.006);
    }
    // markings: R113
    const BOX = [ARM_L - 1, MON_R + 1];
    for (const x of [[-90, BOX[0]], [BOX[1], 90]]) {
      kit.line(scene, [x[0], CYCLE_Z], [x[1], CYCLE_Z], { width: 0.1, lift: 0.024 });
      kit.line(scene, [x[0], 3], [x[1], 3], { dash: [2.4, 3.6], lift: 0.024 });
      kit.line(scene, [x[0], -9], [x[1], -9], { dash: [2.4, 3.6] });
      kit.line(scene, [x[0], -12], [x[1], -12], { dash: [2.4, 3.6] });
      kit.line(scene, [x[0], NB_KERB + 1.5], [x[1], NB_KERB + 1.5], { width: 0.1, lift: 0.024 });
    }
    kit.line(scene, [BOX[0], CYCLE_Z], [BOX[1], CYCLE_Z], { dash: [0.6, 0.6], width: 0.1, lift: 0.024 }); // broken across the junction mouth
    // direction arrows beyond the junction
    for (const x of [-46, -62]) { kit.paint(scene, 'arrow', x, SB_LEFT, HEADING.W); kit.paint(scene, 'arrow', x, SB_RIGHT, HEADING.W); }
    for (const x of [30, 50]) { kit.paint(scene, 'arrow', x, SB_LEFT, HEADING.W); kit.paint(scene, 'arrow', x, SB_RIGHT, HEADING.W); }
    // stop lines
    kit.paint(scene, 'stopLine', 8.6, 3, HEADING.W, { w: 6, l: 0.45 });                 // R113 southbound
    kit.paint(scene, 'stopLine', -8.6, -10.5, HEADING.W, { w: 9, l: 0.45 });            // R113 northbound
    kit.paint(scene, 'stopLine', 3.3, -20.8, 0, { w: 6.4, l: 0.45 });                  // Monarch Avenue
    kit.paint(scene, 'stopLine', (ARM_L - 0.1 + LANE_R + 1.6) / 2, LINE_Z, 0, { w: 6.2, l: 0.45 }); // Airton Road
    // Airton Road
    kit.line(scene, [-3.3, LINE_Z], [-3.3, TAPER_A], { dash: [2.4, 3], lift: 0.024 });
    kit.line(scene, [0.6, TAPER_B], [0.6, 95], { dash: [2.4, 3.6] });
    kit.line(scene, [ARM_L + 0.35, 8], [ARM_L + 0.35, TAPER_A], { color: C.yellow, double: true, width: 0.08 });
    kit.line(scene, [ARM_R - 0.35, 8], [ARM_R - 0.35, TAPER_A], { color: C.yellow, double: true, width: 0.08 });
    kit.paint(scene, 'arrowLeft', LANE_L, 24, HEADING.N);
    kit.paint(scene, 'arrow', LANE_R, 24, HEADING.N);
    kit.paint(scene, 'arrowLeft', LANE_L, 19, HEADING.N);
    kit.paint(scene, 'arrow', LANE_R, 19, HEADING.N);
    // signal-controlled crossing behind the stop line: studs either side, white edge bars
    for (const z of [WALK_Z0, WALK_Z1]) kit.line(scene, [ARM_L, z], [ARM_R, z], { dash: [0.42, 0.42], width: 0.28, lift: 0.024 });
    kit.paint(scene, 'manhole', -5.8, 20, 0); kit.paint(scene, 'manhole', 2.4, 30, 0);
    kit.paint(scene, 'drain', ARM_L + 0.4, 16, 0); kit.paint(scene, 'drain', ARM_R - 0.4, 18, 0);
    // Monarch Avenue
    kit.line(scene, [0.5, -21], [0.5, -95], { dash: [2.4, 3.6] });

    // ================= signals =================
    const signals = { A: [], B: [], ped: [] };
    const pole = (x, z, h, tall = 3.3, color = 0x8d9199) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z); g.rotation.y = h;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, tall, 8), new THREE.MeshLambertMaterial({ color }));
      m.position.y = tall / 2; m.castShadow = true;
      g.add(m);
      scene.add(g);
      return g;
    };
    const lamp = (g, y, on, off) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 14).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: off }));
      m.position.set(0, y, 0.145);
      g.add(m);
      return { m, on, off };
    };
    // a head faces local +z. group: 'A' (Airton and Monarch), 'B' (R113)
    const head = (group, x, z, h, { y = 2.35, withPole = true } = {}) => {
      const g = withPole ? pole(x, z, h) : (() => { const q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = h; scene.add(q); return q; })();
      kit.box(g, 0.46, 1.16, 0.03, 0xf2f0ea, 0, y - 0.03, 0.02, { cast: false });
      kit.box(g, 0.3, 1.0, 0.26, 0x1b1d21, 0, y, 0.0);
      const hood = (yy) => kit.box(g, 0.24, 0.02, 0.1, 0x1b1d21, 0, yy + 0.0, 0.2, { cast: false });
      const lamps = [lamp(g, y + 0.83, RED, DIM.red), lamp(g, y + 0.5, AMBER, DIM.amber), lamp(g, y + 0.17, GREEN, DIM.green)];
      hood(y + 0.92); hood(y + 0.59); hood(y + 0.26);
      signals[group].push({
        set(state) {
          const lit = { red: state === 'red' || state === 'redamber', amber: state === 'amber' || state === 'redamber', green: state === 'green' };
          lamps[0].m.material.color.setHex(lit.red ? RED : DIM.red);
          lamps[1].m.material.color.setHex(lit.amber ? AMBER : DIM.amber);
          lamps[2].m.material.color.setHex(lit.green ? GREEN : DIM.green);
        },
      });
    };
    // Airton Road: kerbside pole, island pole, and far side heads across the junction
    head('A', ARM_L - 0.7, LINE_Z - 0.6, 0);
    head('A', 0.6, LINE_Z - 1.2, 0);
    head('A', -2.2, NB_KERB - 1.4, 0, { y: 2.35 });
    head('A', 3.6, NB_KERB - 1.4, 0, { y: 2.35 });
    // R113 southbound faces east, northbound faces west
    head('B', 9.3, SB_KERB + 1.0, HEADING.E); head('B', 9.3, -0.7, HEADING.E);
    head('B', -9.3, NB_KERB - 1.0, HEADING.W); head('B', -9.3, -5.3, HEADING.W);
    // Monarch Avenue faces north-to-south traffic (heads face -z)
    head('A', MON_R + 0.7, NB_KERB - 4.5, HEADING.N); head('A', 0.4, NB_KERB - 6.5, HEADING.N);
    // pedestrian signals either end of the crossing
    const walkBox = (x, h) => {
      const g = pole(x, WALK_Z + 0.2, h, 2.6);
      kit.box(g, 0.34, 0.56, 0.2, 0x1b1d21, 0, 1.8, 0);
      const r = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.17), new THREE.MeshBasicMaterial({ color: DIM.red }));
      const gr = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.17), new THREE.MeshBasicMaterial({ color: DIM.green }));
      r.position.set(0, 2.17, 0.105); gr.position.set(0, 1.9, 0.105);
      g.add(r, gr);
      signals.ped.push({ set(walk) { r.material.color.setHex(walk ? DIM.red : RED); gr.material.color.setHex(walk ? GREEN : DIM.green); } });
    };
    walkBox(ARM_L - 0.8, HEADING.E); walkBox(ARM_R + 0.8, HEADING.W);

    // ================= sign furniture =================
    // keep left bollards on the island nose, lamps
    sc.bollard(scene, 0.6, 33.5, 0); sc.bollard(scene, 0.6, 9.2, 0);
    for (const x of [-60, -30, 24, 46, 70]) sc.lampPost(scene, x, -3, 0);
    for (const x of [-72, -40, 36, 58]) sc.lampPost(scene, x, SB_KERB + 1.2, Math.PI);
    for (const x of [-60, -30, 30, 55]) sc.lampPost(scene, x, NB_KERB - 1.2, 0);

    // ================= the surroundings =================
    // on any tarmac, widened by `wider` metres
    const onTarmac = (x, z, wider = 0) => {
      const inBox = (x0, z0, x1, z1) => x > x0 - wider && x < x1 + wider && z > z0 - wider && z < z1 + wider;
      const inCorner = (cx, cz, sx, sz, R) => { // the rounded tarmac between two kerbs
        const u = (x - cx) * sx, v = (z - cz) * sz;
        return u >= 0 && v >= 0 && u <= R && v <= R && Math.hypot(R - u, R - v) >= R - wider;
      };
      const narrow = clamp((z - TAPER_A) / (TAPER_B - TAPER_A), 0, 1);
      return inBox(-90, 0, 90, SB_KERB) || inBox(-90, NB_KERB, 90, -6)
        || inBox(ARM_L - 0.4, -6, MON_R + 0.4, 0)
        || inBox(ARM_L + (-3.6 - ARM_L) * narrow, SB_KERB, ARM_R + (3.6 - ARM_R) * narrow, 95)
        || inBox(MON_L, -95, MON_R, NB_KERB)
        || inCorner(ARM_L, SB_KERB, -1, 1, R_LEFT) || inCorner(ARM_R, SB_KERB, 1, 1, R_RIGHT)
        || inCorner(MON_L, NB_KERB, -1, -1, R_RIGHT) || inCorner(MON_R, NB_KERB, 1, -1, R_RIGHT);
    };
    const roads = [
      { pts: [[-110, -4.5], [110, -4.5]], w: 24 },
      { pts: [[-0.8, 7], [-0.8, 95]], w: 9 },
      { pts: [[0.8, -16], [0.8, -95]], w: 11 },
    ];
    drawSurroundings({ THREE, kit, scene, spec: { ...scenery, route: drivingLine(startZ), roads }, seed, isRoad: onTarmac });

    // many boxes that end up as one mesh
    const together = (make) => { const g = new THREE.Group(); make(g); kit.bake(g); scene.add(g); };
    // white balconies up the brick walls of the apartments
    const balconies = (spots, floors) => together((g) => {
      for (const [x, z, side] of spots) for (let f = 1; f < floors; f++) {
        const y = f * 2.75, ends = side === 'x';
        kit.box(g, ends ? 1.4 : 2.8, 0.2, ends ? 2.8 : 1.4, 0xf4f2ec, x, y, z);
        kit.box(g, ends ? 0.06 : 2.8, 0.1, ends ? 2.8 : 0.06, 0xf4f2ec, ends ? x + 0.66 : x, y + 1.05, ends ? z : z - 0.66, { cast: false });
        for (const e of [-1.37, 0, 1.37]) kit.box(g, 0.06, 0.9, 0.06, 0xf4f2ec, ends ? x + 0.66 : x + e, y + 0.2, ends ? z + e : z - 0.66, { cast: false });
      }
    });
    balconies([-66, -57.5, -49, -40.5].map((x) => [x, 18.3]), 8);
    balconies([[-31.8, 24, 'x'], [-31.8, 32.5, 'x']], 8);
    balconies([[-10.8, 47, 'x'], [-10.8, 57, 'x'], [-17, 41.3], [-25.5, 41.3]], 8);
    balconies([[-11.8, 78, 'x'], [-11.8, 88, 'x'], [-11.8, 98, 'x']], 8);
    balconies([-120, -110, -100, -90, -80].map((x) => [x, 18.3]), 7);
    // factory yard: trailers backed onto the loading doors
    together((g) => {
      for (const z of [-95, -90.5, -86.5, -82.5, -75.5]) {
        kit.box(g, 11.5, 2.7, 2.5, 0xc4ccd2, -49.6, 1.1, z);
        kit.box(g, 2.6, 0.9, 2.2, 0x24272c, -52, 0.1, z, { cast: false });
        kit.box(g, 0.4, 1.1, 1.8, 0x24272c, -45.4, 0, z, { cast: false });
      }
    });
    // yard of the green-roofed unit: something long and blue, and a dark red stack beside it
    together((g) => {
      kit.box(g, 6.6, 1.5, 2.6, 0x2f4f9a, 29, 0, 66.4);
      kit.box(g, 9, 1.1, 2.4, 0x6b3a30, 27.5, 0, 70.6);
    });
    sc.cabinet(scene, 11.6, 27, -Math.PI / 2); // utility cabinet on the verge
    // tall sign where the retail park meets Belgard Road (plain board)
    together((g) => {
      kit.box(g, 0.3, 7, 0.3, 0x555b63, 56.6, 0, -22); kit.box(g, 0.3, 7, 0.3, 0x555b63, 59.4, 0, -22);
      kit.box(g, 3.6, 4, 0.4, 0xf2f1ee, 58, 3.2, -22); kit.box(g, 3.7, 0.9, 0.46, 0x2d4a6b, 58, 6.3, -22);
    });
    // white lines of the car parks, and the crossing in the yard
    const bays = [];
    const bar = (x0, z0, x1, z1) => bays.push({ p: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], c: 0xe6e4dc, y: 0.008 });
    const column = (x, z0, z1, step = 2.6) => { for (let z = z0; z <= z1 + 0.01; z += step) bar(x - 2.3, z - 0.05, x + 2.3, z + 0.05); };
    const row = (z, x0, x1, step = 2.6) => { for (let x = x0; x <= x1 + 0.01; x += step) bar(x - 0.05, z - 2.3, x + 0.05, z + 2.3); };
    column(48.8, 23.7, 66, 2.52); column(62, 37.7, 57.9, 2.52);
    column(52.8, -51, -36); column(67.2, -66, -38); column(62.4, -52, -38); column(78.4, -66, -38); column(90, -68, -50);
    column(-46.4, -48, -30); column(-52, -48, -30); column(-36.6, -48, -30);
    row(-51, 10.5, 37); row(-30.4, 62, 80); row(83.4, 15.2, 28.2);
    for (let z = 55; z < 70; z += 1.2) bar(14.2, z, 16.8, z + 0.6);
    kit.flat(scene, bays);
    sc.skyline(scene, { radius: 220, seed });

    // ================= people =================
    const sprites = [];
    const walkers = [
      // start, from side, speed: the third is slow and still on the crossing when Airton goes green
      { t0: 0.6, from: ARM_L - 1.6, to: ARM_R + 1.6, v: 1.35, pose: 'walk', seed: 1 },
      { t0: 1.4, from: ARM_R + 1.6, to: ARM_L - 1.6, v: 1.25, pose: 'bag', seed: 2 },
      { t0: 2.2, from: ARM_L - 1.6, to: ARM_R + 1.6, v: 0.95, pose: 'walk', seed: 3 },
    ];
    for (const w of walkers) {
      const mesh = sc.pedestrian(scene, w.from, WALK_Z, 0, { seed: seed + w.seed, pose: w.pose });
      mesh.visible = false;
      const dir = Math.sign(w.to - w.from);
      w.dir = dir; w.len = Math.abs(w.to - w.from); w.mesh = mesh;
      w.lane = dir > 0 ? WALK_Z - 0.55 : WALK_Z + 0.55;
      w.ob = { x: 500, z: w.lane, h: 0, hw: 0.3, hl: 0.3, name: 'a pedestrian' };
      w.on = false; w.s = 0;
      mesh.rotation.y = Math.atan2(dir, 0);
      obstacles.push(w.ob);
      sprites.push(w);
    }
    const walkerX = (w) => w.from + w.dir * w.s;
    const onCrossing = (w) => w.on && w.s > 0 && w.s < w.len + 0.4;
    // anyone on, or about to step onto, the crossing this side of the arm's centre line
    const crossingBusy = () => sprites.some((w) => w.on && w.s < w.len - 0.1);

    // ================= traffic =================
    const colours = [0xb04a3f, 0xe9e8e3, 0xd6b13a, 0x7d5bb0, 0x3f6f9a, 0x3f6f52, 0xaeb4bb, 0x24272c];
    const MODELS = kit.vehicles.MODELS;
    const cars = [];
    // p runs along the direction of travel. `sl` is the stop line in the same p. group A or B decides which light it obeys.
    const addCar = (group, axis, dir, lane, p, sl, vmax, { stayed = false } = {}) => {
      const model = rng.pick(['hatchback', 'saloon', 'estate', 'suv', 'van', 'smallCar']);
      const spec = MODELS[model];
      const { mesh } = kit.trafficCar(scene, 500, 0, 0, { model, color: rng.pick(colours), seed: seed + cars.length });
      const hf = spec.wb + spec.fo, hl = (spec.wb + spec.fo + spec.ro) / 2, mid = (spec.wb + spec.fo - spec.ro) / 2;
      const heading = axis === 'x' ? (dir > 0 ? HEADING.E : HEADING.W) : (dir > 0 ? HEADING.S : HEADING.N);
      const c = { group, axis, dir, lane, p, p0: p, sl, vmax, v: stayed ? 0 : vmax, hf, hl, hw: spec.W / 2, mid, heading, mesh, passed: false, ob: { x: 500, z: 0, h: heading, hw: spec.W / 2, hl, name: 'a car' }, go: false };
      cars.push(c);
      obstacles.push(c.ob);
      return c;
    };
    // x/z of the rear axle for the car's p
    const posOf = (c) => (c.axis === 'x' ? { x: c.dir * c.p, z: c.lane } : { x: c.lane, z: c.dir * c.p });
    // R113 southbound (p = -x, heading west), northbound (p = x, heading east). Airton stop lines are at x = +/-8.6.
    for (const [lane, ps] of [[SB_LEFT, [-5, -33]], [SB_RIGHT, [-14, -44]]]) for (const p of ps) addCar('B', 'x', -1, lane, p, -8.6, 6.4);
    for (const [lane, ps] of [[NB_LANES[0], [-20, -48]], [NB_LANES[1], [-9, -36]]]) for (const p of ps) addCar('B', 'x', 1, lane, p, -8.6, 6.4);
    // waiting on green to cross: one in the right lane beside the player, one at Monarch Avenue
    const beside = addCar('A', 'z', -1, LANE_R, 0, -LINE_Z, 3.8, { stayed: true });
    beside.p = beside.sl - beside.hf - 0.7;
    const monarch = addCar('A', 'z', 1, 3.35, 0, NB_KERB - 4.3, 3.8, { stayed: true });
    monarch.p = monarch.sl - monarch.hf - 0.7;
    const place = (c, dt) => {
      const { x, z } = posOf(c);
      const gone = Math.abs(c.p) > 120 || (c.axis === 'z' && c.p > 120);
      c.mesh.visible = !gone;
      c.ob.x = gone ? 500 : x + Math.sin(c.heading) * c.mid;
      c.ob.z = gone ? 0 : z + Math.cos(c.heading) * c.mid;
      kit.syncCar(c.mesh, { x, z, h: c.heading, v: c.v, steerAngle: 0 }, dt, { braking: c.v < c.vmax - 0.8, time: round.elapsed });
    };

    // ================= state =================
    let lights = phases(START_AT);
    let t0 = null;
    const fresh = () => ({ stopFront: null, stopped: false, checked: false, crossed: false, entered: false, spawned: false, checkedAt: -99 });
    let st = fresh();
    let lookedAt = -10;
    const quality = (d) => Math.max(0, 1 - Math.max(0, d - 0.5) / 2);
    let lineSum = 0, lineTime = 0;

    const extent = () => {
      const pts = boxCorners(car.box());
      const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z);
      return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
    };
    const front = () => extent().minZ;
    const go = () => lights.A === 'green';
    const turned = () => Math.abs(wrapAngle(car.h - HEADING.W)) < 0.2;
    const atLine = () => front() < LINE_Z + 1.8 || st.stopped;

    function setLights() {
      for (const s of signals.A) s.set(lights.A);
      for (const s of signals.B) s.set(lights.B);
      for (const s of signals.ped) s.set(lights.walk);
      round.crossing = lights.walk; // the crossing's ticking
    }

    function moveWalkers(T) {
      for (const w of sprites) {
        w.on = T >= w.t0;
        w.s = clamp((T - w.t0) * w.v, 0, w.len + 0.5);
        const gone = !w.on || w.s >= w.len + 0.4;
        w.mesh.visible = !gone;
        const x = walkerX(w);
        w.mesh.position.set(x, 0, w.lane);
        w.ob.x = gone ? 500 : x;
        w.ob.z = w.lane;
      }
    }

    function moveCars(dt, ext) {
      for (const c of cars) {
        const light = lights[c.group];
        const toLine = c.sl - (c.p + c.hf);          // gap between the nose and the line
        if (toLine < -0.05) c.passed = true;
        let limit = Infinity;
        if (!c.passed) {
          const canStop = toLine > (c.v * c.v) / (2 * 3.6) + 0.4;
          const stop = light === 'red' || light === 'redamber' || (light === 'amber' && canStop);
          if (stop) limit = c.sl - c.hf - 0.7;
        }
        for (const o of cars) {
          if (o !== c && o.axis === c.axis && o.lane === c.lane && o.dir === c.dir && o.p > c.p) limit = Math.min(limit, o.p - (2 * o.hl - o.hf) - 1.5 - c.hf);
        }
        // stop for the player when they are in this car's lane ahead of it
        const here = posOf(c);
        const ahead = c.axis === 'x'
          ? (ext.minZ < here.z + c.hw + 0.3 && ext.maxZ > here.z - c.hw - 0.3 ? (c.dir < 0 ? -ext.maxX : ext.minX) : null)
          : (ext.minX < here.x + c.hw + 0.3 && ext.maxX > here.x - c.hw - 0.3 ? (c.dir > 0 ? ext.minZ : -ext.maxZ) : null);
        if (ahead !== null && ahead > c.p + c.hf - 0.01) limit = Math.min(limit, ahead - c.hf - 1.2);
        const wanted = clamp((limit - c.p) * 1.6, 0, c.vmax);
        c.v = approach(c.v, wanted, (wanted > c.v ? 2.6 : 5.5) * dt);
        c.p = Math.min(c.p + c.v * dt, limit);
        place(c, dt);
      }
    }

    // is anyone standing in the way of a car pulling out on a green
    const clearAhead = () => !crossingBusy();

    function rules() {
      const ext = extent();
      if (!st.crossed && Math.abs(car.v) < 0.15 && ext.minZ >= LINE_Z - 0.3 && ext.minZ <= LINE_Z + 4.5) {
        st.stopped = true;
        st.stopFront ??= ext.minZ;
      }
      // nose over the stop line
      if (!st.crossed && ext.minZ < LINE_Z - 0.05 && Math.abs(car.x) < 8) {
        st.crossed = true;
        if (round.indicator !== 'left') round.fault('signal', 2, 'No signal: always signal left before the line');
        if (lights.A === 'red' || lights.A === 'redamber') round.fault('red-light', 3, 'Red light: you must stop behind the line');
        else if (lights.A === 'amber') round.fault('amber', 2, 'Amber means stop, if you can do it safely');
        if (car.x > -3.3) round.fault('lane', 2, 'Wrong lane: turn left from the left lane');
        if (!st.checked) round.fault('check', 2, 'No check for cyclists and people before pulling out');
        const gap = (st.stopFront ?? ext.minZ + 2.5) - LINE_Z;
        if (lights.A !== 'green') round.rate('line', 'Stopping at the line', 0, 3);
        else round.rate('line', 'Stopping at the line', st.stopped ? 1 - Math.max(0, Math.abs(gap - 0.6) - 0.5) / 3 : 0.55, 3);
      }
      // the crossing is in the way: pedestrians first
      if (!st.entered && ext.minZ < WALK_Z1 + 0.3 && Math.abs(car.x) < 7) {
        st.entered = true;
        if (sprites.some((w) => onCrossing(w) && Math.abs(walkerX(w) - car.x) < 4.2)) round.fault('pedestrian', 3, 'Pedestrians on a crossing always have priority');
      }

      const body = car.box();
      if (car.x < FINISH_X && car.z > -0.5 && car.z < SB_KERB) {
        hud.instruction('Well done!');
        round.rate('line', 'Following the line', lineTime ? lineSum / lineTime : 1, 4);
        if (body.z < 3.0) round.fault('wrong-lane', 2, 'Finished in the right lane');
        round.rate('lane', 'Lane position', 1 - Math.max(0, Math.abs(car.z - SB_LEFT) - 0.6) / 1.6, 2);
        round.finish();
      } else if (round.time > 150) {
        round.fault('timeout', 3, 'Ran out of time');
        round.finish();
      } else if (car.x > 14 || car.z < -3) {
        putBack('Wrong way. Turn left this time.');
      } else if (car.x < -52 || car.x > 30 || car.z > startZ + 12) {
        putBack('Off course. Back to the start.');
      }
    }

    function putBack(message) {
      hud.toast(message);
      car.place(-1.8, startZ, HEADING.N);
      st = fresh();
      round.indicator = null;
    }

    function next() {
      if (round.done) return null;
      if (st.crossed) return front() < WALK_Z0 - 1 && !turned() ? ['d', 'wheel'] : 'd';
      if (round.indicator !== 'left') return 'left';
      if (!atLine()) return 'd';
      if (!go()) return null;
      if (!st.checked) return 'check';
      return clearAhead() ? 'd' : null;
    }

    function instruct() {
      if (st.crossed) {
        if (car.x > 2) return 'Wrong way! Turn left.';
        return turned() ? 'Keep going to the green box.' : 'Steer left, along the dots.';
      }
      if (round.indicator !== 'left') return 'Signal left: press {SIGL}.';
      if (car.x > -3 && front() < 40 && front() > LINE_Z + 6) return 'Move into the left lane. Steer left.';
      if (!atLine()) return lights.A === 'green' ? 'Hold {D}. Keep to the left lane.' : 'Hold {D} up to the line.';
      if (lights.A === 'red' || lights.A === 'redamber') return st.stopped ? 'Red. Wait for green. Watch the crossing.' : 'Red light. Let go of {D} and stop at the line.';
      if (lights.A === 'amber') return 'Amber: stop at the line.';
      if (!st.checked) return 'Green. Press {CHECK}: look left for cyclists and people.';
      return clearAhead() ? 'All clear. Go and turn left into the left lane.' : 'Green, but someone is still crossing. Wait.';
    }

    const path = drivingLine(startZ);
    const isRoad = (x, z) => {
      if (z >= NB_KERB && z <= SB_KERB) return !(z > -6 && z < 0) || (x >= ARM_L - 0.4 && x <= MON_R + 0.4);
      if (z > SB_KERB) {
        const xl = z <= TAPER_A ? ARM_L : z >= TAPER_B ? -3.6 : ARM_L + ((z - TAPER_A) / (TAPER_B - TAPER_A)) * (-3.6 - ARM_L);
        const xr = z <= TAPER_A ? ARM_R : z >= TAPER_B ? 3.6 : ARM_R + ((z - TAPER_A) / (TAPER_B - TAPER_A)) * (3.6 - ARM_R);
        if (x >= xl && x <= xr) return !(x > -0.1 && x < 1.3 && z > 8.4 && z < 34);
        if (x < xl && x >= xl - R_LEFT && z <= SB_KERB + R_LEFT) return Math.hypot(x - (ARM_L - R_LEFT), z - (SB_KERB + R_LEFT)) >= R_LEFT;
        if (x > xr && x <= xr + R_RIGHT && z <= SB_KERB + R_RIGHT) return Math.hypot(x - (ARM_R + R_RIGHT), z - (SB_KERB + R_RIGHT)) >= R_RIGHT;
      }
      return false;
    };

    // learner aids, gone once you cross the line: the left lane to be in, and where the front of the car should stop
    const laneHelp = kit.targetZone(scene, LANE_L, 24, HEADING.N, 2.7, 20, 0x59d98e);
    const stopHelp = kit.targetZone(scene, LANE_L, LINE_Z + 0.9, HEADING.N, 2.7, 1.5, 0xffd54a);
    const tipped = new Set();
    const tip = (id, text) => { if (tipped.has(id) || round.done) return; tipped.add(id); hud.toast(text); };

    const finishZone = kit.targetZone(scene, FINISH_X - 1.5, SB_LEFT, HEADING.W, 3.6, 4.2, 0x59d98e);

    const api = {
      camera: { mode: 'angled', yaw: HEADING.N + 0.28, pitch: 0.85, dist: 46, ahead: 9 },
      controls: { wheel: true, d: 'D', r: true, hb: false, check: true, indicators: true },
      obstacles,
      path,
      next,
      isRoad,
      lookArc: 'front',
      lookDirs: ['left', 'front', 'right'],
      info: { dir: 'left', sign: 'lights', cars: cars.length },
      clear: clearAhead,
      drive(dt, input) {
        car.update(dt, input.drive ? input : { ...input, brake: true });
        if (!st.crossed && front() < 22 && car.v > 2.8) car.v = approach(car.v, 2.8, 6 * dt);
      },
      focus() {
        return { x: car.x + Math.sin(car.h) * 1.5, z: car.z + Math.cos(car.h) * 1.5 };
      },
      onCheck() {
        if (st.crossed || front() > 26) return;
        lookedAt = round.elapsed;
        if (lights.A === 'green') st.checked = true;
        hud.toast(crossingBusy() ? 'Checked the crossing: someone is still on it. Wait.' : 'Checked the crossing: clear. Go on green.');
      },
      update(dt) {
        if (round.done) return;
        if (round.started && t0 === null) t0 = round.elapsed - dt;
        const T = t0 === null ? 0 : round.elapsed - t0;
        lights = phases((START_AT + T) % CYCLE);
        setLights();
        moveWalkers(T);
        if (round.started) moveCars(dt, extent());
        rules();
        if (round.started && !round.done && Math.abs(car.v) > 0.2) {
          lineSum += quality(distToPath(path, car.x, car.z)) * dt;
          lineTime += dt;
          hud.gauge('line', 'Road position', centred(-sideOfPath(path, car.x, car.z), 2.5), [0.4, 0.6]);
        }
        laneHelp.visible = !st.crossed && front() > LINE_Z + 4;
        stopHelp.visible = !st.crossed;
        stopHelp.scale.x = 1 + Math.sin(round.elapsed * 5) * 0.04;
        if (round.started && !st.crossed) {
          if (round.indicator === 'left') tip('signal', 'Good: signal early, so others know your plan');
          if (lights.A === 'red' && st.stopped) tip('stop', 'Front of the car just behind the white line, wheels straight');
          if (lights.A === 'red' && crossingBusy() && st.stopped) tip('ped', 'Pedestrians on the crossing always have priority');
          if (go() && st.checked) tip('cyc', 'Cyclists use the red lane: they have right of way');
        }
        if (st.crossed && !turned()) tip('corner', 'Turn into the left lane. Do not cut the corner');
        finishZone.scale.x = 1 + Math.sin(round.elapsed * 4) * 0.05;
        if (!round.done) hud.instruction(instruct());
      },
    };
    moveWalkers(0);
    for (const c of cars) place(c, 0);
    setLights();
    return api;
  },
};

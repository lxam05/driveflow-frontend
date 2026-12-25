// Real junction: the roundabout on John Devoy Road at Devoy Quarter, Naas. Straight on, the 2nd exit.
// The Naas test routes all pass through it. Layout from OpenStreetMap and Google Street View (2019 and 2024):
// a small one-lane roundabout with a grass centre, a splitter island on the approach, John Devoy Road leaving
// to the left (1st exit) and ahead (2nd exit), a residential road to the right, and beyond it the green glass county
// offices, Áras Chill Dara. The Osprey Hotel is on the right of the approach and a wood is on the left.
import { realJunction, arc } from '../engine/realjunction.js';
import scenery from './scenery/naas.js';

const C0 = { x: 2.6, z: -10.6 };                    // centre of the roundabout
const deg = (d) => (d * Math.PI) / 180;             // 0 = north of the centre, clockwise
const ring = (from, to) => arc(C0.x, C0.z, 11.2, deg(from), deg(to));
// where the car is round the roundabout
const bearing = (car) => ((Math.atan2(car.x - C0.x, C0.z - car.z) * 180) / Math.PI + 360) % 360;

export default realJunction({
  id: 'naas',
  name: 'Devoy Quarter roundabout, Naas',
  brief: [
    'Going straight on: stay left and do not signal going in.',
    'Give way to traffic from your right.',
    'After you pass the 1st exit, signal left, then leave at the 2nd.',
  ],
  turn: 'straight',
  start: { x: 0, z: 28 },
  roads: [
    { pts: [[2, 90], [2, -1]], w: 8, centre: 'solid' },
    { pts: [[5, -18], [13, -44], [38, -108], [50, -140]], w: 8.4, centre: 'dash' },
    { pts: [[-3, -7], [-28.3, 8.8], [-95, 28], [-130, 38]], w: 9, centre: 'dash', cycle: 1.2 },
    { pts: [[9, -3], [20.8, 17.3], [32, 18.7], [66, 11], [110, 48]], w: 7, centre: 'dash' },
  ],
  ring: { ...C0, R: 14, r: 7.6 },
  aprons: [[[-1.5, -22], [2.5, -29.5], [8, -23]]],
  islands: [[[1.5, 5], [3.3, 5], [2.5, 17]]],
  route: [[0, 28], [0, 4.5], ...ring(200, 345), [6.4, -30], [11.1, -44.6], [24, -78]],
  cornerCut: 4,
  finish: { x: 14.6, z: -53.5, h: Math.atan2(0.36, -0.93) },
  control: 'yield',
  lineZ: 4.6,
  laneX: 0,
  laneOk: (x) => x < 1.3,
  laneMsg: 'Stay left of the splitter island',
  indicator: null,
  exit: {
    signal: 'left',
    soon: (car) => car.z < -6 && (bearing(car) > 272 || bearing(car) < 60),
    due: (car) => Math.hypot(car.x - C0.x, car.z - C0.z) > 15.5 && car.z < -20,
    msg: 'Signal left after the exit before yours, so others know you are leaving',
  },
  zones: [{ x0: -9, x1: 4, z0: -3, z1: 3.6 }],
  gap: 3,
  checkMsg: 'No look to the right before joining the roundabout',
  yieldMsg: 'Give way to traffic already on the roundabout, coming from your right',
  traffic: [
    { pts: [[110, 50], [66, 13], [32, 20.7], [22, 18.5], ...ring(150, 232), [-27.2, 10.5], [-94, 29.8], [-130, 40]], speed: 5, at: [118, 20] },
    { pts: [[52, -140], [39.8, -107.4], [14.8, -43.4], [9.5, -24], ...ring(32, 232), [-27.2, 10.5], [-94, 29.8], [-130, 40]], speed: 5, at: [96, 250] },
  ],
  text: {
    approach: 'Hold {D} up to the give way line. No signal: you are going straight on.',
    check: 'Press {CHECK}: look right for traffic on the roundabout.',
    wait: 'Give way: something is coming from your right.',
    go: 'All clear. Go, keeping to the left.',
  },
  tips: {
    line: 'You only need to stop here if something is coming',
    hazard: 'Traffic already on the roundabout has priority',
    turn: 'Stay in your lane round the island. Watch your mirrors',
  },
  ...scenery,
  decorate({ kit, scene, sc }) {
    for (let a = 0; a < 6; a++) kit.line(scene, [-2 + a * 0.6, 3.8 - a * 0.03], [-1.6 + a * 0.6, 3.78 - a * 0.03], { width: 0.22 });
    kit.paint(scene, 'arrow', 0, 20, Math.PI);
    sc.bollard(scene, 2.4, 6, 0);
    // the county offices' leaning glass walls: each runs from the ground up to the roof edge
    const { THREE } = kit;
    const face = (parent, color, ...points) => {
      const geo = new THREE.BufferGeometry().setFromPoints([0, 1, 2, 0, 2, 3].map((i) => new THREE.Vector3(...points[i])));
      geo.computeVertexNormals();
      parent.add(new THREE.Mesh(geo, kit.mat(color)));
    };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const TOP = 12.2;
    for (const [g0, g1, r0, r1] of [
      [[-30.5, 0, -31], [-24, 0, -56.8], [-20.5, TOP, -28.5], [-9, TOP, -61]],
      [[-6, 0, -92], [14, 0, -129], [3, TOP, -89], [23, TOP, -127]],
    ]) {
      const wall = new THREE.Group(), at = (along, up) => mix(mix(g0, g1, along), mix(r0, r1, along), up);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) {
        const [a0, a1, u0, u1] = [i / 10 + 0.006, (i + 1) / 10 - 0.006, j / 4 + 0.012, (j + 1) / 4 - 0.012];
        face(wall, (i + j) % 2 ? 0x6fa08c : 0x7fae9b, at(a0, u0), at(a0, u1), at(a1, u1), at(a1, u0));
      }
      const back = (p) => [p[0] + 0.15, p[1], p[2]];
      face(wall, 0xd5dfd8, back(g0), back(r0), back(r1), back(g1)); // glazing bars show in the gaps
      const foot = [r0[0], 0, r0[2]];
      const behind = (p) => [p[0], p[1], p[2] - 0.2];
      face(wall, 0xd5dfd8, behind(g0), behind(foot), behind(r0), behind(r0));
      for (let j = 0; j < 4; j++) {                                 // the end that faces the roundabout, a band to each floor
        const y0 = j / 4 + 0.012, y1 = (j + 1) / 4 - 0.012;
        face(wall, j % 2 ? 0x8fbfa9 : 0x9ccab5, mix(g0, r0, y0), mix(foot, r0, y0), mix(foot, r0, y1), mix(g0, r0, y1));
      }
      scene.add(kit.bake(wall));
    }
    // the hotel's round tower with its pointed metal roof
    const tower = new THREE.Group();
    kit.box(tower, 6.4, 10, 6.4, 0xe4dccb, 38.5, 0, 79.5);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(5, 3.5, 12), kit.mat(0xb9c0c6));
    cone.position.set(38.5, 11.75, 79.5);
    tower.add(cone);
    scene.add(kit.bake(tower));
    // low gate into the field
    sc.railings(scene, [20.2, -14.2], [20.6, -8.4]);
    for (const [x, z] of [[-13, -28], [20, -12], [-16, 8], [8, 14], [17, -74]]) sc.lampPost(scene, x, z, 0);
    kit.paint(scene, 'manhole', 3.8, 30, 0);
  },
});

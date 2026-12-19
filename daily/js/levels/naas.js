// Real junction: the roundabout on John Devoy Road at Devoy Quarter, Naas. Straight on, the 2nd exit.
// The Naas test routes all pass through it. Layout from OpenStreetMap and Google Street View (2019 and 2024):
// a small one-lane roundabout with a grass centre, a splitter island on the approach, John Devoy Road leaving
// to the left (1st exit) and ahead (2nd exit), a residential road to the right, and green glass offices beyond.
import { realJunction, arc } from '../engine/realjunction.js';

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
  decorate({ kit, scene, sc, seed }) {
    for (let a = 0; a < 6; a++) kit.line(scene, [-2 + a * 0.6, 3.8 - a * 0.03], [-1.6 + a * 0.6, 3.78 - a * 0.03], { width: 0.22 });
    kit.paint(scene, 'arrow', 0, 20, Math.PI);
    sc.bollard(scene, 2.4, 6, 0);
    // the green glass county offices across the roundabout
    for (const [x, z, w, d] of [[-30, -40, 24, 16], [-44, -18, 14, 18], [-8, -58, 18, 12]]) {
      kit.box(scene, w, 11, d, 0x8fb7a3, x, 0, z);
      kit.box(scene, w + 0.4, 0.4, d + 0.4, 0x5c7f70, x, 11, z);
      for (const y of [2.4, 5.4, 8.4]) kit.box(scene, w + 0.1, 0.14, d + 0.1, 0x3d5a6b, x, y, z, { cast: false });
    }
    kit.verge(scene, { x0: 8, z0: 30, x1: 40, z1: 70 }, { lift: 0.008 });
    sc.treeLine(scene, [-9, 14], [-9, 60], 7, seed, { scale: 0.85 });
    sc.treeLine(scene, [11, 30], [11, 60], 7, seed + 1, { scale: 0.85 });
    sc.houseRow(scene, { from: [-24, 30], to: [-24, 70], side: 'right', seed: seed + 2 });
    sc.treeLine(scene, [24, -30], [60, -20], 8, seed + 3);
    sc.treeLine(scene, [-80, -80], [10, -100], 10, seed + 4, { scale: 1.2 });
    for (const [x, z] of [[-13, -28], [20, -12], [-16, 8], [8, 14]]) sc.lampPost(scene, x, z, 0);
    kit.paint(scene, 'manhole', 3.8, 30, 0);
  },
});

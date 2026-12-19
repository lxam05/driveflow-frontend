// Real junction: Bakers Point turning right onto Pottery Road, Dún Laoghaire. Stop sign.
// The Dún Laoghaire test routes all pass through it. Layout from OpenStreetMap and Google Street View (Jul 2026):
// a STOP sign and line, double yellow lines on both kerbs, the black Bakers Point sign and white hoarding on the
// right, red cycle lanes on both sides of Pottery Road and a fenced field opposite.
import { realJunction } from '../engine/realjunction.js';

export default realJunction({
  id: 'dunlaoghaire',
  name: 'Pottery Road, Dún Laoghaire',
  brief: [
    'Signal right.',
    'Come to a full stop at the STOP line, even if the road looks empty.',
    'Look right for cyclists, then both ways, and turn right into the far lane.',
  ],
  turn: 'right',
  start: { x: -1.75, z: 28 },
  roads: [
    { pts: [[0, 120], [0, 0]], w: 7, centre: 'solid', yellow: true },
    { pts: [[-138, -15.6], [-91, -3.1], [-64, -1.5], [0, 0], [56, 2.4], [130, 4.4]], w: 10.6, cycle: 1.8, centre: 'dash' },
  ],
  aprons: [[[-7.5, 4.6], [7.5, 4.6], [3.5, 11], [-3.5, 11]]],
  route: [[-1.75, 28], [-1.75, -1.7], [48, 0.3]],
  cornerCut: 8,
  finish: { x: 30, z: -0.5, h: Math.atan2(1, 0.04) },
  control: 'stop',
  lineZ: 6.4,
  laneX: -1.75,
  laneOk: (x) => x < -0.4,
  laneMsg: 'Keep left of the white line while you wait',
  indicator: 'right',
  zones: [{ x0: -6, x1: 5, z0: -3.5, z1: 5.3 }],
  gap: 4,
  yieldMsg: 'Give way: everything on Pottery Road goes first, bikes included',
  traffic: [
    { pts: [[130, 6.2], [56, 4.2], [0, 1.75], [-64, 0.25], [-91, -1.35], [-138, -13.8]], speed: 6.4, at: [96, 8] },
    { pts: [[-138, -17.4], [-91, -4.85], [-64, -3.25], [0, -1.75], [56, 0.65], [130, 2.6]], speed: 6.4, at: [108, 10] },
    { pts: [[130, 8.8], [56, 6.8], [0, 4.4], [-64, 2.9], [-138, -11.2]], speed: 4, at: [106], cyclist: true },
  ],
  text: {
    approach: 'Hold {D} up to the STOP line.',
    stop: 'STOP sign: let go of {D} and stop at the line.',
    check: 'Press {CHECK}: look right, left, then right again.',
    wait: 'Wait for a gap both ways.',
    go: 'All clear. Turn right into the far lane.',
  },
  tips: {
    signal: 'Good: signal before you reach the line',
    line: 'At a STOP sign the wheels must stop turning',
    hazard: 'Turning right needs both lanes clear, not just one',
    turn: 'Cross into the left lane of Pottery Road, clear of the cycle lane',
  },
  decorate({ kit, scene, sc, seed }) {
    const C = kit.C;
    kit.line(scene, [-3.5, 5.6], [0, 5.6], { width: 0.35 });
    kit.sign(scene, -4.7, 6.8, 0, 'stop');
    // the Bakers Point sign, the pharmacy board and the white hoarding on the right
    kit.box(scene, 0.35, 3.6, 1.4, 0x17191d, 5.6, 0, 9);
    kit.box(scene, 0.12, 2.6, 1.8, 0xf4f4f0, 5.8, 0.7, 14);
    kit.box(scene, 0.14, 0.7, 0.24, 0x1d9a52, 5.72, 2.2, 14);
    kit.box(scene, 0.14, 0.24, 0.7, 0x1d9a52, 5.72, 2.43, 14);
    kit.box(scene, 0.2, 2.4, 42, 0xf2f1ee, 7.4, 0, 33);
    kit.box(scene, 34, 2.4, 0.2, 0xf2f1ee, 24.4, 0, 12);
    kit.box(scene, 20, 5, 14, 0xd9d6cf, 26, 0, 28);
    // the grass corner and hedge on the left
    kit.verge(scene, { x0: -40, z0: 9, x1: -7, z1: 40 }, { lift: 0.008 });
    sc.hedge(scene, [-40, 11], [-9, 11], { height: 1.1, seed });
    // the field across the road, behind a wall and railings
    kit.verge(scene, { x0: -70, z0: -40, x1: 80, z1: -10 }, { lift: 0.008 });
    kit.box(scene, 150, 0.7, 0.3, 0xbfbab0, 5, 0, -10.2);
    for (let x = -68; x < 80; x += 1.6) kit.box(scene, 0.08, 1.2, 0.08, 0x8d9199, x, 0.7, -10.2, { cast: false });
    sc.treeLine(scene, [-80, -42], [90, -42], 12, seed + 1, { scale: 1.2 });
    sc.treeLine(scene, [-60, 46], [-14, 46], 9, seed + 2);
    for (const [x, z] of [[-30, -7.6], [20, -7], [48, -6]]) sc.lampPost(scene, x, z, 0);
    sc.lampPost(scene, -5.5, 24, Math.PI / 2); sc.lampPost(scene, 5.4, 6.8, -Math.PI / 2);
    kit.paint(scene, 'drain', 3.1, 17, 0);
  },
});

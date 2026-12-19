// Real junction: the Jamestown Business Park exit turning left onto Jamestown Road, Finglas. No signals.
// The Finglas test routes all pass through it. Layout from OpenStreetMap and Google Street View (Jun 2014):
// a wide concrete mouth between brick walls with blue gates and the park's name, a footpath crossing it,
// one lane each way on Jamestown Road with double yellow lines, and bungalows behind white walls opposite.
// The give-way line is inferred: none can be made out in the imagery.
import { realJunction } from '../engine/realjunction.js';
import { HEADING } from '../engine/math.js';

export default realJunction({
  id: 'finglas',
  name: 'Jamestown Road, Finglas',
  brief: [
    'Signal left before you reach the road.',
    'Stop behind the line and look left and right.',
    'Give way to people crossing and traffic from your right, then turn left.',
  ],
  turn: 'left',
  start: { x: -1.75, z: 27 },
  roads: [
    { pts: [[0, 75], [0, 0]], w: 7, centre: 'solid' },
    { pts: [[-120, -28.2], [0, 0], [55, 0.2], [120, -4]], w: 7, centre: 'dash', yellow: true },
  ],
  aprons: [[[-9, 0.4], [-3.5, 0.4], [-3.5, 6.6]], [[-7, 2.6], [5.6, 2.6], [3.5, 10], [-3.5, 10]]],
  route: [[-1.75, 27], [-1.75, 1.35], [-44, -8.6]],
  finish: { x: -27, z: -4.6, h: Math.atan2(-84, -19.7) },
  control: 'yield',
  lineZ: 6,
  laneX: -1.75,
  laneOk: (x) => x < -0.4,
  laneMsg: 'Stay on the left side of the exit',
  indicator: 'left',
  zones: [{ x0: -8, x1: 3, z0: -0.2, z1: 3.6 }, { x0: -4, x1: 1, z0: 3.6, z1: 5.6 }],
  gap: 3.5,
  yieldMsg: 'Give way: traffic on the road and people on the footpath go first',
  walkers: [{ from: [-8, 4.6], to: [9, 4.6], t0: 1.5, v: 1.2 }],
  traffic: [
    { pts: [[120, -2.2], [55, 1.95], [0, 1.75], [-120, -26.4]], speed: 6, at: [88, 30] },
    { pts: [[-120, -30], [0, -1.75], [55, -1.55], [120, -5.8]], speed: 6, at: [60, 180] },
  ],
  text: {
    approach: 'Hold {D} up to the line. Watch the footpath.',
    check: 'Press {CHECK}: look right, left, then right again.',
    wait: 'Wait: someone is coming.',
    go: 'All clear. Turn left into the left lane.',
  },
  tips: {
    signal: 'Good: signal early, so others know your plan',
    line: 'A footpath crosses the exit: people on it go first',
    hazard: 'Traffic on your right is closest to you. Let it pass',
    turn: 'Stay close to the left. Do not swing out wide',
  },
  decorate({ kit, scene, sc, seed }) {
    const C = kit.C, brick = 0x9b4a36, blue = 0x2b4f8c;
    kit.line(scene, [-3.5, 4], [0, 4], { width: 0.2, dash: [0.7, 0.4] });
    kit.line(scene, [-3.5, 3.4], [0, 3.4], { width: 0.2, dash: [0.7, 0.4] });
    // brick boundary walls, the gate piers and the open blue gates
    for (const s of [-1, 1]) {
      kit.box(scene, 0.4, 1.9, 24, brick, s * 6.8, 0, 22);
      kit.box(scene, 12, 1.9, 0.4, brick, s * 12.6, 0, 10);
      kit.box(scene, 0.9, 2.6, 0.9, brick, s * 6.8, 0, 10);
      kit.box(scene, 1, 0.2, 1, 0xd8d3c8, s * 6.8, 2.6, 10);
      for (let z = 10.8; z < 13.6; z += 0.35) kit.box(scene, 0.06, 2.1, 0.06, blue, s * 6.3, 0, z, { cast: false });
      kit.box(scene, 0.08, 0.08, 3, blue, s * 6.3, 2.05, 12.2, { cast: false });
    }
    // name lettering on the right-hand wall
    for (let i = 0; i < 13; i++) kit.box(scene, 0.42, 0.55, 0.05, 0xc9ccd1, 9 + i * 0.6, 1.1, 9.76, { cast: false });
    // units inside the park
    kit.box(scene, 11, 6, 26, brick, -16, 0, 40);
    kit.box(scene, 11.4, 0.3, 26.4, 0x55585e, -16, 6, 40);
    kit.box(scene, 10, 4, 14, 0xb9b6ae, 14, 0, 46);
    // bungalows behind white walls across the road
    sc.houseRow(scene, { from: [-62, -28], to: [-10, -15], side: 'left', seed: seed + 1, storeys: 1 });
    sc.houseRow(scene, { from: [-8, -9], to: [56, -9], side: 'left', seed: seed + 2, storeys: 1 });
    sc.houseRow(scene, { from: [-70, -8], to: [-24, 2], side: 'right', seed: seed + 3, storeys: 1 });
    for (const x of [-40, -12, 24, 52]) sc.lampPost(scene, x, x < 0 ? x * 0.235 - 4.6 : -4.6, 0);
    sc.treeLine(scene, [14, 9], [60, 9], 8, seed + 4, { scale: 0.9 });
    sc.treeLine(scene, [-90, -46], [90, -40], 11, seed + 5, { scale: 1.2 });
    sc.treeLine(scene, [-30, 80], [30, 80], 8, seed + 6);
    kit.paint(scene, 'drain', 3.1, 14, 0); kit.paint(scene, 'manhole', 1.4, 20, HEADING.N);
  },
});

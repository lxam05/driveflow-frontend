// Real junction: the Jamestown Business Park exit turning left onto Jamestown Road, Finglas. No signals.
// The Finglas test routes all pass through it. Layout from OpenStreetMap and Google Street View (Jun 2014):
// a wide concrete mouth between brick walls with blue gates and the park's name, a footpath crossing it,
// one lane each way on Jamestown Road with double yellow lines, and a row of cottages with front gardens opposite.
// The aerial photo adds a showroom with garden sheds on display to the left and a tree-lined green to the right.
// The give-way line is inferred: none can be made out in the imagery.
import { realJunction } from '../engine/realjunction.js';
import scenery from './scenery/finglas.js';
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
  ...scenery,
  decorate({ kit, scene, sc }) {
    const brick = 0x9b4a36, blue = 0x2b4f8c, white = kit.C.white;
    kit.line(scene, [-3.5, 4], [0, 4], { width: 0.2, dash: [0.7, 0.4] });
    kit.line(scene, [-3.5, 3.4], [0, 3.4], { width: 0.2, dash: [0.7, 0.4] });

    // brick boundary walls, the gate piers and the open blue gates
    const gates = new kit.THREE.Group();
    for (const s of [-1, 1]) {
      kit.box(gates, 0.4, 1.9, 4.4, brick, s * 6.8, 0, 12.2);
      kit.box(gates, 12, 1.9, 0.4, brick, s * 12.6, 0, 10);
      kit.box(gates, 0.9, 2.6, 0.9, brick, s * 6.8, 0, 10);
      kit.box(gates, 1, 0.2, 1, 0xd8d3c8, s * 6.8, 2.6, 10);
      for (let z = 10.8; z < 13.6; z += 0.35) kit.box(gates, 0.06, 2.1, 0.06, blue, s * 6.3, 0, z);
      kit.box(gates, 0.08, 0.08, 3, blue, s * 6.3, 2.05, 12.2);
    }
    // name lettering on the right-hand wall
    for (let i = 0; i < 13; i++) kit.box(gates, 0.42, 0.55, 0.05, 0xc9ccd1, 9 + i * 0.6, 1.1, 9.76);
    scene.add(kit.bake(gates));

    // stacked red and brown goods in the yard beside the coach park: [width, height, depth, colour, x, z]
    const yard = new kit.THREE.Group();
    for (const [w, h, d, color, x, z] of [
      [3.2, 2.6, 6, 0xb5503a, -54.9, -0.4], [2, 1.1, 2.2, 0xa8452f, -52, -2.6], [2, 0.8, 2.4, 0xc98a5a, -52, 0.4],
      [2.2, 1.3, 3, 0xb5503a, -53.2, 5], [2.2, 0.9, 3, 0xc26a55, -53.2, 8.6], [2.4, 1.4, 2.6, 0xc98a5a, -55, 12.2], [2.2, 1, 2.6, 0xa8452f, -55, 15.4], [4, 1, 1.6, 0xb5503a, -47.4, -1.4],
    ]) kit.box(yard, w, h, d, color, x, 0, z);
    scene.add(kit.bake(yard));

    // a coach in the coach park and another on the lane beside the driving school
    for (const [x, z, h] of [[-71.4, 2.4, 2.9], [-92, 32, 1.5]]) {
      const coach = new kit.THREE.Group();
      kit.box(coach, 2.5, 2.7, 11.6, 0xf0efea, 0, 0.45, 0);
      kit.box(coach, 2.54, 0.9, 10.6, 0x40566b, 0, 1.75, 0);
      kit.box(coach, 2.2, 1.2, 11.66, 0x40566b, 0, 1.45, 0);
      for (const wz of [-3.6, 3.8]) kit.box(coach, 2.56, 0.9, 0.95, 0x1d2127, 0, 0, wz);
      coach.position.set(x, 0, z);
      coach.rotation.y = h;
      scene.add(kit.bake(coach));
    }

    // painted bays: strips from one point to another, all in one mesh
    const paint = [];
    const strip = ([ax, az], [bx, bz], c = white, w = 0.12) => {
      const d = Math.hypot(bx - ax, bz - az), nx = (-(bz - az) / d) * w / 2, nz = ((bx - ax) / d) * w / 2;
      paint.push({ p: [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], c, y: 0.012 });
    };
    paint.push({ p: [[-61.6, 17.6], [-57.2, 17.6], [-57.2, 23.4], [-61.6, 23.4]], c: 0x5b7fae, y: 0.01 }); // blue bays
    for (let i = 0; i < 6; i++) strip([-87 + i * 3.35, -9 + i * 0.5], [-90 + i * 3.35, 2.7 + i * 0.75]); // coaches
    for (let i = 0; i < 11; i++) strip([-61.6, -2.4 + i * 2.5], [-57.2, -2.4 + i * 2.5]);
    for (let i = 0; i < 12; i++) strip([-37 + i * 2.6, 25.4], [-37 + i * 2.6, 30]); // showroom
    strip([-38, 30], [-8.4, 30]);
    for (let i = 0; i < 8; i++) strip([-57.4, 26.8 + i * 1.25], [-55.6, 26.8 + i * 1.25], white, 0.6); // walkway across the park lane
    for (const [a, b] of [[[30, 28], [42, 27.4]], [[30, 32], [42, 31.4]], [[30, 28], [30, 32]], [[42, 27.4], [42, 31.4]], [[30, 28], [36, 31.7]], [[36, 27.7], [42, 31.4]], [[36, 27.7], [30, 32]], [[42, 27.4], [36, 31.7]]]) strip(a, b, 0xe3c65a); // keep-clear box
    kit.flat(scene, paint);

    // street lamps stand on the far side of the road
    for (const [x, z] of [[-94.9, -26.9], [-49.9, -16.3], [-9.3, -6.8], [33.5, -4.6], [86.5, -6.5]]) sc.lampPost(scene, x, z, 0);
    kit.paint(scene, 'drain', 3.1, 14, 0); kit.paint(scene, 'manhole', 1.4, 20, HEADING.N);
  },
});

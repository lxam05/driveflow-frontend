// Real junction: Sarsfield Road turning right into Doughcloyne Industrial Estate, Wilton, Cork. No signals.
// The Wilton test routes all pass through it. Layout from OpenStreetMap and Google Street View (May 2024):
// one lane each way on Sarsfield Road, a wide estate mouth on the right with a footpath crossing it,
// open grass and a signpost on the left, parked vans and flagpoles on the near corner, warehouses beyond.
// The RSA Driving Test Centre is on the far corner. What stands around the roads is in scenery/wilton.js.
// Turned about 9 degrees so Sarsfield Road runs straight up the screen.
import { realJunction } from '../engine/realjunction.js';
import scenery from './scenery/wilton.js';

export default realJunction({
  id: 'wilton',
  name: 'Sarsfield Road, Wilton',
  brief: [
    'Signal right and keep left of the centre line.',
    'Look ahead: oncoming traffic goes first. Wait before you turn.',
    'Check the footpath crossing the estate mouth, then turn right.',
  ],
  turn: 'right',
  start: { x: -1.9, z: 30 },
  roads: [
    { pts: [[0, -140], [0, 130]], w: 7.6, centre: 'dash' },
    { pts: [[0, 0], [45, 2.7], [135, 8]], w: 7.6, centre: 'solid' },
  ],
  aprons: [[[3.4, -8], [9, -3.4], [9, 4.3], [3.4, 9]]],
  route: [[-1.9, 30], [-1.9, -0.3], [46, 0.9]],
  finish: { x: 27, z: -0.3, h: Math.atan2(45, 2.7) },
  control: 'yield',
  lineZ: 3.6,
  laneX: -1.9,
  laneOk: (x) => x < -0.3 && x > -3.4,
  laneMsg: 'Wait just left of the centre line when turning right',
  indicator: 'right',
  zones: [{ x0: 0, x1: 3.8, z0: -5, z1: 4 }, { x0: 7.5, x1: 11.5, z0: -3, z1: 4 }],
  gap: 4,
  checkMsg: 'No look ahead and to the sides before turning',
  yieldMsg: 'Turning right: oncoming traffic and people crossing go first',
  walkers: [{ from: [9.5, 11], to: [9.5, -9], t0: 4, v: 1.15, pose: 'bag' }],
  traffic: [{ pts: [[1.9, -140], [1.9, 130]], speed: 6.6, at: [92, 70, 232] }],
  text: {
    approach: 'Hold {D}. Stop short of the turn if anyone is coming.',
    check: 'Press {CHECK}: look ahead and into the estate.',
    wait: 'Wait here, wheels straight. Let them pass.',
    go: 'All clear. Turn right into the left side.',
  },
  tips: {
    signal: 'Good: mirrors first, then signal, then position',
    line: 'Wait with wheels straight, so a bump from behind cannot push you into traffic',
    hazard: 'Never cut across an oncoming car. If in doubt, wait',
    turn: 'Do not cut the corner: enter the estate on the left',
  },
  ...scenery,
  decorate({ kit, scene, sc }) {
    const C = kit.C;
    kit.line(scene, [4.6, -3.6], [4.6, 0], { width: 0.22, dash: [0.8, 0.4] }); // give way for drivers coming out
    kit.paint(scene, 'arrowRight', -1.9, 17, Math.PI);
    // grass between the kerb and the footpath on both sides of Sarsfield Road
    for (const [x, z0, z1] of [[-4.7, -73, 60], [-4.7, -140, -82], [4.7, -92, -10], [4.7, 11, 126]]) kit.verge(scene, { x0: x - 0.65, z0, x1: x + 0.65, z1 }, { lift: 0.011 });
    // the signpost on the left
    kit.box(scene, 0.14, 4.6, 0.14, 0x8d9199, -5.4, 0, -12);
    for (const y of [3.2, 3.7, 4.2]) kit.box(scene, 1.5, 0.32, 0.08, 0x2557a7, -5.4, y, -12, { cast: false });
    // street lamps, staggered along Sarsfield Road and on the north side of the estate road
    for (const [x, z] of [[4.8, -73], [4.8, -21], [4.8, 29], [4.8, 86], [-4.8, -92], [-4.8, -50], [-4.8, 3], [-4.8, 61]]) sc.lampPost(scene, x, z, x > 0 ? -Math.PI / 2 : Math.PI / 2);
    for (const [x, z] of [[20, -4.6], [60, -2.2], [94, -0.2]]) sc.lampPost(scene, x, z, 0);
    const group = new kit.THREE.Group();
    // flagpoles on the near corner
    for (const [x, z] of [[11.6, 12.6], [12.4, 14.8], [13.2, 17]]) kit.box(group, 0.12, 7.5, 0.12, 0xc9ccd1, x, 0, z);
    // a curved row of pale things on posts at the test centre corner, drawn as plain boards (the photo does not show what they say)
    for (const [x, z, h] of [[11.4, -13.6, 0.9], [13.4, -11, 0.7], [15.6, -9.6, 0.3], [18, -9.2, 0.1]]) {
      const board = new kit.THREE.Group();
      board.position.set(x, 0, z);
      board.rotation.y = -h;
      for (const side of [-0.7, 0.7]) kit.box(board, 0.1, 2.4, 0.1, 0x8d9199, side, 0, 0);
      kit.box(board, 1.7, 1.1, 0.08, 0xeceae3, 0, 1.3, 0.06);
      group.add(board);
    }
    // box lorries lined up along the yard fence, cabs facing in
    for (const z of [31, 34.5, 41, 47, 58, 61.5, 67, 70.5, 74]) {
      kit.box(group, 5, 2.5, 2.2, 0xf0efea, 14.8, 0.75, z);
      kit.box(group, 1.6, 2, 2, 0xdfe2e4, 18.2, 0.5, z);
      kit.box(group, 0.1, 0.8, 1.7, 0x40566b, 19, 1.5, z);
      for (const x of [13.6, 18]) kit.box(group, 0.9, 0.8, 2.1, 0x1d2127, x, 0, z);
    }
    // red posts beside the way into the yard
    for (const z of [17.8, 19.6, 22.4, 24.6, 26.8]) {
      kit.box(group, 0.5, 1, 0.5, 0xb5403a, 47.8, 0, z);
      kit.box(group, 0.54, 0.2, 0.54, 0xf4f1ea, 47.8, 0.6, z);
    }
    // bay lines in the test centre car park
    for (let x = 20.4; x < 42; x += 2.5) kit.line(group, [x, -14.6], [x + 0.2, -9.6]);
    kit.bake(group);
    scene.add(group);
  },
});

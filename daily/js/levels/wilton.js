// Real junction: Sarsfield Road turning right into Doughcloyne Industrial Estate, Wilton, Cork. No signals.
// The Wilton test routes all pass through it. Layout from OpenStreetMap and Google Street View (May 2024):
// one lane each way on Sarsfield Road, a wide estate mouth on the right with a footpath crossing it,
// open grass and a signpost on the left, parked vans and flagpoles on the near corner, warehouses beyond.
// Turned about 9 degrees so Sarsfield Road runs straight up the screen.
import { realJunction } from '../engine/realjunction.js';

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
  decorate({ kit, scene, sc, seed }) {
    const C = kit.C;
    kit.line(scene, [4.6, -3.6], [4.6, 0], { width: 0.22, dash: [0.8, 0.4] }); // give way for drivers coming out
    kit.paint(scene, 'arrowRight', -1.9, 17, Math.PI);
    // open ground and the signpost on the left
    kit.verge(scene, { x0: -50, z0: -90, x1: -8, z1: 60 }, { lift: 0.008 });
    kit.box(scene, 0.14, 4.6, 0.14, 0x8d9199, -5.4, 0, -12);
    for (const y of [3.2, 3.7, 4.2]) kit.box(scene, 1.5, 0.32, 0.08, 0x2557a7, -5.4, y, -12, { cast: false });
    sc.treeLine(scene, [-30, -80], [-30, 60], 11, seed, { scale: 1.1 });
    // parked vans and flagpoles on the near corner
    for (let i = 0; i < 3; i++) kit.parkedCar(scene, 17 + i * 2.8, 16, Math.PI, { model: 'van', color: i === 1 ? 0x3f8f4f : 0xe9e8e3, seed: seed + i });
    for (const z of [9, 11, 13]) kit.box(scene, 0.12, 7.5, 0.12, 0xc9ccd1, 9.5 + (z - 9) * 0.3, 0, z + 2);
    // warehouses across the estate road
    kit.box(scene, 26, 6, 14, 0xd9d6cf, 26, 0, -24);
    kit.box(scene, 26.3, 0.3, 14.3, 0x6b6f77, 26, 6, -24);
    kit.box(scene, 18, 5, 12, 0x2f5d8a, 56, 0, -22);
    kit.box(scene, 14, 4.6, 10, 0x9b4a36, 16, 0, -46);
    kit.box(scene, 30, 7, 16, 0xaeb3b8, 40, 0, 34);
    for (const [x, z] of [[5.6, -30], [5.6, 24], [-5.4, -50], [-5.4, 40]]) sc.lampPost(scene, x, z, x > 0 ? -Math.PI / 2 : Math.PI / 2);
    sc.treeLine(scene, [8, -70], [8, -34], 8, seed + 1);
    sc.treeLine(scene, [-40, -110], [40, -110], 10, seed + 2, { scale: 1.3 });
  },
});

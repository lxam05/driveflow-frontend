// Real junction: Metges Road turning right onto the Dublin Road (R147), Navan. Signalised.
// The Navan test routes all pass through it. Layout from OpenStreetMap and Google Street View (Aug 2024):
// two approach lanes on Metges Road, mast-arm traffic lights, the Dublin Road splitting into two carriageways,
// Mill Lane straight across with oncoming traffic, hedges and trees on the corners.
// Lane arrows and signal timings are inferred. The left-turn slip lane is left out.
import { realJunction } from '../engine/realjunction.js';
import { HEADING } from '../engine/math.js';

export default realJunction({
  id: 'navan',
  name: 'Dublin Road lights, Navan',
  brief: [
    'Signal right and use the right-hand lane.',
    'Stop at the line on red. Wait for green.',
    'A green light is not right of way: let oncoming traffic pass, then turn.',
  ],
  turn: 'right',
  start: { x: -1.2, z: 34 },
  roads: [
    { pts: [[-1, 9], [-1, 30], [12, 60], [37, 108], [55, 140]], w: 10, centre: 'solid', centreAt: -1.5 },
    { pts: [[-150, -35], [-95, -21.2], [-38, -5.1], [-10.4, -1.4], [0, 0], [70, 3.8], [140, 6]], w: 7, centre: 'dash' },
    { pts: [[140, 6], [70, 4.6], [20.2, 7.9], [0.3, 9.5], [-24.3, 7.2], [-52.4, 2.5], [-95, -13], [-150, -35]], w: 7, centre: 'dash' },
    { pts: [[0, 2], [-3, -19.5], [-6.4, -29.4], [-32.5, -59.3], [-46, -71.4], [-75, -95]], w: 7, centre: 'dash' },
  ],
  aprons: [[[-12, -3], [12, -3], [12, 12], [4.2, 17], [-6, 17], [-12, 12]]],
  route: [[-1.2, 34], [-1.2, -0.6], [52, 1.2]],
  cornerCut: 9,
  finish: { x: 31, z: 0.1, h: Math.atan2(1, 0.05) },
  control: 'lights',
  lineZ: 14.8,
  laneX: -1.2,
  laneOk: (x) => x > -2.7 && x < 0.4,
  laneMsg: 'Wrong lane: turn right from the right-hand lane',
  indicator: 'right',
  cycle: 40,
  phases: (p) => ({
    A: p < 8 ? 'red' : p < 10 ? 'redamber' : p < 28 ? 'green' : p < 31 ? 'amber' : 'red',
    B: p < 4 ? 'green' : p < 7 ? 'amber' : p < 32 ? 'red' : p < 34 ? 'redamber' : 'green',
  }),
  signals: [
    { group: 'A', x: -7, z: 14.4, h: 0 }, { group: 'A', x: 4.8, z: 14.4, h: 0 },
    { group: 'A', x: -7.5, z: -5.6, h: 0 }, { group: 'A', x: 6, z: -5.6, h: 0 },
    { group: 'A', x: 4.4, z: -9, h: HEADING.N },
    { group: 'B', x: 13, z: 14, h: HEADING.E }, { group: 'B', x: -13, z: -6.5, h: HEADING.W },
  ],
  zones: [{ x0: 0.6, x1: 3.8, z0: -3, z1: 9 }],
  gap: 3.5,
  // wait just past the line, wheels straight, until the oncoming lane is clear
  holdAt: (ext) => ext.minZ < 7.5,
  commit: (ext) => ext.maxX > 0.9,
  yieldMsg: 'Turning right on green: oncoming traffic goes first',
  traffic: [
    { pts: [[-75, -97], [-46, -73], [-30, -59.5], [-4.2, -29.4], [-0.8, -19.5], [1.8, -5], [2.2, 10], [2.2, 30], [15, 60], [40, 108], [57, 140]], speed: 5, at: [92, 82], group: 'A', stop: 102 },
    { pts: [[140, 6], [70, 4.6], [20.2, 7.9], [0.3, 9.5], [-24.3, 7.2], [-52.4, 2.5], [-95, -13], [-150, -35]], speed: 7, at: [112, 70], group: 'B', stop: 127 },
    { pts: [[-150, -35], [-95, -21.2], [-38, -5.1], [-10.4, -1.4], [0, 0], [70, 3.8], [140, 6]], speed: 7, at: [128, 95], group: 'B', stop: 137 },
  ],
  text: {
    approach: 'Hold {D} up to the line, in the right-hand lane.',
    check: 'Green. Press {CHECK}: look ahead and both sides.',
    go: 'Move off. Watch for oncoming traffic.',
    wait: 'Wait for a gap.',
    hold: 'Oncoming traffic. Let go of {D} and wait here.',
  },
  tips: {
    signal: 'Good: get into the right lane early',
    line: 'Stop behind the white line, wheels straight',
    turn: 'Finish in the left lane of the Dublin Road',
  },
  decorate({ kit, scene, sc, seed }) {
    const C = kit.C;
    kit.line(scene, [-6, 14.8], [0.5, 14.8], { width: 0.4 });
    kit.line(scene, [-2.75, 15], [-2.75, 30], { dash: [2, 2.5] });
    for (const z of [21, 29]) {
      kit.paint(scene, 'arrowLeft', -4.4, z, HEADING.N);
      kit.paint(scene, 'arrowRight', -1.2, z, HEADING.N);
    }
    // mast arm over the approach
    kit.box(scene, 0.18, 5.6, 0.18, 0x8d9199, -7, 0, 14.4);
    kit.box(scene, 7, 0.14, 0.14, 0x8d9199, -3.5, 5.5, 14.4, { cast: false });
    // hedged garden and a house on the far left, grass and trees on the other corners
    kit.verge(scene, { x0: 7, z0: -40, x1: 46, z1: -8 }, { lift: 0.008 });
    kit.verge(scene, { x0: -46, z0: 16, x1: -10, z1: 60 }, { lift: 0.008 });
    sc.hedge(scene, [-34, -13], [-12, -9], { height: 1.3, seed });
    sc.houseRow(scene, { from: [-58, -22], to: [-24, -14], side: 'left', seed: seed + 1 });
    sc.treeLine(scene, [10, -10], [60, -8], 6, seed + 2, { scale: 1.3 });
    sc.treeLine(scene, [9, 16], [9, 34], 5, seed + 3);
    sc.treeLine(scene, [20, 22], [70, 22], 6, seed + 4, { scale: 1.2 });
    sc.treeLine(scene, [-11, 18], [-11, 60], 6, seed + 5, { scale: 1.2 });
    sc.treeLine(scene, [-90, -50], [-50, -50], 9, seed + 6);
    sc.hedge(scene, [6, 16], [6, 34], { height: 1.2, seed: seed + 7 });
    kit.box(scene, 0.12, 2.2, 0.12, C.hub, 9, 0, -7);
    kit.box(scene, 2.2, 1.6, 0.08, 0x2557a7, 9, 2, -7);
    for (const [x, z] of [[-18, 14], [24, -6], [6, 40]]) sc.lampPost(scene, x, z, 0);
  },
});

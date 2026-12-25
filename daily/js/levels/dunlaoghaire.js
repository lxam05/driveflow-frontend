// Real junction: Bakers Point turning right onto Pottery Road, Dún Laoghaire. Stop sign.
// The Dún Laoghaire test routes all pass through it. Layout from OpenStreetMap and Google Street View (Jul 2026):
// a STOP sign and line, double yellow lines on both kerbs, the black Bakers Point sign and white hoarding on the
// right, red cycle lanes on both sides of Pottery Road and a fenced field opposite. The lawn, trees and supermarket
// car park behind the hoarding come from an undated aerial photo, which does not show the hoarding.
import { realJunction } from '../engine/realjunction.js';
import scenery from './scenery/dunlaoghaire.js';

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
  ...scenery,
  decorate({ kit, scene, sc, THREE, seed }) {
    kit.line(scene, [-3.5, 5.6], [0, 5.6], { width: 0.35 });
    kit.sign(scene, -4.7, 6.8, 0, 'stop');
    for (const [x, z] of [[-30, -7.6], [20, -7], [48, -6]]) sc.lampPost(scene, x, z, 0);
    sc.lampPost(scene, -5.5, 24, Math.PI / 2); sc.lampPost(scene, 5.4, 6.8, -Math.PI / 2);
    kit.paint(scene, 'drain', 3.1, 17, 0);
    const props = new THREE.Group();
    scene.add(props);
    // the white hoarding on the right, with the black Bakers Point sign in front and the pharmacy board on it
    kit.box(props, 0.2, 2.4, 42, 0xf2f1ee, 7.4, 0, 33);
    kit.box(props, 34, 2.4, 0.2, 0xf2f1ee, 24.4, 0, 12);
    kit.box(props, 0.35, 3.6, 1.4, 0x17191d, 6.8, 0, 10.4);
    kit.box(props, 0.12, 2.6, 1.8, 0xf4f4f0, 7.22, 0.7, 14);
    kit.box(props, 0.14, 0.7, 0.24, 0x1d9a52, 7.14, 2.2, 14);
    kit.box(props, 0.14, 0.24, 0.7, 0x1d9a52, 7.14, 2.43, 14);
    // two lorries parked at an angle on the left, and a third across the yard
    const lorry = (x, z, h, length) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = h;
      kit.box(g, 2.5, 2.8, length, 0xb9c1c6, 0, 1.1, 0);
      kit.box(g, 1.1, 0.6, length, 0x2b2e33, 0, 0.5, 0);
      kit.box(g, 2.4, 2.6, 2.1, 0xeef0ee, 0, 0.6, length / 2 + 1.4);
      kit.box(g, 2.2, 0.9, 0.06, 0x40566b, 0, 1.9, length / 2 + 2.46);
      for (const d of [-length / 2 + 1, -length / 2 + 2.2, length / 2 + 1.4]) kit.box(g, 2.5, 0.95, 0.95, 0x1d2127, 0, 0, d);
      props.add(g);
    };
    lorry(-38.8, 22.4, 0.52, 8);
    lorry(-24, 24, 0.62, 7);
    lorry(-64, 26, -Math.PI / 2, 8);
    // the coloured containers in the fenced yard
    [0x2f7f86, 0x8fa0a6, 0xb4bcc0, 0x3d4a78, 0xc06a4c].forEach((colour, i) => kit.box(props, 2.6, 2.6, 6.4, colour, -42.6 + i * 3.4, 0, 46));
    kit.box(props, 6, 2.6, 2.5, 0x8d99a3, -15.4, 0, 47.6);
    // clumps of long grass and weeds in the field, thickest near the wall
    const clump = new THREE.ConeGeometry(0.5, 0.45, 6);
    const greens = [0x5f8a3e, 0x86a552, 0x9a9d5c].map((color) => new THREE.MeshLambertMaterial({ color }));
    const mixed = (n) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    for (let i = 0; i < 260; i++) {
      const patch = i % 40, size = 0.5 + mixed(i) * 0.9;
      const x = -48 + mixed(patch + 300) * 134 + (mixed(i + 600) - 0.5) * 7;
      const back = mixed(patch + 400) ** 1.7 * 36 + mixed(i + 900) * 4;
      const m = new THREE.Mesh(clump, greens[patch % 3]);
      m.scale.set(size, size * (0.8 + mixed(i + 50) * 0.5), size);
      m.position.set(x, 0.2 * size, -12 + x * 0.035 - back);
      m.rotation.set(0, i, (mixed(i + 70) - 0.5) * 0.5);
      props.add(m);
    }
    // white lines between the parking bays
    for (let z = 36; z < 71; z += 2.6) kit.box(props, 5, 0.02, 0.1, 0xe4ddd2, 16.4, 0, z, { cast: false });
    for (let x = 20.5; x < 72; x += 2.6) kit.box(props, 0.1, 0.02, 4.4, 0xe4ddd2, x, 0, 28.4, { cast: false });
    for (let x = -70; x < -10; x += 2.6) kit.box(props, 0.1, 0.02, 4.6, 0xd9d6cf, x, 0, 35, { cast: false });
    // tarmac entrances across the footpath: lorry park, works yard, supermarket
    for (const [x, z0, z1] of [[-5, 27.2, 31.8], [-5, 51, 56], [5, 73.4, 78.6]]) kit.poly(scene, [[x - 1.5, z0], [x + 1.3, z0], [x + 1.3, z1], [x - 1.5, z1]], 0x77746f, 0.014);
    // car park lights on the lawn
    sc.lampPost(scene, 27.8, 23, 0, { height: 4.5 }); sc.lampPost(scene, 11.8, 36.8, Math.PI / 2, { height: 4.5 });
    kit.bake(props);
  },
});

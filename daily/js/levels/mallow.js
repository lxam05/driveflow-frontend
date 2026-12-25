// Real junction: Kennel Hill turning left onto Navigation Road (N72), Mallow. No signals, give way.
// Most Mallow test routes come down Kennel Hill to here. Generated from OpenStreetMap (roads, lanes, signals, building footprints, trees)
// by scratch tooling, then tuned by hand. Lane positions, signal timings and traffic are inferred, not measured.
// Turned so the approach runs straight up the screen. Do not hand-edit the big arrays: regenerate instead.
import { realJunction } from '../engine/realjunction.js';
import scenery from './scenery/mallow.js';
import { HEADING } from '../engine/math.js';

export default realJunction({
  id: 'mallow',
  name: 'Kennel Hill, Mallow',
  brief: [
    'Signal left before the junction.',
    'Give way to traffic on Navigation Road coming from your right.',
    'Turn left into the near lane, then build up speed.',
  ],
  turn: 'left',
  start: {x: -1.5, z: 28.6},
  roads: [
    {pts: [[-91.5, -27.8], [-89.7, -32.3], [-86.6, -36.0], [-82.5, -38.7]], w: 7.0, centre: 'dash'},
    {pts: [[-101.6, -43.7], [-95.4, -41.0], [-89.0, -39.5], [-82.5, -38.7]], w: 7.0, centre: 'dash'},
    {pts: [[-34.6, -15.6], [-48.4, -16.2], [-62.9, -13.9]], w: 7.0, centre: 'dash'},
    {pts: [[-75.6, -40.1], [-70.4, -43.3], [-66.5, -47.1], [-58.4, -59.7], [27.4, -166.1]], w: 7.0, centre: 'dash'},
    {pts: [[10.3, -129.5], [-47.5, -56.5], [-57.8, -41.4], [-60.4, -37.3], [-61.7, -32.0]], w: 7.0, centre: 'dash'},
    {pts: [[-185.6, 64.3], [-171.3, 49.8], [-152.5, 32.0], [-122.9, 7.0], [-106.7, -5.9], [-98.4, -12.5], [-94.1, -17.4], [-91.9, -22.9]], w: 7.0, centre: 'dash'},
    {pts: [[30.5, 171.5], [6.6, 194.6]], w: 6.6, centre: 'dash'},
    {pts: [[-34.6, -15.6], [-26.2, -13.9], [-16.3, -9.1], [0.0, 0.0]], w: 8.6, centre: 'dash'},
    {pts: [[-60.1, -28.0], [-48.0, -21.1], [-34.6, -15.6]], w: 4.4},
    {pts: [[-91.5, -27.8], [-93.9, -33.3], [-96.6, -38.1], [-101.6, -43.7]], w: 4.4},
    {pts: [[-175.0, 65.4], [-171.4, 68.6], [-164.8, 69.6], [-159.6, 69.4], [-154.8, 67.7], [-145.7, 60.1], [-139.1, 53.4], [-123.5, 36.1], [-118.7, 32.4], [-115.1, 31.6], [-111.5, 32.1], [-107.2, 34.2], [-104.3, 37.3], [-102.5, 40.5], [-102.0, 44.7], [-103.0, 48.2], [-107.9, 56.7], [-109.5, 59.7]], w: 6.4, path: false},
    {pts: [[-86.2, 155.3], [-61.0, 120.3], [-53.6, 108.6], [-37.6, 82.4], [-22.1, 53.0], [-9.0, 27.9], [-0.9, 13.9]], w: 6.6, centre: 'dash'},
    {pts: [[0.0, 0.0], [-1.4, 3.3], [-0.9, 13.9], [2.5, 51.8], [4.0, 64.3], [7.8, 95.4], [12.7, 135.2], [17.7, 152.2], [30.5, 171.5], [41.5, 192.5], [42.6, 194.1]], w: 7.4, centre: 'dash'},
    {pts: [[-35.0, 55.0], [-47.9, 83.3], [-58.0, 102.2], [-56.1, 106.9], [-53.6, 108.6]], w: 6.4, path: false},
    {pts: [[52.5, -140.2], [9.4, -82.1], [-20.8, -31.4], [-23.5, -21.3], [-26.2, -13.9]], w: 6.4, path: false},
    {pts: [[35.1, 9.5], [53.1, 14.8], [129.3, 37.4], [180.5, 52.5], [190.6, 58.0]], w: 8.6, centre: 'dash'},
    {pts: [[0.0, 0.0], [7.5, 1.9], [35.1, 9.5]], w: 8.6, centre: 'dash'},
    {pts: [[-116.9, 73.0], [-113.6, 74.9], [-112.2, 75.3], [-109.9, 74.8], [-108.2, 73.2], [-103.2, 65.4], [-101.8, 63.7], [-97.9, 62.1], [-94.6, 60.2], [-93.1, 58.9], [-86.2, 48.8], [-79.9, 42.3], [-66.2, 28.7]], w: 6.4, path: false},
    {pts: [[-163.7, 114.8], [-161.8, 111.1], [-139.8, 86.5], [-135.2, 81.1], [-126.8, 69.9], [-123.3, 64.4], [-121.2, 62.0], [-119.2, 60.4], [-116.6, 59.8], [-109.5, 59.7]], w: 4.4, path: false},
    {pts: [[-62.9, -13.9], [-66.3, -10.7], [-70.5, -8.6], [-75.1, -7.7], [-79.8, -8.3]], w: 7.0, centre: 'dash'},
    {pts: [[-79.8, -8.3], [-83.6, -9.8], [-86.8, -12.2], [-89.4, -15.3], [-91.1, -19.0], [-91.9, -22.9]], w: 7.0, centre: 'dash'},
    {pts: [[-91.9, -22.9], [-91.5, -27.8]], w: 7.0, centre: 'dash'},
    {pts: [[-75.6, -40.1], [-71.4, -39.5], [-67.6, -37.9], [-64.3, -35.3], [-61.7, -32.0]], w: 7.0, centre: 'dash'},
    {pts: [[-82.5, -38.7], [-79.1, -39.8], [-75.6, -40.1]], w: 7.0, centre: 'dash'},
    {pts: [[-61.7, -32.0], [-60.1, -28.0]], w: 7.0, centre: 'dash'},
    {pts: [[-60.1, -28.0], [-59.5, -23.1], [-60.5, -18.2], [-62.9, -13.9]], w: 7.0, centre: 'dash'},
    {pts: [[-129.1, 91.5], [-134.7, 96.6], [-137.5, 99.5], [-140.7, 103.5], [-152.1, 121.9]], w: 6.4, path: false},
    {pts: [[-109.5, 59.7], [-116.9, 73.0], [-124.4, 85.5], [-129.1, 91.5]], w: 6.4, path: false},
    {pts: [[-79.8, -8.3], [-86.1, -7.3], [-92.5, -4.5], [-98.9, -1.1], [-119.0, 14.9], [-146.3, 37.8], [-163.0, 53.5], [-175.0, 65.4]], w: 7.0, centre: 'dash'},
  ],
  aprons: [[[-8.7, 0.1], [-4.5, -7.4], [8.5, -2.2], [6.4, 6.1], [2.5, 7.2], [-4.9, 7.5]]],
  route: [[-1.5, 28.6], [-1.7, 26.1], [-1.9, 23.6], [-2.1, 21.1], [-2.4, 18.6], [-2.6, 16.1], [-2.8, 13.5], [-2.9, 10.8], [-3.0, 8.1], [-3.1, 5.5], [-3.2, 2.8], [-4.1, 0.2], [-6.5, -1.1], [-8.8, -2.4], [-11.0, -3.7], [-13.3, -5.0], [-15.6, -6.2], [-17.8, -7.4], [-20.2, -8.6], [-22.7, -9.8], [-25.0, -10.9], [-27.4, -11.9], [-30.3, -12.5], [-32.9, -13.0]],
  cornerCut: 6,
  finish: {x: -20.7, z: -8.8, h: -2.021},
  control: 'yield',
  lineZ: 4.0,
  laneX: -3.1,
  laneOk: (x) => x < -1.6,
  laneMsg: 'Keep left on Kennel Hill',
  indicator: 'left',
  zones: [{x0: -18.6, x1: 0.2, z0: -8.4, z1: 3.0}],
  gap: 3.5,
  checkMsg: 'No look right and left before pulling out',
  yieldMsg: 'Give way: traffic on Navigation Road goes first',
  traffic: [
    {pts: [[143.2, 43.8], [141.3, 43.2], [139.4, 42.6], [137.4, 42.0], [135.5, 41.5], [133.6, 40.9], [131.6, 40.3], [129.7, 39.8], [127.8, 39.2], [125.8, 38.6], [123.9, 38.1], [122.0, 37.5], [120.1, 36.9], [118.1, 36.3], [116.2, 35.8], [114.3, 35.2], [112.3, 34.6], [110.4, 34.1], [108.5, 33.5], [106.6, 32.9], [104.6, 32.3], [102.7, 31.8], [100.8, 31.2], [98.8, 30.6], [96.9, 30.1], [95.0, 29.5], [93.0, 28.9], [91.1, 28.3], [89.2, 27.8], [87.3, 27.2], [85.3, 26.6], [83.4, 26.1], [81.5, 25.5], [79.5, 24.9], [77.6, 24.3], [75.7, 23.8], [73.8, 23.2], [71.8, 22.6], [69.9, 22.0], [68.0, 21.5], [66.0, 20.9], [64.1, 20.3], [62.2, 19.8], [60.3, 19.2], [58.3, 18.6], [56.4, 18.0], [54.5, 17.5], [52.5, 16.9], [50.5, 16.3], [48.5, 15.7], [46.5, 15.1], [44.5, 14.5], [42.5, 13.9], [40.5, 13.3], [38.5, 12.8], [36.5, 12.2], [34.5, 11.6], [32.6, 11.0], [30.6, 10.5], [28.6, 10.0], [26.6, 9.4], [24.7, 8.9], [22.7, 8.3], [20.7, 7.8], [18.7, 7.2], [16.8, 6.7], [14.8, 6.2], [12.8, 5.6], [10.8, 5.1], [8.9, 4.5], [6.9, 4.0], [4.8, 3.5], [2.7, 2.9], [0.6, 2.4], [-1.5, 1.7], [-3.3, 0.6], [-5.1, -0.4], [-6.9, -1.4], [-8.8, -2.4], [-10.6, -3.4], [-12.4, -4.4], [-14.2, -5.5], [-16.0, -6.5], [-17.8, -7.4], [-19.7, -8.4], [-21.7, -9.3], [-23.7, -10.3], [-26.0, -11.4], [-28.7, -12.2], [-30.8, -12.6], [-32.9, -13.0], [-35.8, -13.5], [-37.9, -13.6], [-40.0, -13.7], [-42.1, -13.7], [-44.3, -13.8], [-46.4, -13.9], [-49.2, -13.9], [-51.7, -13.5], [-53.8, -13.2], [-55.9, -12.8], [-57.9, -12.5], [-60.0, -12.2], [-62.1, -11.9], [-62.6, -11.8]], speed: 6.4, at: [99.5, 51.5, 212.6]},
    {pts: [[-63.2, -16.0], [-61.2, -16.4], [-59.1, -16.7], [-57.0, -17.0], [-55.0, -17.3], [-52.9, -17.7], [-50.8, -18.0], [-48.5, -18.3], [-46.2, -18.2], [-44.1, -18.1], [-41.9, -18.0], [-39.8, -17.9], [-37.7, -17.9], [-35.5, -17.7], [-33.2, -17.5], [-31.0, -17.0], [-28.9, -16.6], [-26.6, -16.2], [-24.4, -15.4], [-22.3, -14.4], [-20.3, -13.4], [-18.3, -12.5], [-16.4, -11.5], [-14.4, -10.5], [-12.6, -9.5], [-10.7, -8.5], [-8.9, -7.4], [-7.1, -6.4], [-5.3, -5.4], [-3.5, -4.4], [-1.7, -3.4], [0.2, -2.3], [2.1, -1.6], [4.3, -1.1], [6.4, -0.6], [8.5, -0.0], [10.5, 0.5], [12.5, 1.1], [14.5, 1.6], [16.4, 2.2], [18.4, 2.7], [20.4, 3.2], [22.3, 3.8], [24.3, 4.3], [26.3, 4.9], [28.3, 5.4], [30.2, 5.9], [32.2, 6.5], [34.2, 7.0], [36.2, 7.6], [38.2, 8.2], [40.2, 8.8], [42.2, 9.4], [44.2, 10.0], [46.2, 10.6], [48.2, 11.2], [50.2, 11.7], [52.3, 12.3], [54.2, 12.9], [56.2, 13.5], [58.1, 14.1], [60.0, 14.6], [62.0, 15.2], [63.9, 15.8], [65.8, 16.4], [67.7, 16.9], [69.7, 17.5], [71.6, 18.1], [73.5, 18.6], [75.5, 19.2], [77.4, 19.8], [79.3, 20.4], [81.2, 20.9], [83.2, 21.5], [85.1, 22.1], [87.0, 22.6], [89.0, 23.2], [90.9, 23.8], [92.8, 24.4], [94.8, 24.9], [96.7, 25.5], [98.6, 26.1], [100.5, 26.6], [102.5, 27.2], [104.4, 27.8], [106.3, 28.4], [108.3, 28.9], [110.2, 29.5], [112.1, 30.1], [114.0, 30.6], [116.0, 31.2], [117.9, 31.8], [119.8, 32.4], [121.8, 32.9], [123.7, 33.5], [125.6, 34.1], [127.5, 34.6], [129.5, 35.2], [131.4, 35.8], [133.3, 36.4], [135.3, 36.9], [137.2, 37.5], [139.1, 38.1], [141.1, 38.6], [143.0, 39.2], [144.4, 39.6]], speed: 6.4, at: [43.5, 134.8]},
  ],
  text: {approach: 'Hold {D} down Kennel Hill to the give way line.', check: 'Press {CHECK}: look right, left, then right again.', wait: 'Give way: wait for traffic from the right.', go: 'All clear. Turn left.'},
  tips: {signal: 'Good: signal early on the way down the hill', line: 'Keep your speed down coming down the hill to the line', hazard: 'Judge the speed of traffic, not just how far away it is', turn: 'Keep left as you turn: do not swing out'},
  ...scenery,
  decorate({ THREE, kit, scene, sc }) {
    kit.line(scene, [-4.8, 3.4], [-1.2, 3.4], { width: 0.18, dash: [0.6, 0.35] });
    kit.line(scene, [-4.8, 3.0], [-1.2, 3.0], { width: 0.18, dash: [0.6, 0.35] });
    kit.sign(scene, -6.2, 4.4, 0, 'yield');
    kit.paint(scene, 'arrowLeft', -3.1, 13.0, Math.PI);
    sc.lampPost(scene, -18.4, -16.6, 0);
    sc.lampPost(scene, -45.1, -10.1, 0);
    sc.lampPost(scene, 12.7, 9.5, 0);
    sc.lampPost(scene, 48.5, 7.3, 0);
    sc.lampPost(scene, 78.0, 28.4, 0);

    // strip where cars park along the south side of Navigation Road
    kit.poly(scene, [[24, 11.0], [35.1, 14.1], [53.1, 19.4], [105, 34.7], [104.3, 37.2], [52.4, 21.9], [34.4, 16.6], [23.3, 13.5]], 0x77736d, 0.008);
    for (const [x, color] of [[27, 0x24272c], [34.5, 0xaeb4bb], [41, 0xb04a3f], [48, 0x24272c], [60, 0x5c6570], [67, 0xe9e8e3], [81, 0xaeb4bb]]) {
      kit.parkedCar(scene, x, x < 35 ? 12.4 + (x - 24) * 0.276 : 15.5 + (x - 35.1) * 0.295, 1.28, { color, seed: x });
    }

    // The railway. Measured from the middle of the bridge: `along` runs north-east up the line, `out` is to its right.
    const RAIL = 5.4; // height of the track bed over the road
    const at = (along, out, y) => [-12.1 + 0.664 * along + 0.748 * out, y, -6.8 - 0.748 * along + 0.664 * out];
    const height = (along) => (along > -14 ? RAIL : Math.max(0.12, RAIL * (1 + (along + 14) / 50))); // down to the station
    const skew = (out) => out * 0.22; // the bridge ends run with the road, not square to the tracks
    const position = [], color = [], tint = new THREE.Color();
    const face = (a, b, c, d, hex) => {
      tint.setHex(hex);
      for (const p of [a, b, c, a, c, d]) { position.push(...p); color.push(tint.r, tint.g, tint.b); }
    };
    // a strip along the line from s0 to s1, from (o0, y0) to (o1, y1), heights measured down from the track bed
    const strip = (s0, s1, o0, y0, o1, y1, hex) => {
      const y = (s, drop) => (drop === null ? 0 : height(s) + drop);
      face(at(s0, o0, y(s0, y0)), at(s0, o1, y(s0, y1)), at(s1, o1, y(s1, y1)), at(s1, o0, y(s1, y0)), hex);
    };
    const finish = (material) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
      position.length = color.length = 0;
    };
    const tracks = (s0, s1) => {
      for (const mid of [-2.5, 1.3]) {
        if (s0 > -70 && s1 < 60) for (let s = s0 + 0.5; s < s1; s += 1.1) strip(s, s + 0.35, mid - 1.3, 0.05, mid + 1.3, 0.05, 0x6f665c);
        for (const side of [-0.8, 0.8]) strip(s0, s1, mid + side - 0.08, 0.14, mid + side + 0.08, 0.14, 0x4d4440);
      }
    };
    // north-east of the road: a grass bank on both sides
    for (const [s0, s1] of [[7.6, 55], [55, 150]]) {
      const a = s0 === 7.6 ? 1 : 0, end = (out, y) => at(s0 + a * skew(out), out, y);
      face(end(-5.5, RAIL), end(4.2, RAIL), at(s1, 4.2, RAIL), at(s1, -5.5, RAIL), 0x8f877c);
      face(a ? end(-8.5, 0) : end(-11, 0), end(-5.5, RAIL), at(s1, -5.5, RAIL), at(s1, -11, 0), 0x6f9a4d);
      face(end(4.2, RAIL), end(9.2, 0), at(s1, 9.2, 0), at(s1, 4.2, RAIL), 0x678f49);
      tracks(s0 + 1, s1);
    }
    // south-west: a bank on the roundabout side and a stone wall on the Kennel Hill side, both lower as the ground climbs to the station
    for (const [s0, s1] of [[-14, -7.6], [-64, -14], [-150, -64]]) {
      const a = s1 === -7.6 ? 1 : 0, end = (out, y) => at(s1 + a * skew(out), out, y), foot = s0 < -64 ? 0 : height(s0);
      face(at(s0, -5.5, height(s0)), at(s0, 4.2, height(s0)), end(4.2, height(s1)), end(-5.5, height(s1)), 0x8f877c);
      if (foot) face(at(s0, -5.5 - foot, 0), at(s0, -5.5, foot), end(-5.5, height(s1)), end(a ? -8.5 : -5.5 - height(s1), 0), 0x6f9a4d);
      if (foot) {
        face(at(s0, 4.4, 0), at(s0, 4.4, foot + 0.5), end(4.4, height(s1) + 0.5), end(4.4, 0), 0x9a968c);
        face(at(s0, 4.1, foot + 0.5), at(s0, 4.6, foot + 0.5), end(4.6, height(s1) + 0.5), end(4.1, height(s1) + 0.5), 0xb8b3a6);
      }
      tracks(s0, s1 - 1);
    }
    // stone ends of the bridge, facing the road, with short walls holding back the bank
    for (const s of [7.6, -7.6]) {
      const p = (out, y) => at(s + skew(out), out, y);
      face(p(-5.5, 0), p(4.2, 0), p(4.2, RAIL), p(-5.5, RAIL), 0x9a968c);
      face(p(-8.5, 0), p(-5.5, 0), p(-5.5, RAIL + 0.3), p(-8.5, 0.4), 0x8f8b81);
      if (s > 0) face(p(4.2, 0), p(9.2, 0), p(9.2, 0.4), p(4.2, RAIL + 0.3), 0x8f8b81);
    }
    finish(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    // the span itself is see-through, so the road, the traffic and the finish box under it can always be read
    const span = (o0, y0, o1, y1, hex) => face(at(-7.6 + skew(o0), o0, y0), at(-7.6 + skew(o1), o1, y1), at(7.6 + skew(o1), o1, y1), at(7.6 + skew(o0), o0, y0), hex);
    span(-5.5, RAIL, 4.2, RAIL, 0x8f877c);
    for (const out of [-5.5, 4.2]) span(out, RAIL - 0.7, out, RAIL + 1, 0x5f6f66);
    tracks(-7.6, 8.6);
    finish(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.4, depthWrite: false }));
  },
});

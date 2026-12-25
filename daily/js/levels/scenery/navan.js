// What stands around this junction: Metges Road turning right onto the Dublin Road (R147), Navan. Signalised.
// Footprints, the river, the field and the roadside hedge come from OpenStreetMap (© OpenStreetMap contributors), the woods, gardens
// and tracks from an aerial photo, all in the level's own metres. Wall colours, house heights and tree kinds are chosen, not recorded.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // corner house between Mill Lane and the Dublin Road: slate roof, pale gable, bay on the garden side
    { pts: [[-39.7,-25.7],[-33,-32.4],[-24.7,-24.1],[-21,-27.8],[-17.6,-24.4],[-28,-14]], h: 3.4, kind: 'house', wall: 0xf5f3ec, roof: 0x474d58, front: [-18,-40], garden: false },
    // house right on Mill Lane, with a pale flat-roofed extension behind and a small annex
    { pts: [[-10.5,-47.7],[-22.1,-60.4],[-18,-64.1],[-10.2,-55.5],[-6.4,-58.9],[-2.6,-54.8]], h: 5.2, kind: 'house', wall: 0xe6dccb, roof: 0x4a4550, front: [-24,-46], garden: false },
    { pts: [[-14.6,-62.2],[-10.6,-65.8],[-6.6,-61.2],[-10.4,-57.6]], h: 2.8, kind: 'garage', shape: 'flat', roof: 0xb9b8a4, front: [-20,-72], garden: false },
    { pts: [[-7,-47.2],[-3.4,-50.6],[0,-47],[-3.2,-43.4]], h: 2.7, kind: 'garage', roof: 0x4a4550, front: [6,-40], garden: false },
    // second house on Mill Lane, behind tall hedges
    { pts: [[-38.7,-44.5],[-44,-39],[-50.8,-45.6],[-53.7,-42.7],[-59.5,-48.3],[-51.3,-56.7]], h: 3.4, kind: 'house', wall: 0xeee5d0, roof: 0x5c5a62, front: [-38,-62], garden: false },
    // long pale-roofed shed in the garden behind
    { pts: [[-78.9,-39.8],[-88,-29.7],[-93.7,-34.8],[-84.6,-44.9]], h: 3.2, kind: 'shed', wall: 0xc9ccd1, roof: 0xa9b6bd, front: [-74,-48] },
    // houses further up Mill Lane
    { pts: [[-84.9,-63.6],[-91.3,-69.9],[-79.4,-82],[-74.7,-77.3],[-76.7,-75.3],[-69.4,-68.1],[-74.8,-62.6],[-80.4,-68.1]], h: 3.4, kind: 'house', roof: 0x5b4a44, front: [-62,-84], garden: false },
    { pts: [[-86.3,-82.8],[-98.3,-70.7],[-104,-76.3],[-98.4,-82.1],[-102,-85.7],[-95.7,-92.1]], h: 3.4, kind: 'house', roof: 0x4f5663, garden: false },
    { pts: [[-90.7,-61.6],[-99.1,-53.3],[-102.6,-56.8],[-94.5,-65.3]], h: 2.8, kind: 'shed', roof: 0xa9b6bd },
    { pts: [[-95.9,-65.5],[-100.4,-60.8],[-104.5,-64.7],[-99.9,-69.4]], h: 2.6, kind: 'garage' },
    { pts: [[-38,-104.3],[-46.1,-96.1],[-50.8,-100.7],[-42.7,-108.9]], h: 5.2, kind: 'house', garden: false },
  ],
  areas: [
    // --- south-west: big meadow, with a worn track round its edge, behind the wood ---
    { pts: [[-150,-12],[-95,12],[-83,16],[-70,27],[-66,41],[-12,62],[5,73],[34,117],[58,153],[-150,153]], kind: 'field' },
    { pts: [[-104,14],[-95,16],[-72,37],[-58,47],[-28,60],[-10,69],[4,82],[24,112],[17,112],[-2,86],[-14,76],[-34,68],[-62,55],[-80,38],[-104,20]], kind: 'crop', color: 0xa08a5e },
    { pts: [[-10,18],[-24,15],[-52,10.5],[-95,-4.5],[-140,-24],[-140,2],[-95,12],[-83,18],[-70,34],[-58,43],[-30,57],[-14,63],[4,74],[24,108],[28,111],[3.5,64],[-10,31]], kind: 'wood', trees: 4.3 },
    // --- south-east: overgrown plot on the corner, wood behind it, then a lane ---
    { pts: [[9,30],[9,19],[16,13.5],[43,12.5],[45,24],[50,38],[30,42],[16,40]], kind: 'grass', color: 0x86a654 },
    { pts: [[11.5,30],[22,29],[30,34],[45,36],[52,47],[56,60],[48,72],[40,84],[46,106],[22,58]], kind: 'wood', trees: 4.3 },
    { pts: [[50,14],[90,13.5],[92,30],[96,48],[74,60],[60,50],[53,32]], kind: 'wood', trees: 5.4 },
    { pts: [[62,58],[76,60],[96,50],[112,54],[130,60],[130,88],[100,80],[80,67]], kind: 'wood', trees: 7 },
    { pts: [[46,74],[60,73],[72,79],[68,92],[52,100],[42,86]], kind: 'field', color: 0xb5a36c },
    { pts: [[94,52],[104,50],[120,58],[120,78],[98,68]], kind: 'field', color: 0xb5a36c },
    { pts: [[72,80],[84,74],[104,84],[104,112],[50,112],[54,101],[69,93]], kind: 'wood', trees: 7 },
    { pts: [[42.5,11],[47,11],[47.6,22],[53,34],[58,46],[65,54],[78,62],[102,79],[100,83],[76,67],[61,59],[53.5,49],[49.5,36],[44,25]], kind: 'path', color: 0x9a8c82 },
    // --- north-east: thick wood from Mill Lane to the river ---
    { pts: [[4,-37],[4.5,-22],[8,-10.5],[56,-8],[60,-20],[62.5,-23],[46.5,-41],[31.5,-58.5],[25,-70.6],[22,-82],[21.5,-91],[15.5,-112],[-30,-112],[-40,-80],[-28,-68],[-14,-68],[1,-61],[11,-52],[11,-40]], kind: 'wood', trees: 4.4 },
    { pts: [[57,-6.5],[79,-5.5],[66,-20],[60,-20]], kind: 'scrub', trees: 3.6 },
    // the Boyne and the meadow on its far bank
    { pts: [[27.7,-150.4],[42.7,-120.5],[48.9,-104],[48.2,-84.3],[63.5,-63.9],[91.9,-34.5],[108.3,-18.3],[112.8,-3.9],[190,-6],[190,-160]], kind: 'field' },
    { pts: [[183.5,90.8],[138.4,55.3],[116.1,38.6],[96.9,18.7],[82.5,-6.7],[68.7,-20],[49,-40.8],[34.2,-58.5],[27.4,-70.6],[24.5,-82],[24,-91.3],[17.8,-112.4],[9.1,-129.5],[-9.1,-149.4],[18.9,-155.6],[27.7,-150.4],[37.9,-138],[42.7,-120.5],[47.3,-106.3],[48.9,-104],[47.6,-92.4],[48.2,-84.3],[55.4,-72.7],[63.5,-63.9],[77,-48.3],[91.9,-34.5],[102.8,-24.6],[108.3,-18.3],[112.8,-3.9],[125,12.5],[140.8,22],[166.1,39.4],[205.1,57.4]], kind: 'water' },
    { pts: [[126,12],[180,10],[180,42],[160,33],[140,21]], kind: 'wood', trees: 7 },
    // --- north-west: gardens between Mill Lane and the Dublin Road ---
    { pts: [[-13,-24.5],[-31.5,-46],[-36,-40],[-47,-31],[-60,-21.5],[-38,-16.5],[-20,-14.5]], kind: 'lawn' },
    { pts: [[-32,-46],[-34.5,-39],[-32,-33.5],[-39.5,-26],[-44,-27],[-48,-32]], kind: 'paved', color: 0x9b9490 },
    { pts: [[-27.5,-32],[-23,-33.5],[-20,-29],[-24.5,-25]], kind: 'paved', color: 0xb59a86 },
    { pts: [[-33,-49],[-39,-57],[-60,-74],[-66,-62],[-61,-44],[-48,-33.5]], kind: 'lawn' },
    { pts: [[-38,-44],[-46,-56],[-57,-64],[-62,-72],[-65,-66],[-60,-54],[-52,-42],[-47,-36]], kind: 'paved', color: 0x9a847a },
    { pts: [[-62,-23],[-90,-30],[-80,-47],[-72,-53],[-61,-42],[-50,-32]], kind: 'lawn' },
    { pts: [[-70,-60],[-66,-75],[-80,-88],[-106,-96],[-106,-52],[-84,-54]], kind: 'paved', color: 0x9a847a },
    // yard and grass beside the house on Mill Lane, and the drive going north off the lane
    { pts: [[-2,-52],[8,-52],[10,-42],[1,-39],[-3,-43]], kind: 'gravel', color: 0xa8958a },
    { pts: [[-25,-66],[-12,-51],[-6,-46.5],[-13,-42],[-32,-64]], kind: 'gravel' },
    { pts: [[-48,-76],[-44,-78],[-50,-93],[-52,-112],[-56,-112],[-54,-93]], kind: 'path', color: 0x9a8c82 },
  ],
  lines: [
    // roadside hedge in front of the south-west wood
    { pts: [[4.6,64],[-9.4,31],[-9.4,18.6],[-24,14.2],[-52,9.6],[-95,-5.6],[-130,-18]], kind: 'hedge', h: 1.1 },
    // tall clipped hedge round the corner house, and its neighbours' hedges
    { pts: [[-34,-49.5],[-13,-25],[-15,-19.5],[-20.5,-14.8],[-28,-13],[-38,-15.8],[-60,-21],[-90,-30.5]], kind: 'hedge', h: 1.7, color: 0x5f8f45 },
    { pts: [[-34,-49.5],[-48,-33.5],[-61,-44],[-70,-54]], kind: 'hedge', h: 1.9, color: 0x5f8f45 },
    { pts: [[-37,-54],[-42,-59.5]], kind: 'hedge', h: 1.7 },
    { pts: [[-62,-60],[-60,-74]], kind: 'hedge', h: 1.5 },
    { pts: [[-73,-60],[-60,-76]], kind: 'hedge', h: 1.5, color: 0x5f8f45 },
    { pts: [[-94,-66],[-76,-90]], kind: 'hedge', h: 1.3 },
    // broken lines of old hedging in the overgrown corner plot
    { pts: [[14.5,22],[17,16.5],[22,15],[27,17]], kind: 'hedge', h: 1 },
    { pts: [[32,21],[38,21],[39.5,27]], kind: 'hedge', h: 0.9 },
    { pts: [[40,36],[47,36.5]], kind: 'hedge', h: 1 },
    { pts: [[50.5,13.6],[72,12.8]], kind: 'hedge', h: 1.1 },
    // parapets where the Dublin Road crosses the Boyne
    { pts: [[74,-3.4],[130,-1.6]], kind: 'stone', h: 1.1 },
    { pts: [[74,12.1],[130,13]], kind: 'stone', h: 1.1 },
    // undergrowth along the edges of the woods
    { pts: [[-11.5,19.5],[-11.5,31],[2,64]], kind: 'trees', tree: 'bush', gap: 2.6, size: 1.3 },
    { pts: [[-12,19],[-24,16.5],[-52,12]], kind: 'trees', tree: 'bush', gap: 3, size: 1.3 },
    { pts: [[12.5,17],[11,24],[13,34],[23,58]], kind: 'trees', tree: 'bush', gap: 2.4, size: 1.3 },
    { pts: [[6.5,-24],[9.5,-11.5],[56,-9]], kind: 'trees', tree: 'bush', gap: 2.8, size: 1.4 },
    // trees on the river bank
    { pts: [[75,-9],[62,-22.5],[44,-42],[29.5,-60],[20.5,-82]], kind: 'trees', gap: 6.5, size: 1.2 },
  ],
  trees: [
    // corner plot: small trees and bushes
    [16.5,20,'round',0.9], [20.5,25,'bush',1.4], [25,21,'round',0.8], [29,25.5,'round',0.95], [32,16.5,'bush',1.6], [35.5,25,'bush',1.5],
    [36.5,17,'round',0.8], [41,18,'round',0.9], [41.5,25,'bush',1.5], [23,17.5,'bush',1.3], [30,20,'bush',1.2], [43.5,31,'round',1], [18,28,'round',1.1], [36,31,'round',1], [19,19.5,'bush',1.5], [24,28,'bush',1.7], [27,22.5,'bush',1.3], [33,28,'bush',1.6], [38,34,'bush',1.5], [44,17,'bush',1.4], [26,32,'round',1.1], [16.5,24.5,'bush',1.7],
    // two dark round trees beyond the mouth of the lane
    [49.8,19,'round',1.1], [55,16.5,'round',1.2],
    // low growth along the front of the river wood
    [9,-9.6,'bush',1.2], [15,-8.4,'bush',1.4], [22,-8.6,'bush',1.1], [30,-7.8,'bush',1.5], [38,-7.8,'bush',1.2], [46,-7.4,'bush',1.5], [53,-7,'bush',1.2],
    // verge in front of the corner house
    [-25,-10.8,'bush',1.6], [-47,-15,'bush',1.7], [-15,-10,'bush',1],
    // gardens on Mill Lane
    [-23.5,-31.5,'bush',1.1], [-47,-65,'round',1.6], [-51,-68,'round',1.4], [-42,-54.5,'round',1.3], [-45,-58,'round',1.2], [-54,-35,'round',1], [-51,-27,'bush',1.8], [-47,-24,'bush',1.6], [-54,-25,'bush',1.7],
    [-70,-31,'bush',1.7], [-76,-28,'bush',1.4], [-66,-50,'round',1.1], [-96,-28,'round',1.4], [-9,-43,'bush',1.3],
    // meadow side of Mill Lane
    [-60,-98,'round',1.2], [-66,-104,'round',1.3], [-42,-86,'tall',1.2],
  ],
  cars: [
    { x: -36.5, z: -37.2, h: 0.6, model: 'hatchback', color: 0xf0f0ee },
  ],
};

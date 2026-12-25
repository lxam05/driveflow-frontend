// What stands around this junction: Airton Road (L3001) turning left onto Belgard Road (R113), Tallaght. Signalised.
// Footprints, land use and trees come from OpenStreetMap (© OpenStreetMap contributors) and an aerial photo, in the level's own metres.
// Monarch Avenue really bends left behind the lights. The game keeps it straight, so things there are placed from its edges.
// Kinds and options are described at the top of engine/surroundings.js.
const BRICK = 0xa5614a, SEDUM = 0x8c8a4c, SEDUM_RED = 0x8f6a4a;   // the apartments: brick, with planted roofs
const WORKS = 0xb4bab6, WORKS_ROOF = 0x9aa39c;                     // the factory on the far side of Belgard Road

export default {
  buildings: [
    // left of Airton Road: apartment blocks round a garden
    { pts: [[-70.5,19],[-32.5,19],[-32.5,38],[-70.5,38]], h: 22, kind: 'flats', wall: BRICK, roof: SEDUM, front: [-50,0] }, // along Belgard Road
    { pts: [[-125.5,19],[-70.5,19],[-70.5,38],[-106,38],[-106,45],[-125.5,45]], h: 19.3, kind: 'flats', wall: BRICK, roof: 0x7f9a5a, front: [-95,0] }, // with the roof garden
    { pts: [[-41,38],[-33.5,38],[-33.5,42],[-41,42]], h: 19.3, kind: 'flats', wall: 0x8a4a38, roof: 0x6b6f77 }, // link between the blocks
    { pts: [[-49.5,42],[-11.5,42],[-11.5,62],[-49.5,62]], h: 22, kind: 'flats', wall: BRICK, roof: SEDUM_RED, front: [0,52] }, // end wall on Airton Road
    { pts: [[-33,73],[-12.5,73],[-12.5,105],[-33,105]], h: 22, kind: 'flats', wall: BRICK, roof: SEDUM_RED, front: [0,89] },
    { pts: [[-99,83],[-33,83],[-33,105],[-99,105]], h: 19.3, kind: 'flats', wall: BRICK, roof: 0x9a968c, front: [-66,60] }, // solar panels on the roof
    { pts: [[-101,55],[-82,55],[-82,78],[-101,78]], h: 19.3, kind: 'flats', wall: BRICK, roof: SEDUM, front: [-60,66] },
    { pts: [[-75.5,49],[-70,49],[-70,54.5],[-75.5,54.5]], h: 3, kind: 'garage', wall: 0xd9d6cf, roof: 0x6b6f77, shape: 'flat' }, // small hut in the garden
    { pts: [[-131.9,75.3],[-119.9,75.3],[-119.9,102.4],[-131.9,102.4]], h: 5, kind: 'shed' }, // electricity switch room

    // right of Airton Road: green-roofed unit, then the data centre
    { pts: [[17.2,42],[38.6,42],[38.6,53.4],[17.2,53.4]], h: 5.6, kind: 'shed', wall: 0x8fb7a3, roof: 0x9dbd95, sign: 0x5c7f70, shape: 'flat', front: [28,70] },
    { pts: [[20,33.5],[38.6,33.5],[38.6,42],[20,42]], h: 7, kind: 'office', wall: 0x8fb7a3, roof: 0x9dbd95, front: [28,0] },
    { pts: [[30,81],[38.6,81],[38.6,86.7],[30,86.7]], h: 3.2, kind: 'office', wall: 0x565b62, roof: 0x3a3d42 }, // gatehouse
    { pts: [[76.8,32.6],[140,32.3],[140,69],[76.8,69]], h: 12, kind: 'shed', wall: 0xe8eaeb, roof: 0xd0ccc0, sign: 0x3f5a6b, shape: 'flat', front: [50,50] }, // data centre
    { pts: [[79.7,69],[140,69],[140,90.6],[79.7,90.9]], h: 8, kind: 'shed', wall: 0x7f858a, roof: 0xc4beb0, shape: 'flat', front: [50,80] },

    // across Belgard Road, right: the retail park
    { pts: [[14.6,-32.6],[35.2,-32.6],[35.2,-24.6],[14.6,-24.6]], h: 4.8, kind: 'shop', wall: 0xe8e2d4, roof: 0xf0ede4, sign: 0x7a3b2a, shape: 'flat', front: [25,0] }, // Burger King
    { pts: [[14.6,-40],[34.2,-40],[34.2,-32.6],[14.6,-32.6]], h: 4, kind: 'garage', wall: 0xcfc8ba, roof: 0x565b60, shape: 'flat', front: [25,-60] }, // its kitchen
    { pts: [[10.4,-120],[46.7,-120],[46.7,-71],[10.4,-71]], h: 9, kind: 'shed', wall: 0xf0eee8, roof: 0xe2ddcf, sign: 0x5c6066, front: [80,-95] }, // retail warehouse
    { pts: [[10.4,-67.4],[18.5,-67.4],[18.5,-63],[10.4,-63]], h: 2.8, kind: 'garage', wall: 0xc9ccc8, roof: 0xb4b8b0, shape: 'flat', front: [14,-50] },
    { pts: [[102.2,-58.4],[115.4,-58.2],[114.8,-21.4],[101.6,-21.6]], h: 6, kind: 'shop', wall: 0xe4e2da, roof: 0xe2ddcf, sign: 0x2d4a6b, shape: 'flat', front: [80,-40] }, // Modern Tyres

    // across Belgard Road, left: offices and the factory, whose roof is a row of long ridges
    { pts: [[-125.8,-42.8],[-76.6,-42.8],[-76.6,-30],[-125.8,-30]], h: 6.6, kind: 'office', wall: 0xc4c6bc, roof: 0xa9b3a8, shape: 'gable', front: [-100,0] },
    { pts: [[-108.4,-49.8],[-84.6,-49.8],[-84.6,-43],[-108.4,-43]], h: 3.6, kind: 'office', wall: 0xb98a72, roof: 0x8f8a84 },
    { pts: [[-65.9,-119],[-56,-119],[-56,-58.2],[-65.9,-58.2]], h: 8, kind: 'shed', wall: WORKS, roof: WORKS_ROOF, front: [-20,-85] }, // loading doors on this side
    { pts: [[-76.4,-119],[-66.5,-119],[-66.5,-58.1],[-76.4,-58.1]], h: 8, kind: 'shed', wall: WORKS, roof: 0xa8b0a8, front: [-71,0] },
    { pts: [[-86.9,-119],[-77,-119],[-77,-58],[-86.9,-58]], h: 8, kind: 'shed', wall: WORKS, roof: WORKS_ROOF, front: [-82,0] },
    { pts: [[-97.4,-119],[-87.5,-119],[-87.5,-57.8],[-97.4,-57.8]], h: 8, kind: 'shed', wall: WORKS, roof: 0xa8b0a8, front: [-92,0] },
    { pts: [[-107.9,-119],[-98,-119],[-98,-57.6],[-107.9,-57.6]], h: 8, kind: 'shed', wall: WORKS, roof: WORKS_ROOF, front: [-103,0] },
    { pts: [[-118.4,-119],[-108.5,-119],[-108.5,-57.4],[-118.4,-57.4]], h: 8, kind: 'shed', wall: WORKS, roof: 0xa8b0a8, front: [-113,0] },
  ],
  areas: [
    // the footpath where Airton Road narrows
    { pts: [[-9.4,32],[-6.4,32],[-3.6,48],[-6.6,48]], kind: 'path' },
    { pts: [[4.8,32],[7.8,32],[6.6,48],[3.6,48]], kind: 'path' },
    // round the apartments
    { pts: [[-126,10.5],[-14.4,10.5],[-14.4,14.6],[-126,14.6]], kind: 'lawn' }, // verge with the big trees
    { pts: [[-32.5,19],[-16.5,19],[-14.4,15.5],[-9.4,15.5],[-9.4,32],[-6.6,48],[-6.6,105],[-32.5,105]], kind: 'path', color: 0xc9c1b0 }, // paving
    { pts: [[-126,14.6],[-33,14.6],[-33,19],[-126,19]], kind: 'paved', color: 0xb5ada0 }, // path in front of the ground floor
    { pts: [[-31,10.5],[-14.4,10.5],[-14.4,15.5],[-16.5,19.5],[-23,20.5],[-31,17]], kind: 'scrub', color: 0x5f8a45, trees: 40 }, // corner bed
    { pts: [[-32.5,27],[-16.5,23],[-15.2,26],[-32.5,31]], kind: 'path', color: 0xa9a294 }, // darker band in the paving
    { pts: [[-32.5,36],[-9.6,36],[-9.0,38.5],[-32.5,38.5]], kind: 'path', color: 0xa9a294 },
    { pts: [[-13.4,23],[-10.8,21.5],[-10.6,35],[-15.6,35]], kind: 'scrub', color: 0x8a7350, trees: 40 }, // planted triangle
    { pts: [[-106,38],[-41,38],[-41,42],[-49.5,42],[-49.5,62],[-33,62],[-33,83],[-106,83]], kind: 'path', color: 0xb9b3a6 }, // garden paths
    { pts: [[-76,57],[-62,56],[-50,74],[-55,79],[-73,79],[-79,75]], kind: 'lawn' },
    { pts: [[-70,40],[-56,40],[-52,48],[-56,53],[-63,45]], kind: 'lawn' },
    { pts: [[-104,46],[-79,46],[-79,52],[-104,52]], kind: 'lawn' },
    { pts: [[-66,43],[-62,43],[-60,48],[-62,51],[-65,48]], kind: 'gravel', color: 0xd9b25a }, // play area
    { pts: [[-77,57],[-64,55],[-64,57],[-74,60],[-72,66],[-76,73],[-78,72],[-75,66]], kind: 'gravel', color: 0xd9b25a },
    // inside the railings of the green-roofed unit
    { pts: [[13.4,13],[42.4,13],[42.4,23.5],[36,33],[34,23],[18,21.5],[13.4,21.5]], kind: 'scrub', color: 0x8b8a4a, trees: 3.6 },
    { pts: [[13.4,21.5],[18,21.5],[34,23],[36,33.5],[13.4,33.5]], kind: 'gravel' },
    { pts: [[13.4,33.5],[33,33.5],[33,77.8],[13.4,77.8]], kind: 'paved', color: 0x76736f },
    { pts: [[33.2,53.4],[42.4,53.4],[42.4,77.8],[33.2,77.8]], kind: 'grass' },
    // data centre: tree belt, car park, paving and its way in from Airton Road
    { pts: [[43,13],[126,13],[126,21.4],[43,21.4]], kind: 'wood', trees: 4.4 },
    { pts: [[45.2,23.4],[70.5,23.4],[70.5,30],[60,33],[60,66],[45.2,66]], kind: 'paved', color: 0x5c5b5c },
    { pts: [[60,33],[70.5,29],[76.8,29],[79.7,69],[79.7,100],[71,100],[45.2,78],[45.2,66],[60,66]], kind: 'path' },
    { pts: [[59.5,37.5],[64.4,37.5],[64.4,66],[59.5,66]], kind: 'paved', color: 0x5c5b5c },
    { pts: [[66,35.3],[70.9,35.3],[70.9,50],[68,57],[66,57]], kind: 'scrub', trees: 2.6 },
    { pts: [[60,71],[70.6,71],[70.6,80.5],[60,80.5]], kind: 'scrub', color: 0x8b8050, trees: 2.8 },
    { pts: [[6.6,87.5],[20,87.5],[45,88],[45,81],[59,81],[59,104],[6.6,104]], kind: 'paved', color: 0x6c6a6a },
    { pts: [[13.4,78.4],[42.5,78.4],[42.5,87.6],[13.4,87.6]], kind: 'path' },
    { pts: [[14.6,80.8],[28,80.8],[28,87.6],[14.6,87.6]], kind: 'paved', color: 0x6c6a6a },
    // the retail park
    { pts: [[9.4,-68],[50,-68],[50,-120],[101,-120],[101,-22.5],[88,-22.5],[88,-19.5],[82.5,-19.5],[82.5,-22.5],[9.4,-23]], kind: 'paved' },
    { pts: [[9.4,-19.5],[49,-19.5],[49,-23.4],[9.4,-23.4]], kind: 'scrub', trees: 2.2 }, // planting in front of Burger King
    { pts: [[9.4,-23.4],[14,-23.4],[14,-40],[9.4,-40]], kind: 'grass' },
    { pts: [[60,-19.5],[81,-19.5],[81,-27],[60,-27]], kind: 'scrub', color: 0x5f8a45, trees: 2.6 },
    { pts: [[60.4,-68],[64.6,-68],[64.6,-54],[60.4,-54]], kind: 'scrub', color: 0x5f8a45, trees: 2.4 },
    { pts: [[49,-81],[54,-81],[54,-65],[49,-65]], kind: 'grass' },
    { pts: [[19,-70.8],[45.5,-70.8],[45.5,-66.4],[19,-66.4]], kind: 'wood', trees: 3.4 }, // trees against the warehouse
    // the factory grounds
    { pts: [[-8,-19.5],[-128,-19.5],[-128,-27.8],[-8,-27.8]], kind: 'wood', color: 0x5f8a45, trees: 60 }, // under the tree belt
    { pts: [[-128,-27.8],[-32,-27.8],[-32,-68],[-55,-68],[-55,-58],[-128,-58]], kind: 'paved', color: 0x7c7a78 },
    { pts: [[-32,-27.8],[-8,-27.8],[-8,-120],[-56,-120],[-56,-68],[-32,-68]], kind: 'gravel', color: 0xbdb4a4 }, // concrete lorry yard
    { pts: [[-84,-50],[-61.5,-50],[-61.5,-55],[-84,-55]], kind: 'lawn' },
    { pts: [[-76,-50],[-76,-31],[-65,-31],[-62,-41],[-65,-50]], kind: 'grass' },
  ],
  lines: [
    // beds and hedges by the apartments
    { pts: [[-70,16.8],[-34,16.8]], kind: 'hedge', h: 0.9 },
    { pts: [[-124,16.8],[-76,16.8]], kind: 'hedge', h: 0.9 },
    { pts: [[-9.8,63.5],[-9.8,71.5]], kind: 'hedge', h: 0.9 },
    { pts: [[-10.2,43.5],[-9.4,61]], kind: 'hedge', h: 0.8 },
    { pts: [[-9.6,75],[-9.6,103]], kind: 'hedge', h: 0.8 },
    // railings round the green-roofed unit and along Belgard Road
    { pts: [[13,78],[13,15.4],[14.4,13.2],[16.9,12.6],[126,12.4]], kind: 'palisade', h: 2, color: 0x23262b },
    { pts: [[13,78],[42.8,77.8],[42.8,12.8]], kind: 'palisade', h: 2, color: 0x23262b },
    { pts: [[44.9,75.9],[44.9,22.4],[126,22.2]], kind: 'palisade', h: 2, color: 0x23262b },
    { pts: [[59.4,81],[71,81],[71,101]], kind: 'palisade', h: 2, color: 0x23262b },
    // the data centre car park
    { pts: [[48.8,23.7],[48.8,66]], kind: 'cars', gap: 2.52, fill: 0.85 },
    { pts: [[62,37.7],[62,57.6]], kind: 'cars', gap: 2.52, fill: 0.4 },
    { pts: [[15.2,83.4],[27.4,83.4]], kind: 'cars', gap: 2.6, fill: 0.5 },
    // Burger King: hedge, and cars nose in and along the drive-through
    { pts: [[44.4,-54],[44.4,-26]], kind: 'hedge', h: 1.2 },
    { pts: [[10,-54],[40,-54.4]], kind: 'hedge', h: 0.8 },
    { pts: [[9.9,-24],[9.9,-53]], kind: 'railing', h: 1 },
    { pts: [[10.5,-51],[37,-51]], kind: 'cars', gap: 2.6, fill: 0.85 },
    { pts: [[16,-43.6],[34,-43.6]], kind: 'cars', gap: 6, turn: 0, fill: 0.9 },
    // the retail park's rows
    { pts: [[52.8,-51],[52.8,-36]], kind: 'cars', fill: 0.7 },
    { pts: [[67.2,-66],[67.2,-38]], kind: 'cars', fill: 0.75 },
    { pts: [[62.4,-52],[62.4,-38]], kind: 'cars', fill: 0.8 },
    { pts: [[78.4,-66],[78.4,-38]], kind: 'cars', fill: 0.6 },
    { pts: [[90,-68],[90,-50]], kind: 'cars', fill: 0.7 },
    { pts: [[62,-30.4],[80,-30.4]], kind: 'cars', fill: 0.6 },
    { pts: [[53,-108],[53,-83]], kind: 'cars', fill: 0.7 },
    { pts: [[63.4,-108],[63.4,-76]], kind: 'cars', fill: 0.7 },
    { pts: [[69,-108],[69,-76]], kind: 'cars', fill: 0.7 },
    { pts: [[80,-108],[80,-70]], kind: 'cars', fill: 0.4 },
    { pts: [[95.6,-108],[95.6,-70]], kind: 'cars', fill: 0.7 },
    // the factory: fence, tree belt, staff cars
    { pts: [[-128,-20],[-13,-20],[-8.4,-24.5],[-8.4,-119]], kind: 'palisade', h: 1.8 },
    { pts: [[-126,-24.6],[-15,-24.6]], kind: 'trees', gap: 6.4, size: 1.45 },
    { pts: [[-123,-22.4],[-22,-22.4]], kind: 'trees', gap: 13, size: 1.1 },
    { pts: [[-126,-27.6],[-34,-27.6]], kind: 'hedgerow', h: 1.5, gap: 30 },
    { pts: [[-46.4,-48],[-46.4,-30]], kind: 'cars', fill: 0.45 },
    { pts: [[-52,-48],[-52,-30]], kind: 'cars', fill: 0.25 },
    { pts: [[-36.6,-48],[-36.6,-30]], kind: 'cars', fill: 0.4 },
    { pts: [[-78,-51],[-63,-51]], kind: 'hedge', h: 1.1, color: 0xb9b43a }, // golden shrubs
  ],
  trees: [
    // big trees on the verge outside the apartments
    [-95.5,13,'round',1.9], [-68.5,13,'round',1.8], [-60,13.2,'round',1.8], [-40.5,13.2,'round',1.8], [-120,13,'round',1.4],
    [-27,16.6,'round',1.5], [-21.5,17.6,'round',1.2],
    // low planting in the triangle
    [-12,24,'bush',0.9], [-11.8,26.4,'bush',0.8], [-13,28,'bush',1], [-11.8,29.8,'bush',0.9], [-13.6,31.2,'bush',1.1], [-12,33.2,'bush',0.9], [-14.3,33.6,'bush',1],
    // central reserve
    [-73.5,-3,'round',1.1], [-84.5,-3,'round',1.2], [88,-3,'round',1],
    // garden behind the apartments
    [-58,60,'ornamental',1.2], [-70,72,'round',1], [-57,75,'ornamental',1.1], [-90,49,'round',0.9], [-54,45,'ornamental',1], [-22,67.5,'round',1.1],
    // verge on the right of Airton Road
    [10.4,50.5,'round',1.5], [10.2,71.5,'round',1.5],
    // by Burger King and in the retail park
    [12,-38,'round',1], [12,-27,'bush',1.6], [44.8,-36,'ornamental',1], [51,-57,'round',0.8], [51.5,-30,'round',0.8], [97,-24.5,'round',1.1], [119,-21.5,'round',1.6],
    // factory grounds
    [-69,-41,'round',2.3], [-51,-52,'round',1.4], [-45,-52,'round',1.2], [-34.6,-52,'round',1.4], [-29,-53,'round',1.1], [-46,-63,'round',1.9], [-120,-52,'round',1.6],
  ],
  cars: [
    { x: 29, z: 62, h: 1.57, color: 0xe9e8e3 },
    { x: 39.6, z: -38.5, h: 3.14, color: 0xa33a30 },
    { x: 84, z: -48, h: 0, model: 'van', color: 0xe9e8e3 },
    { x: 24, z: -59, h: 1.57 },
  ],
};

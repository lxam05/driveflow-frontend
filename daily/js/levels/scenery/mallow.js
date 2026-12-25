// What stands around this junction: Kennel Hill turning left onto Navigation Road (N72), Mallow. No signals, give way.
// The railway beside Mallow Station runs corner to corner across the map and crosses Navigation Road on a bridge just after the turn.
// The bridge, the bank and the tracks are drawn in decorate() in ../mallow.js; everything else is here.
// Footprints come from OpenStreetMap (© OpenStreetMap contributors), checked against an aerial photo, in the level's own metres.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // The Dutch Tulip, bar and guest house: low front, slated middle, long flat-roofed back
    { pts: [[-30.5,-29.7],[-40.1,-33.5],[-38,-39.5],[-27.6,-35.6]], h: 3.6, kind: 'shop', shape: 'flat', wall: 0xf1ece0, sign: 0x2f5d4a, front: [-30,-16] },
    { pts: [[-38,-39.5],[-35.4,-46.8],[-27.4,-59.1],[-16.6,-52.8],[-23.1,-43],[-27.6,-35.6]], h: 5.8, kind: 'house', wall: 0xf1ece0, roof: 0x474d58, garden: false, front: [-20,-40] },
    { pts: [[-27.4,-59.1],[-14.3,-79],[-4.5,-72.2],[-16.6,-52.8]], h: 3.8, kind: 'flats', wall: 0xe6dccb, roof: 0x9b978f, front: [0,-60] },
    { pts: [[21.5,-86.5],[27,-82.5],[37,-96],[31.5,-100]], h: 3.6, kind: 'shed' }, // shed at the end of the car park
    { pts: [[-96.1,-143.8],[-64.1,-197.3],[-31.7,-178],[-63.6,-124.4]], h: 6, kind: 'shed' }, // Co-op Superstores
    // Navigation Road, going east
    { pts: [[63.1,-26.6],[46.8,-8.6],[34.5,-19.6],[40.7,-26.5],[47.1,-20.7],[57.2,-32]], h: 3.1, kind: 'bungalow', shape: 'hip', roof: 0x6b564b, garden: false, front: [38,0] },
    { pts: [[44.9,-29],[50.3,-34.8],[46.2,-38.6],[40.8,-32.8]], h: 2.4, kind: 'garage', roof: 0x6b564b },
    { pts: [[74.1,-11.2],[67.4,-3.4],[58.1,-11.4],[64.2,-24.3],[68.9,-20.4]], h: 5.4, kind: 'house', shape: 'hip', roof: 0x7a6d60, garden: false, front: [58,10] },
    { pts: [[102.4,1.8],[98.4,12.2],[83.6,6.4],[87.6,-4]], h: 5.2, kind: 'house', roof: 0x6b564b, garden: false },
    { pts: [[136.8,13.6],[132.8,24],[118,18.1],[122,7.8]], h: 5.4, kind: 'house' },
    // Kennel Hill
    { pts: [[-6.8,59.6],[-4.7,76.2],[-6.9,76.5],[-6,83.5],[-16.2,84.8],[-17.1,78.2],[-19,78.5],[-20.5,66.9],[-17.9,66.6],[-18.6,61.1]], h: 5.4, kind: 'house', shape: 'hip', wall: 0xeee5d0, roof: 0x4f5663, garden: false, front: [-12,40] }, // Annabella Lodge
    { pts: [[42.1,91.3],[23.6,84.4],[27.9,77.3],[43.9,83.4]], h: 3.1, kind: 'bungalow', roof: 0x474d58, garden: false },
    // railway yard between Kennel Hill and the tracks
    { pts: [[-24.9,22.6],[-19.9,25.6],[-21.9,29],[-26.9,26]], h: 2.6, kind: 'garage', shape: 'flat', wall: 0xb9b6ae, roof: 0xb5b0a4 },
    { pts: [[-32.5,45],[-28.8,47],[-31.5,52],[-35.2,50]], h: 2.8, kind: 'garage', shape: 'flat', wall: 0xc9ccd1, roof: 0xb9b6ae },
    // Mallow Station
    { pts: [[-81.8,57.2],[-77.3,60.2],[-94.4,84.7],[-98.9,81.6]], h: 4, kind: 'school', shape: 'gable', wall: 0xa9644e, roof: 0x4f5663 },
    { pts: [[-109.8,79],[-99.5,86],[-116.2,111],[-126.5,104]], h: 4.8, kind: 'school', shape: 'gable', wall: 0xa9644e, roof: 0x4f5663 },
    // West End
    { pts: [[-113.4,-25.1],[-117.4,-19.6],[-127.8,-27.3],[-123.8,-32.8]], h: 5.4, kind: 'house' },
    { pts: [[-140.3,-48.1],[-134.5,-43.9],[-139.3,-37.4],[-145.1,-41.6]], h: 5.4, kind: 'house', shape: 'hip' },
    { pts: [[-134.5,-43.9],[-128.7,-39.7],[-133.5,-33.2],[-139.3,-37.4]], h: 5.4, kind: 'house', shape: 'hip' },
    { pts: [[-107.9,-75.4],[-104.8,-84.6],[-121.2,-93.3],[-125.3,-86.8],[-112.2,-74.1]], h: 5.4, kind: 'house' },
  ],
  areas: [
    { pts: [[-57,34],[-72,53],[-93,80],[-120,115],[-150,155],[-112,160],[-75,112],[-52,78],[-42,52],[-38,40]], kind: 'gravel', color: 0x968e83 }, // tracks and sidings by the station
    { pts: [[-38,38],[-27,38],[-26.8,45],[-53,98],[-64,104],[-52,76],[-42,52]], kind: 'paved' }, // railway yard
    { pts: [[-44,-27],[-40.5,-33.5],[-35.5,-47],[-26.5,-60.5],[-14.5,-79.5],[-5,-92],[4,-98],[29.7,-122.8],[33.8,-132.1],[45.9,-142.9],[58.6,-132.5],[37,-103],[17.1,-77.5],[-13.1,-26.8],[-18,-19],[-30,-18]], kind: 'paved' }, // Dutch Tulip car park
    { pts: [[-41,-27.5],[-52,-32],[-54,-39],[-50,-49],[-13,-95],[-6,-91],[-15.5,-79.5],[-27.5,-60.5],[-36.6,-47],[-41.4,-33.5]], kind: 'lawn' }, // lawn between the Dutch Tulip and the bypass
    { pts: [[-106,65.2],[-93.3,45],[-71.8,21],[-62.1,23.9],[-55.9,30.4],[-64.7,41.2],[-82.8,58.5],[-93.6,72.9]], kind: 'paved' }, // staff car park
    { pts: [[-107.9,49.9],[-112.2,48.6],[-125.6,56.1],[-138.4,73.7],[-170.1,106.4],[-177.2,117.8],[-158.3,125.4],[-135.3,93.5],[-118.2,68.8],[-109.9,53.1]], kind: 'paved' }, // station car park
    { pts: [[-26.5,-4.8],[-31.5,-6.4],[-38,-8.2],[-48,-8.9],[-60,-6.6],[-69,-1.4],[-84,11],[-91,20],[-88,23],[-70,12],[-52,17],[-49,15]], kind: 'scrub', trees: 5 }, // rough grass and bushes at its edge
    { pts: [[-34,-3],[-46,-5],[-60,-2],[-70,3],[-84,14],[-88,23],[-73,19.5],[-59,21.5],[-51,18]], kind: 'wood' }, // wood between the roundabout and the railway
    { pts: [[-104,-54],[-90,-51],[-77,-55],[-66,-67],[-37,-104],[-47,-122],[-95,-128],[-132,-95]], kind: 'wood', trees: 6.5 }, // wood north of the roundabout
    { pts: [[7.5,-13.5],[14,-11],[23,-14],[29,-22],[36,-34],[45,-41.5],[60,-46],[76,-63],[100,-84],[112,-102],[92,-108],[66,-79],[30,-39]], kind: 'wood' }, // trees along the foot of the railway bank
    { pts: [[17,-8.6],[35.5,-2.6],[33,-9],[29,-13],[24,-12]], kind: 'lawn' }, // front lawn of the first house
    { pts: [[36,-1.8],[40.7,-.6],[44.9,-6.5],[33,-18.5],[42,-29],[38,-32],[30,-20],[34,-12]], kind: 'paved' }, // its drive
    { pts: [[42.5,0],[56,4.2],[62,-3],[57,-12],[62,-22]], kind: 'lawn' }, // front lawn of the second house
    { pts: [[57,4.2],[64,6.4],[76,-6],[84,-17],[79,-20],[74,-11],[67.5,-2.5],[62,-3]], kind: 'gravel' }, // its drive
    { pts: [[64.5,-26],[72.2,-36],[91,-30],[85,-17.5],[79,-20],[74,-12]], kind: 'lawn' }, // back garden
    { pts: [[76,-60],[74,-40],[93,-33],[128,-22],[150,-60],[118,-92],[100,-81]], kind: 'field' },
    { pts: [[25,38],[42,41],[70,47],[112,56],[122,84],[78,80],[54,73],[28,63],[22,62]], kind: 'field' }, // open field behind the roadside trees
    { pts: [[10.8,20.5],[21,19.5],[40,25],[70,34],[112,46.5],[112,55],[70,46],[42,40],[24,37],[21.5,62],[12.5,62],[10,40]], kind: 'wood' }, // belt of trees on the corner of Kennel Hill
    { pts: [[21,69],[34,74],[31,78],[23,82],[17,77]], kind: 'paved' }, // drive of the bungalow
    { pts: [[28,64],[53,73],[50,80],[35,74],[22,69]], kind: 'lawn' },
    { pts: [[-5.9,37.5],[-9.8,43.8],[-24.5,71.5],[-21,60],[-5,58.5],[-3.4,59],[-4.8,45]], kind: 'lawn' }, // front garden of Annabella Lodge
    { pts: [[-22,60],[-28,76],[-24,90],[-8,104],[1,95],[-1,76],[-3.2,60]], kind: 'gravel' }, // its forecourt
    { pts: [[-9.5,8.5],[-15.5,5],[-32,24],[-26,37],[-21,35],[-16,25]], kind: 'scrub', trees: 5 }, // overgrown plot under the railway wall
    { pts: [[-77.3,-31],[-70.5,-27.8],[-68.6,-22],[-70.7,-16.8],[-76.5,-13.5],[-82.7,-16],[-85.5,-22],[-83,-28]], kind: 'scrub', color: 0x9a7358, trees: 4 }, // planted bed in the middle of the roundabout
  ],
  lines: [
    { pts: [[-7.4,11.4],[-15.4,25.2],[-21.9,37.8]], kind: 'hedge', h: 1.2 }, // hedge along the overgrown plot
    { pts: [[-24.2,42.5],[-45.4,83]], kind: 'palisade', h: 2 }, // railway yard fence
    // Annabella Lodge: garden wall on both roads
    { pts: [[1.8,88],[-1.7,70],[-4.8,44],[-5.9,37.6],[-10.2,44],[-29.4,80]], kind: 'stone', h: 1 },
    // Kennel Hill, field side: bushes at the back of the footpath
    { pts: [[7.8,22],[9.6,45],[11.6,66]], kind: 'hedgerow', h: 1.4, tree: 'bush', gap: 4 },
    { pts: [[11.5,15.6],[34.5,21.6],[70,32],[112,44.4]], kind: 'hedge', h: 1.3 }, // roadside hedge behind the parked cars
    { pts: [[22.5,63],[28,65],[54,74]], kind: 'hedge', h: 1.8 },
    { pts: [[78,81],[122,85]], kind: 'hedgerow' },
    // Navigation Road, north side
    { pts: [[34.6,-1],[14.6,-6.8]], kind: 'wall' },
    { pts: [[56,4.4],[42,0.2],[72.2,-36.1],[90,-30.6]], kind: 'wall' },
    { pts: [[65,7],[73,9.3],[80,-6],[92,-30.4]], kind: 'hedge', h: 1.5 },
    { pts: [[78,10.2],[108,19.2]], kind: 'hedge', h: 1.5 },
    { pts: [[72,-38],[96,-31],[130,-21]], kind: 'hedgerow' },
    // Dutch Tulip
    { pts: [[-43.6,-29.8],[-51.6,-34.6],[-51.8,-41],[-47.6,-50.2],[-13,-93]], kind: 'hedge', h: 1 },
    { pts: [[-12.5,-32.3],[15.1,-78.7]], kind: 'cars', gap: 2.8, fill: 0.55 },
    { pts: [[17.6,-77],[-12.4,-26.6]], kind: 'post' },
    // station car parks
    { pts: [[-61.8,33.1],[-80,51.5]], kind: 'cars', fill: 0.75 },
    { pts: [[-71.2,23.7],[-90,43]], kind: 'cars', fill: 0.75 },
    { pts: [[-87.2,32],[-102.7,58.7]], kind: 'wall' },
    { pts: [[-206.9,-120.5],[-141.9,-79.1]], kind: 'wall' },
  ],
  trees: [
    // front garden of Annabella Lodge
    [-8.6,45.5,'round',0.9], [-7.4,51,'bush',1.4], [-13.5,53.5,'round',1.1], [-17,59,'round',1], [-6.6,56.5,'ornamental',1], [-10.5,48.5,'bush',1.2], [-23,69,'tall',1], [-2.6,88,'round',1.1],
    // railway side of Kennel Hill
    [-23.5,33.5,'round',1.2], [-27.5,33,'tall',1.1], [-28.5,38,'round',1.2], [-15.5,16,'round',0.8], [-20.5,20,'round',0.9],
    // corner of Kennel Hill and Navigation Road
    [11,18.4,'bush',1.6], [14.5,18.6,'bush',1.8], [9.6,22,'bush',1.7], [18.5,20,'bush',1.7],
    // Navigation Road, north side, between the bridge and the first house
    [9.5,-10.5,'bush',1.7], [13,-10,'bush',1.6], [20,-11.5,'round',1], [30.5,-7,'bush',1.4],
    // gardens
    [53,-33,'round',0.9], [61,-32.5,'round',1], [68,-31,'bush',1.4], [47,-2,'bush',1.1], [80,2,'round',1.1], [77,5.5,'bush',1.8], [82,-8,'round',1.2], [88,-14,'tall',1.1], [92,-22,'round',1.1], [106,8,'round',1.2], [108,-4,'tall',1.2], [80,11,'ornamental',1.1],
    // lawn beside the Dutch Tulip
    [-45,-38,'round',0.8], [-41.8,-45.5,'conifer',0.9], [-40.5,-51,'round',0.9], [-34.5,-58.5,'round',0.9], [-30.7,-63.5,'round',0.9], [-25.5,-71,'round',0.9], [-20,-78,'round',0.9],
    // big old trees in the field
    [68,71,'round',2.6], [36,99,'round',1.4], [44,109,'tall',1.2], [26.5,99,'round',1.2], [20,110,'round',1.2],
    // Kennel Hill further up
    [14,75,'round',1.1], [14.8,82,'tall',1], [15.5,90,'round',1.1], [17,99,'round',1.1], [19.5,120,'round',1.2], [-15,100.5,'round',1], [-15,106,'round',1], [-8,109.5,'round',1], [-21,119.5,'round',1.1], [-36,122,'round',1.1],
    // slopes round the station and the bypass
    [-95.9,4.9], [-92.8,10.5], [-99,14], [-105.6,10.6], [-111.5,19], [-109.2,24], [-100.6,23], [-96.5,31], [-91.4,18.9], [-106,-30.2], [-103.4,-26.8], [-108.3,-21.3], [-114.6,-40.8], [-142,-32.7], [-137.6,-27.7],
  ],
  cars: [
    { x: -9, z: 90, h: 2.2 }, { x: 28.5, z: 74.5, h: 1.2 }, { x: 71.5, z: -2, h: 2.43 }, // outside the houses
    { x: -47.5, z: 72, h: -0.5, model: 'van', color: 0xe9e8e3 }, // yard
  ],
};

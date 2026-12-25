// What stands around this junction: Bakers Point turning right onto Pottery Road, Dún Laoghaire. Stop sign.
// Footprints and land use come from OpenStreetMap (© OpenStreetMap contributors); trees, hedges, car parks and colours from an aerial photo.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // right of Bakers Point: the Lidl behind its car park, then the big flat-roofed factory
    { pts: [[45.8,58.9],[78,60.1],[75.4,131.7],[64.6,131.3],[64.8,124.8],[48.8,124.3],[49.8,97.9],[44.4,97.7]], h: 5.5, kind: 'shed', wall: 0xe9e7e1, roof: 0x5a4f4b, sign: 0x2d4a8b, front: [60,40] },
    { pts: [[82.9,35.1],[126.4,36.5],[126.3,40.6],[148.3,41.3],[148.2,45.4],[208,47.3],[207.7,55.2],[209.6,55.2],[208.7,81.1],[200.4,112.3],[198.5,170.4],[131.2,168.3],[130.3,193.7],[107.4,192.9],[108.2,167.7],[78.6,166.7]], h: 7, kind: 'office', wall: 0xd6d3ca, roof: 0xc6c4bc }, // embecta factory
    { pts: [[6.3,148],[5.6,173.4],[74.7,175.3],[75.4,150.6]], h: 10.1, kind: 'office' }, // The Pottery offices
    // left of Bakers Point: the works behind the lorry park
    { pts: [[-69.2,34.8],[-46.6,35.3],[-46.9,54.6],[-69.6,54.1]], h: 7, kind: 'office', wall: 0xd9d6cf, roof: 0xcfccc4 },
    { pts: [[-80,41.6],[-69.8,41.8],[-70,54.6],[-80.2,54.4]], h: 4.5, kind: 'office', wall: 0xc9ccd1, roof: 0xb4b5b4 },
    { pts: [[-70,56.2],[-46.2,56.8],[-46.4,67.4],[-70.2,66.8]], h: 5, kind: 'shed', wall: 0xdedbd2, roof: 0xd4d2ca },
    { pts: [[-26.8,54.6],[-12.8,55],[-13.1,67.6],[-27.1,67.2]], h: 5, kind: 'office', wall: 0xe6e4de, roof: 0xd4d2ca },
    { pts: [[-78.6,69.4],[-12.5,70.6],[-13.1,88.5],[-79.1,87.4]], h: 5, kind: 'office', wall: 0xc9ccd1, roof: 0x4b4c50 },
    { pts: [[-79.3,88.8],[-13.2,89.8],[-14.8,160.8],[-80.9,159.1]], h: 5, kind: 'shed', wall: 0xd6d3ca, roof: 0xd4d2ca },
    { pts: [[-73.5,58.1],[-76.6,58.2],[-79,60.2],[-79.7,63.2],[-78.3,66],[-75.5,67.4],[-72.5,66.7],[-70.5,64.4],[-70.4,61.3]], h: 6, kind: 'shed', shape: 'flat', wall: 0xe9e8e3, roof: 0xe3e2dc, sign: 0xe9e8e3 }, // storage tank
    // across the field
    { pts: [[84.8,-57.2],[73.8,-101.2],[85.9,-104.1],[97.9,-57.5]], h: 6, kind: 'shed', wall: 0xc9ccd1, roof: 0xd9dadb },
    { pts: [[94,-72.4],[126.5,-80.6],[129.9,-68.6],[97.9,-57.5]], h: 6, kind: 'shed', wall: 0xc9ccd1, roof: 0xcfd0d0 },
    // the car hire office past the field, and the yards behind it
    { pts: [[-119.4,-37.6],[-89.9,-33.5],[-87.1,-46.3],[-117.6,-50.5]], h: 4, kind: 'shop', shape: 'hip', wall: 0xeee9dc, roof: 0x5b4a44, sign: 0x2f6b4a, front: [-105,-20] },
    { pts: [[-119.7,-74.7],[-117.4,-93.1],[-105.7,-91.6],[-106,-89.2],[-96.1,-87.8],[-93.6,-105.7],[-80.5,-103.9],[-84.3,-77],[-107.1,-80.2],[-108,-73.2]], h: 6, kind: 'shed' },
    { pts: [[-139.8,-36.6],[-148.4,-41.1],[-143.2,-51],[-134.6,-46.5]], h: 5.4, kind: 'house' },
    // Clonkeen Crescent: two-storey terraces
    { pts: [[-96.1,20.2],[-96.2,10.3],[-88.4,10.3],[-88.4,20.2]], h: 5.7, kind: 'house', roof: 0x5b4a44 }, // 139a
    { pts: [[-104.8,10.4],[-104.8,20.2],[-96.1,20.2],[-96.2,10.3]], h: 5.7, kind: 'house', roof: 0x5c5a62 }, // 139
    { pts: [[-113.8,10.4],[-104.8,10.4],[-104.8,20.2],[-113.8,20.2]], h: 5.7, kind: 'house', roof: 0x5c5a62 }, // 140
    { pts: [[-118.7,40.8],[-118.6,31.9],[-109.6,32],[-109.7,40.8]], h: 5.7, kind: 'house' },
    { pts: [[-118.8,49.5],[-118.7,40.8],[-109.7,40.8],[-109.8,49.6]], h: 5.7, kind: 'house' },
    { pts: [[-118.8,58.9],[-118.8,49.5],[-109.8,49.6],[-109.9,58.9]], h: 5.7, kind: 'house' },
    { pts: [[-118.9,67.1],[-118.8,58.9],[-109.9,58.9],[-109.9,67.1]], h: 5.7, kind: 'house' },
    { pts: [[-118.5,78.2],[-118.6,69.4],[-109.6,69.3],[-109.6,78.1]], h: 5.7, kind: 'house' },
    { pts: [[-118.5,86.5],[-118.5,78.2],[-109.6,78.1],[-109.5,86.5]], h: 5.7, kind: 'house' },
  ],
  areas: [
    // the open field across Pottery Road, with its longer darker grass and its dry patches
    { pts: [[-75.3,-119],[-91.6,-13],[-67,-11.2],[-21.7,-9.9],[25.9,-8.1],[68.8,-6.6],[104.5,-5.1],[151.5,-3.5],[165,-4],[166,-19],[137.7,-78.5],[84,-54.6],[72.9,-100.6],[33.3,-92.9],[26,-97.5],[15.7,-150.3]], kind: 'field', color: 0x7a9f50 },
    { pts: [[-74,-92],[-40,-97],[-38,-90],[-64,-85],[-68,-66],[-50,-58],[-58,-50],[-76,-60]], kind: 'grass', color: 0x70964a },
    { pts: [[-44,-76],[-14,-73],[0,-58],[4,-40],[14,-32],[40,-35],[56,-24],[48,-19],[30,-25],[8,-22],[-3,-34],[-8,-54],[-22,-65],[-44,-68]], kind: 'grass', color: 0x70964a },
    { pts: [[14,-90],[22,-68],[36,-65],[43,-78],[40,-88],[52,-84],[62,-62],[76,-46],[104,-40],[104,-33],[72,-39],[54,-60],[48,-74],[36,-58],[18,-60],[8,-84]], kind: 'grass', color: 0x70964a },
    { pts: [[-58,-44],[-24,-46],[-20,-34],[-22,-21],[-40,-16],[-56,-28]], kind: 'grass', color: 0x91984f },
    { pts: [[-88,-27],[-72,-29],[-68,-21],[-76,-17],[-88,-19]], kind: 'grass', color: 0xa19a61 },
    { pts: [[4,-17],[30,-15.5],[52,-13.5],[50,-10.5],[24,-11.5],[5,-12.5]], kind: 'grass', color: 0x8ba654 },
    // the grass bank and the lorry park on the left
    { pts: [[-84,4.5],[-60,5],[-7,6],[-5,27.2],[-6.4,27.2],[-10,26.6],[-14,22],[-38,18.5],[-84,17.2]], kind: 'lawn', color: 0x6fa352 },
    { pts: [[-5,31.8],[-5,130],[-12.5,130],[-12.5,69],[-10.8,37.4],[-10,32.4]], kind: 'lawn', color: 0x6fa352 },
    { pts: [[-83.8,37.2],[-83.8,41],[-46,42.2],[-10.8,42.2],[-10.8,37.2]], kind: 'lawn', color: 0x6fa352 },
    { pts: [[-83.8,17],[-38,18.3],[-14,21.8],[-10,26.4],[-6.4,27],[-6.4,32],[-10,32.6],[-10.6,37.4],[-83.8,37.4]], kind: 'paved', color: 0x77746f },
    { pts: [[-46,42],[-11,42],[-11,50.5],[-6.4,51],[-6.4,56],[-12.6,56],[-12.6,69],[-46,69]], kind: 'paved', color: 0xb0a898 },
    { pts: [[-6.6,33],[-9.4,33.6],[-10,49.5],[-6.6,49.5]], kind: 'grass', color: 0x969a5c },
    // the lawn, then the supermarket car park: black tarmac with red brick bays
    { pts: [[5,7],[13,7.3],[12.5,15],[19.4,26],[14.2,29.8],[14.2,73.2],[5,73.2]], kind: 'lawn', color: 0x7fa04f },
    { pts: [[13,7.3],[60,8.5],[80,9.5],[80,58.8],[72.6,58.8],[72.6,26.8],[19.4,26],[12.5,15]], kind: 'grass', color: 0x90995a },
    { pts: [[19.2,30.2],[73.2,30.7],[73,58.8],[46,58.8],[44.6,97],[41,131],[14,131],[14,79],[6.4,79],[6.4,73],[13.8,73],[13.8,71.9],[19.2,71.9]], kind: 'paved', color: 0x55545a },
    { pts: [[13.8,29.4],[19,25.6],[72.4,26.4],[72.4,30.8],[19.2,30.4],[19.2,72],[13.8,72]], kind: 'paved', color: 0xb98872 },
    { pts: [[25.8,37.2],[38.4,37.4],[37.6,73.4],[25,73.2]], kind: 'paved', color: 0xb98872 },
    { pts: [[47.4,38],[65,38.2],[64.8,48.4],[47.2,48]], kind: 'paved', color: 0xb98872 },
    { pts: [[31.2,38.4],[32.8,38.4],[32.3,72.4],[30.7,72.4]], kind: 'lawn', color: 0x7fa04f },
    { pts: [[45.4,11],[46.8,11],[47,26],[45.4,26]], kind: 'path' },
    // planted strip and staff parking in front of the factory
    { pts: [[80,8.6],[135,10],[135,24],[80,22]], kind: 'lawn', color: 0x6f9a4c },
    { pts: [[80,22],[90,21],[92,24],[102,24],[103,19],[218,27],[218,46],[128,40],[126,36],[80,34]], kind: 'paved', color: 0x6d6b69 },
    // car hire forecourt and the tree belt beside Clonkeen Crescent
    { pts: [[-92,-14.4],[-122.4,-21.2],[-128,-60],[-88,-54]], kind: 'paved', color: 0x77746f },
    { pts: [[-96,24],[-86,24],[-84,38],[-82,100],[-104,100],[-98,40]], kind: 'wood', trees: 6 },
  ],
  lines: [
    // the field: low wall with railings along Pottery Road, block wall on the west side
    { pts: [[-91.6,-13.6],[-67,-11.3],[-21.7,-10],[25.9,-8.2],[68.8,-6.7],[104.5,-5.2],[140,-4.1]], kind: 'wall', h: 0.7, color: 0xcfcabf },
    { pts: [[-91.6,-13.6],[-67,-11.3],[-21.7,-10],[25.9,-8.2],[68.8,-6.7],[104.5,-5.2],[140,-4.1]], kind: 'railing', h: 1.7, color: 0x8d9199 },
    { pts: [[-91.6,-14],[-88,-40],[-84.4,-62],[-79,-100]], kind: 'wall', h: 1.8, color: 0xcfcabf },
    { pts: [[74,-100.3],[24.9,-90.2],[18.5,-122.8]], kind: 'wall', h: 1.4 },
    { pts: [[28,-97],[64,-104]], kind: 'cars', fill: 0.8 },
    // the hedge on the bank, and the low one at the edge of the lorry park
    { pts: [[-83,7.8],[-60,8.6],[-44,9],[-24,9.6],[-14,10.6],[-9.6,12]], kind: 'hedge', h: 1.3 },
    { pts: [[-52,17],[-38,17.7],[-25,19.2],[-14,21.2],[-10.4,25.2]], kind: 'hedge', h: 0.8 },
    { pts: [[-46,38.6],[-11.4,38.9]], kind: 'hedge', h: 1.5 },
    // the fenced yard with the containers
    { pts: [[-45.4,41.2],[-11.2,41.6],[-11.2,50]], kind: 'palisade', h: 2, color: 0x9aa39a },
    // parked cars
    { pts: [[-76,17.4],[-54,17.9]], kind: 'cars', fill: 0.8 },
    { pts: [[-70,35],[-11.4,35.2]], kind: 'cars', fill: 0.75 },
    { pts: [[16.6,36],[16.4,70]], kind: 'cars', fill: 0.45 },
    { pts: [[28.2,46],[27.8,72]], kind: 'cars', fill: 0.4 },
    { pts: [[35.4,40],[34.8,72]], kind: 'cars', fill: 0.6 },
    { pts: [[-8,74],[-8.2,108]], kind: 'cars', gap: 5.6, turn: 0, fill: 0.9 },
    { pts: [[104,22],[140,24]], kind: 'cars', fill: 0.85 },
    { pts: [[-94,-19.6],[-119,-23.4]], kind: 'cars', fill: 0.65 },
    { pts: [[-93,-30],[-112,-32.6]], kind: 'cars', fill: 0.85 },
    { pts: [[-93,-16.4],[-121,-21]], kind: 'hedge', h: 0.6 },
    { pts: [[-108,2],[-97,3.6]], kind: 'wall', h: 0.8 },
  ],
  trees: [
    // the big trees on the lawn beside Pottery Road
    [36.5,17,'round',2.3], [59,14.6,'round',2.1], [77,14,'tall',2.2], [82,20.5,'round',1.8],
    [94,13,'round',1.5], [104,12.6,'round',1.4], [103,18.5,'round',1.8], [111,14.6,'round',1.2], [120,12.4,'round',1.3], [130,14,'round',1.5], [118,19,'bush',1.5],
    // shrubs behind the hoarding along the right-hand verge
    [10,36,'bush',1.6], [9.8,43.6,'bush',1.2], [9.8,48.4,'bush',1.3], [9.6,52.5,'bush',1],
    [9.6,83,'round',0.9], [12.6,81.5,'round',0.9], [26.5,80,'bush',1.4], [32.5,80,'bush',1.4],
    // in the hedge in front of the container yard
    [-30.5,39.4,'round',1], [-21.8,39.6,'round',1.1], [-39,39,'bush',1.3],
    // end of the bank, next to Clonkeen Crescent
    [-86,9.4,'round',1.5], [-84,14,'round',1.7], [-87,20,'round',1.6], [-79,8.8,'bush',1.2], [-75,8.8,'bush',1.1], [-71,8.8,'bush',1.1],
    [-108,5.4,'round',1.1], [-113,7,'round',1.2],
    // in the field
    [-78.5,-34,'round',2.3], [-83,-51,'round',2.3], [-73.5,-49,'bush',1.2], [-55,-57,'round',1], [-57.5,-54,'bush',1.6], [-52,-60,'bush',1.4], [-76,-41,'bush',1.1],
  ],
  cars: [
    { x: 44.4, z: 29.6, h: 3.14, color: 0xe9e8e3 },
    { x: 51, z: 29.6, h: 3.14, color: 0xe9e8e3 },
    { x: 56.2, z: 29.6, h: 3.14, color: 0x5c6570 },
    { x: 53, z: 44.6, h: 3.14, color: 0xb04a3f },
    { x: -70.6, z: 19.6, h: 3.14, model: 'van', color: 0xe9e8e3 },
  ],
};

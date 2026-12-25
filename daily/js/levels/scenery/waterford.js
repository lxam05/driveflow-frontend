// What stands around this junction: The Six Cross Roads Business Park roundabout, Waterford: the L5021 taking the 1st exit to the business park.
// Industrial units and their yards to the west and north, a belt of trees and a storage yard to the south east with a big retail
// warehouse behind it, and an open green in front of the Ormond Park houses to the north east.
// Footprints and land use come from OpenStreetMap (© OpenStreetMap contributors); yards, fences, trees and parked cars follow the aerial photo.
// All in the level's own metres. Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // left of the exit road: a wide unit with a long wing running west
    { pts: [[-68.2,-16.4],[-45.3,-5.2],[-63.6,32.2],[-86.5,21]], h: 6.5, kind: 'shed', wall: 0xc9ccd1, roof: 0xb4b3ad, front: [-30,20] },
    { pts: [[-137.7,-21.3],[-79.6,7.1],[-86.5,21],[-144.5,-7.3]], h: 6, kind: 'shed', wall: 0xd6d3ca, roof: 0xaeb0ae, front: [-100,-30] },
    // right of the exit road: a unit, its lower end, a flat front office and a narrow pale building at the end
    { pts: [[-58.4,-51.9],[-29.9,-41.5],[-36.6,-23.1],[-65.2,-33.5]], h: 6.5, kind: 'shed', wall: 0xd6d3ca, roof: 0xb9b8b2, front: [-55,-70] },
    { pts: [[-31.1,-38.3],[-17.7,-33.4],[-20.6,-25.6],[-34,-30.5]], h: 5, kind: 'shed', wall: 0xc9ccd1, roof: 0xb0b1ae, front: [-28,-60] },
    { pts: [[-34.1,-30.1],[-21.2,-25.4],[-22.4,-22.2],[-35.3,-26.9]], h: 3.2, kind: 'office', wall: 0xc9ccd1, roof: 0x4c5056, front: [-30,-12] },
    { pts: [[-16,-36],[-11.2,-34.5],[-15,-22.5],[-19.8,-24]], h: 3, kind: 'office', wall: 0xe3e8e4, roof: 0xcfdcd6, front: [-10,-26] },
    // the unit behind, with cars along its front
    { pts: [[-24.4,-84.5],[-8.5,-78.1],[-10.5,-73.1],[-1.7,-69.6],[-2.3,-68],[6.2,-64.5],[0.5,-50.2],[-8.4,-53.7],[-9,-52.1],[-40.5,-64.8],[-37.2,-73]], h: 6, kind: 'shed', wall: 0xc9ccd1, roof: 0xbdbcb6, front: [-25,-45] },
    // the long unit on the right at the end of the drive
    { pts: [[-157,-88.4],[-70.5,-69.1],[-75.9,-40.3],[-157,-55.3]], h: 6.5, kind: 'shed', wall: 0xd6d3ca, roof: 0xb7b2a6, front: [-90,-28] },
    // further units in the park
    { pts: [[-186.9,-128],[-101.9,-113.4],[-105.4,-93.3],[-190.4,-107.9]], h: 6, kind: 'shed' },
    { pts: [[-51,-166.3],[-0.4,-128.1],[-28.7,-90.7],[-79.3,-128.9]], h: 7, kind: 'shed', wall: 0xc9ccd1, roof: 0xb4b3ad },
    { pts: [[-184.5,57.6],[-143.7,1.9],[-127.2,14],[-167.7,69.3]], h: 6, kind: 'shed' },
    { pts: [[-120.6,45.5],[-113,30.7],[-69.6,52.9],[-77.2,67.7]], h: 6, kind: 'shed', wall: 0xc9ccd1, roof: 0xb0b1ae, front: [-55,60] },
    { pts: [[-131.7,63.9],[-123.7,48.3],[-80.1,70.6],[-88.1,86.2]], h: 6, kind: 'shed', wall: 0xd6d3ca, roof: 0xb4b3ad }, // Heat Merchants, plumbing trade shop
    { pts: [[-123.7,48.3],[-131.7,63.9],[-138.8,77.7],[-155.9,69],[-140.9,39.5]], h: 6, kind: 'shed' },
    { pts: [[-148,92],[-143.8,84.9],[-88.5,113.8],[-92.3,121.5]], h: 7, kind: 'office' }, // Esker Business Centre
    // the retail warehouse (The Range): two long roofs side by side, and the lower parts behind
    { pts: [[59.1,20.9],[77.2,35.6],[34.6,87.5],[16.5,72.8]], h: 9, kind: 'shed', shape: 'hip', wall: 0xc9ccd1, roof: 0xb9b8b3, front: [90,-10] },
    { pts: [[77.3,35.7],[95.4,50.4],[28.3,135.2],[10.2,120.5]], h: 9, kind: 'shed', shape: 'hip', wall: 0xc9ccd1, roof: 0xb4b3ad, front: [120,90] },
    { pts: [[26.4,79.8],[34.5,87.6],[10.1,120.4],[-1.8,116.9]], h: 7, kind: 'shed', wall: 0xc9ccd1, roof: 0xb9b8b3 },
    { pts: [[-16.5,107.5],[-10.5,99.5],[-1.5,106.5],[-7.5,114.5]], h: 5, kind: 'shed', wall: 0xaeb3b8, roof: 0xa9adb0 },
    // houses in their own gardens on Kilbarry Road
    { pts: [[55.4,-126.7],[45.9,-117.9],[40,-124.2],[49.5,-133.1]], h: 5.4, kind: 'house', garden: false, roof: 0x4f5663 },
    { pts: [[36.8,-106.4],[29.3,-95.8],[22.2,-100.9],[29.7,-111.4]], h: 5.4, kind: 'house', garden: false, roof: 0x4f5663 },
    { pts: [[21.7,-84.4],[15.3,-73.4],[1.7,-81.4],[4.9,-86.9],[11.8,-82.9],[15,-88.3]], h: 3.2, kind: 'bungalow', garden: false, roof: 0x4f5663 },
    // Ormond Park: semi-detached houses with dark slate roofs
    { pts: [[149.1,-46.6],[153.3,-42.9],[146.3,-35.1],[142.1,-38.8]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[144.9,-50.4],[149.1,-46.6],[142.1,-38.8],[137.9,-42.6]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[125.9,-70.2],[129.3,-74.4],[137.4,-67.9],[134,-63.7]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[116.7,-59.7],[120.1,-63.9],[128.4,-57.2],[125,-53]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[72.2,-46.2],[69,-42.3],[61.2,-48.6],[64.4,-52.5]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[81.9,-17.5],[85.2,-21.4],[93,-14.8],[89.7,-10.9]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[80.6,-56.7],[77.1,-52.5],[69.5,-58.7],[72.9,-63]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[64.8,-34.8],[61.5,-30.6],[53.7,-36.9],[57.1,-41]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[97.8,-38.8],[101,-42.3],[107.1,-36.8],[103.9,-33.3]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[89.3,-29],[92.6,-32.8],[99.2,-27],[95.9,-23.2]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[72.8,-6.7],[76.3,-10.7],[84.2,-4.1],[80.7,0]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[114.4,11.4],[110.5,16],[101.8,8.6],[105.6,4.1]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[105.2,22.3],[101.4,26.8],[92.5,19.4],[96.3,14.8]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[137.8,43.9],[134,41],[141.1,32.2],[144.8,35.1]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[141.5,46.9],[137.8,43.9],[144.8,35.1],[148.6,38.1]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[145.3,49.9],[141.5,46.9],[148.6,38.1],[152.3,41.1]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[127.5,35],[123.4,31.5],[129.9,23.7],[134.1,27.3]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[147.4,9],[143.1,5.3],[150.4,-3],[154.7,0.8]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[137.4,0.4],[133.1,-3.4],[140.4,-11.6],[144.6,-7.8]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[127,-8.5],[122.7,-12.3],[130,-20.5],[134.2,-16.8]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[122.5,-66],[125.9,-70.2],[134,-63.7],[130.6,-59.4]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[113.3,-55.5],[116.7,-59.7],[125,-53],[121.6,-48.8]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[53.9,-21.4],[46.1,-27.7],[50.2,-32.7],[58,-26.4]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[68.2,-38.9],[64.8,-34.8],[57.1,-41],[60.4,-45.2]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[84,-61],[80.6,-56.7],[72.9,-63],[76.4,-67.2]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[75.4,-50.1],[72.2,-46.2],[64.4,-52.5],[67.6,-56.5]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[94.7,-35.3],[97.8,-38.8],[103.9,-33.3],[100.8,-29.8]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[85.9,-25.1],[89.3,-29],[95.9,-23.2],[92.5,-19.4]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[78.6,-13.6],[81.9,-17.5],[89.7,-10.9],[86.4,-7]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[69.3,-2.6],[72.8,-6.7],[80.7,0],[77.2,4.1]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[131.7,38.5],[127.5,35],[134.1,27.3],[138.3,30.8]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[122.4,17.2],[127.5,21.6],[120.4,29.9],[115.3,25.5]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
    { pts: [[118.2,6.8],[114.4,11.4],[105.6,4.1],[109.5,-0.5]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[109,17.8],[105.2,22.3],[96.3,14.8],[100.2,10.3]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[151.7,12.8],[147.4,9],[154.7,0.8],[158.9,4.5]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[141.6,4.1],[137.4,0.4],[144.6,-7.8],[148.9,-4.1]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[129.5,-23.1],[121.4,-13.5],[116.1,-18],[124.2,-27.5]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58 },
    { pts: [[131.2,-4.8],[127,-8.5],[134.2,-16.8],[138.5,-13]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 },
  ],
  areas: [
    // yards and car parks of the business park, north and south of the exit road
    { pts: [[-157,-43],[-66.5,-27.5],[-65.3,-32.6],[-36.7,-22.4],[-14.6,-22],[-9,-34.5],[1,-48.5],[6.5,-57],[7.5,-64],[-2,-70],[-9,-79],[-24,-87],[-29,-92],[-80,-130],[-157,-118]], kind: 'paved' },
    { pts: [[-157,-36],[-125,-30.2],[-124,-26.5],[-102,-22.6],[-100.5,-26.6],[-91.6,-25.4],[-90,-20.8],[-74,-17.5],[-68.2,-16.4],[-45.3,-6.6],[-37.5,-6],[-35,-2],[-28.7,8.3],[-38.5,32.5],[-26,37.5],[-32.5,60],[-42,60],[-48.5,55.5],[-60.5,88],[-67,108],[-157,66]], kind: 'paved' },
    { pts: [[-165.5,69.8],[-152.4,77.2],[-158.1,87.6],[-156.2,97.6],[-99,128.1],[-87,131.8],[-92.2,136.9],[-101.1,139.6],[-111,140.1],[-145.3,118],[-181.2,90.1]], kind: 'paved' },
    { pts: [[-139.5,80.9],[-79.4,112.5],[-62.2,79.8],[-77.9,71.5],[-88,90.7],[-132.4,67.4]], kind: 'paved' },
    // rough planted strip between the unit and the exit road
    { pts: [[-64.5,-26.6],[-49.6,-21.6],[-36.2,-16.2],[-36.7,-22.6],[-65.3,-32.8]], kind: 'scrub', trees: 40 },
    { pts: [[-70,-38],[-66,-37],[-65.3,-32],[-65.5,-28.5],[-69,-29.5]], kind: 'scrub', trees: 40 },
    // storage yard and the ground round the retail warehouse
    { pts: [[2.5,40.5],[12.5,30.5],[19.5,25.5],[26.5,22.5],[36.5,19.5],[46.5,18.6],[56.5,20.5],[95.4,49.5],[98,53],[30,138],[-30,138],[-28.5,103.5],[-18.5,83.5],[-12.5,68.5],[-3.5,48.5]], kind: 'paved' },
    { pts: [[92,72.8],[49.6,125.5],[47.9,127.9],[47.6,130.7],[48.8,133.2],[104.8,176.5],[107,177],[109.3,176.5],[111.1,175],[145.9,130.8],[148.5,125.6],[149.8,121.7],[150.2,117.2],[150,112.7],[148.5,108.3],[145.7,104.8],[100.7,69.4],[97.4,69.1],[94.4,70.1]], kind: 'paved' },
    // tree belt between the road and the storage yard
    { pts: [[-9.5,43.5],[-2,36.5],[5.5,31],[13,26.5],[18,25],[11.5,30],[1.5,39.8],[-4.5,48],[-13.5,68],[-19.5,83],[-29.5,103],[-37,124],[-54,127],[-40.5,107.6],[-29.5,90.2],[-23,77.3],[-17.2,62.2],[-12.2,48.8]], kind: 'wood', trees: 4 },
    // shrubs between the units and the verge of Kilbarry Road
    { pts: [[-13.8,-22],[-8.4,-34.2],[1.8,-48.2],[7.5,-56.5],[8.2,-63.5],[13.5,-60],[4.5,-46],[-3,-36],[-10.5,-23.5]], kind: 'scrub', trees: 3.4 },
    // gardens full of trees round the Kilbarry Road houses
    { pts: [[-7,-79],[-1,-71],[8.5,-65],[17,-66],[23,-75],[17,-71],[14,-71],[0,-79],[3,-90],[20,-90],[24,-93],[20,-101],[8,-118],[-2,-126],[-26,-93],[-22,-88]], kind: 'wood', trees: 6 },
    { pts: [[16,-89],[23,-85],[17.5,-72],[13,-72.5]], kind: 'paved' },
    // the open green in front of Ormond Park
    { pts: [[21,-37],[36.5,-56],[38,-45],[44,-24],[52.5,-9],[63,0],[54,2],[45,-1.5],[33,-4],[24.5,-9.5],[19.5,-20]], kind: 'grass' },
    { pts: [[110.2,-102.4],[150.5,-87.4],[151.3,-82.7],[141.5,-65.8],[102.3,-97.1]], kind: 'grass' },
    // paving in the three traffic islands
    { pts: [[-15.5,20],[-15.5,35],[-3,24],[-4,18]], kind: 'path' },
    { pts: [[4,-19],[14,-35],[13,-15]], kind: 'path' },
    { pts: [[14,1],[14,11],[39,5.6],[30,2.5]], kind: 'path' },
  ],
  lines: [
    // steel fences: the yard left of the approach, the parking south of the entrance
    { pts: [[-45,-6.6],[-37.5,-6],[-35,-2],[-28.7,8.3],[-38.5,32.5]], kind: 'palisade' },
    { pts: [[-48.5,55.5],[-60.5,88],[-66,104]], kind: 'palisade' },
    { pts: [[-59.5,82],[-67,106]], kind: 'hedge', h: 1.8 },
    // cars crowded along the inside of the fence, and in front of the units
    { pts: [[-34.8,14],[-42.2,32]], kind: 'cars', fill: 0.9 },
    { pts: [[-41,15],[-47.5,31]], kind: 'cars', fill: 0.7 },
    { pts: [[-67,34.5],[-59,38.5]], kind: 'cars', fill: 0.8 },
    { pts: [[-53.2,59],[-60,77]], kind: 'cars', fill: 0.35 },
    { pts: [[-66,48],[-70.5,57]], kind: 'cars', fill: 1 },
    { pts: [[-116,-22],[-101.5,-19.3]], kind: 'cars', fill: 0.9 },
    { pts: [[-90.5,-18.6],[-78,-16]], kind: 'cars', fill: 0.85 },
    { pts: [[-80.5,-9],[-84.5,0]], kind: 'cars', fill: 0.9 },
    { pts: [[-124,-43],[-80,-36.3]], kind: 'cars', fill: 0.85 },
    { pts: [[-41.8,-61.3],[-10.3,-48.8]], kind: 'cars', fill: 0.65 },
    { pts: [[-52,-53],[-36,-47]], kind: 'cars', fill: 0.5 },
    // shrubs in the strip beside the exit road
    { pts: [[-64,-30.3],[-37.8,-20.4]], kind: 'trees', tree: 'bush', gap: 2.1, size: 1.1 },
    { pts: [[-61,-27.6],[-38,-18.8]], kind: 'trees', tree: 'bush', gap: 3.4, size: 0.8 },
    // low growth in front of the tree belt, so the road stays in view
    { pts: [[-13.6,46.5],[-8.5,40.4],[-3.5,35.6],[4,29.6],[12,25],[20,20.6],[31,15.6],[42,14.6],[54,17]], kind: 'trees', tree: 'bush', gap: 1.9, size: 1.2 },
    // fence of the storage yard
    { pts: [[-28.5,103.5],[-18.5,83.5],[-12.5,68.5],[-3.5,48.5],[2.5,40.5],[12.5,30.5],[19.5,25.5],[26.5,22.5],[36.5,19.5],[46.5,18.6],[56.5,20.5]], kind: 'palisade' },
    { pts: [[58,18],[78,33.5],[97,49]], kind: 'hedge', h: 1.5 },
    // hedge between Kilbarry Road and the gardens, and between it and the estate road
    { pts: [[17,-63.5],[22,-68],[42,-92],[60,-113]], kind: 'hedgerow' },
    { pts: [[39,-50],[44,-61.1],[62.5,-82.6],[88,-112]], kind: 'hedge', h: 1.6 },
    // edge of the green: a low rail, then the garden wall of Ormond Park
    { pts: [[37.8,-44],[39.8,-32],[44.5,-23.5]], kind: 'railing', h: 1 },
    { pts: [[44.5,-23.5],[53,-8.5],[76,9]], kind: 'wall', h: 1.7 },
    { pts: [[89,20.5],[101,31.5],[128,53]], kind: 'wall', h: 1.7 },
    // back garden fences
    { pts: [[60,-9],[90,-46]], kind: 'fence' },
    { pts: [[55.5,-19.5],[62.8,-12.4]], kind: 'fence' },
    { pts: [[61.7,-30.5],[69,-20.2]], kind: 'fence' },
    { pts: [[69,-42],[76.5,-29.4]], kind: 'fence' },
    { pts: [[77.1,-52.3],[84.5,-39.2]], kind: 'fence' },
    { pts: [[68.5,-20],[81.5,-13.8]], kind: 'fence' },
    { pts: [[78,-31.5],[89,-25]], kind: 'fence' },
  ],
  trees: [
    [30,-17,'round',0.5], [39,-16,'round',0.5], [40,-7,'round',0.45], // three young trees on the green
    [-61.5,-70,'round',0.9], [-68,-35.5,'bush',1.3], [-67.3,-32.5,'bush',1.1], // planting beside the yard entrance
   
    [103,-44,'round',0.7], [66,-22,'ornamental',0.8], [73,-34,'round',0.6],
    [100,50,'round',0.8], [106,56,'round',0.8], [94,64,'round',0.8],
  ],
  cars: [
    { x: -52, z: 9, h: 0.4 }, { x: -51, z: 14, h: 1.2, color: 0x5c6570 },
    { x: -55, z: 21, h: 1.9, model: 'van', color: 0xe9e8e3 },
    { x: -57, z: 32, h: 2, model: 'van', color: 0xe9e8e3 },
    { x: -37.5, z: 37.5, h: 1.5, model: 'van', color: 0xe9e8e3 },
    { x: -45.5, z: -4, h: 3.6, color: 0xb04a3f },
    { x: -69, z: -59, h: 0.1, color: 0xe9e8e3 }, { x: -73, z: -54, h: 0.1, color: 0x24272c },
    { x: -20, z: -43, h: 2.9, model: 'van', color: 0x9fb0bb }, { x: -13, z: -39, h: 2.8, color: 0x5c6570 },
    { x: 91, z: 2, h: 0.75 }, { x: 98, z: -9, h: 0.75 }, { x: 41, z: -34, h: 0.4, color: 0xe9e8e3 },
  ],
};

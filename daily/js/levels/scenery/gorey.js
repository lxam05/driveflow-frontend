// What stands around this junction: The small roundabout where Coach Road, Courtown Road and Esmonde Street (R742) meet, Gorey: from Coach Road, right onto Esmonde Street.
// Footprints, land use and shop types come from OpenStreetMap (© OpenStreetMap contributors); trees, hedges, walls, car parks and roofs from the aerial photo. In the level's own metres.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // west side: the long slate-roofed building on the Clonattin Road corner, then the furniture shop
    { pts: [[-17.2,2.1],[-14.9,19.3],[-21.5,20.2],[-23.8,3]], h: 5.4, kind: 'shop', wall: 0xeee5d0, roof: 0x474d58, sign: 0x2f4a3d, front: [-5,10] }, // corner, facing the roundabout
    { pts: [[-14.4,22.6],[-38.5,32.8],[-41,27],[-16.9,16.8]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x474d58, garden: false }, // corner, along Clonattin Road
    { pts: [[-22.5,3.2],[-27.5,-15.6],[-22.5,-17.5],[-17.2,2.1]], h: 3.6, kind: 'shop', shape: 'flat', wall: 0xd9d6cf, roof: 0x8c8872, front: [-8,-8] }, // low flat roof
    { pts: [[-24.2,3.6],[-27.6,4.2],[-26.4,9.6],[-23.4,9.2]], h: 3, kind: 'garage', shape: 'flat', roof: 0xc9ccd1 },
    { pts: [[-28.4,-7.8],[-32.4,-6.7],[-38.7,-28.5],[-26.8,-31.9],[-24,-22.2],[-31.9,-19.9]], h: 5, kind: 'shop', wall: 0xd9d6cf, roof: 0x4f5357, sign: 0x3d3d44, front: [-19,-28] }, // Dwyer Furniture
    { pts: [[-47.4,14.3],[-55.7,17.5],[-57,13.4],[-48.8,10.4]], h: 2.8, kind: 'garage', roof: 0x9a6a58 },
    // south corner of Clonattin Road: restaurant and shops
    { pts: [[-0.4,60],[-20.4,68.6],[-26.4,54],[-31.1,43.4],[-12.2,33.1]], h: 5.6, kind: 'shop', shape: 'hip', wall: 0xe6dccb, roof: 0x4f5663, sign: 0x7a2f3a, front: [6,42] },
    { pts: [[-26.4,54],[-32,56.5],[-34.4,51],[-36.7,45.9],[-31.1,43.4]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-54.4,66.5],[-60.1,69],[-64.8,58.4],[-59.2,55.9]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-48.8,64],[-54.4,66.5],[-59.2,55.9],[-53.5,53.4]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-43.2,61.5],[-48.8,64],[-53.5,53.4],[-47.9,50.9]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-37.6,59],[-43.2,61.5],[-47.9,50.9],[-42.3,48.4],[-40,53.5]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-34.4,51],[-40,53.5],[-42.3,48.4],[-36.7,45.9]], h: 5.4, kind: 'house', garden: false },
    // Applegreen: the shop and the car wash (the canopy is in decorate)
    { pts: [[14.6,-38],[11.6,-37.3],[2,-43],[1.3,-45.7],[3.7,-49.8],[2.2,-57],[15,-49.4],[15,-46.2],[14.6,-42.9]], h: 4, kind: 'shop', shape: 'flat', wall: 0xc9ccc4, roof: 0x5c6066, sign: 0x4f9a3f, front: [-4,-34] },
    { pts: [[3.3,-25.7],[13,-26.9],[13.5,-23],[3.8,-21.7]], h: 3.4, kind: 'shed', shape: 'flat', wall: 0xd9d9d4, roof: 0x6b6f77, sign: 0x4f9a3f, front: [-6,-23.5] },
    // Aldi: flat-roofed front block, then the long hall
    { pts: [[50.4,1.7],[83.8,4],[82.4,27],[49.9,26]], h: 5.5, kind: 'office', wall: 0xe8e6e0, roof: 0xd6d4ce, front: [40,14] },
    { pts: [[49.9,26],[82.4,27],[81.7,38.7],[76.2,38.6],[73.9,79.2],[66.2,78.9],[66,76.4],[48.9,75.8]], h: 6, kind: 'shed', wall: 0xe2e0da, roof: 0xd2d0ca, sign: 0x2d4a6b, front: [95,60] },
    // slate-roofed building round a yard, beside the railway bridge
    { pts: [[91.9,-16],[75.9,-17.6],[76.5,-23],[92.4,-21.4]], h: 5.6, kind: 'house', wall: 0xd9cfc0, roof: 0x474d58, garden: false },
    { pts: [[76.5,-23],[82.2,-22.4],[83.4,-32.9],[77.5,-33.5]], h: 5, kind: 'house', wall: 0xd9cfc0, roof: 0x4f5663, garden: false },
    { pts: [[86.6,-22],[92.4,-21.4],[93.4,-31.5],[87.4,-32.1]], h: 5, kind: 'house', wall: 0xd9cfc0, roof: 0x5c5a62, garden: false },
    // further out, as mapped
    { pts: [[-32.9,-142.5],[-47,-195.7],[-20.2,-203],[-27.4,-230.4],[-7.9,-235.2],[-2.2,-228.4],[2.2,-208.5],[11.8,-211.5],[28.8,-191.9],[32.5,-174.2],[-2.9,-164.3],[0.6,-151.6]], h: 6, kind: 'shed' }, // retail
    { pts: [[356.5,9.6],[125,-13.7],[127.5,-29.6],[283.9,-14.7],[285.1,-24.4],[298.5,-22.6],[298.2,-19.1],[311.4,-18.2],[310.1,-6.9],[320.7,-6.9],[321.5,-12.5],[333.6,-11.5],[334.4,-17],[357.4,-14.5],[358.5,-2.3]], h: 7, kind: 'office' }, // commercial
    { pts: [[158.7,-33.7],[150.6,-34.4],[150.8,-36.7],[141.1,-37.4],[141,-35.2],[135.8,-35.6],[135.9,-37.4],[124.5,-38.3],[125,-45],[136.6,-44.1],[137.4,-54.8],[135.5,-54.9],[136.1,-62.6],[137.8,-62.5],[138.8,-74.7],[136.9,-74.8],[137.5,-82.8],[139.6,-82.7],[140.1,-89.3],[147.8,-88.7],[144.4,-43.9],[153.2,-43.3],[153.3,-44.5],[159.5,-44.1]], h: 9, kind: 'flats' }, // apartments
    { pts: [[29.4,-97],[19.4,-94.8],[14,-120.6],[18.4,-121.6],[24,-121.4]], h: 7, kind: 'office' }, // Costa, commercial, cafe
    { pts: [[-20.6,154.2],[-30.3,158.5],[-33.8,150.6],[-24.1,146.3]], h: 5.4, kind: 'house' },
    { pts: [[-82.2,117.8],[-92.4,122.8],[-96.3,114.9],[-86.1,109.9]], h: 5.4, kind: 'house' },
    { pts: [[-29.2,136.5],[-38,141.1],[-43.5,130.6],[-34.7,126]], h: 5.4, kind: 'house' },
    { pts: [[-2.8,117.9],[-10,119.9],[-11.1,115.8],[-4,113.8]], h: 5.4, kind: 'house' },
    { pts: [[-10,148.4],[-16.7,141.4],[-8,133],[-1.3,140]], h: 5.4, kind: 'house' },
    { pts: [[-41.6,113.8],[-50.5,118.4],[-55.9,107.8],[-47.1,103.3]], h: 5.4, kind: 'house' },
    { pts: [[-35,125.5],[-43.8,130],[-49.2,119.5],[-40.4,115]], h: 5.4, kind: 'house' },
    { pts: [[-85,134.1],[-89.1,126.2],[-79.7,121.3],[-75.6,129.2]], h: 5.4, kind: 'house' },
    { pts: [[1.7,128.6],[-6.9,131],[-10,119.9],[-2.8,117.9],[-1.4,117.5]], h: 5.4, kind: 'house' },
    { pts: [[-44.3,100.3],[-54.2,105],[-58,97],[-48.1,92.2],[-47,94.4],[-44.1,93],[-42.4,96.5],[-45.5,97.9]], h: 5.4, kind: 'house' },
    { pts: [[-122.5,97.9],[-119.2,96.4],[-120,94.6],[-115.6,92.5],[-112.8,98.5],[-110.9,97.6],[-108.1,103.8],[-109.3,104.3],[-117.7,108.2]], h: 5.4, kind: 'house' },
    { pts: [[-1.7,106.4],[-10.9,109.5],[-19,87.7],[-10,84]], h: 5.4, kind: 'house' },
    { pts: [[-63.3,84.6],[-66.8,86.2],[-70.4,81.1],[-66.9,79.6]], h: 2.4, kind: 'garage' },
    { pts: [[-66.6,91],[-71,93],[-74.8,84.7],[-70.5,82.7]], h: 5.4, kind: 'house' },
    { pts: [[-96.7,96.2],[-105,100],[-109.5,90.5],[-105,88.3],[-104.2,90],[-100.4,88.3]], h: 5.4, kind: 'house' },
    { pts: [[-77.5,78.3],[-73.1,76.4],[-73.9,74.6],[-70,72.8],[-66.9,79.6],[-70.4,81.1],[-75.2,83.3]], h: 5.4, kind: 'house' },
    { pts: [[130.9,65.2],[124.5,64.5],[126.1,49],[132.6,49.7]], h: 5.4, kind: 'house' },
    { pts: [[158.8,26.7],[147.6,25.5],[148.4,18.4],[159.5,19.6]], h: 5.4, kind: 'house' },
    { pts: [[-100.4,88.3],[-96.4,86.4],[-97.2,84.8],[-93.1,82.8],[-88.6,92.4],[-96.7,96.2]], h: 5.4, kind: 'house' },
    { pts: [[-75.2,83.3],[-83.9,87.2],[-86.8,80.7],[-82.4,78.7],[-81.7,80.3],[-77.5,78.3]], h: 5.4, kind: 'house' },
  ],
  areas: [
    { pts: [[-9,-32],[-14,-24],[-3,-11],[12,-9],[24,-9],[41,-10],[40.5,-14.2],[24,-12.7],[12,-13.4],[6,-15.6],[0,-16.6],[-3.7,-18.7],[-7,-25]], kind: 'path', color: 0xd4c4a2 }, // footpath as far as the Applegreen wall
    // west: cemetery, field, forecourt, beer garden and lawn
    { pts: [[-32.3,-61.1],[-26.7,-32.7],[-39.4,-28.7],[-29.9,2.7],[-79.1,21.2],[-70.9,45.2],[-143.2,75.2],[-160,50],[-150,-20]], kind: 'grass', color: 0x93a05c }, // Saint Michael's Cemetery
    { pts: [[-32.5,-54],[-28.5,-34],[-40,-29],[-46,-49]], kind: 'gravel', color: 0xa48a5e }, // bare earth plots
    { pts: [[-84,-37],[-84,18],[-80,45],[-140,70],[-150,-15]], kind: 'gravel' }, // older gravelled plots
    { pts: [[-33.5,-62],[-36,-78],[-60,-150],[-190,-150],[-190,-5]], kind: 'field', color: 0x7ba350 },
    { pts: [[-28,-34],[-20,-38],[-15,-23],[-6,-10],[-8,10],[-3,17],[-3,24],[-15,28],[-18,2],[-23,-18],[-31,-18]], kind: 'paved', color: 0xa39a8c },
    { pts: [[-23,9],[-44,13],[-48,20],[-41,28],[-20,20]], kind: 'paved', color: 0x857d74 }, // yard with parasols
    { pts: [[-47,17],[-76,24],[-70,43.5],[-41,32.5]], kind: 'lawn' },
    // south of Clonattin Road
    { pts: [[-13,31],[-2,27],[1,36],[10,70],[-18,79],[-28,73],[-22,66]], kind: 'paved', color: 0xa39a8c },
    { pts: [[-9.6,34.5],[-5.2,33],[-4.3,40],[-6.8,41.4]], kind: 'scrub', color: 0x8a7048, trees: 40 }, // corner bed
    { pts: [[-16,66],[-20,80],[-39.2,83],[-55.8,88],[-62.5,72.5],[-27.3,56.4]], kind: 'paved' },
    { pts: [[-66,70],[-61,72],[-55,96],[-66,99],[-80,68]], kind: 'gravel' }, // yard behind the houses
    // Applegreen forecourt, its planted bank, the Banoge river
    { pts: [[-19,-38],[-8,-31],[2,-20.5],[14,-20],[24,-30],[24,-57],[2,-70],[-24,-66]], kind: 'paved' },
    { pts: [[-9,-32],[-6.8,-25],[-3.6,-18.4],[0,-16.4],[6,-15.4],[12,-13.3],[24,-12.6],[24.5,-30],[22,-28],[16,-21],[2,-20.5],[-1,-26],[-6,-34]], kind: 'scrub', color: 0x64803f, trees: 40 },
    { pts: [[24,-12.6],[41,-14],[44,-37],[56,-63],[61,-82],[62,-110],[40,-110],[35,-78],[24,-55]], kind: 'grass', color: 0x6fa24a },
    { pts: [[29.5,-15],[34,-36],[44,-60],[53,-85],[56,-110],[40,-110],[34,-76],[24.5,-55],[25,-16]], kind: 'wood', trees: 4.3 },
    { pts: [[28.4,-13.6],[30.4,-13.8],[30.6,-24],[35.6,-42],[45.6,-66],[51,-90],[49.3,-90],[43.8,-66],[33.8,-42],[28.8,-24]], kind: 'water' },
    // car parks
    { pts: [[92,-12],[72,-12.5],[60,-13],[46,-11],[44,-39.1],[57,-64.1],[62.9,-96.1],[89.9,-92],[86.8,-77.9],[92,-78],[87.2,-39.9],[93,-32]], kind: 'paved' }, // Gorey Community School Car Park
    { pts: [[49,-16.4],[60,-17],[60,-19.6],[52.4,-31]], kind: 'grass', color: 0xa39866 },
    { pts: [[35.5,-63.5],[23.6,-60.8],[16,-61.5],[2.3,-70],[-17.4,-67.2],[-32.5,-141.9],[1.3,-151.1],[-1.9,-163.4],[43.5,-174.9],[44.8,-141.9],[39.5,-81.2]], kind: 'paved' }, // The Mill Retail Park Car Park
    { pts: [[24,0],[38,-3],[59,-5],[86,-3],[84.5,45],[82.2,140.7],[58.7,146.1],[42,98.6],[31,84],[22,55],[17.5,15]], kind: 'paved', color: 0x827f7a }, // Aldi, all round
    { pts: [[27,71],[19.1,76],[13.6,57.8],[22.3,52]], kind: 'paved' },
    { pts: [[188.2,158.5],[104.5,170.7],[110.6,62.8],[195.2,77.7]], kind: 'paved' },
    { pts: [[102.3,-106.7],[72.8,-109.8],[82.9,-180.6],[111.7,-178]], kind: 'pitch' },
    // planting between Coach Road and the Aldi car park
    { pts: [[10,6],[20,0],[25,0],[25,3.4],[23.6,9],[18.4,14],[17.6,18],[22.4,51],[12,56],[8,41],[5,27],[5,16]], kind: 'scrub', color: 0x66803f, trees: 30 },
    { pts: [[31.2,12],[37,11.6],[42,66],[37.5,68]], kind: 'scrub', color: 0x55803c, trees: 2.6 }, // green strip along the Banoge
    { pts: [[20.5,77],[27.5,72.5],[33.5,80.5],[33,87],[23,91]], kind: 'wood', trees: 4 },
    // both sides of the railway
    { pts: [[85,-3],[97,-3],[96.8,5],[85,5]], kind: 'scrub', trees: 40 },
    { pts: [[86,5],[96.8,5],[94,90],[85,90]], kind: 'scrub', trees: 5 },
    { pts: [[104,1.4],[125,4],[108,90],[99,90]], kind: 'scrub', trees: 7 },
    { pts: [[95.5,-33],[100,-16],[96,-14.6],[94,-32],[88.5,-41],[93,-78],[98,-90],[106,-90]], kind: 'scrub', trees: 5 },
    // underlay in road and footpath colours, so no grass shows through the joints between road pieces
    { pts: [[17,-12],[32,-12.4],[32,0.9],[17,1.8]], kind: 'path', color: 0xd4c4a2 },
    { pts: [[17,-9],[32,-10],[32,-1.8],[17,-1]], kind: 'path', color: 0x716f6b },
    { pts: [[-3.7,33.5],[8.6,33.5],[9.3,37],[-3,37]], kind: 'path', color: 0xd4c4a2 },
    { pts: [[-0.8,33.5],[5.9,33.5],[6.6,37],[-0.1,37]], kind: 'path', color: 0x716f6b },
  ],
  lines: [
    // cemetery walls
    { pts: [[-33,-60],[-28,-34]], kind: 'stone', h: 1.4 },
    { pts: [[-33,-60],[-46,-52],[-150,-18]], kind: 'stone', h: 1.4 },
    { pts: [[-31,3.5],[-78,20.5]], kind: 'stone', h: 1.6 },
    // field edge along Courtown Road
    { pts: [[-34.5,-64],[-37.5,-79],[-43,-104],[-52,-126]], kind: 'hedge', h: 1.2 },
    { pts: [[-35.5,-66],[-39,-80]], kind: 'trees', gap: 6 },
    // tall evergreen hedges round the lawn behind the corner building
    { pts: [[-44,34],[-70.5,44.8],[-78,24],[-60,18.5]], kind: 'hedge', h: 3 },
    { pts: [[-46,32.6],[-69,42]], kind: 'trees', tree: 'conifer', gap: 3, size: 0.9 },
    { pts: [[-69.5,41.5],[-75.5,25],[-60,20.5]], kind: 'trees', tree: 'conifer', gap: 3, size: 0.9 },
    // hedges behind the car park south of the restaurant, and round the gardens beyond
    { pts: [[3.5,78],[-16,85.5],[-39,86],[-56,92]], kind: 'hedge', h: 2 },
    { pts: [[4.5,79],[10,98],[16,121]], kind: 'hedge', h: 1.5 },
    { pts: [[-36,89],[-31,99],[-20,93]], kind: 'trees', gap: 6 },
    // low wall round the front of Applegreen
    { pts: [[-9.4,-31.6],[-7,-25],[-3.7,-18.7],[0,-16.6],[6,-15.6],[12,-13.4],[23.6,-12.7]], kind: 'wall', h: 0.7, color: 0xa39a8c },
    { pts: [[-7.4,-30],[-5.4,-24.6],[-2.4,-19.4]], kind: 'hedge', h: 0.9 },
    { pts: [[22.5,-29],[24.5,-45],[24.8,-54],[4,-68]], kind: 'fence', h: 1.6, color: 0x8d9199 },
    // parapets where the road crosses the Banoge
    { pts: [[24,-12.8],[39.4,-14.2]], kind: 'stone', h: 1 },
    { pts: [[25,1.9],[37.8,0.4]], kind: 'stone', h: 1 },
    // railings round the dry patch at the school car park, and its kerbside
    { pts: [[49,-16.4],[60,-17],[60,-19.6],[52.4,-31],[49,-16.4]], kind: 'railing', h: 0.9 },
    { pts: [[64,-16.4],[73.5,-16.2]], kind: 'railing', h: 0.9 },
    { pts: [[31.2,12],[37.5,68]], kind: 'hedge', h: 1.4 },
    { pts: [[37,11.6],[42,66]], kind: 'hedge', h: 1.4 },
    // parked cars
    { pts: [[28,21],[34.8,62]], kind: 'cars', fill: 0.8 }, // Aldi, by the green strip
    { pts: [[17.5,60],[20,72]], kind: 'cars', fill: 0.9 },
    { pts: [[51,83.5],[74,84.5]], kind: 'cars', fill: 0.8 },
    { pts: [[60,-41],[74,-39]], kind: 'cars', fill: 0.9 }, // school car park
    { pts: [[59,-36],[73,-34]], kind: 'cars', fill: 0.8 },
    { pts: [[63,-57],[77,-55]], kind: 'cars', fill: 0.8 },
    { pts: [[64,-51],[77,-49]], kind: 'cars', fill: 0.8 },
    { pts: [[84,-56],[82.6,-40]], kind: 'cars', fill: 0.8 },
    { pts: [[60.5,-26.4],[71,-25.4]], kind: 'cars', fill: 0.9 },
    { pts: [[-19,-79],[-15.5,-68]], kind: 'cars', fill: 0.8 }, // retail park
    { pts: [[-9,-101],[-6,-88]], kind: 'cars', fill: 0.7 },
    { pts: [[6,-101],[9,-88]], kind: 'cars', fill: 0.6 },
    { pts: [[-31,75],[-53,84.5]], kind: 'cars', fill: 0.5 }, // behind the restaurant
  ],
  trees: [
    // between Coach Road and Aldi
    [14.6,18.4,'round',0.7], [15,26.5,'round',0.9], [16.4,32,'round',0.8], [15.6,37,'bush',1.4], [17.6,44,'round',0.8], [17,50.5,'bush',1.5],
    [18.6,10,'bush',1.5], [22,6,'bush',1.4], [14.4,13,'bush',1.3], [12.4,23,'bush',1.2], [19.6,48,'bush',1.3],
    [9.8,16,'bush',1.2], [9.4,20,'bush',1.4], [10,26,'bush',1.3], [11.4,29.6,'bush',1.5], [12.2,34,'bush',1.2], [12.6,38.4,'bush',1.5], [13.2,42.6,'bush',1.3], [14,46.4,'bush',1.4],
    [15.4,53,'bush',1.4], [12.4,10.4,'bush',1.3], [15.6,7.6,'bush',1.4], [19,5,'bush',1.2], [12.8,18.6,'bush',1.6], [17.4,22.6,'bush',1.5], [18.6,29.6,'bush',1.5], [16.4,41,'bush',1.6],
    // corner bed outside the restaurant
    [-8.2,35.6,'bush',0.8], [-6.2,35,'bush',0.9], [-7.2,37.6,'bush',0.9], [-5.4,38.4,'bush',0.8], [-6.4,40.2,'bush',0.8],
    // the bigger trees on the bank beside the car wash and the river
    [14,-17.2,'round',1.1], [18.6,-18,'tall',1.1], [22.6,-16.8,'round',1.2], [21.6,-22.5,'tall',1.2], [9,-18,'round',0.8],
    [11.6,-19.6,'round',0.9], [16.6,-22,'round',1], [22.4,-26.4,'round',1.1], [5.6,-18.6,'round',0.7],
    // shrubs on the lower, western part of the bank
    [12,-16,'bush',1.2], [7.4,-17,'bush',1.3], [3,-18.4,'bush',1.4], [0.4,-19.4,'bush',1.2], [-1.6,-22.4,'bush',1.4], [-3.4,-25.6,'bush',1.2], [-5.2,-29.6,'bush',1.3], [16.4,-15.4,'bush',1.2], [20.4,-15,'bush',1.3], [20,-20,'bush',1.5],
    [-33,-57,'ornamental',1.1], // roadside corner of the cemetery
    // by the slate-roofed building and the bridge
    [95.6,-17.5,'round',0.8], [94.8,-25,'round',0.9],
  ],
  cars: [
    { x: -18.4, z: -9, h: 0.2, model: 'van', color: 0xe9e8e3 }, // forecourt on the west side
    { x: -28, z: -17.4, h: 1.4, model: 'van', color: 0x2f4f8a }, // furniture shop yard
    { x: -10.4, z: -33.6, h: 0.5, color: 0xe9e8e3 }, // Applegreen, by the wall
    { x: 14.5, z: -63, h: 1.4, model: 'van', color: 0xe9e8e3 },
  ],
};

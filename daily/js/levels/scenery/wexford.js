// What stands around this junction: The road from the test centre turning right onto New Line Road (R733), Wexford. STOP sign.
// A leafy edge-of-town junction: grass verges and thick trees on every corner, the backs of the Whitemill Road homes to the west,
// the new Scholars Way estate behind the trees to the north, and the test centre back down the side road.
// Footprints come from OpenStreetMap (© OpenStreetMap contributors); ground, trees and hedges follow the aerial photo. In the level's own metres.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    { pts: [[5,190],[-11.9,174],[10.7,150.2],[3.6,142.6],[21.8,121.8],[51,149.6],[35,166.4],[31.1,162.8],[20.1,174.4],[23.9,178],[20.6,181.5],[16.6,177.8]], h: 6, kind: 'shed' }, // Joyces, retail, electronics
    { pts: [[-91.8,8.5],[-99,3.5],[-92.5,-4.3],[-86,0.5]], h: 5.4, kind: 'house' },
    { pts: [[-71.8,28.5],[-67.4,21.1],[-52.6,29.9],[-57.6,38.4],[-64.8,34.1],[-64.2,33.1]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-87,85.8],[-93.7,83.2],[-95.4,87.8],[-101.2,85.5],[-96.5,73.4],[-84.1,78.2]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[1.6,71.7],[6.3,64.3],[20.6,73.3],[15.2,81.7],[7.6,76.9],[8.2,75.9]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-18.7,114.3],[-15.2,106.6],[-2.6,112.4],[-6.9,121.9],[-12.8,119.2],[-12,117.4]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-121.5,76],[-116.8,64.7],[-103.1,70.4],[-106.6,78.7],[-115.5,75],[-116.7,78]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-91.7,29.8],[-88.1,20.4],[-79.1,23.8],[-78.4,21.9],[-75.1,23.2],[-79.4,34.6]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[76.4,140.6],[60.6,126.3],[68.8,117.2],[84.6,131.5]], h: 3, kind: 'bungalow', garden: false },
    { pts: [[-61.1,97.1],[-57.7,88.7],[-45.1,93.9],[-49.2,104],[-55,101.6],[-54.8,99.7]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-14.2,61.9],[-9.7,55],[-5.4,57.7],[-3.6,54.8],[0.6,57.5],[-5.7,67.3]], h: 3, kind: 'bungalow', roof: 0x5b4a44 }, // home on Whitemill Road, brown roof
    { pts: [[-140.1,64.5],[-137.2,56],[-123.4,61.6],[-126.8,70.1]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-53.9,38.9],[-49.4,31.1],[-46,33.1],[-44.9,31.1],[-40.7,33.6],[-42.2,36.1],[-36.8,39.2],[-40.9,46.4]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-53.6,23.1],[-49.4,15.4],[-44,18.4],[-48.2,26.1]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[29.7,99.8],[35.4,93.4],[48.3,105],[42.6,111.4]], h: 3, kind: 'bungalow', roof: 0x5b4a44, garden: false }, // low building on its own plot between the two roads
    { pts: [[-27.9,109.8],[-43.2,104.1],[-40.1,95.8],[-24.8,101.5]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[-35.8,50.1],[-31.5,43],[-15.7,52.5],[-19.9,59.6]], h: 3, kind: 'bungalow', roof: 0x5c5a62 }, // home on Whitemill Road
    { pts: [[83.6,83.2],[74.3,74.8],[79.3,69.2],[88.6,77.5]], h: 3, kind: 'bungalow', wall: 0xf5f3ec, garden: false, front: [66, 92] }, // small white house next to the test centre
    { pts: [[120.7,118.1],[104.7,104.8],[110,98.3],[126,111.6]], h: 3.4, kind: 'school', wall: 0xe6dccb, roof: 0x8d959f, front: [100, 122] }, // second long low building in the same yard
    { pts: [[100.1,100.7],[85.6,87.6],[91,81.5],[105.6,94.6]], h: 3.2, kind: 'school', wall: 0xd9d6cf, roof: 0x6b6f77, front: [80, 105] }, // RSA driving test centre: long and low, grey pitched roof
    { pts: [[50.1,50.1],[45.6,46.6],[49,42.4],[53.4,45.9]], h: 2.4, kind: 'garage' }, // outbuilding under the trees
    { pts: [[-108.3,3.6],[-105.4,4.9],[-103.5,0.5],[-106.4,-0.8]], h: 2.4, kind: 'garage' },
    { pts: [[-67.6,13.5],[-64.9,8.8],[-72.9,4.3],[-77.2,8]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[-135.8,-16.2],[-129.6,-14.1],[-132.2,-6.5],[-138.4,-8.6]], h: 5.4, kind: 'house' },
    { pts: [[-142.1,-18.3],[-135.8,-16.2],[-138.4,-8.6],[-144.6,-10.7]], h: 5.4, kind: 'house' },
    { pts: [[-116.8,-10],[-110.6,-8],[-113.2,-0.3],[-119.4,-2.4]], h: 5.4, kind: 'house' },
    { pts: [[-123,-12.1],[-116.8,-10],[-119.4,-2.4],[-125.6,-4.5]], h: 5.4, kind: 'house' },
    { pts: [[-106.2,21.1],[-100,23.1],[-102.5,30.8],[-108.8,28.7]], h: 5.4, kind: 'house' },
    { pts: [[-112.4,19],[-106.2,21.1],[-108.8,28.7],[-115,26.6]], h: 5.4, kind: 'house' },
    { pts: [[-127.4,16.2],[-121,17.7],[-122.7,25.5],[-129.1,24.1]], h: 5.4, kind: 'house' },
    { pts: [[-133.8,14.8],[-127.4,16.2],[-129.1,24.1],[-135.5,22.6]], h: 5.4, kind: 'house' },
    { pts: [[-145.1,13.9],[-138.7,15.3],[-140.5,23.1],[-146.9,21.7]], h: 5.4, kind: 'house' },
    { pts: [[-151.5,12.4],[-145.1,13.9],[-146.9,21.7],[-153.3,20.3]], h: 5.4, kind: 'house' },
    { pts: [[-55.8,6.6],[-57.8,9.8],[-53,12.8],[-51,9.5]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[57.2,62.5],[62.7,55.7],[54.1,48.6],[48.5,55.3]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x5b4a44, garden: false, front: [44, 74] }, // house beside the test centre road
    { pts: [[62.7,55.7],[68.2,60.1],[67.1,61.4],[68.7,62.7],[64.1,68.3],[57.2,62.5]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x5b4a44, garden: false, front: [44, 74] }, // its other half
    { pts: [[-8.9,51.6],[-5.6,46.9],[-2.4,49.1],[-5.6,53.9]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[75.6,61.7],[78.9,64],[77.5,65.9],[74.3,63.7]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[63,-125.3],[70.1,-133.9],[75,-129.8],[68,-121.2]], h: 5.4, kind: 'house' },
    { pts: [[57.8,-129.4],[64.9,-138],[70.1,-133.9],[63,-125.3]], h: 5.4, kind: 'house' },
    { pts: [[52.6,-133.7],[59.6,-142.3],[64.9,-138],[57.8,-129.4]], h: 5.4, kind: 'house' },
    { pts: [[35,-148.4],[42.1,-157],[47.3,-152.7],[40.2,-144.1]], h: 5.4, kind: 'house' },
    { pts: [[40.2,-144.1],[47.3,-152.7],[52.5,-148.5],[45.4,-139.9]], h: 5.4, kind: 'house' },
    { pts: [[45.4,-139.9],[52.5,-148.5],[57.5,-144.5],[50.4,-135.8]], h: 5.4, kind: 'house' },
    { pts: [[42.7,-100.3],[37.4,-104.9],[47.9,-116.8],[50.9,-114.2],[47.3,-110],[49.4,-108.1]], h: 5.4, kind: 'house' },
    { pts: [[31.9,-109.7],[37.4,-104.9],[47.9,-116.8],[44.5,-119.7],[40.9,-115.6],[38.8,-117.5]], h: 5.4, kind: 'house' },
    { pts: [[20.1,-119.3],[25.6,-114.5],[36.1,-126.4],[32.7,-129.4],[29.1,-125.2],[26.9,-127.1]], h: 5.4, kind: 'house' },
    { pts: [[30.9,-109.9],[25.6,-114.5],[36.1,-126.4],[39.1,-123.8],[35.5,-119.6],[37.6,-117.8]], h: 5.4, kind: 'house' },
    { pts: [[6.8,-129.8],[12.3,-124.9],[22.8,-136.9],[18.6,-138.8],[15.9,-135.7],[13.7,-137.6]], h: 5.4, kind: 'house' },
    { pts: [[17.7,-120.4],[12.3,-124.9],[22.8,-136.9],[25.8,-134.3],[22.2,-130.1],[24.4,-128.2]], h: 5.4, kind: 'house' },
    { pts: [[-6.6,-139.9],[-1.1,-135.1],[9.4,-147.1],[5.1,-149],[2.4,-145.9],[0.3,-147.8]], h: 5.4, kind: 'house' },
    { pts: [[4.2,-130.6],[-1.1,-135.1],[9.4,-147.1],[12.4,-144.5],[8.8,-140.2],[10.9,-138.4]], h: 5.4, kind: 'house' },
    { pts: [[-15.7,-142.1],[-19.9,-148.8],[-11.3,-154.3],[-9.9,-151.9],[-6.4,-154.1],[-3.7,-149.8]], h: 5.4, kind: 'house' },
    { pts: [[68.3,-88.9],[78.3,-68.5],[61.3,-60.1],[51.2,-80.5]], h: 8.2, kind: 'flats', wall: 0xe6dccb, shape: 'gable', roof: 0x4f5663 }, // Scholars Way, new block
    { pts: [[47.4,-78.8],[57.5,-58.4],[40.5,-50],[30.4,-70.4]], h: 8.2, kind: 'flats', wall: 0xb06a52, shape: 'gable', roof: 0x4f5663 }, // Scholars Way, new block
    { pts: [[23.5,-67.4],[33.6,-47],[16.6,-38.6],[6.5,-59]], h: 8.2, kind: 'flats', wall: 0xe6dccb, shape: 'gable', roof: 0x4f5663 }, // Scholars Way, new block
    { pts: [[-6.4,-62.9],[-20.1,-44.7],[-35.3,-56.1],[-21.7,-74.3]], h: 5.5, kind: 'flats', wall: 0xa9a69e, roof: 0x9a968c, shape: 'flat' }, // Scholars Way, still being built: bare blockwork
    { pts: [[-25.9,-77.2],[-39.5,-58.9],[-54.7,-70.3],[-41.1,-88.6]], h: 5.5, kind: 'flats', wall: 0xa9a69e, roof: 0x9a968c, shape: 'flat' }, // Scholars Way, still being built: bare blockwork
    { pts: [[-47.8,-92.9],[-61.4,-74.7],[-76.7,-86.1],[-63,-104.3]], h: 2.8, kind: 'flats', wall: 0xa9a69e, roof: 0x9a968c, shape: 'flat' }, // Scholars Way, still being built: bare blockwork
    { pts: [[-70.5,-108.4],[-84.1,-90.2],[-99.4,-101.6],[-85.7,-119.8]], h: 2.8, kind: 'flats', wall: 0xa9a69e, roof: 0x9a968c, shape: 'flat' }, // Scholars Way, still being built: bare blockwork
  ],
  areas: [
    { pts: [[-60,-14],[0,1],[-2,14],[2,28],[8,38],[-1,37],[-10,28],[-19,19],[-38,7],[-60,-4]], kind: 'field', color: 0x7da854 }, // open grass, left corner
    { pts: [[0,4],[28,7],[56,24],[50,29],[24,15],[17,16],[14,22],[18,30],[38,54],[34,58],[8,32],[-1,18]], kind: 'field', color: 0x7da854 }, // open grass, right corner
    { pts: [[-84,-24],[-60,-16],[0,-1],[27,3],[64,0],[84,-5],[100,-3],[118,-12],[118,-30],[96,-22],[70,-22],[58,-15],[20,-9],[-30,-18],[-56,-29],[-84,-37]], kind: 'field', color: 0x7da854 }, // verge behind the walking and cycling path
    { pts: [[-150,-5],[-62,2],[-44,12],[-34,24],[-14,42],[-5,45],[25,72.5],[17,86],[-20,72],[-60,56],[-105,38],[-150,30]], kind: 'lawn' }, // back gardens, Whitemill Road
    { pts: [[-4,-22],[-20,-28],[-40,-44],[-62,-53],[-130,-66],[-150,-90],[-90,-135],[-40,-118],[0,-75],[40,-92],[100,-100],[94,-42],[62,-24]], kind: 'gravel', color: 0xbfa983 }, // building site ground round the new blocks
    { pts: [[62,-24],[94,-42],[100,-100],[40,-92],[4,-72],[2,-46],[-2,-36]], kind: 'grass' }, // finished side of the estate
    { pts: [[-4,-20],[-2,-36],[20,-37],[50,-40],[66,-34],[62,-20],[44,-15.5],[20,-16.5]], kind: 'scrub', trees: 11, color: 0x879a58 }, // rough ground behind the hedge
    { pts: [[-60.4,-51.5],[-63.9,-42.5],[-83.3,-45.5],[-113.2,-53.5],[-133.4,-61],[-150,-80],[-126.9,-75.6],[-85.8,-61.1]], kind: 'scrub', trees: 14, color: 0x7d9460 }, // the estate's rain basin: a grass hollow, dry most of the time
    { pts: [[-140,-56],[-104,-43.5],[-84,-37],[-70,-39],[-56,-29],[-46,-24.5],[-30,-18.5],[-12,-13.5],[2,-10.5],[20,-9],[44,-8.5],[60,-15.5],[62,-20],[44,-15.5],[20,-16.5],[-4,-20],[-20,-29],[-34,-42],[-62,-43],[-84,-45],[-114,-53],[-140,-64]], kind: 'wood', trees: 0 }, // the thick belt of trees along New Line Road
    { pts: [[62,-20],[70,-23],[95,-22],[118,-30],[150,-50],[150,-75],[94,-50],[74,-52],[64,-36]], kind: 'wood' }, // trees north of the roundabout
    { pts: [[-10.6,-14.5],[-23.3,-23.5],[-36.8,-34],[-45.8,-41],[-62,-46.9],[-62.3,-48.3],[-45.2,-42.7],[-36,-35.6],[-22.5,-25.1],[-9.8,-16.1]], kind: 'water' }, // stream among the trees
    { pts: [[-104,-14],[-74,-10.5],[-60,-5],[-47,-1],[-38,6],[-28,10.5],[-19,17],[-11,24],[-7,31],[-1,37],[-6,43],[-13,42],[-28,28],[-36,17],[-44,11],[-56,3],[-78,1],[-100,-6]], kind: 'wood', trees: 0 }, // trees between the back gardens and the junction
    { pts: [[17,16],[24,14.8],[33,18],[44.6,25.6],[51.2,30],[56,34.6],[65.2,41.3],[75.9,43.9],[105.1,73.6],[120.8,84.5],[134,98],[134.6,111.9],[121.1,99.4],[109,90.5],[91.8,74],[78.9,63],[67,51],[52,41],[45,37],[43,48],[41,56],[37,50],[31,41],[25,34],[17,27],[14.5,21]], kind: 'wood', trees: 0 }, // the wood on the right of the drive, running on behind the houses
    { pts: [[24.2,20.7],[43.4,29.4],[48.9,35.1],[69.7,51.2],[93.6,71.4],[94.4,72.6],[70.5,52.4],[49.7,36.3],[44.2,30.6],[25,21.9]], kind: 'water' }, // stream through that wood
    { pts: [[1.5,37.5],[-5,44.5],[10,56],[25,72.5],[36,75],[24,61.5],[9,44]], kind: 'grass', color: 0x6f9a4a }, // long grass strip between the road wall and the gardens
    { pts: [[25,72.5],[36,75.5],[43,84],[38,92],[28,92],[19,86]], kind: 'wood', trees: 4 }, // big clump at the end of the strip
    { pts: [[-13,53],[-9,56],[1,50],[8,55],[24,71.5],[20,78],[2,64],[-2,60],[-13,57]], kind: 'gravel' }, // back yards
    { pts: [[42,59],[49,54],[69,69],[64,78],[56,81]], kind: 'gravel' }, // drive of the house beside the road
    { pts: [[60,81],[66,75],[84,85],[74,95]], kind: 'lawn' }, // garden before the test centre
    { pts: [[74,96],[86,84],[92,76],[134,112],[116,134],[94,117]], kind: 'paved' }, // test centre yard
    { pts: [[30,4.8],[50,3.4],[57,3],[56,17],[52.5,17]], kind: 'paved', color: 0x9a968e }, // paved island before the roundabout
  ],
  lines: [
    { pts: [[0.6,36],[8.7,43.3],[26,63.2],[35.5,74]], kind: 'stone', h: 1 }, // wall at the back of the footpath, left of the side road
    { pts: [[0.6,36],[-5,44.5],[10,56],[25,72.5],[17,85.5]], kind: 'fence' }, // back fences of the gardens
    { pts: [[-55,27],[-41,33],[-36,43]], kind: 'hedge' },
    { pts: [[-36,43],[-30,33]], kind: 'hedge' },
    { pts: [[-16,54],[-13,43]], kind: 'hedge' },
    { pts: [[-76,24],[-68,3]], kind: 'hedge' },
    // trees between the gardens and the junction, in rows from the open grass back to the gardens
    { pts: [[-72,-7],[-60,-3],[-46,2],[-37,8],[-27,12.5],[-18.5,19],[-11,25.5],[-7.5,32],[-4,37.5]], kind: 'trees', gap: 1.8, tree: 'bush', size: 1.3 },
    { pts: [[-96,-9],[-76,-7],[-60,-2],[-47,3],[-39,9],[-29,14],[-20,20.5],[-12.5,27.5],[-7,36]], kind: 'trees', gap: 4.4, size: 1 },
    { pts: [[-92,-4],[-72,-1],[-56,1.5],[-46,8],[-37,13.5],[-28,20],[-19,28],[-11,38]], kind: 'trees', gap: 4.6, size: 1.1 },
    { pts: [[-36,18],[-28,26],[-18,35.5],[-12,40.5]], kind: 'trees', gap: 4.6, size: 1 },
    // the belt along New Line Road: a bushy foot, then three rows of trees
    { pts: [[-56,-28],[-46,-24],[-30,-18],[-12,-13],[2,-10.2],[20,-8.9],[44,-8.5],[60,-15.4]], kind: 'trees', gap: 1.7, tree: 'bush', size: 1.5 },
    { pts: [[-100,-43.5],[-84,-38.5],[-70,-40],[-56,-30.5],[-46,-26],[-30,-20],[-12,-15],[2,-12],[20,-10.8],[44,-10.4],[60,-17]], kind: 'trees', gap: 4.2, size: 1 },
    { pts: [[-120,-54],[-84,-42.5],[-68,-42],[-54,-35],[-42,-30],[-28,-23.5],[-14,-19],[0,-15.5],[20,-14.5],[44,-13.8],[60,-19]], kind: 'trees', gap: 4.4, size: 1.1 },
    { pts: [[-58,-41],[-46,-37],[-32,-31],[-22,-26.5],[-10,-22]], kind: 'trees', gap: 4.4, size: 1.1 },
    // the wood on the right
    { pts: [[33,18.5],[23,15.5],[16,18],[15.5,24],[19,29],[26,34.5],[33,42.5],[38,50.5]], kind: 'trees', gap: 1.9, tree: 'bush', size: 1.3 },
    { pts: [[62,40],[52,31.5],[44,26.5],[33,20],[23.5,17.5],[18,21],[19,27],[27,33.5],[34,41.5],[39.5,51]], kind: 'trees', gap: 4.2, size: 1 },
    { pts: [[112,82],[96,69],[78,54],[60,43],[50,35],[40,28],[30,24],[25,25],[32,32],[39,40],[42,49]], kind: 'trees', gap: 4.6, size: 1.1 },
    { pts: [[21,23],[29,30],[37,37],[41,44]], kind: 'trees', gap: 4.4, size: 1.1 },
    { pts: [[30,20.5],[38,26],[46,34]], kind: 'trees', gap: 4.4, size: 1.1 },
    { pts: [[124,97],[108,86],[92,71],[76,58],[62,47],[50,39.5],[42,33]], kind: 'trees', gap: 5, size: 1 },
    { pts: [[-11.3,-14],[-9.3,-16.8]], kind: 'stone', h: 0.7 }, // where the stream goes under the road
    { pts: [[2,-46],[-3,-34],[-20,-32],[-42,-47],[-62,-55]], kind: 'palisade' }, // building site fence
    { pts: [[73,11],[88,16]], kind: 'hedge', h: 0.8 }, // low planting on the roundabout
    { pts: [[71,19],[86,22]], kind: 'hedge', h: 0.8 },
    { pts: [[42.3,59.8],[50.1,50.1]], kind: 'wall' },
    { pts: [[42.3,59.8],[46,64.3]], kind: 'wall' },
    { pts: [[59.5,81.2],[65.1,87.7],[67.6,87.9]], kind: 'wall' },
    { pts: [[59.5,81.2],[74.3,63.7]], kind: 'hedge' },
    { pts: [[70.1,90.9],[73.3,96.2],[91.8,75.1]], kind: 'wall' },
    { pts: [[85.5,110.4],[95.3,118.5]], kind: 'wall' }, // front wall of the test centre
    { pts: [[91.8,75.1],[108.8,91.8],[121.1,99.4],[128.1,107.2]], kind: 'wall' },
    { pts: [[83,95],[97,107]], kind: 'cars', fill: 0.6 }, // test centre car park
    { pts: [[104,113],[113,121]], kind: 'cars', fill: 0.5 },
  ],
  trees: [
    [27, -5.9, 'round', 0.7], // the one tree out on the verge
    [-5, 41, 'round', 0.9],
    [-9.5, 36, 'round', 1],
    [-14, 39.5, 'tall', 1],
    [66, -17, 'round', 1.1],
    [82, -23, 'round', 1.2],
    [14.5, 28.6, 'bush', 1.2],
    [15.2, 18.5, 'bush', 1.1],
    [19, 14.6, 'bush', 1.1],
    [27, 38.5, 'bush', 1.3],
    [35, 50, 'bush', 1.2],
    [12, 52, 'bush', 1.1],
    [19, 60, 'bush', 1.3],
    [57, 76, 'round', 0.9],
    [70, 84, 'ornamental', 1],
    [75, 90, 'round', 0.8],
    [-48, 47, 'round', 0.7],
    [-73, 45, 'round', 0.8],
    [-84, 12, 'round', 1.1],
  ],
  cars: [
    { x: 50, z: 63, h: 0.8 }, // on the drive of the house by the road
    { x: -4, z: 53, h: 2.4 },
    { x: -70, z: 35, h: 0.5 },
    { x: -63, z: 41, h: 2.2 },
  ],
};

// What stands around this junction: Newry Road (R215) turning right into Racecourse Road, Dundalk. No signals; STOP for drivers coming out.
// Footprints come from OpenStreetMap (© OpenStreetMap contributors); ground, hedges, trees and cars were placed by eye from an aerial photo. In the level's own metres.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    { pts: [[-8,84.2],[-9,84.1],[-9.1,85.6],[-10.9,85.6],[-12.2,85.6],[-13.7,83.7],[-20.1,83],[-20,72.6],[-14.5,72.7],[-14.5,67.8],[-7.8,68]], h: 5.4, kind: 'house', wall: 0xf1ece0, garden: false }, // Milestone House, at the end of the terrace row
    { pts: [[-27.9,-86.4],[-25.2,-86.4],[-25.2,-90.4],[-20.4,-90.3],[-20.5,-86.3],[-16,-86.3],[-15.9,-92.6],[-7.9,-92.5],[-8.1,-78.3],[-16.5,-78.4],[-16.4,-80.2],[-26,-80.3],[-28,-81.9]], h: 5.4, kind: 'house', garden: false }, // on the corner of the side road opposite
    { pts: [[-36.5,-49.4],[-43.4,-54.3],[-38,-62],[-31,-57.1]], h: 5.4, kind: 'house' },
    { pts: [[-24.2,-43.2],[-15.3,-46.3],[-13.3,-40.3],[-22.1,-37.3]], h: 5.4, kind: 'house', wall: 0xf5f3ec, garden: false }, // house at the end of the green strip
    { pts: [[-31.5,-48.3],[-25.8,-55.1],[-24.2,-53.8],[-20.4,-50.6],[-26.1,-43.8]], h: 4.6, kind: 'house', roof: 0x3f454f, garden: false }, // small slate house behind it
    { pts: [[-35,-19.7],[-31.9,-33],[-28.5,-32.2],[-27.9,-34.8],[-23.1,-33.7],[-26.7,-17.8]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58, garden: false }, // house down the lane behind the green strip
    { pts: [[67.7,-126.9],[70.2,-131.8],[74.9,-129.5],[78.4,-136.7],[87.1,-132.4],[81.2,-120.3]], h: 5.4, kind: 'house' },
    { pts: [[35.3,-70.6],[39.7,-80],[47.7,-74.8],[41.8,-66.2]], h: 4.2, kind: 'shed', wall: 0xd6d3ca, roof: 0xd9d8d2, front: [58, -60] }, // workshop, pale roof
    { pts: [[40.2,-64],[41.8,-66.2],[47.8,-74.8],[55.2,-69.7],[47.6,-58.8]], h: 4.2, kind: 'shed', wall: 0xc9ccd1, roof: 0x5f7f84, front: [58, -60] }, // workshop, blue-green roof
    { pts: [[43,-79.5],[48.2,-86.6],[54.4,-82.1],[57.4,-86.2],[61.9,-82.8],[58.9,-78.7],[63.6,-75.3],[58.4,-68.2]], h: 4.2, kind: 'shed', wall: 0xd6d3ca, roof: 0x8a8984, front: [70, -78] }, // workshop
    { pts: [[7.4,-111],[19.2,-109.8],[18.7,-105.6],[12.7,-104.7],[7.3,-105.2]], h: 5.4, kind: 'house' },
    { pts: [[13.4,-71.1],[13.7,-79.1],[17.1,-78.9],[17.5,-89.6],[26.8,-89.3],[26.1,-70.6]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58, garden: false }, // house among trees
    { pts: [[34.6,-85.9],[43.5,-98.2],[51.5,-92.4],[42.6,-80.1]], h: 4.6, kind: 'shed', wall: 0xc9ccd1, roof: 0xb98f72, front: [58, -80] }, // shed with a rusty roof
    { pts: [[13.7,-64.7],[26.9,-64.8],[26.9,-57.3],[24.6,-57.3],[24.7,-54.6],[13.8,-54.5]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x4f5663, garden: false }, // house with a paved front
    { pts: [[31.2,-45.8],[34.7,-51.1],[36.5,-49.9],[41.7,-57.8],[46.8,-54.4],[41.5,-46.5],[43.1,-45.5],[39.9,-40.8],[34.9,-44.2],[34.5,-43.6]], h: 5, kind: 'house', wall: 0xe6dccb, roof: 0x474d58, garden: false }, // slate-roofed building with a yard in front
    { pts: [[29,-45.6],[39.1,-41],[36.1,-36.3],[27.4,-40]], h: 3, kind: 'shed', shape: 'flat', wall: 0xe6dccb, roof: 0xdedcd2, front: [44, -34] }, // low shed, pale flat roof
    { pts: [[7.7,-48.5],[20.2,-48.6],[20.3,-28.2],[7.8,-28.1]], h: 4.6, kind: 'shed', wall: 0xd6cdbb, roof: 0x7d8288, front: [36, -36] }, // long shed in the wedge between the roads
    { pts: [[-25.7,133.5],[-28.2,133.4],[-28.2,129.8],[-34.6,129.8],[-34.5,122.5],[-17.1,122.8],[-17.3,136.5],[-25.7,136.3]], h: 5.4, kind: 'house' },
    { pts: [[-16.9,107],[-17.1,120],[-26.3,119.9],[-26.1,106.9]], h: 5.4, kind: 'house' },
    { pts: [[-16.8,105.6],[-29.3,105.4],[-29.1,94.8],[-16.6,95]], h: 5.4, kind: 'house' },
    { pts: [[-15.8,44.7],[-15.6,36.4],[-6.9,36.6],[-7.1,44.9]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x474d58 }, // terrace, five houses straight onto the footpath
    { pts: [[-16.1,58.1],[-7.4,58.3],[-7.6,65.6],[-16.3,65.4]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x474d58 },
    { pts: [[-7.3,53.8],[-7.4,58.3],[-16.1,58.1],[-16,53.6]], h: 5.4, kind: 'house', wall: 0xb06a52, roof: 0x4f5663 },
    { pts: [[-7.2,49.4],[-7.3,53.8],[-16,53.6],[-15.9,49.2]], h: 5.4, kind: 'house', wall: 0xf5f3ec, roof: 0x474d58 },
    { pts: [[-7.1,44.9],[-7.2,49.4],[-15.9,49.2],[-15.8,44.7]], h: 5.4, kind: 'house', wall: 0xd7dcdf, roof: 0x4f5663 },
    { pts: [[24.1,134],[24.3,112.8],[29.4,112.9],[29.3,117],[32.2,117],[32,134]], h: 5, kind: 'shed' },
    { pts: [[27.6,78.8],[27.9,92.3],[19.7,92.5],[19.5,78.9]], h: 5.4, kind: 'house' },
    { pts: [[26.6,61.3],[26.8,71.2],[19.4,71.3],[19.2,61.4]], h: 5.4, kind: 'house' },
    { pts: [[32.5,51.2],[32.6,58.2],[26.5,58.3],[26.6,61.3],[19.2,61.4],[19,51.4]], h: 5.4, kind: 'house' },
    { pts: [[21.9,27],[20.7,27.1],[20.5,23.7],[21.7,23.6],[21.4,16.4],[32.2,15.9],[32.6,23.7],[44.6,23.1],[44.9,30.3],[32.9,30.9],[33.1,34.3],[32.4,34.3],[32.6,36.8],[24.7,37.1],[24.6,34.7],[22.3,34.8]], h: 6.2, kind: 'house', wall: 0xeee5d0, roof: 0x474d58, garden: false }, // the large house on the corner
    { pts: [[43.9,19.2],[46.7,14.1],[55.6,18.8],[52.9,24]], h: 2.4, kind: 'garage' }, // garage
    { pts: [[58.9,22.5],[71.9,15.4],[76.4,23.6],[63.4,30.6]], h: 4.5, kind: 'shed', wall: 0xb9b6ae, roof: 0x8d8a7e, front: [58, 42] }, // yard shed
    { pts: [[77.6,12.2],[112.3,-5.1],[117.2,4.8],[98,14.4],[100.2,18.9],[84.8,26.5]], h: 6.5, kind: 'shed', wall: 0xc9ccd1, roof: 0xc4c8cb, front: [90, 40] }, // the big shed behind the field
    { pts: [[97.2,99],[83.5,78.1],[96.4,69.7],[110.1,90.6]], h: 6, kind: 'shed', roof: 0xe2e3e1 },
    { pts: [[10.4,-154.1],[21.3,-154.2],[21.3,-145],[10.5,-145]], h: 5.4, kind: 'house' },
    { pts: [[-40.8,134.6],[-39.5,131.4],[-31.6,134.5],[-32.9,137.7]], h: 2.4, kind: 'garage' }, // garage
    { pts: [[-51.2,70.1],[-53.4,69.4],[-54.9,70.1],[-57,69.5],[-57.9,68.2],[-54,54.8],[-46.1,57.1],[-47.1,60.6],[-43.8,61.6],[-44.2,62.9],[-40.1,64],[-41.5,68.8],[-45.6,67.7],[-46.6,71.4],[-48.3,72.3],[-50.3,71.7]], h: 5.4, kind: 'house' },
    { pts: [[-111.1,111],[-103.7,99.5],[-102.5,100.2],[-93.1,106.3],[-82.4,113.2],[-78.4,115.7],[-84.7,127.9]], h: 9, kind: 'flats' }, // apartments
    { pts: [[-116.4,96.3],[-127,89.5],[-106.6,57.7],[-95.9,64.5],[-100.4,71.4],[-106.9,81.6],[-113.7,92.2]], h: 9, kind: 'flats' }, // apartments
    { pts: [[-92.4,61.9],[-103,55],[-82.6,23.2],[-71.9,30.1],[-76.5,37.2],[-83,47.2],[-89.6,57.5]], h: 9, kind: 'flats' }, // apartments
    { pts: [[-35.2,69.7],[-35.3,63.2],[-25.5,63.1],[-25.4,69.6]], h: 2.4, kind: 'garage', roof: 0xd9d3cb }, // garage at the top of the Milestone House lawn
    { pts: [[69.4,92.4],[66.1,88.3],[73.7,82.1],[77,86.2]], h: 3, kind: 'shed', roof: 0xb4c2c9 },
    { pts: [[8.6,-120.6],[14.5,-120.1],[14.3,-117.2],[18,-116.9],[17.6,-113.2],[14,-113.5],[13.8,-111.9],[7.9,-112.5]], h: 5.4, kind: 'house' },
    { pts: [[9.8,-134.2],[10.4,-141.1],[23.2,-139.9],[22.6,-133.1],[21.2,-133.3]], h: 5.4, kind: 'house' },
    { pts: [[9.2,-127.4],[9.8,-134.2],[21.2,-133.3],[20.6,-126.4],[18.3,-126.6]], h: 5.4, kind: 'house' },
    { pts: [[8.6,-120.6],[9.2,-127.4],[18.3,-126.6],[17.7,-119.8],[14.5,-120.1]], h: 5.4, kind: 'house' },
    { pts: [[71.4,-107.7],[62.6,-112],[64.9,-116.8],[60.6,-118.9],[62.9,-123.7],[76.1,-117.2],[74.4,-113.7],[75.6,-113.2],[74.3,-110.6],[73.1,-111.2]], h: 5.4, kind: 'house' },
    { pts: [[46.2,-133.5],[43,-133.4],[42.9,-137.3],[46.1,-137.4]], h: 2.4, kind: 'garage' }, // shed
    { pts: [[-51,-51.5],[-46.7,-48.5],[-49.3,-44.8],[-54.6,-46.4]], h: 5.4, kind: 'house' },
    { pts: [[-62.5,-70],[-66.8,-63.9],[-68.2,-62],[-73.9,-66],[-68.3,-74]], h: 5.4, kind: 'house' },
    { pts: [[-56.4,-68.7],[-60.9,-62.4],[-62.1,-60.6],[-66.8,-63.9],[-62.5,-70],[-61.1,-72]], h: 5.4, kind: 'house' },
    { pts: [[-60.9,-62.4],[-56.4,-68.7],[-55.5,-69.9],[-50.2,-66.2],[-55.5,-58.6]], h: 5.4, kind: 'house' },
    { pts: [[-48.2,-57.7],[-53,-61],[-47.5,-68.7],[-42.7,-65.4]], h: 5.4, kind: 'house' },
    { pts: [[-43.4,-54.3],[-48.2,-57.7],[-42.7,-65.4],[-38,-62]], h: 5.4, kind: 'house' },
    { pts: [[-81.8,-79.2],[-74.6,-90],[-68.2,-85.7],[-71.2,-81.2],[-67.1,-78.4],[-73.4,-69.1],[-77.5,-71.9],[-75.5,-74.9]], h: 5.4, kind: 'house' },
    { pts: [[-97.5,-93.1],[-92.9,-99.4],[-86.4,-94.8],[-91,-88.4]], h: 5.4, kind: 'house' },
    { pts: [[-76.9,-109.1],[-68.3,-102],[-71.9,-97.7],[-74.4,-99.7],[-76.7,-96.9],[-82.8,-102]], h: 5.4, kind: 'house' },
    { pts: [[-96.7,-106.1],[-91.3,-112.5],[-85.7,-107.8],[-91,-101.4]], h: 5.4, kind: 'house' },
    { pts: [[-108.2,-115],[-103.8,-121.1],[-93.2,-113.5],[-101.7,-101.7],[-107.2,-105.6],[-103.1,-111.4]], h: 5.4, kind: 'house' },
    { pts: [[-40,-97.7],[-30.1,-89.4],[-33.1,-85.7],[-43.1,-94]], h: 5.4, kind: 'house' },
    { pts: [[-26.2,-143.4],[-18.8,-143.8],[-19,-147.2],[-12.4,-147.5],[-11.8,-137.2],[-25.8,-136.4]], h: 5.4, kind: 'house' },
    { pts: [[-45,-132.9],[-38.3,-136.6],[-35.7,-131.9],[-42.4,-128.2]], h: 2.4, kind: 'garage' }, // garage
    { pts: [[-56.9,-118.1],[-50.6,-126.9],[-43.4,-121.8],[-44.3,-120.6],[-37.7,-115.9],[-43.2,-108.3]], h: 5.4, kind: 'house' },
    { pts: [[-71.9,-135.7],[-64.4,-141.3],[-61.4,-137.3],[-62.5,-136.5],[-59.5,-132.5],[-65.9,-127.7]], h: 5.4, kind: 'house' },
    { pts: [[37.7,66.9],[44.3,66.8],[44.6,71.3],[42.9,73.2],[37.7,73.7]], h: 3, kind: 'shed', shape: 'flat', roof: 0xe4e4df }, // store behind the houses
    { pts: [[-20.2,38],[-15.9,38],[-15.9,42],[-20.2,42]], h: 2.6, kind: 'house', shape: 'flat', roof: 0xb9b6ae, garden: false }, // back extensions of the terrace
    { pts: [[-20.6,45.4],[-16,45.4],[-16,48.8],[-20.6,48.8]], h: 2.6, kind: 'house', shape: 'flat', roof: 0xe4e4df, garden: false },
    { pts: [[-19.6,54.4],[-16.1,54.4],[-16.1,57.6],[-19.6,57.6]], h: 2.6, kind: 'house', shape: 'flat', roof: 0xb9b6ae, garden: false },
    { pts: [[19.6,-54],[23.8,-54],[23.8,-50.4],[19.6,-50.4]], h: 2.4, kind: 'garage', shape: 'flat', roof: 0xe9e8e3 }, // white store beside the paved front
  ],
  areas: [
    // pasture and rough ground west of the road
    { pts: [[-129.4,88.9],[-84.3,15.1],[-74.6,19],[-41.6,-14],[-38.2,-24.1],[-36,-42],[-46,-43],[-105.7,-54.9],[-162.4,-113.5],[-195.8,-147.9],[-258.8,20.9],[-201.5,32.1],[-181.7,35.8]], kind: 'field' },
    { pts: [[-74.6,19],[-40,49.4],[-31,36],[-27.5,24],[-24.5,8],[-23.5,-2],[-27.5,-3.5],[-28,-15],[-36.4,-17.8],[-38.2,-24.1],[-41.6,-14]], kind: 'wood', color: 0x6f9150, trees: 7 }, // open wood in rough grass
    // the long narrow green strip beside the Newry Road, and the lane behind it
    { pts: [[-7.3,35.8],[-7.3,-35],[-16.8,-35],[-17.6,-20],[-20.5,-4],[-23,8],[-26,24],[-29,35.8]], kind: 'lawn', color: 0x6ba455 },
    { pts: [[-14.6,-35],[-15.2,-20],[-17.6,-5],[-19.6,8],[-22.4,22],[-25,35.8],[-29.4,35.8],[-26,24],[-23,8],[-20.5,-4],[-17.6,-20],[-16.8,-35]], kind: 'grass', color: 0x7d9a50 }, // longer grass along the back of the strip
    { pts: [[-7.2,-35.6],[-17.3,-35.6],[-18.2,-20],[-21.1,-3.8],[-26.8,-3.8],[-26.6,-17.8],[-23,-33.7],[-26,-43.8],[-20.4,-50],[-7.2,-46.8]], kind: 'gravel', color: 0xa89c88 },
    // corner plot north of the lane: a pale paved square on the grass
    { pts: [[-12.4,-60],[-17,-63.2],[-24.4,-55.8],[-20.2,-51.8]], kind: 'paved', color: 0xcfc8b6 },
    // Milestone House yard and the house beside it
    { pts: [[-7.2,66],[-24,66],[-24,92],[-7.2,92]], kind: 'gravel', color: 0xb3a28e },
    { pts: [[-41,56],[-60,50],[-62,68],[-57,84],[-46,90],[-37,72]], kind: 'gravel' },
    { pts: [[-108,96],[-68,36],[-60,42],[-100,104]], kind: 'paved' }, // car park of the flats
    // the large corner house: lawn and shrubs in front, drive and yard behind
    { pts: [[7.3,43.6],[7.3,10],[8.6,7.2],[11,5.4],[15,3.8],[19,1.4],[24,-2],[33,-9],[43.4,-22],[46,-20.6],[66,9],[54,14],[46,31],[46,43.6]], kind: 'lawn' },
    { pts: [[17.8,-2.4],[22,-5.2],[27.6,3],[42,7],[49.4,12.8],[46,17],[43.6,22.8],[33,23],[32.4,15.4],[24,8.6]], kind: 'gravel', color: 0xa8937c },
    // the big field beside Racecourse Road, with a worn track down its near edge
    { pts: [[46.4,-26],[53.2,-35.2],[71.6,-61.8],[87.4,-80.2],[102,-39],[111,-9],[78,8],[70,5]], kind: 'field', color: 0xa6a56b },
    { pts: [[41.8,-25.2],[46.8,-31.4],[56,-23],[78,6],[72,10],[67,8]], kind: 'path', color: 0xb8a784 },
    // the yard behind the corner house
    { pts: [[46,30],[57,26],[64,33],[78,25.5],[85,28],[98,20],[118,6],[126,8],[122,24],[92,46],[66,58],[54,56],[46,50]], kind: 'gravel' },
    // gravel yard further down on the right
    { pts: [[7.2,93.4],[62,93.4],[62,150],[7.2,150]], kind: 'gravel', color: 0xa39a8c },
    // the wedge between the two roads: yards, with a planted tip
    { pts: [[7.2,-26],[14,-13.4],[22.8,-19.1],[25.6,-22.8],[32.2,-26.8],[60.4,-67.2],[66.4,-78],[52,-98],[30,-98],[27,-54],[7.2,-54]], kind: 'gravel', color: 0xab9680 },
    { pts: [[7.3,-10.6],[9.4,-10.4],[14.2,-13],[13.6,-21],[12.4,-27],[7.3,-27.6]], kind: 'grass', color: 0x7b9a55 },
    { pts: [[7.2,-49],[7.2,-68.6],[28.6,-68.6],[28.6,-49]], kind: 'paved', color: 0x9a958c },
  ],
  lines: [
    // the green strip: low wall at the footpath, hedge and trees along the back
    { pts: [[-7.5,35.8],[-7.5,-34.8]], kind: 'stone', h: 0.8 },
    { pts: [[-7.5,-34.8],[-17,-34.8],[-17.8,-20],[-20.8,-4]], kind: 'hedge', h: 1.3 },
    { pts: [[-21.4,-3],[-23.5,8],[-26.6,24],[-29.4,35]], kind: 'hedgerow', gap: 5.5, size: 0.9 },
    { pts: [[-7.5,36],[-15.6,36.1],[-30,36.1]], kind: 'wall', h: 1.6 },
    { pts: [[-28.4,-4.4],[-28.6,-15]], kind: 'post' },
    // back gardens of the terrace
    { pts: [[-20.4,45],[-33.4,45]], kind: 'fence' },
    { pts: [[-20.4,49.4],[-35.4,49.4]], kind: 'fence' },
    { pts: [[-19.8,53.8],[-36.4,53.8]], kind: 'fence' },
    { pts: [[-19.8,58.2],[-37,58.2]], kind: 'fence' },
    { pts: [[-31,37],[-37,50],[-38,62]], kind: 'hedgerow', gap: 7 },
    // Milestone House: garden walls and the hedge at the bottom of the lawn
    { pts: [[-7.5,86],[-7.5,91.6],[-41,91.6],[-36,64]], kind: 'wall', h: 1.5 },
    { pts: [[-22,90.6],[-40,90.6]], kind: 'hedge', h: 1.8 },
    // corner plot north of the lane, walled all round
    { pts: [[-7.5,-47.4],[-7.5,-57.4],[-10.6,-58.8],[-17,-63.4]], kind: 'wall', h: 1 },
    { pts: [[-17,-63.4],[-25.4,-55.6]], kind: 'hedge', h: 1.5 },
    { pts: [[-7.6,-47.2],[-19.6,-50.2]], kind: 'hedge', h: 1.5 },
    { pts: [[-37,-44],[-52,-43.4],[-105,-54]], kind: 'hedgerow', gap: 9 },
    { pts: [[-9,-73.4],[-20,-79.4]], kind: 'wall', h: 0.8 },
    // the corner house: tall hedge round the corner, broken by the drive
    { pts: [[7.9,43],[7.9,10.6],[9.2,7.9],[11.6,6.2],[15.2,4.5],[18.6,2.4]], kind: 'hedge', h: 1.8, color: 0x3f6f38 },
    { pts: [[24.6,-1.7],[33.2,-8.4],[38.8,-14.6],[43.6,-21]], kind: 'hedge', h: 1.8, color: 0x3f6f38 },
    { pts: [[45,-20.4],[55.6,-5],[65.6,9.4]], kind: 'hedgerow', gap: 7, size: 0.85 },
    { pts: [[29,2],[38,3.4],[50,11]], kind: 'hedge', h: 1.6 },
    { pts: [[51,13],[63.6,8.6]], kind: 'hedge', h: 2.2, color: 0x3f6f38 },
    { pts: [[14,41.6],[45,41.6]], kind: 'hedgerow', gap: 5 },
    // the field: hedge along Racecourse Road and along the far sides
    { pts: [[50.6,-30.4],[54.4,-35.8],[72.6,-62],[87,-79]], kind: 'hedge', h: 1.2 },
    { pts: [[78,8.6],[111,-8]], kind: 'hedgerow', gap: 8 },
    { pts: [[88.8,-76],[102.8,-38],[111.4,-10]], kind: 'post' },
    // the wedge between the roads
    { pts: [[7.5,-27.6],[7.5,-10.8],[9.4,-10.6],[14.4,-13.2],[22.8,-19.4],[26.4,-23.6]], kind: 'stone', h: 0.9 },
    { pts: [[7.5,-50],[7.5,-54]], kind: 'wall', h: 1 },
    { pts: [[7.5,-60],[7.5,-68.6],[28,-68.6]], kind: 'wall', h: 1 },
    { pts: [[29,-49],[29,-68]], kind: 'fence', h: 1.8 },
    { pts: [[44.4,-47.4],[50.4,-56.6]], kind: 'wall', h: 0.8 },
    { pts: [[7.9,-70.4],[7.9,-103]], kind: 'hedge', h: 1.7, color: 0x3f6f38 },
    // houses further down on the right
    { pts: [[7.5,45],[7.5,50]], kind: 'wall' },
    { pts: [[7.9,72.6],[7.9,92.6],[32,92.6]], kind: 'hedge', h: 1.8 },
    { pts: [[50,58],[66,60],[91,48],[120,27]], kind: 'hedgerow', gap: 9 },
    // cars outside the flats
    { pts: [[-101,82],[-76,45]], kind: 'cars', gap: 2.8, fill: 0.4 },
  ],
  trees: [
    [-14.5,-3,'ornamental',1.1], // the one small tree on the strip
    [-12.5,-37.6,'bush',1.2], [-15.4,-36.8,'bush',1], [-9.6,-46.6,'bush',1.3], [-25.2,-48.6,'round',0.8],
    [-27.4,-65,'round',0.8], [-36,-68,'round',0.8],
    [-24.6,28.6,'round',0.7], [-20.6,2,'round',0.6], [-21.4,14.4,'bush',1.3], [-24,24.2,'bush',1.5], [-19.4,-1,'bush',1],
    [-22.2,5.4,'bush',1.2], [-23.6,12.6,'bush',1.4], [-25.4,19.8,'bush',1.1], [-19.4,-7,'bush',1.2], [-18,-15,'bush',1.1], [-17,-26,'bush',1.3], // rough growth along the back of the strip
    // shrubs on the corner house lawn, and the trees round its drive
    [12.6,11,'bush',1.6], [13.4,14.6,'round',0.7], [11.8,19.4,'bush',1.4], [13.8,23.6,'bush',1.8], [12.4,29,'round',0.8], [16.6,33.6,'bush',1.6], [11.4,36,'bush',1.5], [18.4,8.6,'bush',1.7],
    [29.6,-1.4,'round',0.85], [34,-4.6,'round',0.9], [39.4,-11.6,'round',0.85], [44.4,-17.6,'round',0.9], [36.6,1.2,'round',1], [44.6,5.4,'round',0.95],
    [24,39,'conifer',1.1], [30,39.6,'conifer',1.2], [37,39.4,'round',1.1],
    // planted tip of the wedge
    [9.4,-13.4,'bush',1.4], [11.6,-14.8,'bush',1.7], [9.6,-16.8,'bush',1.9], [11.8,-18.6,'round',0.7], [9.6,-21,'bush',2], [11.2,-23.6,'round',0.75], [9.4,-25.6,'bush',1.5],
    // round the house further up on the right
    [11,-74,'bush',1.6], [10.6,-80,'round',1], [11,-87,'round',1.1], [11.4,-94,'round',1.2], [20,-94,'conifer',1.2], [28,-94,'round',1.2], [30,-84,'round',1.1], [30,-76,'round',1],
    // along Racecourse Road beyond the workshops, and by the yard entrance
    [68,-92,'round',1.2], [73,-97,'round',1.1], [64,-97,'tall',1.1], [89,-73,'round',1],
    [-10,-97,'round',1.2], [-18,-98,'round',1.1], [-28,-99,'round',1.2],
    [40,76,'round',1.1], [34,88,'round',1.1], [12,88,'round',1.1], [-12,96,'ornamental',1],
  ],
  cars: [
    { x: -24.2, z: -15.6, h: 0.1, model: 'van', color: 0xe9e8e3 }, // on the lane behind the strip
    { x: -24.6, z: -9, h: 0.05, color: 0xe9e8e3 },
    { x: 15.6, z: -23, h: 1.4, color: 0xaeb4bb }, // in the yard behind the wedge wall
    { x: 24.6, z: -33.4, h: 0.4, model: 'van', color: 0xe9e8e3 },
    { x: 11.4, z: -56.6, h: 1.57, color: 0xe9e8e3 }, // paved front of the house north of the shed
    { x: 42, z: 11.4, h: 0.5, color: 0xb04a3f }, // on the corner house drive
    { x: -21, z: 78, h: 0.4, color: 0xe9e8e3 }, // Milestone House yard
    { x: -51, z: 76, h: 1.2, color: 0xe9e8e3 },
    { x: 84.4, z: -73.4, h: -0.7, color: 0xe9e8e3 }, // parked at the top of the field
    { x: 50, z: 51.4, h: 1.2, color: 0xe9e8e3 }, // yard behind the corner house
    { x: 84, z: 40.6, h: 1.1, color: 0xaeb4bb },
  ],
};

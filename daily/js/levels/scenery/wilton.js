// What stands around this junction: Sarsfield Road turning right into Doughcloyne Industrial Estate, Wilton, Cork. No signals.
// Footprints and road names come from OpenStreetMap (© OpenStreetMap contributors), checked against an aerial photo, in the level's own metres.
// Left: a wide green with big trees, then the back gardens of Clifton. Right: the RSA test centre, then the estate road, then a yard full of vans.
// Kinds and options are described at the top of engine/surroundings.js.
export default {
  buildings: [
    // RSA Driving Test Centre: one low block, pale roof on the west half and grey on the east
    { pts: [[20.2,-49.1],[28.7,-49.4],[29.6,-30.2],[21.1,-29.8]], h: 3.6, kind: 'office', wall: 0xe6e2d8, roof: 0xd2cec2 },
    { pts: [[28.7,-49.4],[37.6,-49.8],[38.4,-30.6],[29.6,-30.2]], h: 3.6, kind: 'office', wall: 0xe6e2d8, roof: 0x8d9092 },
    // big unit behind the test centre, green roof with a pale strip along the back
    { pts: [[59.3,-46.8],[133.1,-40.6],[130.9,-14.6],[57.1,-20.7]], h: 6.5, kind: 'shed', wall: 0xaeb9be, roof: 0x5f7d5c, front: [95,20] },
    { pts: [[51.2,-51],[59.6,-50.9],[58.6,-39],[51,-38.7]], h: 4, kind: 'shed', roof: 0xaeb3b8 },
    { pts: [[187.6,-68.2],[150.7,-70.4],[146.7,-3.6],[172.1,-2],[172.7,-11.8],[184.2,-11.1]], h: 6, kind: 'shed' },
    // Autoglass building: pale section at the north-west, the rest under brown roofs with white boards across the front
    { pts: [[31.3,29.2],[46.8,30.1],[45.3,55.1],[29.8,54.2]], h: 6, kind: 'shed', wall: 0xd3d5d2, roof: 0xc9cbc4, sign: 0xb23a36, front: [38,0] },
    { pts: [[29.8,54.2],[45.3,55.1],[44.3,72.6],[28.8,71.7]], h: 5.6, kind: 'shed', wall: 0xb3aca2, roof: 0x6f655b, front: [0,62] },
    { pts: [[46.8,30.1],[62.2,31],[59.7,73.5],[44.3,72.6]], h: 5.8, kind: 'shed', wall: 0xbab4aa, roof: 0x6f655b, sign: 0xf1efe9, front: [54.7,0] },
    { pts: [[62.2,31],[77.6,31.9],[75,74.5],[59.7,73.5]], h: 5.8, kind: 'shed', wall: 0xbab4aa, roof: 0x776c61, sign: 0xf1efe9, front: [70.1,0] },
    { pts: [[77.6,31.9],[93,32.8],[90.4,75.4],[75,74.5]], h: 5.8, kind: 'shed', wall: 0xbab4aa, roof: 0x695f57, sign: 0xf1efe9, front: [85.5,0] },
    { pts: [[109.5,31.4],[168.2,34.8],[165.9,73.8],[107.2,70.4]], h: 6, kind: 'shed' },
    // cabins and a container in the yard on the south side
    { pts: [[57.6,13],[64.2,13.4],[63.9,18.6],[57.3,18.2]], h: 2.8, kind: 'office', wall: 0x9db4c8, roof: 0x7f9ab3 },
    { pts: [[66.6,13.6],[73.2,14],[73,17.8],[66.4,17.4]], h: 2.8, kind: 'office', wall: 0xa9b4bf, roof: 0x71859c },
    { pts: [[92.8,15.6],[98,15.9],[97.4,28.4],[92.2,28.1]], h: 3, kind: 'shed', shape: 'flat', wall: 0x6f9a9c, roof: 0x7fa9aa },
    // Clifton: detached houses with their backs to the green
    { pts: [[-48,17.4],[-49,24.9],[-59,23.6],[-58,16.1]], h: 5.2, kind: 'house', wall: 0xf1ece0, roof: 0x7a6a5e, front: [-61,20.5], garden: false },
    { pts: [[-47.1,8.7],[-48.1,16.3],[-58.1,15],[-57.1,7.4]], h: 5.2, kind: 'house', wall: 0xf5f3ec, roof: 0x71645a, front: [-61,11.8], garden: false },
    { pts: [[-46.3,-0.1],[-47.3,7.4],[-57.3,6.1],[-56.3,-1.4]], h: 5.2, kind: 'house', wall: 0xb98468, roof: 0x7d6e63, front: [-61,3], garden: false },
    { pts: [[-45.1,-8.8],[-46.1,-1.3],[-56,-2.6],[-55,-10.1]], h: 5.2, kind: 'house', wall: 0xeee5d0, roof: 0x6c615a, front: [-61,-5.7], garden: false },
    { pts: [[-40.6,-18.6],[-41.6,-11],[-51.5,-12.3],[-50.5,-19.9]], h: 5.2, kind: 'house', wall: 0xe6dccb, roof: 0x7a6a5e, front: [-61,-15.5], garden: false },
    { pts: [[-39.7,-27.4],[-40.7,-19.8],[-50.6,-21.1],[-49.6,-28.7]], h: 5.2, kind: 'house', wall: 0xf1ece0, roof: 0x71645a, front: [-61,-24.3], garden: false },
    { pts: [[-38.5,-36.4],[-39.5,-28.9],[-49.5,-30.2],[-48.5,-37.7]], h: 5.2, kind: 'house', wall: 0xf5f3ec, roof: 0x7d6e63, front: [-61,-33.3], garden: false },
    { pts: [[-37.4,-45.2],[-38.4,-37.7],[-48.3,-39],[-47.3,-46.6]], h: 5.2, kind: 'house', wall: 0xb98468, roof: 0x6c615a, front: [-61,-42.1], garden: false },
    { pts: [[-38.4,-55.5],[-39.4,-48],[-49.3,-49.3],[-48.3,-56.8]], h: 5.2, kind: 'house', wall: 0xeee5d0, roof: 0x7a6a5e, front: [-61,-52.4], garden: false },
    { pts: [[-36.9,-64.7],[-37.9,-57.2],[-47.8,-58.5],[-46.8,-66]], h: 5.2, kind: 'house', wall: 0xe6dccb, roof: 0x71645a, front: [-61,-61.6], garden: false },
    // Clifton, far side of the road
    { pts: [[-70.6,-56],[-72.2,-48.5],[-82,-50.6],[-80.4,-58.1]], h: 5.2, kind: 'house', wall: 0xf1ece0, roof: 0x71645a, front: [-65,-53.3], garden: false },
    { pts: [[-72.3,-47.5],[-73.9,-40.1],[-83.7,-42.2],[-82.1,-49.6]], h: 5.2, kind: 'house', wall: 0xe6dccb, roof: 0x7d6e63, front: [-65,-44.9], garden: false },
    { pts: [[-74.1,-37.7],[-75.7,-30.2],[-85.5,-32.3],[-83.9,-39.8]], h: 5.2, kind: 'house', wall: 0xeee5d0, roof: 0x6c615a, front: [-65,-35], garden: false },
    { pts: [[-75.6,-29],[-77.2,-21.6],[-87,-23.6],[-85.4,-31.1]], h: 5.2, kind: 'house', wall: 0xb98468, roof: 0x7a6a5e, front: [-65,-26.3], garden: false },
    { pts: [[-77.5,-17.7],[-79.1,-10.3],[-88.9,-12.3],[-87.3,-19.8]], h: 5.2, kind: 'house', wall: 0xf5f3ec, roof: 0x71645a, front: [-65,-15], garden: false },
    { pts: [[-79.4,-8.8],[-80.9,-1.4],[-90.8,-3.5],[-89.2,-10.9]], h: 5.2, kind: 'house', wall: 0xf1ece0, roof: 0x7d6e63, front: [-65,-6.2], garden: false },
    { pts: [[-84.4,0.2],[-85.6,7.7],[-95.5,6.2],[-94.3,-1.3]], h: 5.2, kind: 'house', wall: 0xe6dccb, roof: 0x6c615a, front: [-65,3.2], garden: false },
    { pts: [[-85.9,8.9],[-87,16.4],[-96.9,14.9],[-95.8,7.4]], h: 5.2, kind: 'house', wall: 0xeee5d0, roof: 0x7a6a5e, front: [-65,11.9], garden: false },
    // garden sheds along the back walls
    { pts: [[-36.9,-34.2],[-34.1,-34.2],[-34.1,-31.8],[-36.9,-31.8]], h: 1.9, kind: 'barn', wall: 0x9a8468, roof: 0x6b6f6e },
    { pts: [[-35.2,-52.2],[-32.4,-52.2],[-32.4,-49.8],[-35.2,-49.8]], h: 1.9, kind: 'barn', wall: 0x9a8468, roof: 0x6b6f6e },
    { pts: [[-40,7.4],[-37.2,7.4],[-37.2,9.8],[-40,9.8]], h: 1.9, kind: 'barn', wall: 0x9a8468, roof: 0x6b6f6e },
    { pts: [[-35.6,-20.7],[-32.8,-20.7],[-32.8,-18.3],[-35.6,-18.3]], h: 1.9, kind: 'barn', wall: 0x9a8468, roof: 0x6b6f6e },
    // Sarsfield Heights: pairs of houses that back on to the test centre
    { pts: [[130.4,-72.6],[131,-83],[124.8,-83.4],[124.1,-72.9]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x6d6a68, front: [127.6,-97], garden: false },
    { pts: [[124.1,-72.9],[118.1,-73.3],[118.8,-83.8],[124.8,-83.4]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x6d6a68, front: [121.5,-97], garden: false },
    { pts: [[115.5,-73.5],[116.1,-83.9],[109.9,-84.3],[109.2,-73.9]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x6d6a68, front: [112.7,-97], garden: false },
    { pts: [[109.2,-73.9],[103.2,-74.2],[103.8,-84.7],[109.9,-84.3]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x6d6a68, front: [106.5,-97], garden: false },
    { pts: [[100.1,-74.4],[100.7,-84.9],[94.5,-85.2],[93.8,-74.8]], h: 5.4, kind: 'house', wall: 0xf5f3ec, roof: 0x6d6a68, front: [97.3,-97], garden: false },
    { pts: [[93.8,-74.8],[87.8,-75.2],[88.4,-85.6],[94.5,-85.2]], h: 5.4, kind: 'house', wall: 0xf5f3ec, roof: 0x6d6a68, front: [91.1,-97], garden: false },
    { pts: [[55.1,-77.3],[55.8,-87.7],[49.5,-88.1],[48.9,-77.7]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x6d6a68, front: [52.3,-97], garden: false },
    { pts: [[48.9,-77.7],[42.8,-78.1],[43.5,-88.5],[49.5,-88.1]], h: 5.4, kind: 'house', wall: 0xe6dccb, roof: 0x6d6a68, front: [46.2,-97], garden: false },
    { pts: [[64.3,-76.7],[58.2,-77.1],[58.9,-87.5],[64.9,-87.2]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x6d6a68, front: [61.6,-97], garden: false },
    { pts: [[70.5,-76.4],[71.2,-86.8],[64.9,-87.2],[64.3,-76.7]], h: 5.4, kind: 'house', wall: 0xf1ece0, roof: 0x6d6a68, front: [67.7,-97], garden: false },
    { pts: [[79.2,-75.8],[73.1,-76.2],[73.8,-86.6],[79.8,-86.2]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x6d6a68, front: [76.5,-97], garden: false },
    { pts: [[85.4,-75.4],[86.1,-85.9],[79.8,-86.2],[79.2,-75.8]], h: 5.4, kind: 'house', wall: 0xeee5d0, roof: 0x6d6a68, front: [82.6,-97], garden: false },
    { pts: [[34,-78.8],[27.9,-79.2],[28.6,-89.6],[34.6,-89.2]], h: 5.4, kind: 'house', wall: 0xf5f3ec, roof: 0x6d6a68, front: [31.3,-97], garden: false },
    { pts: [[40.2,-78.4],[40.9,-88.9],[34.6,-89.2],[34,-78.8]], h: 5.4, kind: 'house', wall: 0xf5f3ec, roof: 0x6d6a68, front: [37.4,-97], garden: false },
    // Westbury Estate, Elm Park and Westlawn, further off
    { pts: [[42.4,146.3],[17.6,148.9],[16.6,139.3],[41.4,136.7]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[62,141.4],[44.4,143.7],[43.2,134.1],[60.8,131.8]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[97.2,124.6],[98,133.6],[69,136.3],[68.1,127.3]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[89,107],[89.7,98.7],[115.8,100.8],[115.1,109]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[72.6,105.6],[73.3,97.4],[89.7,98.7],[89,107]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[62.4,104.8],[63,96.6],[73.3,97.4],[72.6,105.6]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[38.3,102.9],[21,101.5],[21.7,93.2],[38.9,94.6]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[62.4,104.8],[38.3,102.9],[38.9,94.6],[63,96.6]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-122,5.1],[-132.4,3.2],[-131.1,-3.9],[-120.7,-1.9]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-120,-13.4],[-130,-15.1],[-128.8,-22],[-118.8,-20.3]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-118.9,-25.6],[-132.1,-27.1],[-130.7,-39.5],[-118.3,-37.8]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-117.2,-41.7],[-129.7,-43.1],[-127.8,-57],[-115.8,-55.3]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-48.7,109.6],[-49.6,117.7],[-92.5,113.1],[-91.6,105.1]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-94.1,104.8],[-94.9,112.8],[-151.8,106.9],[-151,98.9]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-36.4,76.4],[-37.5,84.4],[-80.3,78.6],[-79.2,70.6]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-85,72],[-86.1,79.9],[-142.8,72.3],[-141.7,64.3]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-98.1,34.7],[-99,42.7],[-141.9,38.1],[-141,30.1]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-143.6,30.2],[-144.7,38.2],[-187.4,32.2],[-186.3,24.2]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-80.3,41.2],[-81.1,48.8],[-95.4,47.3],[-94.6,39.7]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-62.1,43.6],[-62.9,51.2],[-77.2,49.7],[-76.4,42.1]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-41.8,44.9],[-42.6,52.6],[-57,51.1],[-56.2,43.4]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-39.8,33.6],[-32.1,34.2],[-33.4,48.6],[-41.1,47.9]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-89.8,-64.8],[-112.9,-67.4],[-112,-75.1],[-89,-72.6]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-73.5,-101.8],[-72.1,-123.4],[-84.9,-124.2],[-86.3,-102.7]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-43.1,-157.2],[-44.4,-127.1],[-54.2,-127.6],[-52.9,-157.7]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-121.1,-6.7],[-131.2,-8.4],[-130,-15.1],[-120,-13.4]], h: 5.4, kind: 'house', roof: 0x6f6259 },
    { pts: [[-123.2,12.1],[-133.7,10.2],[-132.4,3.2],[-122,5.1]], h: 5.4, kind: 'house', roof: 0x6f6259 },
  ],
  areas: [
    { pts: [[-39,26.6],[-28,60],[-6.6,64],[-6.6,-74],[-27,-72],[-31.1,-7.8],[-36.5,-7]], kind: 'grass' }, // the wide green between Sarsfield Road and the houses
    { pts: [[-31.1,-8],[-29.5,-33],[-27,-70],[-46,-70],[-47,-38],[-55,16],[-57,26],[-39,25],[-36.6,-7]], kind: 'lawn', color: 0x739f58 }, // back gardens of Clifton
    { pts: [[-6.6,-81],[-13,-80.5],[-31.8,-79.6],[-59,-82],[-97,-89],[-97,-82.5],[-62.6,-75.5],[-63.4,-41],[-65,-26],[-68,-7.5],[-75,15],[-69.2,16],[-62.6,-7],[-59.8,-25.5],[-58.4,-41],[-57.4,-75.6],[-31.8,-73.6],[-13,-74.2],[-6.6,-73.4]], kind: 'paved', color: 0x6b6862 }, // Elm Park and Clifton
    { pts: [[12,-52],[45.5,-52],[51,-55],[135,-50],[137,-1.5],[54.6,-3],[54.6,-10],[51,-22],[49.6,-19],[49.6,-3.2],[43.4,-3.6],[43.2,-7.4],[17.5,-8.6],[12.4,-14],[11.4,-20]], kind: 'paved', color: 0x7d7973 }, // test centre car park, the lane beside it and the yard of the big unit
    { pts: [[22.4,-29],[38,-29.8],[39,-23.5],[35.5,-20],[24.5,-20],[21.8,-23]], kind: 'lawn' }, // planted bed in front of the test centre
    { pts: [[10.6,23],[15.5,12.5],[20,10.6],[44.6,11.4],[44.8,9],[53.6,9.4],[54,12],[74.6,13.2],[75,10.6],[84,11],[84.4,13.8],[98.2,14.6],[94.6,81],[12.9,76]], kind: 'paved', color: 0x86827a }, // rental yard and the yard of the Autoglass building
    { pts: [[-6.6,60.2],[-6.6,63],[-22,66],[-27,69],[-100,60.5],[-100,51.5],[-28,58.5]], kind: 'paved', color: 0x6b6862 }, // Westbury Estate road and the path to it
    { pts: [[-8.2,-158.8],[-7.3,-86.1],[-11.5,-83],[-66.4,-86],[-62.6,-122.3],[-38.5,-122.7],[-35.9,-145.4],[-21.9,-143.8],[-20,-159.6]], kind: 'grass' }, // open green north of Elm Park
    { pts: [[-41.9,41.7],[-96.8,37.6],[-95.9,30],[-40.9,34]], kind: 'paved' }, // parking court behind the Westbury terrace
    { pts: [[6.6,-93.5],[136,-88],[136,-98.5],[6.6,-102.5]], kind: 'paved', color: 0x6b6862 }, // Sarsfield Heights
  ],
  lines: [
    { pts: [[-27,-70.5],[-29.5,-33],[-31.1,-7.8],[-36.5,-7],[-39,24.5]], kind: 'wall', h: 1.8, color: 0xc9c2b4 }, // back garden walls facing the green
    { pts: [[-37.3,-57],[-31,-56.2]], kind: 'fence', h: 1.6 }, // fences between the back gardens
    { pts: [[-38.8,-47.3],[-31,-46.5]], kind: 'fence', h: 1.6 },
    { pts: [[-37.8,-37.7],[-31,-36.9]], kind: 'fence', h: 1.6 },
    { pts: [[-39,-28.8],[-31,-28]], kind: 'fence', h: 1.6 },
    { pts: [[-40.1,-19.9],[-31,-19.1]], kind: 'fence', h: 1.6 },
    { pts: [[-41,-10.6],[-31,-9.8]], kind: 'fence', h: 1.6 },
    { pts: [[-45.5,-1.4],[-37.8,-0.6]], kind: 'fence', h: 1.6 },
    { pts: [[-46.8,7.4],[-38.2,8.2]], kind: 'fence', h: 1.6 },
    { pts: [[-47.6,16.2],[-38.7,17]], kind: 'fence', h: 1.6 },
    { pts: [[10,24],[12.5,77]], kind: 'palisade', h: 1.8 }, // rental yard fence along Sarsfield Road
    { pts: [[12.5,77],[94.7,82.2],[98.4,15.6]], kind: 'palisade', h: 1.8 },
    { pts: [[13,79.5],[29,80.5]], kind: 'hedge', h: 2.2 }, // thick hedge at the end of the yard
    { pts: [[17.5,-8.4],[42,-7.2]], kind: 'wall', h: 0.6, color: 0xbdb8ac }, // low wall between the grass strip and the test centre car park
    { pts: [[10.6,-20],[10.8,-50],[9,-57]], kind: 'hedge', h: 1.4 }, // planting along the side of the test centre
    { pts: [[9.5,-56.5],[45,-56]], kind: 'trees', gap: 5.5, size: 1.1 }, // trees between the test centre and the houses
    { pts: [[20.5,-60],[21.8,-80]], kind: 'wall', h: 1.8, color: 0xe6dfcf }, // side wall of the first garden on Sarsfield Heights
    { pts: [[20.5,-60],[57,-57.5],[134,-53]], kind: 'wall', h: 1.8, color: 0xb9b2a4 }, // end walls of those gardens
    { pts: [[38.5,-77],[40.5,-59]], kind: 'fence', h: 1.6 },
    { pts: [[55.5,-77],[57.5,-58]], kind: 'fence', h: 1.6 },
    { pts: [[71.5,-77],[73.5,-56]], kind: 'fence', h: 1.6 },
    { pts: [[87.5,-77],[89.5,-56]], kind: 'fence', h: 1.6 },
    { pts: [[102.5,-77],[104.5,-56]], kind: 'fence', h: 1.6 },
    { pts: [[117.5,-77],[119.5,-56]], kind: 'fence', h: 1.6 },
    { pts: [[47.2,-46],[47.2,-21]], kind: 'cars', fill: 0.85 }, // cars parked beside the test centre
    { pts: [[62,-9.5],[88,-7.5]], kind: 'cars', fill: 0.5 }, // cars in front of the big unit
    { pts: [[-64.2,-45],[-68,-8]], kind: 'cars', gap: 9, turn: 0, fill: 0.7 }, // cars in Clifton
    { pts: [[-78,54],[-42,57]], kind: 'cars', fill: 0.5 }, // cars in front of the Westbury terrace
    { pts: [[-16,-90],[-60,-91],[-98,-97]], kind: 'trees', gap: 6, size: 1.5 }, // big trees on the north side of Elm Park
    { pts: [[9.5,81],[12.5,100],[12.5,128]], kind: 'trees', gap: 6, size: 1.2 }, // trees beside Sarsfield Road south of the yard
  ],
  trees: [
    [-24.7,-57,'tall',1.7], [-25.5,-50.5,'round',1.6], [-24.5,-44,'round',1.8], [-26,-37,'round',1.3], [-25,-22.5,'tall',1.6], [-24.4,-15.5,'round',1.7], [-25.4,-9,'tall',1.5], [-25,-3,'round',1.6],
    [-34,-16,'round',1.1], [-33.4,-10.5,'ornamental',1.4], [-36.2,-12,'bush',1.6],
    [-34,27.5,'round',1.8], [-29.5,30,'tall',1.8], [-25,27,'round',1.9], [-20.5,28.5,'round',1.5], [-43.5,27,'round',1.2],
    [-30,74,'round',1.9], [-18,72,'tall',1.3], [-17.5,86,'tall',1.2], [-32,93,'round',1.7],
    [-9.5,-70,'round',1.6], [-14,-72.5,'round',1.4], [-20,-72,'round',1.5], [-44,-69.7,'round',1.2],
    [10.5,-40,'round',1], [10.4,-44.5,'bush',1.8], [48,-18.5,'round',1.2], [48.4,-8.6,'round',1], [42.6,-10.6,'ornamental',1.2], [24.4,-22.4,'bush',1.7], [27.5,-26.5,'round',0.75], [30.5,-22,'bush',1.4], [33.5,-26.8,'bush',1.8], [36.3,-22.6,'round',0.7],
    [-62,-70,'round',1.1], [-59,-15,'bush',1.8], [-75,3,'round',1], [-67,22,'round',1.6], [-62,28,'round',1.4], [-80,26,'round',1.4], [-95,26,'round',1.6],
    [21.5,9.6,'round',0.5], [27,9.8,'round',0.45], [33,10.1,'round',0.5], [39,10.4,'round',0.45], [59,11,'bush',1], [62,11.2,'bush',1.2], [67.5,11.6,'bush',1.1], [71.5,11.8,'bush',1],
    [85.8,12.4], [97.6,12.6], [114.2,15.1], [133.7,16], [144.8,16.6],
    [-15.8,-120.7], [-15.5,-126.4], [-15.4,-132.6], [-15.1,-139.1], [28.3,119.7], [40.9,119.4], [54,119.4],
  ],
  cars: [
    { x: 23.3, z: 15.2, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 28.3, z: 15.2, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 30.7, z: 15.2, h: 3.14, color: 0xa9cdd2, model: 'van' },
    { x: 33.1, z: 15.2, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 35.5, z: 15.2, h: 3.14, color: 0xb9c0c6, model: 'van' },
    { x: 40.3, z: 15.2, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 23, z: 20.6, h: 3.14, color: 0xb9c0c6, model: 'van' },
    { x: 28, z: 20.6, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 30.6, z: 20.6, h: 3.14, color: 0xa9cdd2, model: 'van' },
    { x: 33, z: 20.6, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 35.3, z: 20.6, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 37.7, z: 20.6, h: 3.14, color: 0xb9c0c6, model: 'van' },
    { x: 40.1, z: 20.6, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 42.8, z: 20.6, h: 3.14, color: 0x5c6570, model: 'van' },
    { x: 24, z: 24.5, h: 1.57, color: 0xe9e8e3, model: 'van' },
    { x: 32, z: 24.3, h: 1.57, color: 0xe9e8e3, model: 'van' },
    { x: 19.6, z: 40, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 22.2, z: 43.4, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 19.4, z: 47, h: 3.14, color: 0xb9c0c6, model: 'van' },
    { x: 22, z: 50.5, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 19.4, z: 54, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 26.8, z: 48.5, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 26.6, z: 54.5, h: 3.14, color: 0xe0b53c, model: 'van' },
    { x: 21, z: 66, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 24.5, z: 66, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 27.6, z: 66.5, h: 3.14, color: 0xb9c0c6, model: 'van' },
    { x: 21.5, z: 74, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 24.4, z: 74, h: 3.14, color: 0x5c6570, model: 'van' },
    { x: 27.2, z: 74.5, h: 3.14, color: 0xe9e8e3, model: 'van' },
    { x: 27.2, z: 38, h: 3.14, color: 0xb9d3b4, model: 'van' },
    { x: -65.5, z: 2, h: 0.2, color: 0x3f6f9a, model: 'hatchback' },
    { x: 21.7, z: -13.4, h: 0.05, color: 0xb04a3f, model: 'smallCar' },
    { x: 26.7, z: -13.4, h: 0.05, color: 0xe9e8e3, model: 'hatchback' },
    { x: 34.2, z: -13.4, h: 0.05, color: 0x3f6f9a, model: 'smallCar' },
    { x: 39.2, z: -13.4, h: 0.05, color: 0xaeb4bb, model: 'hatchback' },
    { x: 16.6, z: -17, h: -0.3, color: 0xe9e8e3, model: 'hatchback' },
    { x: 58.6, z: -9.5, h: 0.05, color: 0x24272c, model: 'suv' },
  ],
};

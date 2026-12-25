// What stands around this junction: the roundabout on John Devoy Road at Devoy Quarter, Naas. Straight on, the 2nd exit.
// Footprints and land use come from OpenStreetMap (© OpenStreetMap contributors), checked against an aerial photo, in the level's own metres.
// The Osprey Hotel really runs across the line of the approach road well behind the start, so it is left open there.
// Kinds and options are described at the top of engine/surroundings.js.
const GREEN = 0x9cc8b2;   // green glass of the county offices
const RENDER = 0xe4dccb;  // hotel walls
const DARK = 0x57535a;    // dark flat roofs

export default {
  buildings: [
    // Áras Chill Dara, the county council offices: two long blocks joined by a glazed link (the sloping glass is added in decorate)
    { pts: [[-10.5, -24.5], [2.5, -56.5], [10, -75.5], [13.5, -87.5], [30, -123.5], [23, -127], [3, -89], [-1, -79.5], [-8.5, -62], [-20.5, -28.5]], h: 12.2, kind: 'office', wall: GREEN, roof: DARK },
    { pts: [[-52.1, -3.2], [-31.9, -56.9], [-28, -71], [-18.6, -103.6], [-31.9, -108.7], [-63.7, -5.7]], h: 12.2, kind: 'office', wall: GREEN, roof: DARK },
    { pts: [[-31.5, -56.8], [-8.9, -62.4], [-1.4, -79.3], [-27.6, -70.8]], h: 9.5, kind: 'office', wall: GREEN, roof: 0x6f6a6e },
    // older building and annexe behind the offices
    { pts: [[-28.7, -134], [-34.4, -115.2], [-46.9, -119], [-41.3, -137.7]], h: 6, kind: 'house', shape: 'hip', wall: 0xcfc8ba, garden: false },
    { pts: [[-62.3, -168.6], [-56.3, -189.4], [-35.4, -183.4], [-47.9, -140.1], [-48.8, -137], [-69.7, -143]], h: 6, kind: 'office' },
    // long low building at the car park gate on John Devoy Road
    { pts: [[-93, 9], [-73, 4], [-71.5, 9.5], [-91.5, 15]], h: 3, kind: 'garage', shape: 'flat', wall: 0xb9b6ae, roof: 0x9b9a98 },
    // Osprey Hotel: east wing beside the start, with its terrace
    { pts: [[14.5, 22.3], [23.3, 23.3], [23, 25.9], [30.7, 27.1], [26.1, 64.9], [12, 51]], h: 8.5, kind: 'flats', wall: RENDER, roof: DARK, front: [5, 36] },
    { pts: [[9.6, 29], [13, 29.3], [11.7, 45.3], [9.6, 45]], h: 3.2, kind: 'office', wall: RENDER, roof: 0x9b9082 },
    // Osprey Hotel: west block, the low middle, and the wings behind
    { pts: [[-32.6, 56.1], [-19.3, 44.2], [-6, 58], [-6, 78.7], [-10.8, 82.8]], h: 13, kind: 'flats', wall: RENDER, roof: 0x5f6664, front: [-20, 30] },
    { pts: [[10, 51], [12, 51], [26.1, 64.9], [34.3, 75.5], [33.6, 89], [21, 89.1], [10, 76]], h: 5, kind: 'office', wall: RENDER, roof: 0x8b8a88 },
    { pts: [[-31.1, 66.2], [-24.4, 66.4], [-11, 82.8], [-12.8, 95.7], [-34.7, 92.9]], h: 7, kind: 'flats', wall: RENDER, roof: DARK },
    { pts: [[20.7, 90], [36.5, 91], [33.3, 113], [38.5, 113.9], [36.4, 125], [17, 125], [18.1, 108.4]], h: 7, kind: 'flats', wall: RENDER, roof: DARK },
    // Osprey Leisure Club; the driving test centre is in this building
    { pts: [[62.1, 25.7], [71.3, 23.6], [104.5, 65.6], [99.7, 74.1], [69.4, 70.4], [64.7, 69], [61.2, 65.6], [58.7, 60.8], [58.8, 55.2]], h: 10, kind: 'office', wall: 0xd9d3c6, roof: 0xa9a39a },
    // small houses round a courtyard, behind the trees on the left
    { pts: [[-95, 42], [-87, 39.2], [-84.7, 46.5], [-92.7, 49.3]], h: 5.2, kind: 'house', garden: false, front: [-78, 58], roof: 0x5c5a62 },
    { pts: [[-87, 39.2], [-79, 36.4], [-76.7, 43.6], [-84.7, 46.5]], h: 5.2, kind: 'house', garden: false, front: [-78, 58], roof: 0x5c5a62 },
    { pts: [[-79, 34.8], [-71, 32], [-69, 39.3], [-76.7, 42]], h: 5.2, kind: 'house', garden: false, front: [-75, 58], roof: 0x5c5a62 },
    { pts: [[-70.8, 31.3], [-64, 31.3], [-64.3, 39.3], [-70.6, 39.3]], h: 5.2, kind: 'house', garden: false, front: [-72, 58], roof: 0x5c5a62 },
    { pts: [[-63, 31], [-55.5, 32], [-56.5, 39.8], [-64, 39]], h: 5.2, kind: 'house', garden: false, front: [-72, 58], roof: 0x5c5a62 },
    { pts: [[-60.5, 40.6], [-51.8, 41.8], [-53, 50], [-61.7, 48.8]], h: 5.2, kind: 'house', garden: false, front: [-75, 52], roof: 0x5c5a62 },
    { pts: [[-66, 57.6], [-56, 59], [-57.1, 67], [-67.1, 65.6]], h: 5.2, kind: 'house', garden: false, front: [-80, 62], roof: 0x5c5a62 },
    { pts: [[-67.5, 69], [-56, 70.5], [-57, 78], [-68.5, 76.5]], h: 5.2, kind: 'house', garden: false, front: [-85, 75], roof: 0x5c5a62 },
    { pts: [[-73, 83], [-58.5, 85], [-59.5, 92], [-74, 90]], h: 5.2, kind: 'house', garden: false, front: [-90, 88], roof: 0x5c5a62 },
    // houses and apartments further off
    { pts: [[-57.4, 128.6], [-54.4, 116.9], [-42.8, 119.8], [-45.8, 131.5]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-49.5, 138.2], [-47.4, 128.9], [-34.9, 129.5], [-37.7, 140.8]], h: 5.4, kind: 'house', garden: false },
    { pts: [[52, 116], [61, 110.5], [66, 130], [56, 146]], h: 5.4, kind: 'house', garden: false },
    { pts: [[-114.8, 80.8], [-129, 85.5], [-123.4, 102.5], [-124.6, 102.9], [-112.6, 139], [-97.1, 133.9]], h: 9, kind: 'flats' },
    { pts: [[-185.6, 77.6], [-120.7, 48.7], [-112.8, 64.4], [-159.6, 82], [-180.7, 101.2]], h: 9, kind: 'flats' },
  ],
  areas: [
    // county council car park
    { pts: [[-134.5, 21.4], [-132.2, 13.7], [-92.9, -119.5], [-85.5, -144.4], [-46.3, -138.6], [-51.4, -119.6], [-37, -111.7], [-71.8, 11.8], [-110.6, 25]], kind: 'paved' },
    // pale paving at the south end of the west block
    { pts: [[-72.5, 9], [-66.5, -6.5], [-51.5, -3], [-57, 8]], kind: 'paved', color: 0xcfc4ae },
    // office lawns, between the blocks and down to John Devoy Road
    { pts: [[-51.8, -3], [-31.7, -56.7], [-23.5, -57.5], [-31, -31], [-10.5, -24.3], [-17.6, -7.5], [-31, 1.2], [-57, 8.3]], kind: 'lawn' },
    // paving along the front of the east block, and the path down to the roundabout
    { pts: [[-31.4, -31.4], [-10.8, -24.4], [-11.4, -22.2], [-32, -28.6]], kind: 'path' },
    { pts: [[-20.4, -25.2], [-17.6, -24.4], [-20.2, -15.5], [-17, -10.5], [-19.6, -7], [-24.4, -13.4]], kind: 'path', color: 0xb58f78 },
    // grass verge between the east block and the road
    { pts: [[-10.3, -24.6], [1.6, -33], [5, -44], [29.8, -108], [31, -124], [13.7, -87.5], [2.7, -56.5]], kind: 'lawn' },
    // park behind the offices
    { pts: [[-1, -80], [3, -89], [23, -127], [10, -150], [-32, -150], [-18, -104], [-27, -71]], kind: 'grass' },
    // verge on the right after the roundabout
    { pts: [[18.6, -22], [18.2, -36], [21, -46], [37.5, -87], [40.5, -83], [28.5, -43], [24, -20]], kind: 'lawn' },
    // playing field
    { pts: [[29, -43], [41, -83], [44, -91], [74, -92], [90, -140], [140, -123], [150, -53], [116, -38], [52, -16], [46, -42]], kind: 'pitch' },
    // worn stony ground inside the field gate
    { pts: [[20, -14], [20.3, -8.2], [30, -7.5], [45, -13], [51, -17], [46, -38], [37, -43], [29, -41], [26, -22]], kind: 'gravel', color: 0xaaa088 },
    // tree belt along the stream, between the field and the car park
    { pts: [[21, -5], [28, -7.5], [45, -14], [60, -21], [80, -27], [100, -33], [116, -38], [112, -28], [94, -20], [74, -8], [62, -8], [42, -1.5], [24, 2.5]], kind: 'wood', trees: 4.2 },
    // hotel car park, both sides of the road on the right
    { pts: [[24, 3.5], [42, -1], [62, -7.5], [74, -7.5], [74, 2], [95, 2.5], [113, 28.4], [119.2, 49.5], [108, 48], [66, 12], [32, 19], [22, 13]], kind: 'paved' },
    { pts: [[31.5, 20], [58, 14], [61.5, 25], [57.5, 56], [58, 62], [44, 72], [36, 70], [27, 63]], kind: 'paved' },
    // planting between the approach and the road on the right
    { pts: [[8.8, 9], [16, 20.5], [14, 29.4], [9.2, 28.8]], kind: 'lawn' },
    // wood on the left of the approach
    { pts: [[-7.5, 10], [-13, 11], [-28, 18.6], [-55, 26.6], [-52, 31], [-49.5, 42], [-42, 41], [-33, 35], [-20, 30.5], [-7.5, 23.5]], kind: 'wood', trees: 4.6 },
    // the lane from Devoy Quarter, and the ground in front of the hotel
    { pts: [[-7.5, 34], [-20, 36.5], [-31, 41.5], [-35, 52], [-19, 43.8], [-6, 57.6]], kind: 'lawn' },
    { pts: [[-5, 25.5], [-10, 27.5], [-20, 32], [-32, 36.3], [-41, 43], [-47, 55], [-50, 85], [-48, 104], [-42, 104], [-44, 85], [-41, 58], [-37, 47], [-30, 41.5], [-18, 37], [-8, 33.5], [-5, 32.5]], kind: 'paved' },
    // courtyard of the houses on the left
    { pts: [[-92, 51], [-77, 45], [-62, 41], [-62, 57], [-80, 67], [-76, 100], [-84, 103], [-98, 60]], kind: 'paved' },
  ],
  lines: [
    // railings at the back of the footpath, along the office grounds
    { pts: [[-22.5, -4.4], [-31, 1.1], [-57, 8.3]], kind: 'railing', h: 1.1 },
    { pts: [[1.6, -33], [5, -44], [29.8, -108]], kind: 'railing', h: 1.1 },
    // hedge between the verge and the playing field
    { pts: [[28.5, -43], [40.5, -83]], kind: 'hedge', h: 1.3 },
    // trees at the far end of the field
    { pts: [[42, -94], [78, -95]], kind: 'trees', gap: 5.5, size: 1.1 },
    // young conifers down the west side of the offices
    { pts: [[-67.5, -18], [-37.5, -104]], kind: 'trees', tree: 'conifer', gap: 5, size: 0.8 },
    // trees between the road and the houses on the left
    { pts: [[-57, 27.8], [-96, 39.4]], kind: 'trees', gap: 4.5 },
    // trees along the lane
    { pts: [[-52, 52], [-54.5, 84]], kind: 'trees', gap: 6 },
    // cars: council car park
    { pts: [[-73, -6], [-49, -92]], kind: 'cars', fill: 0.75 },
    { pts: [[-86.5, -8], [-62, -96]], kind: 'cars', fill: 0.9 },
    { pts: [[-91.5, -8], [-67, -96]], kind: 'cars', fill: 0.9 },
    // cars: hotel car park
    { pts: [[33.8, 29.5], [31.5, 48]], kind: 'cars', fill: 0.8 },
    { pts: [[51, 25], [51, 64]], kind: 'cars', fill: 0.85 },
    { pts: [[88, 6], [106, 30]], kind: 'cars', fill: 0.5 },
  ],
  trees: [
    // on the office lawns
    [-29.5, -23.5, 'round', 1.2], [-31, -14.5, 'round', 1.35], [-26.5, -14, 'round', 1], [-33.5, -42, 'round', 0.7], [-30, -51, 'round', 0.8],
    // beside the path to the roundabout
    [-16.6, -14.5, 'bush', 1.5], [-15.6, -16.5, 'bush', 1.3], [-14.6, -20.5, 'bush', 1.2],
    // shrubs at the end of the west block
    [-49, -1, 'round', 0.9], [-45, 0, 'bush', 2], [-51, 3, 'bush', 2.2], [-47, 3, 'bush', 1.8], [-41, -2, 'bush', 2], [-37, -3, 'bush', 1.7], [-43, -4, 'round', 0.8],
    // against the east block, facing the road
    [0.4, -42, 'round', 0.75], [-1.6, -38, 'round', 0.7], [-5, -33, 'bush', 1.5], [-3, -34.2, 'bush', 1.3], [-7.6, -29.4, 'bush', 1.3],
    // right of the road leaving the roundabout
    [25.5, -46, 'round', 0.95], [24.6, -39, 'round', 0.85], [22, -34, 'round', 1], [21.8, -29.5, 'round', 1.1], [24.5, -23.5, 'round', 0.9], [23.6, -26.5, 'bush', 1.6], [27, -36.5, 'bush', 1.5],
    [32, -65, 'bush', 1.2],
    [42.5, -88, 'round', 1.2], [45, -93, 'tall', 1.2], [46, -101, 'round', 1.2], [51, -98, 'tall', 1.2], [48.5, -108, 'round', 1.1],
    // big trees in the park behind the offices
    [-12, -118, 'tall', 1.7], [-6, -111, 'round', 1.7], [-10, -126, 'round', 1.7], [-17, -124, 'tall', 1.6],
    // between the approach and the hotel
    [11.8, 25, 'round', 0.75], [12.8, 20, 'bush', 1.5], [11.2, 18, 'bush', 1.3], [14.2, 22, 'bush', 1.3], [10.6, 21.4, 'bush', 1.1],
    // edge of the wood
    [-7, 13, 'bush', 1.4], [-7.2, 17, 'bush', 1.2], [-7, 21, 'bush', 1.5], [-15, 38.5, 'bush', 1.5], [-22, 40.5, 'round', 0.8], [-10, 38, 'round', 0.8], [-8, 45, 'bush', 1.6],
  ],
  cars: [
    { x: 27.8, z: 8.2, h: 1.6, color: 0xb04a3f },
    { x: 36.5, z: 8.5, h: 1.75, color: 0xe9e8e3 },
    { x: 41.5, z: 5.6, h: 1.75, color: 0xe9e8e3 },
    { x: 53.5, z: 0.4, h: 1.6, color: 0x24272c },
    { x: 53.8, z: 5, h: 1.6, color: 0x24272c },
    { x: 69.5, z: 0.5, h: 1.6 },
  ],
};

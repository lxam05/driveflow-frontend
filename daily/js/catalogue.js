// Every daily game by id: what it is called and what it is. The game and the admin Games page both read this.
// A new level goes here and in my-backend/lib/gameSchedule.js.
export const NAMES = { airton: 'Airton Junction, Tallaght', dunlaoghaire: 'Pottery Road, Dún Laoghaire', wilton: 'Sarsfield Road, Wilton', finglas: 'Jamestown Road, Finglas', naas: 'Devoy Quarter roundabout, Naas', navan: 'Dublin Road lights, Navan', dundalk: 'Racecourse Road, Dundalk', raheny: 'All Saints Road, Raheny', waterford: 'Six Cross Roads roundabout, Waterford', mulhuddart: 'Blakestown Road, Mulhuddart', mallow: 'Kennel Hill, Mallow', wexford: 'New Line Road, Wexford', woodview: 'Moylish roundabout, Limerick', castlemungret: 'Church Road, Castlemungret', clybaun: 'Athy roundabout, Clybaun', gorey: 'Esmonde Street roundabout, Gorey', hillstart: 'Hill start', junction: 'Junction', roundabout: 'Roundabout', reverse: 'Corner reverse', turnabout: 'Turnabout' };
// What each challenge is, shown on the front page and in the archive
export const INFO = {
  airton: { place: 'Tallaght, Dublin', blurb: 'Left at the lights onto the R113' },
  dunlaoghaire: { place: 'Dún Laoghaire, Dublin', blurb: 'Stop sign, then right across the cycle lanes' },
  wilton: { place: 'Wilton, Cork', blurb: 'Turn right across oncoming traffic' },
  finglas: { place: 'Finglas, Dublin', blurb: 'Left out of the business park' },
  naas: { place: 'Naas, Kildare', blurb: 'Straight on at the roundabout, 2nd exit' },
  navan: { place: 'Navan, Meath', blurb: 'Right on a green with traffic coming at you' },
  dundalk: { place: 'Dundalk, Louth', blurb: 'Right off the Newry Road, across oncoming traffic' },
  raheny: { place: 'Raheny, Dublin', blurb: 'Left out onto the busy Howth Road' },
  waterford: { place: 'Waterford', blurb: 'Left at the roundabout, 1st exit' },
  mulhuddart: { place: 'Mulhuddart, Dublin', blurb: 'Lights at the crossing, then right across traffic' },
  mallow: { place: 'Mallow, Cork', blurb: 'Left out onto the Navigation Road' },
  wexford: { place: 'Wexford', blurb: 'STOP sign, then right onto the New Line Road' },
  woodview: { place: 'Woodview, Limerick', blurb: 'Right at a two-lane roundabout' },
  castlemungret: { place: 'Castlemungret, Limerick', blurb: 'Left off the R510 into Church Road' },
  clybaun: { place: 'Clybaun, Galway', blurb: 'Straight on at the roundabout, 2nd exit' },
  gorey: { place: 'Gorey, Wexford', blurb: 'Right at a small town roundabout' },
  hillstart: { place: 'Practice round', blurb: 'Move off on a hill without rolling back' },
  junction: { place: 'Practice round', blurb: 'Stop, look and pull out of a side road' },
  roundabout: { place: 'Practice round', blurb: 'Take your exit and signal on the way' },
  reverse: { place: 'Practice round', blurb: 'Reverse around a corner' },
  turnabout: { place: 'Practice round', blurb: 'Turn the car around in the road' },
};

// the real junctions: the only games a day can have
export const JUNCTIONS = ['airton', 'dunlaoghaire', 'wilton', 'finglas', 'naas', 'navan', 'dundalk', 'raheny', 'waterford', 'mulhuddart', 'mallow', 'wexford', 'woodview', 'castlemungret', 'clybaun', 'gorey'];
// the practice rounds: only ever in Practice
export const CLASSICS = ['hillstart', 'junction', 'roundabout', 'reverse', 'turnabout'];
const DEFAULT_PLAN = { 1: 'airton', 2: 'dunlaoghaire', 3: 'wilton', 4: 'finglas', 5: 'naas', 6: 'navan', 7: 'dundalk', 8: 'raheny', 9: 'waterford', 10: 'mulhuddart', 11: 'mallow', 12: 'wexford', 13: 'woodview', 14: 'castlemungret', 15: 'clybaun', 16: 'gorey' }; // busiest test centres first
// The practice rounds are never a daily game. Days nobody planned play the junctions in a shuffled
// order, each one once before any comes round again; everyone gets the same game on the same day.
const LAST_PLANNED = 16;
function shuffled(cycle) {
  let seed = Math.imul(cycle + 1000, 2654435761) >>> 0;
  const order = [...JUNCTIONS];
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // never the same game two days running where one shuffle ends and the next starts
  const last = cycle === 0 ? DEFAULT_PLAN[LAST_PLANNED] : cycle > 0 ? shuffled(cycle - 1).at(-1) : null;
  if (order[0] === last) [order[0], order[1]] = [order[1], order[0]];
  if (cycle !== 0) return order;
  // straight after the planned run, the games it ended on wait until last
  const recent = Array.from({ length: 6 }, (_, k) => DEFAULT_PLAN[LAST_PLANNED - k]);
  return [...order.filter((id) => !recent.includes(id)), ...order.filter((id) => recent.includes(id))];
}
function fallback(n) {
  if (DEFAULT_PLAN[n]) return DEFAULT_PLAN[n];
  const i = n - LAST_PLANNED - 1, cycle = Math.floor(i / JUNCTIONS.length);
  return shuffled(cycle)[i - cycle * JUNCTIONS.length];
}
// what plays on game number `n` when the server can't be asked
export const defaultLevel = fallback;

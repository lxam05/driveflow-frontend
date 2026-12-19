// Run a level headlessly in Node with real geometry. See smoke() for usage.
import * as THREE from '../vendor/three.module.min.js';
import { makeKit } from '../js/engine/kit.js';
import { Round } from '../js/engine/round.js';
import { seededRng } from '../js/engine/math.js';

export const STEP = 1 / 60;

export function makeRound(level, seed = '2026-12-15') {
  const log = [];
  const hud = {
    instruction: (t) => { if (log.at(-1) !== t) log.push(t); },
    toast: (t, g) => log.push(`[G${g ?? 0}] ${t}`),
    gauge: () => {},
  };
  const scene = new THREE.Group();
  const round = new Round(level, { THREE, kit: makeKit(THREE), scene, rng: seededRng(`${seed}:${level.id}`), hud });
  round.input.custom = {};
  for (const c of round.instance.controls?.custom ?? []) round.input.custom[c.id] = c.type === 'slider' ? (c.value ?? 0) : false;
  round.log = log;
  return round;
}

// Step the world `seconds`, or until `until(round)` is true. `each(round)` can steer on every tick.
export function run(round, seconds, { each, until } = {}) {
  for (let i = 0; i < seconds / STEP; i++) {
    each?.(round);
    round.step(STEP);
    if (round.done || until?.(round)) return true;
  }
  return false;
}

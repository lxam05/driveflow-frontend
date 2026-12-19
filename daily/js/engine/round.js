// One mini-game run. No DOM and no renderer in here, so levels can be tested in Node.
import { Car } from './car.js';
import { boxesOverlap } from './math.js';
import { createRecorder, LEFT, RIGHT, BRAKE } from './ghost.js';

// Faults are graded like the Irish test. Grade 2 is serious, grade 3 is dangerous. Neither adds time.
// One grade 3 fails. A round is short, so this many grade 2s fails too (the server has the same rule).
export const GRADE2_FAIL = 3;
export const countGrade = (faults, grade) => faults.filter((f) => f.grade === grade).length;
export const isPass = (faults) => !countGrade(faults, 3) && countGrade(faults, 2) < GRADE2_FAIL;
const NOOP_HUD = { instruction() {}, toast() {}, gauge() {} };

export class Round {
  constructor(level, { THREE, kit, scene, rng, hud = NOOP_HUD } = {}) {
    this.level = level;
    this.car = new Car();
    this.hud = hud;
    this.input = { drive: 0, brake: false, wheel: 0 };
    this.time = 0;       // scoring clock, starts on first input
    this.elapsed = 0;    // world clock, always running (traffic etc.)
    this.started = false;
    this.done = false;
    this.faults = [];
    this.ratings = [];   // technique scores: { id, label, quality 0..1, seconds }. They add to the driving time, not the faults
    this.looks = [];     // { dir: 'left'|'rear'|'right', at }
    this.indicator = null; // 'left' | 'right' | null
    this._faultIds = new Set();
    this._offRoad = new Set();
    this._hit = new Map();
    this.bumps = 0;
    this.kerbs = 0;
    this.recorder = createRecorder();
    this.instance = level.build({ THREE, kit, scene, rng, round: this, car: this.car, hud });
    if (!this.instance) throw new Error(`level ${level.id}: build() returned nothing`);
  }

  // ---- called by levels ----
  fault(id, grade, message) {
    if (this.done || this._faultIds.has(id)) return false;
    this._faultIds.add(id);
    this.faults.push({ id, grade, message });
    this.hud.toast(message, grade);
    return true;
  }

  // Score how well something was done (stopping on the line, staying near the kerb...). Costs up to `max` seconds.
  rate(id, label, quality, max = 3) {
    if (this.done || this._faultIds.has(`rate-${id}`)) return false;
    this._faultIds.add(`rate-${id}`);
    const q = Math.max(0, Math.min(1, Number.isFinite(quality) ? quality : 0));
    const seconds = Math.round((1 - q) * max * 10) / 10;
    const word = q >= 0.85 ? 'Spot on' : q >= 0.6 ? 'Good' : q >= 0.35 ? 'Okay' : 'Poor';
    this.ratings.push({ id, label, quality: q, seconds, word });
    this.hud.toast(`${label}: ${word}${seconds ? ` (+${seconds}s)` : ''}`);
    return true;
  }

  lookedWithin(dir, seconds = 4) {
    return this.looks.some((l) => l.dir === dir && this.elapsed - l.at <= seconds);
  }

  finish() {
    if (this.done) return;
    this.done = true;
    this.input = { drive: 0, brake: true, wheel: this.car.wheel };
  }

  // ---- called by the runner / controls / tests ----
  start() { this.started = true; }

  // one button: a full look around. Levels can say which way they look (lookDirs).
  check() {
    this.start();
    const dirs = this.instance.lookDirs;
    for (const dir of (typeof dirs === 'function' ? dirs() : dirs) ?? ['left', 'rear', 'right']) {
      this.looks.push({ dir, at: this.elapsed });
      this.instance.onLook?.(dir);
    }
    this.checks = (this.checks ?? 0) + 1;
    this.instance.onCheck?.();
  }

  checkedWithin(seconds = 6) { return this.lookedWithin('right', seconds); }

  look(dir) {
    this.start();
    this.looks.push({ dir, at: this.elapsed });
    this.instance.onLook?.(dir);
  }

  setIndicator(side) {
    this.start();
    this.indicator = this.indicator === side ? null : side;
    this.instance.onIndicator?.(this.indicator);
  }

  action(name) { // custom level buttons (handbrake etc.)
    this.start();
    this.instance.onAction?.(name);
  }

  step(dt) {
    this.elapsed += dt;
    if (!this.done && (this.input.drive || this.input.brake)) this.start();
    if (this.started && !this.done) this.time += dt;

    const car = this.car;
    const lamps = () => (this.indicator === 'left' ? LEFT : this.indicator === 'right' ? RIGHT : 0) | (this.input.brake || car.handbrake ? BRAKE : 0);
    if (this.started && !this.done) this.recorder.start(car, lamps());
    const before = { x: car.x, z: car.z, h: car.h };
    if (this.instance.drive) this.instance.drive(dt, this.input);
    else car.update(dt, this.input);

    this._collide(before);
    this._kerbs();
    this.instance.update?.(dt);
    if (this.started) this.recorder.sample(this.time, car, lamps(), this.done);
  }

  // Bumping into things is a fault and bounces you off. It never ends the round or traps the car.
  _collide(before) {
    const car = this.car;
    for (const ob of this.instance.obstacles ?? []) {
      if (!boxesOverlap(car.box(), ob)) continue;
      const last = this._hit.get(ob);
      this._hit.set(ob, this.elapsed);
      if (last === undefined || this.elapsed - last > 1.2) {
        // hitting a person or a vehicle is dangerous; a wall or barrier is serious
        const dangerous = /\b(pedestrian|cyclist|car|van|bus|lorry|truck)\b/.test(ob.name);
        this.fault(`bump-${++this.bumps}`, ob.grade ?? (dangerous ? 3 : 2), `Bumped ${ob.name}`);
        this.instance.onHit?.(ob);
      }
      const speed = car.v;
      Object.assign(car, before, { v: -speed * 0.3 });
      // something moved into us: ease apart so we can never be stuck inside it
      if (boxesOverlap(car.box(), ob)) {
        const c = car.box(), d = Math.hypot(c.x - ob.x, c.z - ob.z) || 1;
        car.x += ((c.x - ob.x) / d) * 0.08;
        car.z += ((c.z - ob.z) / d) * 0.08;
        car.v = 0;
      }
      return;
    }
  }

  _kerbs() {
    const isRoad = this.instance.isRoad;
    if (!isRoad) return;
    for (const [name, p] of Object.entries(this.car.wheels())) {
      const off = !isRoad(p.x, p.z);
      if (off && !this._offRoad.has(name)) {
        const fresh = this._offRoad.size === 0; // one mistake, not one per tyre
        this._offRoad.add(name);
        if (this.instance.onKerb) this.instance.onKerb(name, p);
        else if (fresh && this.kerbs < 3) this.fault(`kerb-${++this.kerbs}`, 2, 'Hit the kerb');
      } else if (!off) this._offRoad.delete(name);
    }
  }

  result() {
    const technique = this.ratings.reduce((sum, r) => sum + r.seconds, 0);
    return {
      level: this.level.id,
      driving: Math.round(this.time * 1000),
      technique: Math.round(technique * 1000),
      ratings: this.ratings.map(({ label, seconds, word }) => ({ label, seconds, word })),
      time: Math.round((this.time + technique) * 1000), // technique is folded into time
      total: Math.round((this.time + technique) * 1000),
      passed: isPass(this.faults),
      faults: this.faults.map(({ grade, message }) => ({ grade, message })),
      ghost: this.recorder.encode(),
    };
  }
}

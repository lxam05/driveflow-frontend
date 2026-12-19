// Kinematic bicycle model. (x, z) is the middle of the rear axle.
import { approach, clamp, offset } from './math.js';

export const SPEC = {
  wheelbase: 2.6, width: 1.8, front: 0.85, rear: 0.75, // overhangs beyond the axles
  maxSteer: (38 * Math.PI) / 180,
  maxForward: 3.8, maxReverse: 1.5, // m/s, deliberately slow: it's a manoeuvre game
  accel: 1.6, brake: 5.5, coast: 1.3,
  // steering wheel: 270 degrees each way (1.5 turns lock to lock)
  wheelDegrees: 270, wheelRate: 1.45, centreRate: 2.6, selfCentre: 0.17,
};

export class Car {
  constructor(x = 0, z = 0, h = 0) {
    this.spec = SPEC;
    this.place(x, z, h);
  }

  place(x, z, h) {
    Object.assign(this, { x, z, h, v: 0, wheel: 0, handbrake: false, slopeAccel: 0 });
  }

  get steerAngle() { return this.wheel * this.spec.maxSteer; }
  get length() { return this.spec.wheelbase + this.spec.front + this.spec.rear; }

  // input: { drive: -1|0|1, brake: bool, wheel: -1..1 (positive = right) }
  update(dt, input) {
    const s = this.spec;
    this.wheel = clamp(input.wheel ?? this.wheel, -1, 1);

    if (this.handbrake) {
      this.v = approach(this.v, 0, s.brake * dt);
    } else if (input.brake) {
      this.v = approach(this.v, 0, s.brake * dt);
    } else if (input.drive > 0) {
      this.v = this.v < -0.02 ? approach(this.v, 0, s.brake * dt) : approach(this.v, s.maxForward, s.accel * dt);
    } else if (input.drive < 0) {
      this.v = this.v > 0.02 ? approach(this.v, 0, s.brake * dt) : approach(this.v, -s.maxReverse, s.accel * dt);
    } else {
      this.v = approach(this.v, 0, s.coast * dt);
    }
    if (!this.handbrake && !input.brake) this.v += this.slopeAccel * dt;
    this.move(dt);
  }

  move(dt) {
    this.h -= (this.v / this.spec.wheelbase) * Math.tan(this.steerAngle) * dt;
    this.x += Math.sin(this.h) * this.v * dt;
    this.z += Math.cos(this.h) * this.v * dt;
  }

  // Collision box of the body
  box() {
    const s = this.spec;
    const c = offset(this.x, this.z, this.h, (s.wheelbase + s.front - s.rear) / 2);
    return { x: c.x, z: c.z, h: this.h, hw: s.width / 2, hl: this.length / 2 };
  }

  // Tyre positions: fl, fr, rl, rr
  wheels() {
    const s = this.spec, w = s.width / 2 - 0.1;
    return {
      fl: offset(this.x, this.z, this.h, s.wheelbase, -w), fr: offset(this.x, this.z, this.h, s.wheelbase, w),
      rl: offset(this.x, this.z, this.h, 0, -w), rr: offset(this.x, this.z, this.h, 0, w),
    };
  }
}

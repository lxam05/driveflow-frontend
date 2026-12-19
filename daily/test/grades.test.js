// Faults are grades, not seconds: one grade 3 fails, and so do three grade 2s.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPass } from '../js/engine/round.js';

const faults = (...grades) => grades.map((grade) => ({ grade }));

test('pass and fail by grade', () => {
  assert.equal(isPass(faults()), true);
  assert.equal(isPass(faults(2, 2)), true);
  assert.equal(isPass(faults(2, 2, 2)), false);
  assert.equal(isPass(faults(3)), false);
});

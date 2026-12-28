import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCountdown, padCountdownUnit } from './countdown';

const TARGET_IST_2027 = '2027-01-01T00:00:00+05:30';

test('computeCountdown calculates exact IST remaining time before midnight', () => {
  const targetMs = Date.parse(TARGET_IST_2027);
  const offset = ((3 * 24 + 4) * 60 + 22) * 60 * 1000 + 18 * 1000;
  const state = computeCountdown(TARGET_IST_2027, targetMs - offset);
  assert.equal(state.isNewYear, false);
  assert.equal(state.days, 3);
  assert.equal(state.hours, 4);
  assert.equal(state.minutes, 22);
  assert.equal(state.seconds, 18);
});

test('computeCountdown never shows negative values after January 1, 2027 IST', () => {
  const targetMs = Date.parse(TARGET_IST_2027);
  const after = computeCountdown(TARGET_IST_2027, targetMs + 120_000);
  assert.equal(after.isNewYear, true);
  assert.equal(after.days, 0);
  assert.equal(after.hours, 0);
  assert.equal(after.minutes, 0);
  assert.equal(after.seconds, 0);
  assert.equal(after.totalMsRemaining, 0);
});

test('padCountdownUnit pads single digits safely', () => {
  assert.equal(padCountdownUnit(0), '00');
  assert.equal(padCountdownUnit(5), '05');
  assert.equal(padCountdownUnit(59), '59');
  assert.equal(padCountdownUnit(-3), '00');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceBalloonInflation,
  clampDevicePixelRatio,
  clampVolume,
  computeBalloonSwayX,
  createHeartBurstVectors,
  createRadialBurstVectors,
  createRingBurstVectors,
  detectPerformanceTier,
  normalizeAirflowEnergy,
} from './fireworksMath';

test('firework vector helpers produce expected counts and geometry', () => {
  const heart = createHeartBurstVectors(48, 0.2);
  assert.equal(heart.length, 48);
  assert.ok(heart[0].vy < 0 && heart[24].vy > 0);

  const radial = createRadialBurstVectors(20, 2, 5, () => 0.5);
  assert.equal(radial.length, 20);
  for (const v of radial) {
    const speed = Math.hypot(v.vx, v.vy);
    assert.ok(speed >= 1.99 && speed <= 5.01);
  }

  const ring = createRingBurstVectors(24, 3.8);
  assert.equal(ring.length, 24);
  assert.ok(Math.abs(Math.hypot(ring[0].vx, ring[0].vy) - 3.8) < 0.001);
});

test('balloon inflation and airflow normalization respond accurately and clamp to [0, 1]', () => {
  assert.equal(normalizeAirflowEnergy(0.01), 0);
  assert.ok(normalizeAirflowEnergy(0.14) > 0.45 && normalizeAirflowEnergy(0.14) < 0.6);
  assert.equal(normalizeAirflowEnergy(0.9), 1);

  const grown = advanceBalloonInflation(0.2, 1, 0.5);
  assert.ok(grown > 0.4);
  assert.equal(advanceBalloonInflation(0.95, 1, 0.5), 1);
  assert.ok(advanceBalloonInflation(0.5, 0, 0.5) < 0.5);
  assert.equal(advanceBalloonInflation(0, 0, 1), 0);
});

test('detectPerformanceTier scales down automatically for mobile and low-core devices', () => {
  assert.equal(detectPerformanceTier(390, 8, 8), 'low');
  assert.equal(detectPerformanceTier(1440, 2, 8), 'low');
  assert.equal(detectPerformanceTier(1440, 8, 2), 'low');
  assert.equal(detectPerformanceTier(768, 8, 8), 'medium');
  assert.equal(detectPerformanceTier(1440, 8, 8), 'high');
});

test('clamp helpers and balloon sway handle boundaries safely', () => {
  assert.ok(Math.abs(computeBalloonSwayX(1.5, 0.4, 16)) <= 16 * 1.36);
  assert.equal(clampDevicePixelRatio(3.2), 2);
  assert.equal(clampVolume(-1), 0);
  assert.equal(clampVolume(1.4), 1);
});

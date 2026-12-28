import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextScene,
  getPreviousScene,
  getSceneProgressRatio,
  resolveInitialScene,
} from './sceneFlow';

test('5-scene flow navigates sequentially across all interactive stages', () => {
  assert.equal(getPreviousScene('opening'), null);
  assert.equal(getNextScene('opening'), 'balloons');
  assert.equal(getNextScene('balloons'), 'fireworks');
  assert.equal(getNextScene('fireworks'), 'wish-star');
  assert.equal(getNextScene('wish-star'), 'finale');
  assert.equal(getNextScene('finale'), null);
  assert.equal(getPreviousScene('finale'), 'wish-star');
});

test('getSceneProgressRatio scales accurately from 0.2 to 1.0', () => {
  assert.ok(Math.abs(getSceneProgressRatio('opening') - 0.2) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('fireworks') - 0.6) < 0.001);
  assert.equal(getSceneProgressRatio('finale'), 1);
});

test('resolveInitialScene supports numeric and named scene query parameters', () => {
  assert.equal(resolveInitialScene(''), 'opening');
  assert.equal(resolveInitialScene('?autostart=1'), 'balloons');
  assert.equal(resolveInitialScene('?scene=3'), 'fireworks');
  assert.equal(resolveInitialScene('?scene=wish-star'), 'wish-star');
  assert.equal(resolveInitialScene('?scene=5'), 'finale');
  assert.equal(resolveInitialScene('?scene=42'), 'opening');
});

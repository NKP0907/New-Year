import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextScene,
  getPreviousScene,
  getSceneProgressRatio,
  resolveInitialScene,
} from './sceneFlow';

test('6-scene flow navigates sequentially with our-story and petals before wish-star', () => {
  assert.equal(getPreviousScene('opening'), null);
  assert.equal(getNextScene('opening'), 'our-story');
  assert.equal(getNextScene('our-story'), 'petals');
  assert.equal(getNextScene('petals'), 'wish-star');
  assert.equal(getNextScene('wish-star'), 'proposal');
  assert.equal(getNextScene('proposal'), 'finale');
  assert.equal(getNextScene('finale'), null);
  assert.equal(getPreviousScene('petals'), 'our-story');
  assert.equal(getPreviousScene('finale'), 'proposal');
});

test('getSceneProgressRatio scales accurately across 6 scenes', () => {
  assert.ok(Math.abs(getSceneProgressRatio('opening') - 1 / 6) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('our-story') - 2 / 6) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('petals') - 0.5) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('proposal') - 5 / 6) < 0.001);
  assert.equal(getSceneProgressRatio('finale'), 1);
});

test('resolveInitialScene supports numeric and named scene query parameters', () => {
  assert.equal(resolveInitialScene(''), 'opening');
  assert.equal(resolveInitialScene('?autostart=1'), 'our-story');
  assert.equal(resolveInitialScene('?scene=2'), 'our-story');
  assert.equal(resolveInitialScene('?scene=petals'), 'petals');
  assert.equal(resolveInitialScene('?scene=3'), 'petals');
  assert.equal(resolveInitialScene('?scene=wish-star'), 'wish-star');
  assert.equal(resolveInitialScene('?scene=5'), 'proposal');
  assert.equal(resolveInitialScene('?scene=6'), 'finale');
  assert.equal(resolveInitialScene('?scene=42'), 'opening');
});

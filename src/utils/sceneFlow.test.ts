import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENE_METADATA,
  getNextScene,
  getPreviousScene,
  getSceneProgressRatio,
  resolveInitialScene,
} from './sceneFlow';

test('6-scene flow navigates sequentially through Opening, Our Story, Make a Wish, My Question, Hello 2027, Goodbye', () => {
  assert.equal(SCENE_METADATA.length, 6);
  assert.deepEqual(
    SCENE_METADATA.map((s) => s.label),
    ['Opening', 'Our Story', 'Make a Wish', 'My Question', 'Hello 2027', 'Goodbye']
  );

  assert.equal(getPreviousScene('opening'), null);
  assert.equal(getNextScene('opening'), 'our-story');
  assert.equal(getNextScene('our-story'), 'wish-star');
  assert.equal(getNextScene('wish-star'), 'with-you');
  assert.equal(getNextScene('with-you'), 'finale');
  assert.equal(getNextScene('finale'), 'goodbye');
  assert.equal(getNextScene('goodbye'), null);

  assert.equal(getPreviousScene('wish-star'), 'our-story');
  assert.equal(getPreviousScene('with-you'), 'wish-star');
  assert.equal(getPreviousScene('finale'), 'with-you');
  assert.equal(getPreviousScene('goodbye'), 'finale');
});

test('getSceneProgressRatio scales accurately across 6 scenes', () => {
  assert.ok(Math.abs(getSceneProgressRatio('opening') - 1 / 6) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('our-story') - 2 / 6) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('wish-star') - 0.5) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('with-you') - 4 / 6) < 0.001);
  assert.ok(Math.abs(getSceneProgressRatio('finale') - 5 / 6) < 0.001);
  assert.equal(getSceneProgressRatio('goodbye'), 1);
});

test('resolveInitialScene supports numeric and named scene query parameters', () => {
  assert.equal(resolveInitialScene(''), 'opening');
  assert.equal(resolveInitialScene('?autostart=1'), 'our-story');
  assert.equal(resolveInitialScene('?scene=2'), 'our-story');
  assert.equal(resolveInitialScene('?scene=3'), 'wish-star');
  assert.equal(resolveInitialScene('?scene=wish-star'), 'wish-star');
  assert.equal(resolveInitialScene('?scene=4'), 'with-you');
  assert.equal(resolveInitialScene('?scene=with-you'), 'with-you');
  assert.equal(resolveInitialScene('?scene=5'), 'finale');
  assert.equal(resolveInitialScene('?scene=6'), 'goodbye');
  assert.equal(resolveInitialScene('?scene=goodbye'), 'goodbye');
  assert.equal(resolveInitialScene('?scene=42'), 'opening');
});

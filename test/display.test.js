import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aspectRatioData,
  avatarData,
  collapsibleData,
  labelData,
  meterData,
  progressData,
  separatorData,
} from '../src/index.js';

test('aspect ratio and separator validate options and expose presentation bindings', () => {
  assert.throws(() => aspectRatioData({ ratio: 0 }), RangeError);
  const aspect = aspectRatioData({ ratio: 16 / 9 });
  assert.equal(aspect.root[':style'].call(aspect).aspectRatio, String(16 / 9));
  const separator = separatorData({ decorative: false, orientation: 'vertical' });
  assert.equal(separator.root[':role'].call(separator), 'separator');
  assert.equal(separator.root[':aria-orientation'].call(separator), 'vertical');
  separator.decorative = true;
  assert.equal(separator.root[':aria-hidden'].call(separator), 'true');
  assert.equal(separator.root[':aria-orientation'].call(separator), null);
});

test('collapsible respects disabled state and label generates matching IDs', () => {
  const data = collapsibleData({ disabled: true });
  const events = [];
  data.$dispatch = (name, detail) => events.push({ name, detail });
  data.toggle();
  assert.equal(data.open, false);
  data.disabled = false;
  data.toggle();
  assert.deepEqual(events, [{ name: 'ghost:collapsible-change', detail: { open: true } }]);
  const label = labelData();
  label.$id = () => 'label-test';
  label.init();
  assert.equal(label.label[':for'].call(label), label.control[':id'].call(label));
  label.target = 'existing-field';
  assert.equal(label.controlId, 'existing-field');
});

test('meter clamps measurements and progress omits indeterminate values', () => {
  const meter = meterData({ min: -20, max: 20, value: 0 });
  assert.equal(meter.percentage, 50);
  meter.value = 99;
  assert.equal(meter.currentValue, 20);
  meter.value = -99;
  assert.equal(meter.percentage, 0);
  assert.throws(() => meterData({ min: 1, max: 1 }), RangeError);
  const progress = progressData();
  assert.equal(progress.root[':aria-valuenow'].call(progress), null);
  assert.equal(progress.state, 'indeterminate');
  progress.value = 150;
  assert.equal(progress.percentage, 100);
  assert.equal(progress.state, 'complete');
  progress.value = -5;
  assert.equal(progress.currentValue, 0);
  assert.throws(() => progressData({ max: 0 }), RangeError);
});

test('avatar handles cached images, errors, source changes, and empty fallback', () => {
  const data = avatarData({ src: '/avatar.png', alt: 'Alex' });
  let watch;
  data.$watch = (_, callback) => {
    watch = callback;
  };
  data.$nextTick = (callback) => callback();
  data.$refs = { image: { complete: true, naturalWidth: 64 } };
  const statuses = [];
  data.$dispatch = (_, detail) => statuses.push(detail.status);
  data.init();
  assert.equal(data.status, 'loaded');
  data.$refs.image.naturalWidth = 0;
  data.src = '/missing.png';
  watch();
  assert.equal(data.status, 'error');
  assert.equal(data.fallback['x-show'].call(data), true);
  assert.deepEqual(statuses, ['loaded', 'error']);
  data.src = '';
  watch();
  assert.equal(data.status, 'idle');
});

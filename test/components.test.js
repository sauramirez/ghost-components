import test from 'node:test';
import assert from 'node:assert/strict';
import * as components from '../src/index.js';

function context(data) {
  data.$dispatch = () => {};
  data.$nextTick = (fn) => fn();
  data.$refs = {};
  data.$id = () => 'test';
  return data;
}

test('all thirty-two plugins register without accessing browser globals', () => {
  const providers = new Map();
  components.default({ data: (name, factory) => providers.set(name, factory) });
  assert.equal(providers.size, 32);
  for (const factory of providers.values()) assert.equal(typeof factory(), 'object');
});

test('accordion supports single/multiple expansion and independent instances', () => {
  const single = components.accordionData();
  single.toggle('a');
  single.toggle('b');
  assert.deepEqual(single.value, ['b']);
  single.toggle('b');
  assert.deepEqual(single.value, []);
  const multiple = components.accordionData({ multiple: true, value: ['a'] });
  multiple.toggle('b');
  assert.deepEqual(multiple.value, ['a', 'b']);
  assert.deepEqual(components.accordionData().value, []);
});

test('button serializes asynchronous work and clears loading on rejection', async () => {
  const button = components.buttonData();
  let release;
  const pending = button.run(
    () =>
      new Promise((resolve) => {
        release = resolve;
      }),
  );
  assert.equal(button.loading, true);
  assert.equal(await button.run(() => assert.fail('duplicate work')), undefined);
  release('done');
  assert.equal(await pending, 'done');
  assert.equal(button.loading, false);
  await assert.rejects(
    button.run(() => {
      throw new Error('failed');
    }),
    /failed/,
  );
  assert.equal(button.loading, false);
});

test('combobox filters, skips disabled options, wraps, and preserves value on cancel', () => {
  const combo = context(
    components.comboboxData({
      items: ['Alpine', { value: 'vue', label: 'Vue', disabled: true }, 'React'],
    }),
  );
  combo.move(1);
  assert.equal(combo.active, 0);
  combo.move(1);
  assert.equal(combo.active, 2);
  combo.move(1);
  assert.equal(combo.active, 0);
  combo.choose(combo.filteredItems[0]);
  assert.equal(combo.value, 'Alpine');
  assert.equal(combo.open, false);
  combo.query = 're';
  assert.equal(combo.filteredItems.length, 1);
  combo.close();
  assert.equal(combo.value, 'Alpine');
  assert.equal(combo.query, '');
  combo.setItems([{ value: 1, label: 'Disabled', disabled: true }]);
  combo.move(-1);
  assert.equal(combo.active, -1);
  combo.setItems([]);
  combo.move(1);
  assert.equal(combo.active, -1);
});

test('carousel handles empty, clamped, looping, and disposed autoplay', (t) => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const slider = components.carouselData({ count: 3, interval: 100 });
  slider.init();
  slider.previous();
  assert.equal(slider.value, 2);
  t.mock.timers.tick(100);
  assert.equal(slider.value, 0);
  slider.destroy();
  t.mock.timers.tick(100);
  assert.equal(slider.value, 0);
  const finite = components.carouselData({ count: 2, loop: false });
  finite.go(50);
  assert.equal(finite.value, 1);
  assert.equal(finite.canNext, false);
  const empty = components.carouselData();
  empty.next();
  assert.equal(empty.value, 0);
});

test('notifications cap items, support persistent messages, pause, and clean timers', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const notices = components.notificationsData({ max: 2, duration: 100 });
  notices.push('one');
  const paused = notices.push('two');
  notices.push('three', { duration: 0 });
  assert.deepEqual(
    notices.items.map((item) => item.message),
    ['two', 'three'],
  );
  notices.pause(paused);
  t.mock.timers.tick(200);
  assert.equal(notices.items.length, 2);
  notices.resume(paused);
  t.mock.timers.tick(100);
  assert.equal(notices.items.length, 1);
  notices.destroy();
  t.mock.timers.tick(1000);
  assert.deepEqual(notices.items, []);
});

test('toggle, card and button group respect disabled state', () => {
  const toggle = components.toggleData({ disabled: true });
  toggle.toggle();
  assert.equal(toggle.value, false);
  const card = components.cardData({ disabled: true });
  card.toggle();
  assert.equal(card.selected, false);
  const group = components.buttonGroupData({ multiple: true });
  group.select('a');
  group.select('b');
  group.select('a');
  assert.deepEqual(group.value, ['b']);
  group.disabled = true;
  group.select('c');
  assert.deepEqual(group.value, ['b']);
});

test('notification stays paused while either focus or hover remains', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const notices = components.notificationsData({ duration: 100 });
  const id = notices.push('Keep reading');
  const binding = notices.notification(id);
  binding['@mouseenter']();
  binding['@focusin']();
  binding['@mouseleave']();
  t.mock.timers.tick(200);
  assert.equal(notices.items.length, 1);
  binding['@focusout']({ currentTarget: { contains: () => false } });
  t.mock.timers.tick(100);
  assert.equal(notices.items.length, 0);
});

test('input validates after touch and supports custom errors', () => {
  const input = components.inputData({
    validate: (value) => (value.length < 3 ? 'Too short' : ''),
  });
  input.set('a');
  assert.equal(input.error, '');
  input.touched = true;
  input.set('b');
  assert.equal(input.error, 'Too short');
  input.set('long');
  assert.equal(input.error, '');
});

test('tooltip delay can be cancelled and destruction clears pending work', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const tooltip = components.tooltipData({ delay: 100 });
  tooltip.show();
  tooltip.hide();
  t.mock.timers.tick(200);
  assert.equal(tooltip.open, false);
  tooltip.show();
  t.mock.timers.tick(100);
  assert.equal(tooltip.open, true);
  tooltip.hide();
  tooltip.show();
  tooltip.destroy();
  t.mock.timers.tick(200);
  assert.equal(tooltip.open, false);
});

test('date picker uses local calendar dates, leap days, bounds, and month clamping', () => {
  const calendar = context(
    components.datePickerData({
      value: '2024-01-31',
      weekStartsOn: 1,
      min: '2024-01-01',
      max: '2024-03-15',
    }),
  );
  calendar.moveMonth(1);
  assert.equal(calendar.focused, '2024-02-29');
  assert.equal(calendar.days.length, 42);
  assert.equal(calendar.weekdays[0], 'Mon');
  calendar.choose('2024-02-30');
  assert.equal(calendar.value, '2024-01-31');
  calendar.choose('2024-02-29');
  assert.equal(calendar.value, '2024-02-29');
  calendar.moveMonth(1);
  assert.equal(calendar.focused, '2024-03-15');
  calendar.choose('2024-03-16');
  assert.equal(calendar.value, '2024-02-29');
  calendar.clear();
  assert.equal(calendar.value, '');
  assert.throws(() => components.datePickerData({ min: 'not a date' }), RangeError);
  assert.throws(
    () => components.datePickerData({ min: '2024-02-01', max: '2024-01-01' }),
    RangeError,
  );
});

test('date range selects, sorts, restarts, and clears with independent event snapshots', () => {
  const range = context(components.dateRangeData({ min: '2024-02-01', max: '2024-03-31' }));
  const events = [];
  range.$dispatch = (name, detail) => events.push({ name, detail });
  range.show();
  range.choose('2024-03-02');
  assert.deepEqual(range.value, { start: '2024-03-02', end: '' });
  assert.equal(range.open, true);
  range.choose('2024-02-29');
  assert.deepEqual(range.value, { start: '2024-02-29', end: '2024-03-02' });
  assert.equal(range.open, false);
  assert.equal(range.isInRange('2024-03-01'), true);
  assert.equal(range.isSelected('2024-02-29'), true);
  assert.equal(range.isSelected('2024-03-03'), false);
  range.show();
  range.choose('2024-02-10');
  range.choose('2024-02-30');
  range.choose('2024-04-01');
  assert.deepEqual(range.value, { start: '2024-02-10', end: '' });
  range.close();
  range.show();
  range.choose('2024-02-10');
  assert.deepEqual(range.value, { start: '2024-02-10', end: '2024-02-10' });
  range.clear();
  assert.deepEqual(range.value, { start: '', end: '' });
  assert.equal(events.length, 5);
  assert.equal(events[0].name, 'ghost:date-range-change');
  assert.deepEqual(events[0].detail.value, { start: '2024-03-02', end: '' });
});

test('date range normalizes initial values and respects disabled state', () => {
  const range = context(
    components.dateRangeData({
      value: { start: '2024-03-02', end: '2024-02-29' },
      disabled: true,
    }),
  );
  range.show();
  range.choose('2024-03-03');
  range.clear();
  assert.equal(range.open, false);
  assert.deepEqual(range.value, { start: '2024-02-29', end: '2024-03-02' });
  assert.deepEqual(components.dateRangeData({ value: { start: 'bad', end: '2024-02-29' } }).value, {
    start: '',
    end: '',
  });
  assert.throws(() => components.dateRangeData({ min: 'bad' }), RangeError);
  range.disabled = false;
  range.show();
  assert.equal(range.focused, '2024-02-29');
  const day = range.day(range.days.find((day) => day.value === '2024-02-29'));
  assert.equal(day[':data-range-start'](), '');
  assert.equal(day[':aria-pressed'](), true);
  range.moveMonth(1);
  assert.match(range.monthLabel, /March/);
});

test('date time validates drafts and commits only when confirmed', () => {
  const picker = context(components.dateTimeData({ min: '2024-02-01', max: '2024-03-31' }));
  const events = [];
  picker.$dispatch = (name, detail) => events.push({ name, detail });
  picker.show();
  picker.choose('2024-02-29');
  picker.confirm();
  assert.equal(picker.open, true);
  assert.equal(picker.value, '');
  picker.setTime('24:00');
  assert.equal(picker.canConfirm, false);
  picker.setTime('14:30');
  picker.confirm();
  assert.equal(picker.value, '2024-02-29T14:30');
  assert.equal(picker.open, false);
  assert.deepEqual(events, [
    { name: 'ghost:date-time-change', detail: { value: '2024-02-29T14:30' } },
  ]);
  picker.show();
  picker.choose('2024-03-01');
  picker.setTime('09:00');
  picker.close();
  picker.show();
  assert.equal(picker.selectedDate, '2024-02-29');
  assert.equal(picker.time, '14:30');
  picker.choose('2024-04-01');
  assert.equal(picker.selectedDate, '2024-02-29');
  picker.disabled = true;
  picker.clear();
  picker.setTime('12:00');
  picker.confirm();
  assert.equal(events.length, 1);
  picker.disabled = false;
  picker.clear();
  assert.equal(picker.value, '');
  assert.equal(picker.selectedDate, '');
  assert.equal(picker.time, '');
});

test('date time accepts local minute values and rejects invalid initial values', () => {
  for (const value of ['2024-02-30T12:00', '2024-02-29T24:00', '2024-02-29', '2024-02-29T12:00Z']) {
    assert.equal(components.dateTimeData({ value }).value, '');
  }
  assert.equal(components.dateTimeData({ value: '2024-02-29T00:00' }).value, '2024-02-29T00:00');
  assert.equal(components.dateTimeData({ value: '2024-02-29T12:00', min: '2024-03-01' }).value, '');
});

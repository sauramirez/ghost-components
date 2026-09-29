import test from 'node:test';
import assert from 'node:assert/strict';
import * as components from '../src/index.js';

function context(data) {
  data.$nextTick = (fn) => fn();
  data.$refs = {};
  data.$dispatch = () => {};
  return data;
}

test('action menus skip disabled items, wrap, search, and emit only enabled actions', () => {
  for (const factory of [components.dropdownMenuData, components.contextMenuData]) {
    const data = context(
      factory({ items: ['Alpha', { value: 'beta', label: 'Beta', disabled: true }, 'Charlie'] }),
    );
    const events = [];
    data.$dispatch = (name, detail) => events.push({ name, detail });
    data.show();
    assert.equal(data.active, 0);
    data.move(-1);
    assert.equal(data.active, 2);
    data.move(-1);
    assert.equal(data.active, 0);
    data.onKey({ key: 'c', preventDefault() {} });
    assert.equal(data.active, 2);
    data.choose(data.items[1]);
    assert.equal(data.open, true);
    assert.equal(events.length, 0);
    data.choose(data.items[2]);
    assert.equal(data.open, false);
    assert.equal(events[0].detail.value, 'Charlie');
    data.disabled = true;
    data.show();
    data.choose(data.items[0]);
    assert.equal(events.length, 1);
    data.disabled = false;
    data.setItems([]);
    data.show();
    assert.equal(data.active, -1);
  }
});

test('command filters and dispatches actions without hiding the inline list', () => {
  const data = context(
    components.commandData({
      items: ['Open', 'Save', { value: 'Delete', label: 'Delete', disabled: true }],
    }),
  );
  const events = [];
  data.$dispatch = (name, detail) => events.push({ name, detail });
  data.control['@input'].call(data, { target: { value: 'sav' } });
  assert.equal(data.filteredItems.length, 1);
  assert.equal(data.active, 0);
  data.choose(data.filteredItems[0]);
  assert.equal(data.open, true);
  assert.equal(events[0].name, 'ghost:command-select');
  data.choose(data.items[2]);
  assert.equal(events.length, 1);
});

test('menubar switches enabled menus and preserves their individual items', () => {
  const data = context(
    components.menubarData({
      menus: [
        { value: 'file', label: 'File', items: ['New'] },
        { value: 'hidden', label: 'Disabled', disabled: true },
        { value: 'edit', label: 'Edit', items: ['Undo'] },
      ],
    }),
  );
  data.openMenu(0);
  assert.equal(data.items[0].value, 'New');
  data.moveMenu(1, true);
  assert.equal(data.activeMenu, 2);
  assert.equal(data.items[0].value, 'Undo');
  assert.equal(data.active, 0);
  data.setItems(['Redo']);
  data.moveMenu(1, true);
  assert.equal(data.activeMenu, 0);
  assert.equal(data.items[0].value, 'New');
});

test('pagination clamps, renders gaps, handles empty results, and bounds large counts', () => {
  const data = components.paginationData({ total: 1000, pageSize: 10, value: 50 });
  const events = [];
  data.$dispatch = (_, detail) => events.push(detail.value);
  assert.deepEqual(data.pages, [1, 'ellipsis', 49, 50, 51, 'ellipsis', 100]);
  data.go(999);
  assert.equal(data.value, 100);
  data.next();
  assert.deepEqual(events, [100]);
  data.total = 0;
  assert.equal(data.currentPage, 1);
  assert.deepEqual(data.pages, [1]);
  assert.equal(data.canPrevious, false);
  assert.equal(data.canNext, false);
  assert.throws(() => components.paginationData({ pageSize: 0 }), RangeError);
  for (let count = 1; count <= 8; count++) {
    for (let value = 1; value <= count; value++) {
      const pages = components
        .paginationData({ total: count, pageSize: 1, value })
        .pages.filter((page) => typeof page === 'number');
      assert.deepEqual(
        pages,
        [...new Set(pages)].sort((a, b) => a - b),
      );
      assert.ok(pages.every((page) => page >= 1 && page <= count));
    }
  }
});

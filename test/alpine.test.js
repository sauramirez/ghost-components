import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM, VirtualConsole } from 'jsdom';
import { build } from 'esbuild';

const wait = () => new Promise((resolve) => setTimeout(resolve, 30));

test('all examples mount in real Alpine and their bindings react to interaction', async (t) => {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', (error) => errors.push(error));
  console.on('warn', (...args) => errors.push(args.join(' ')));
  const html = await readFile('examples/index.html', 'utf8');
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: console,
  });
  t.after(() => dom.window.close());
  const { window } = dom;
  // jsdom lacks native dialog rendering. Browser focus/top-layer behavior is not asserted here.
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function (value = '') {
    this.returnValue = value;
    this.open = false;
    this.dispatchEvent(new window.Event('close'));
  };
  const bundle = await build({
    entryPoints: ['examples/main.js'],
    bundle: true,
    write: false,
    format: 'iife',
  });
  window.eval(bundle.outputFiles[0].text);
  await wait();
  const $ = (selector) => window.document.querySelector(selector);
  const all = (selector) => [...window.document.querySelectorAll(selector)];
  const key = (element, value) =>
    element.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true }),
    );
  const state = (element) => window.Alpine.$data(element);

  assert.equal(all('[x-cloak]').length, 0);
  const ids = all('[id]').map((el) => el.id);
  assert.equal(new Set(ids).size, ids.length, 'all generated and authored IDs must be unique');
  const accordion = $('[data-ghost-accordion-trigger]');
  assert.equal(accordion.getAttribute('aria-expanded'), 'true');
  assert.ok(window.document.getElementById(accordion.getAttribute('aria-controls')));
  accordion.click();
  await wait();
  assert.equal(accordion.getAttribute('aria-expanded'), 'false');

  const tabs = all('[role="tab"]');
  tabs[0].focus();
  key(tabs[0], 'ArrowRight');
  await wait();
  assert.equal(window.document.activeElement, tabs[1]);
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  assert.equal(
    window.document.getElementById(tabs[1].getAttribute('aria-controls')).style.display,
    '',
  );

  const combo = $('[role="combobox"]');
  combo.focus();
  await wait();
  combo.value = 'sv';
  combo.dispatchEvent(new window.Event('input', { bubbles: true }));
  await wait();
  key(combo, 'ArrowDown');
  await wait();
  assert.equal(
    window.document.getElementById(combo.getAttribute('aria-activedescendant')).textContent,
    'Svelte',
  );
  key(combo, 'Enter');
  await wait();
  assert.equal(combo.value, 'Svelte');
  assert.equal(combo.getAttribute('aria-expanded'), 'false');

  const toggle = $('[role="switch"]');
  toggle.click();
  await wait();
  assert.equal(toggle.getAttribute('aria-checked'), 'false');
  const button = $('[x-data^="ghostButton"]').querySelector('button');
  button.click();
  await wait();
  assert.equal(button.getAttribute('aria-pressed'), 'true');
  const card = $('[x-data="ghostCard()"]');
  card.querySelector('button').click();
  await wait();
  assert.ok(card.hasAttribute('data-selected'));
  const group = all('[data-ghost-group-item]');
  group[2].click();
  await wait();
  assert.equal(group[2].getAttribute('aria-pressed'), 'true');
  assert.equal(group[1].getAttribute('aria-pressed'), 'false');
  const carousel = $('[aria-roledescription="carousel"]');
  carousel.querySelector('[aria-label="Next slide"]').click();
  await wait();
  assert.equal(state(carousel).value, 1);
  const tooltip = $('[x-data="ghostTooltip()"]');
  state(tooltip).delay = 0;
  tooltip.querySelector('button').focus();
  await wait();
  assert.equal(tooltip.querySelector('[role="tooltip"]').style.display, '');
  key(tooltip.querySelector('button'), 'Escape');
  await wait();
  assert.equal(state(tooltip).open, false);
  const radio = all('input[type="radio"]');
  radio[1].click();
  await wait();
  assert.equal(radio[0].checked, false);
  assert.equal(radio[1].checked, true);

  const select = $('select');
  assert.equal(select.value, 'mx');
  select.value = 'ca';
  select.dispatchEvent(new window.Event('change', { bubbles: true }));
  await wait();
  assert.equal(state(select).value, 'ca');
  const input = $('#email');
  input.value = 'invalid';
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  input.dispatchEvent(new window.Event('blur'));
  await wait();
  assert.equal(input.getAttribute('aria-invalid'), 'true');

  const modal = $('[x-data="ghostModal()"]');
  modal.querySelector('button').click();
  await wait();
  assert.equal(modal.querySelector('dialog').open, true);
  modal.querySelector('dialog button').click();
  await wait();
  assert.equal(modal.querySelector('dialog').open, false);
  const dialog = $('[x-data^="ghostDialog"]');
  dialog.querySelector('button').click();
  await wait();
  dialog.querySelector('dialog').dispatchEvent(new window.Event('cancel', { cancelable: true }));
  await wait();
  assert.equal(dialog.querySelector('dialog').open, true);
  dialog.querySelector('dialog button').click();
  await wait();
  assert.equal(dialog.querySelector('dialog').open, false);

  const picker = $('[x-data^="ghostDatePicker"]');
  picker.querySelector('button').click();
  await wait();
  assert.equal(state(picker).open, true);
  const date = picker.querySelector('[data-date][tabindex="0"]');
  assert.equal(window.document.activeElement, date);
  date.click();
  await wait();
  assert.equal(state(picker).value, date.getAttribute('data-date'));
  assert.equal(state(picker).open, false);

  const range = $('[x-data^="ghostDateRange"]');
  range.querySelector('button').click();
  await wait();
  const first = range.querySelector('[data-date][tabindex="0"]');
  first.click();
  await wait();
  assert.equal(state(range).open, true);
  assert.equal(first.getAttribute('data-range-start'), '');
  first.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await wait();
  const last = range.querySelector('[data-date][tabindex="0"]');
  assert.equal(window.document.activeElement, last);
  last.click();
  await wait();
  assert.equal(state(range).open, false);
  assert.equal(state(range).value.end, last.getAttribute('data-date'));
  assert.equal(range.querySelector('[name="travel_start"]').value, first.getAttribute('data-date'));
  assert.equal(window.document.activeElement, range.querySelector('[x-ref="trigger"]'));

  const notices = $('[x-data="ghostNotifications()"]');
  notices.querySelector('button').click();
  await wait();
  assert.equal(notices.querySelectorAll('.ghost-notification').length, 1);
  notices.querySelector('.ghost-notification button').click();
  await wait();
  assert.equal(notices.querySelectorAll('.ghost-notification').length, 0);
  assert.deepEqual(errors, []);
});

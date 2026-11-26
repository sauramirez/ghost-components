import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM, VirtualConsole } from 'jsdom';
import { build } from 'esbuild';
import { stylesPlugin } from '../scripts/styles.js';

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
    outfile: '.demo/test.js',
    plugins: [stylesPlugin()],
    bundle: true,
    write: false,
    format: 'iife',
  });
  window.eval(bundle.outputFiles.find((file) => file.path.endsWith('.js')).text);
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
  // Every emitted relationship must resolve to a mounted element.
  const relationshipAttributes = [
    'aria-controls',
    'aria-labelledby',
    'aria-describedby',
    'aria-activedescendant',
  ];
  for (const attribute of relationshipAttributes) {
    for (const element of all(`[${attribute}]`)) {
      for (const id of element.getAttribute(attribute).split(/\s+/).filter(Boolean)) {
        assert.ok(window.document.getElementById(id), `${attribute} references missing ${id}`);
      }
    }
  }
  for (const element of all(
    '[role="menu"], [role="dialog"], dialog, [role="listbox"], [role="meter"], [role="progressbar"], [role="toolbar"], [role="menubar"], [role="tablist"]',
  )) {
    const label =
      element.getAttribute('aria-label') ||
      (element.getAttribute('aria-labelledby') || '')
        .split(/\s+/)
        .map((id) => {
          const source = window.document.getElementById(id);
          return source?.getAttribute('aria-label') || source?.textContent || '';
        })
        .join(' ');
    assert.ok(
      label.trim(),
      `${element.getAttribute('role') || element.tagName} needs an accessible name`,
    );
  }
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

  const combo = $('[x-data^="ghostCombobox"] [role="combobox"]');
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
  assert.equal(group.filter((button) => button.tabIndex === 0).length, 1);
  group[0].focus();
  key(group[0], 'ArrowRight');
  await wait();
  assert.equal(window.document.activeElement, group[1]);
  assert.equal(group[0].tabIndex, -1);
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

  const select = $('#country');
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
  const errorId = input.getAttribute('aria-describedby');
  assert.ok(errorId);
  assert.ok(window.document.getElementById(errorId).textContent.trim());
  assert.equal(window.document.getElementById(errorId).getAttribute('aria-live'), 'polite');

  const modal = $('[x-data="ghostModal()"]');
  modal.querySelector('button').click();
  await wait();
  assert.equal(modal.querySelector('dialog').open, true);
  assert.equal(modal.querySelector('button').getAttribute('aria-expanded'), 'true');
  assert.equal(
    modal.querySelector('button').getAttribute('aria-controls'),
    modal.querySelector('dialog').id,
  );
  assert.equal(modal.querySelector('dialog').getAttribute('aria-modal'), 'true');
  modal.querySelector('dialog button').click();
  await wait();
  assert.equal(modal.querySelector('dialog').open, false);
  assert.equal(modal.querySelector('button').getAttribute('aria-expanded'), 'false');
  const dialog = $('[x-data^="ghostDialog"]');
  dialog.querySelector('button').click();
  await wait();
  dialog.querySelector('dialog').dispatchEvent(new window.Event('cancel', { cancelable: true }));
  await wait();
  assert.equal(dialog.querySelector('dialog').open, true);
  dialog.querySelector('dialog button').click();
  await wait();
  assert.equal(dialog.querySelector('dialog').open, false);

  const themeSelect = $('[aria-label="Theme"]');
  for (const theme of ['dark', 'light', 'auto']) {
    themeSelect.value = theme;
    themeSelect.dispatchEvent(new window.Event('change', { bubbles: true }));
    await wait();
    assert.equal(window.document.body.getAttribute('data-ghost-theme'), theme);
  }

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

  const dateTime = $('[x-data^="ghostDateTime"]');
  dateTime.querySelector('[x-ref="trigger"]').click();
  await wait();
  assert.equal(dateTime.querySelector('[x-bind="confirmButton"]').disabled, true);
  const selectedDay = dateTime.querySelector('[data-date][tabindex="0"]');
  selectedDay.click();
  await wait();
  const time = dateTime.querySelector('[x-ref="time"]');
  assert.equal(window.document.activeElement, time);
  assert.equal(state(dateTime).open, true);
  time.value = '14:30';
  time.dispatchEvent(new window.Event('input', { bubbles: true }));
  await wait();
  assert.equal(dateTime.querySelector('[x-bind="confirmButton"]').disabled, false);
  dateTime.querySelector('[x-bind="confirmButton"]').click();
  await wait();
  assert.equal(state(dateTime).value, selectedDay.getAttribute('data-date') + 'T14:30');
  assert.equal(dateTime.querySelector('[name="appointment_at"]').value, state(dateTime).value);
  assert.equal(state(dateTime).open, false);
  assert.equal(window.document.activeElement, dateTime.querySelector('[x-ref="trigger"]'));

  const notices = $('[x-data="ghostNotifications()"]');
  const noticeButtons = notices.querySelectorAll('button');
  noticeButtons[0].click();
  noticeButtons[1].click();
  await wait();
  const toasts = notices.querySelectorAll('.ghost-notification');
  assert.equal(toasts.length, 2);
  assert.equal(toasts[0].getAttribute('data-stack-index'), '1');
  assert.equal(toasts[1].getAttribute('data-stack-index'), '0');
  assert.equal(toasts[1].hasAttribute('data-front'), true);
  const noticeRegion = notices.querySelector('.ghost-notifications');
  assert.equal(noticeRegion.hasAttribute('data-stacked'), true);
  noticeRegion.dispatchEvent(new window.Event('mouseenter'));
  await wait();
  assert.equal(noticeRegion.hasAttribute('data-expanded'), true);
  noticeRegion.dispatchEvent(new window.Event('mouseleave'));
  await wait();
  assert.equal(noticeRegion.hasAttribute('data-expanded'), false);
  for (const btn of notices.querySelectorAll('.ghost-notification button')) btn.click();
  await wait();
  assert.equal(notices.querySelectorAll('.ghost-notification').length, 0);
  const command = $('[x-data^="ghostCommand"]');
  const search = command.querySelector('input');
  search.focus();
  search.value = 'settings';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  await wait();
  key(search, 'Enter');
  await wait();
  assert.equal(state(command).value, 'Open settings');

  const dropdown = $('[x-data^="ghostDropdownMenu"]');
  const menuTrigger = dropdown.querySelector('[x-ref="trigger"]');
  menuTrigger.focus();
  key(menuTrigger, 'ArrowDown');
  await wait();
  assert.equal(window.document.activeElement.textContent, 'Edit');
  key(window.document.activeElement, 'ArrowUp');
  await wait();
  assert.equal(window.document.activeElement.textContent, 'Duplicate');
  key(window.document.activeElement, 'Escape');
  await wait();
  assert.equal(window.document.activeElement, menuTrigger);
  assert.equal(state(dropdown).open, false);

  const contextMenu = $('[x-data^="ghostContextMenu"]');
  const region = contextMenu.querySelector('[x-ref="trigger"]');
  region.focus();
  key(region, 'ContextMenu');
  await wait();
  assert.equal(state(contextMenu).open, true);
  assert.equal(window.document.activeElement.textContent, 'Copy');
  window.document.activeElement.click();
  await wait();
  assert.equal(state(contextMenu).open, false);
  assert.equal(window.document.activeElement, region);

  const menubar = $('[x-data^="ghostMenubar"]');
  menubar.querySelector('[data-bar-index="0"]').click();
  await wait();
  assert.equal(window.document.activeElement.textContent, 'New');
  key(window.document.activeElement, 'ArrowRight');
  await wait();
  assert.equal(window.document.activeElement.textContent, 'Undo');
  key(window.document.activeElement, 'Escape');
  await wait();
  assert.equal(window.document.activeElement.textContent, 'Edit');

  const navigation = $('[x-data^="ghostNavigationMenu"]');
  const navigationTrigger = navigation.querySelector('button');
  navigationTrigger.focus();
  key(navigationTrigger, 'ArrowDown');
  await wait();
  assert.equal(window.document.activeElement.textContent, 'Components');
  key(window.document.activeElement, 'Escape');
  await wait();
  assert.equal(window.document.activeElement, navigationTrigger);

  const pagination = $('[x-data^="ghostPagination"]');
  pagination.querySelector('[aria-label="Next page"]').click();
  await wait();
  assert.equal(state(pagination).value, 2);
  assert.equal(pagination.querySelector('[aria-current="page"]').textContent, '2');

  const toolbar = $('[x-data^="ghostToolbar"]');
  const tools = toolbar.querySelectorAll('button');
  tools[0].focus();
  key(tools[0], 'ArrowRight');
  await wait();
  assert.equal(window.document.activeElement, tools[1]);
  key(tools[1], 'ArrowRight');
  await wait();
  assert.equal(window.document.activeElement, tools[0]);
  assert.equal(tools[1].tabIndex, -1);
  const collapsible = $('[x-data^="ghostCollapsible"]');
  const disclosure = collapsible.querySelector('button');
  disclosure.click();
  await wait();
  assert.equal(disclosure.getAttribute('aria-expanded'), 'true');
  assert.equal(
    window.document.getElementById(disclosure.getAttribute('aria-controls')).style.display,
    '',
  );
  const labelExample = $('[x-data^="ghostLabel"]');
  assert.equal(labelExample.querySelector('label').control, labelExample.querySelector('input'));
  const meter = $('[role="meter"]');
  assert.equal(meter.getAttribute('aria-valuenow'), '65');
  const progress = $('[x-data^="ghostProgress"]');
  progress.querySelector('button').click();
  await wait();
  assert.equal(progress.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '45');
  state(progress).value = null;
  await wait();
  assert.equal(progress.querySelector('[role="progressbar"]').hasAttribute('aria-valuenow'), false);
  const avatar = $('[x-data^="ghostAvatar"]');
  assert.equal(
    avatar.querySelector('[data-avatar-fallback]').getAttribute('aria-label'),
    'Alex Morgan',
  );
  state(avatar).src = '/test-avatar.png';
  await wait();
  avatar.querySelector('img').dispatchEvent(new window.Event('load'));
  await wait();
  assert.equal(avatar.querySelector('[data-avatar-fallback]').style.display, 'none');
  avatar.querySelector('img').dispatchEvent(new window.Event('error'));
  await wait();
  assert.equal(avatar.querySelector('[data-avatar-fallback]').style.display, '');

  const checkbox = $('[x-data^="ghostCheckbox"]');
  const checkboxBtn = checkbox.querySelector('[role="checkbox"]');
  assert.equal(checkboxBtn.getAttribute('aria-checked'), 'mixed');
  checkboxBtn.click();
  await wait();
  assert.equal(checkboxBtn.getAttribute('aria-checked'), 'true');
  checkboxBtn.click();
  await wait();
  assert.equal(checkboxBtn.getAttribute('aria-checked'), 'false');

  const popover = $('[x-data^="ghostPopover"]');
  const popoverTrigger = popover.querySelector('[x-ref="trigger"]');
  popoverTrigger.click();
  await wait();
  assert.equal(state(popover).open, true);
  assert.equal(window.document.activeElement, popover.querySelector('[x-bind="closeButton"]'));
  popover.querySelector('[x-bind="closeButton"]').click();
  await wait();
  assert.equal(state(popover).open, false);
  assert.equal(window.document.activeElement, popoverTrigger);

  const slider = $('[x-data^="ghostSlider"]');
  const sliderInput = slider.querySelector('input[type="range"]');
  assert.equal(sliderInput.getAttribute('aria-valuenow'), '40');
  key(sliderInput, 'ArrowRight');
  await wait();
  assert.equal(sliderInput.getAttribute('aria-valuenow'), '45');

  const pinInput = $('[x-data^="ghostPinInput"]');
  const pinSlots = pinInput.querySelectorAll('[data-pin-index]');
  assert.equal(pinSlots.length, 4);
  pinSlots[0].focus();
  pinSlots[0].value = '7';
  pinSlots[0].dispatchEvent(new window.Event('input', { bubbles: true }));
  await wait();
  assert.equal(window.document.activeElement, pinSlots[1]);
  assert.equal(pinInput.querySelector('[name="verification_code"]').value, '7');

  const ratingGroup = $('[x-data^="ghostRatingGroup"]');
  const stars = ratingGroup.querySelectorAll('[role="radio"]');
  assert.equal(stars[2].getAttribute('aria-checked'), 'true');
  stars[4].click();
  await wait();
  assert.equal(stars[4].getAttribute('aria-checked'), 'true');
  assert.equal(ratingGroup.querySelector('[name="rating"]').value, '5');

  const linkPreview = $('[x-data^="ghostLinkPreview"]');
  state(linkPreview).openDelay = 0;
  state(linkPreview).closeDelay = 0;
  linkPreview.querySelector('a').focus();
  await wait();
  assert.equal(state(linkPreview).open, true);
  key(linkPreview.querySelector('a'), 'Escape');
  await wait();
  assert.equal(state(linkPreview).open, false);

  assert.deepEqual(errors, []);
});

test('GitHub Pages documentation site mounts all 38 demos cleanly in Alpine and filters by search', async (t) => {
  const errors = [];
  const console = new VirtualConsole();
  console.on('jsdomError', (error) => errors.push(error));
  console.on('warn', (...args) => errors.push(args.join(' ')));
  const html = await readFile('docs/index.html', 'utf8');
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: console,
  });
  t.after(() => dom.window.close());
  const { window } = dom;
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
    outfile: '.demo/docs-test.js',
    plugins: [stylesPlugin()],
    bundle: true,
    write: false,
    format: 'iife',
  });
  window.eval(bundle.outputFiles.find((file) => file.path.endsWith('.js')).text);
  await wait();
  const all = (selector) => [...window.document.querySelectorAll(selector)];
  assert.equal(all('[x-cloak]').length, 0);
  assert.equal(all('#components-catalog article.docs-card').length, 38);
  const ids = all('[id]').map((el) => el.id);
  assert.equal(new Set(ids).size, ids.length, 'all IDs on docs page must be unique');
  const searchInput = window.document.querySelector('input[type="search"]');
  searchInput.value = 'pin input';
  searchInput.dispatchEvent(new window.Event('input', { bubbles: true }));
  await wait();
  assert.equal(window.document.getElementById('doc-pin-input').style.display, '');
  assert.equal(window.document.getElementById('doc-accordion').style.display, 'none');
  assert.deepEqual(errors, []);
});

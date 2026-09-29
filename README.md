# Ghost Components

Sixteen headless Alpine.js components. Use your own HTML and CSS, register only the components you need, and let your bundler remove unused code. No runtime dependencies beyond Alpine 3.

## Quick start

This repository is a local package; it has not been published to npm. To use it from another project:

```sh
# In this repository
npm install
npm run build
npm pack

# In your Alpine project (adjust the tarball path)
npm install alpinejs /path/to/ghost-components-1.0.0.tgz
```

```js
import Alpine from 'alpinejs';
import { accordion, combobox, tabs } from 'ghost-components';
// Optional: starter styles, scoped to a .ghost ancestor.
import 'ghost-components/styles.css';

Alpine.plugin([accordion, combobox, tabs]);
Alpine.start();
```

```html
<div class="ghost" x-data="ghostAccordion()">
  <h3><button x-bind="trigger('shipping')">Shipping</button></h3>
  <div x-bind="panel('shipping')" x-cloak>Ships in two business days.</div>
</div>
```

Always include `[x-cloak] { display: none !important; }` if you don't import the optional CSS. Each `x-bind` supplies the attributes and event handlers needed by that component. Bindings belong inside that component's `x-data` scope. Use stable, unique string or number keys for items.

## Imports and esbuild

Individual paths export their plugin as default and their data factory by name:

```js
import combobox, { comboboxData } from 'ghost-components/combobox';
import datePicker from 'ghost-components/date-picker';
Alpine.plugin([combobox, datePicker]);

// Or register a factory with your own name:
Alpine.data('frameworkPicker', comboboxData);
```

To register all sixteen components:

```js
import ghost from 'ghost-components';
Alpine.plugin(ghost);
```

Register plugins before `Alpine.start()`, as described in the [Alpine extension documentation](https://alpinejs.dev/advanced/extending).

Your existing esbuild configuration works without a special plugin:

```js
import { build } from 'esbuild';

await build({
  entryPoints: ['src/app.js'],
  outfile: 'public/app.js',
  bundle: true,
  format: 'esm',
  minify: true,
});
```

The package provides ESM and CommonJS builds, TypeScript declarations, and an explicit side-effects list that preserves CSS and the auto-registering CDN script. ESM modules don't register themselves, import Alpine, or start it. Named and individual ESM imports support [esbuild tree shaking](https://esbuild.github.io/api/#tree-shaking). Calling the default plugin intentionally includes every component. CommonJS consumers use `require('ghost-components').default`; use ESM for tree shaking.

For script tags, copy the built files to your public directory and load Ghost **before** Alpine, both with `defer`:

```html
<script defer src="/vendor/ghost-components/cdn.min.js"></script>
<script defer src="/vendor/alpinejs/cdn.min.js"></script>
```

The CDN bundle listens for `alpine:init` and registers everything. It doesn't include Alpine. Use either this route or module registration, not both.

## Components

Every named plugin also has a `…Data` export (for example `radioGroupData`). The table lists the public `x-data` provider and the bindings to place on your markup. See [examples/index.html](examples/index.html) for complete, copyable markup for **every** component.

| Import / path                  | Provider             | Main options                                                                               | Bindings                                                                            |
| ------------------------------ | -------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `combobox`                     | `ghostCombobox`      | `items`, `value: null`, `disabled: false`                                                  | `root`, `control`, `listbox`, `option(item, index)`                                 |
| `accordion`                    | `ghostAccordion`     | `value: []`, `multiple: false`                                                             | `trigger(key, disabled?)`, `panel(key)`                                             |
| `button`                       | `ghostButton`        | `disabled: false`, `loading: false`, `pressed: null`                                       | `control`                                                                           |
| `modal`                        | `ghostModal`         | `open: false`, `dismissible: true`                                                         | `trigger`, `panel`, `closeButton`                                                   |
| `carousel`                     | `ghostCarousel`      | `count: 0`, `value: 0`, `loop: true`, `interval: 0`                                        | `root`, `track`, `slide(index)`, `previousButton`, `nextButton`, `indicator(index)` |
| `tabs`                         | `ghostTabs`          | `value: null`, `orientation: 'horizontal'`, `manual: false`                                | `list`, `tab(key, disabled?)`, `panel(key)`                                         |
| `notifications`                | `ghostNotifications` | `duration: 5000`, `max: 5`                                                                 | `root`, `region`, `notification(id)`                                                |
| `toggle`                       | `ghostToggle`        | `value: false`, `disabled: false`                                                          | `control`                                                                           |
| `tooltip`                      | `ghostTooltip`       | `delay: 200`                                                                               | `root`, `trigger`, `content`                                                        |
| `radioGroup` / `radio-group`   | `ghostRadioGroup`    | `value: null`, `name: null`, `disabled: false`                                             | `option(key, disabled?)`                                                            |
| `card`                         | `ghostCard`          | `selected: false`, `disabled: false`                                                       | `panel`, `control`                                                                  |
| `buttonGroup` / `button-group` | `ghostButtonGroup`   | `value: null`, `multiple: false`, `disabled: false`, `orientation: 'horizontal'`           | `group`, `item(key, disabled?)`                                                     |
| `input`                        | `ghostInput`         | `value: ''`, `disabled: false`, `required: false`, `validate: null`                        | `control`                                                                           |
| `select`                       | `ghostSelect`        | `value: ''`, `multiple: false`, `disabled: false`, `required: false`                       | `control`                                                                           |
| `dialog`                       | `ghostDialog`        | `open: false`, `dismissible: true`                                                         | `trigger`, `panel`, `closeButton`                                                   |
| `datePicker` / `date-picker`   | `ghostDatePicker`    | `value: ''`, `min: ''`, `max: ''`, `locale: 'en-US'`, `weekStartsOn: 0`, `disabled: false` | `root`, `trigger`, `calendar`, `day(date)`                                          |
| `dateRange` / `date-range`     | `ghostDateRange`     | `value: { start: "", end: "" }`, plus date picker options                                  | `root`, `trigger`, `calendar`, `day(date)`                                          |

### Combobox

Items can be strings, numbers, or `{ value, label, disabled? }` objects. Values must be unique. `filteredItems` filters labels case-insensitively; `selected` returns the selected item. `setItems(items)` replaces and normalizes a list, including after an asynchronous fetch. `show()`, `close()`, `move(1 | -1)`, and `choose(item)` control the popup.

Use an `<input x-bind="control">`, a list with `x-ref="listbox" x-bind="listbox"`, and `x-for="(item, index) in filteredItems"` with `:key="item.value"`. Label both the input and listbox. Typing filters; arrows navigate enabled results; Enter selects; Escape cancels the search; Tab and outside focus close it. Selection is preserved when a search is cancelled. For form submission, add a hidden input bound to `value`.

### Accordion and tabs

Accordion `value` is always an array. `toggle(key)` changes expansion and `isOpen(key)` reads it. Trigger buttons support Up/Down/Home/End.

Tabs use one scalar `value` and `select(key)`. Without a value, the first enabled tab is selected. Arrow keys follow `orientation`; Home/End jump to the ends. `manual: true` moves focus without selecting until the user clicks or presses Space/Enter. Put an accessible label on the tab list.

### Buttons, toggle, radio group, card, and button group

Bind button controls to native `<button>` elements. `ghostButton` is a regular button when `pressed` is null and a toggle button when it's boolean. `run(asyncAction)` prevents concurrent actions and resets loading in `finally`; handle action failures in your caller. For example, `@click="run(() => save()).catch(reportError)"` with `save` and `reportError` defined by your app.

Toggle exposes `value` and `toggle()`; it uses `role="switch"`. Card exposes `selected` and `toggle()` and keeps its action on a real button inside an `<article>`—the whole card is not made into an interactive container. Button group exposes `select(key)` and `isSelected(key)`; `multiple: true` uses an array. Its arrow keys move focus, and Space/Enter activate a button.

Radio group binds to **native `<input>` elements**, wrapped in labels inside a `<fieldset>` with a `<legend>`. A missing `name` is generated per instance. Set `name` to your form field name to submit it. Keep values consistent in type.

### Modal and dialog

Both providers share the same native `<dialog>` implementation. Use modal for general overlay content and dialog for prompts/confirmations. Required markup:

```html
<div x-data="ghostDialog()" @ghost:dialog-close="console.log($event.detail.value)">
  <button x-bind="trigger">Open</button>
  <dialog x-ref="dialog" x-bind="panel" aria-labelledby="my-dialog-title">
    <h2 id="my-dialog-title">Continue?</h2>
    <button x-bind="closeButton" autofocus>Cancel</button>
    <button type="button" @click="close('confirmed')">Continue</button>
  </dialog>
</div>
```

The browser supplies focus containment, background inertness, and top-layer rendering. `show()` opens; `close(value?)` closes and restores focus. `dismissible: false` disables Escape/backdrop dismissal, so include an explicit close action. Native `<form method="dialog">` is also supported. Give every dialog an accessible name and unique title IDs. Don't add `x-show` or bind the native `open` attribute; the provider calls `showModal()` / `close()`. Style `::backdrop` yourself or use the optional CSS. Requires native dialog support in your target browsers.

### Carousel

`value` is the zero-based slide index. Set `count` to your number of slides. Use `next()`, `previous()`, or `go(index)`; `canNext` and `canPrevious` describe navigation availability. `interval` enables autoplay in milliseconds. Autoplay is off by default, respects reduced-motion preferences at initialization, and stops on hover/focus. It resumes only when you call `play()`; provide a visible play/pause control when enabling autoplay. `pause()` stops it, and destruction clears its timer.

### Notifications

Call `push(message, { type, duration })` to get a notification ID. `dismiss(id)`, `clear()`, `pause(id)`, and `resume(id)` manage it. A zero duration stays until dismissed. Hover/focus pauses dismissal; leaving restarts the full duration. Exceeding `max` removes the oldest item. Use `x-text` for messages.

Keep the `region` live region mounted even when it is empty. With `root` bound, your app can also dispatch:

```js
window.dispatchEvent(
  new CustomEvent('ghost:notify', {
    detail: { message: 'Saved successfully', type: 'success', duration: 4000 },
  }),
);
```

Every mounted notification host receives this event; normally mount just one. `type` is presentation metadata you can use to style messages.

### Input and select

Input binds to a native input or textarea and exposes `value`, `touched`, and `error`. Blur validates; later typing revalidates. `validate(value)` returns an error string, or an empty string/null/undefined when valid; native validity is also checked. Validation errors are display state: custom callbacks do not block form submission automatically. Use `check(element)` in your form's submission handler if needed. Label inputs and connect visible errors with `aria-describedby`.

Select binds to a native `<select>`, preserving browser keyboard controls and mobile pickers. `multiple: true` uses an array of strings. Supply native `<option>` elements with explicit string values. Native fields submit using their `name` attribute. For an external parent value, use Alpine's `x-modelable="value" x-model="parentValue"` on the component root. Reset reactive state alongside native forms when using a reset button.

### Tooltip

Bind `root` on a wrapper containing the focusable `trigger` and `content`. The tooltip opens after `delay` on hover or focus, stays open while hovered, and dismisses on Escape. It supplies `aria-describedby`. Use it for supplementary text; don't put interactive controls or essential instructions inside it. Position it with CSS; the optional styles place it below the trigger.

### Date range

Import `dateRange` from `ghost-components` or the default plugin from `ghost-components/date-range`, then use `ghostDateRange()`. It shares the date picker's bounds, locale, weekday options, keyboard controls, and `root`, `trigger`, `calendar`, and `day(date)` bindings.

`value` is `{ start: '', end: '' }`, with local `YYYY-MM-DD` strings. The first selection sets `start` and keeps the calendar open; the second completes the range and restores trigger focus. Selecting an earlier end date sorts the endpoints; selecting the same day creates a one-day range. Selecting again starts a new range. Closing a partial range preserves its start. `clear()` empties both dates. Invalid initial endpoints become empty, and reversed valid endpoints are sorted.

`isSelected(date)` includes endpoints and interior dates; `isInRange(date)` identifies interior dates. Day buttons expose `data-range-start`, `data-range-end`, and `data-in-range` for styling. Bind separate hidden inputs to `value.start` and `value.end` for form submission. See the complete date range example in `examples/index.html`.

`ghost:date-range-change` emits `{ value: { start, end } }` on each selection and clear; a nonempty `end` indicates a complete range.

### Date picker

Dates use local calendar `YYYY-MM-DD` strings, with inclusive `min`/`max` bounds. Invalid or out-of-range initial values become empty; invalid bounds throw. `weekStartsOn` is 0 (Sunday) through 6 (Saturday). `locale` formats month, weekday, and accessible day labels through `Intl`.

Bind `trigger` to a button with `x-ref="trigger"` and `calendar` to a named popup with `x-ref="calendar"`. Render `weekdays` and `days` as shown in the example; each day has `{ value, day, label, currentMonth, disabled }`. Use `:key="date.value"` and `x-bind="day(date)"`. A hidden input bound to `value` submits the date.

`show()`, `close()`, `choose(value)`, `clear()`, and `moveMonth(amount)` control it. Arrow keys move days/weeks, Home/End move to the start/end of the week, Page Up/Down change months, and Shift + Page Up/Down change years. Selection and Escape restore trigger focus. Tab follows normal document order, and leaving the component closes the popup. This is a single-date picker, not a date range or time picker.

## Events

Events bubble as Alpine `$dispatch` custom events. Listen with `@ghost:tabs-change="..."` locally or add `.window` on another component. Programmatic direct assignment to state does not emit these events.

| Event                                                                                                                                                                                                              | `event.detail`                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `ghost:accordion-change`, `ghost:tabs-change`, `ghost:toggle-change`, `ghost:button-group-change`, `ghost:input-change`, `ghost:select-change`, `ghost:radio-change`, `ghost:carousel-change`, `ghost:date-change` | `{ value }`                       |
| `ghost:combobox-change`                                                                                                                                                                                            | `{ value, item }`                 |
| `ghost:button-click`                                                                                                                                                                                               | `{ pressed }`                     |
| `ghost:card-change`                                                                                                                                                                                                | `{ selected }`                    |
| `ghost:dialog-close` (also from modal)                                                                                                                                                                             | `{ value }`                       |
| `ghost:notification-show`                                                                                                                                                                                          | `{ id, message, type, duration }` |

## Development

```sh
npm install
npm run format # Oxfmt
npm run lint   # Oxlint
npm test       # builds ESM/CJS/CDN; runs state, Alpine DOM, and tree-shaking tests
npm run dev   # http://127.0.0.1:4173/examples/ (override with PORT)
npm run build # distribution files in dist/
```

The DOM tests run actual Alpine against the complete example page in jsdom. Native dialog methods are stubbed there because jsdom doesn't implement the browser top layer; focus containment should also be checked in a real browser. The library uses standard Alpine expression evaluation and is not specifically tested with Alpine's CSP build.

ISC licensed.

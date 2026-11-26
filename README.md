# Ghost Components

Thirty-eight headless Alpine.js components. Use your own HTML and CSS, register only the components you need, and let your bundler remove unused code. No runtime dependencies beyond Alpine 3.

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

## Styling with UnoCSS

The optional component stylesheet is authored in `src/styles.css` using UnoCSS `@apply` utilities. `uno.config.js` defines the Wind3 preset and theme colors; `postcss.config.js` connects UnoCSS to the build. Existing `ghost-*` classes and component state selectors remain the styling API.

`npm run build` compiles the stylesheet to `dist/styles.css`, exported as `ghost-components/styles.css`. Consumers import this ready-to-use CSS without installing UnoCSS. For script tags, copy `dist/styles.css` alongside the JavaScript bundle. `npm run dev` compiles `.demo/app.css` and watches the stylesheet and UnoCSS config for changes; reload the example page after editing styles.

Use UnoCSS utilities inside `@apply` when editing component styles. Keep custom properties, complex selectors, and specialized declarations in CSS. The UnoCSS theme maps semantic colors to the CSS custom properties documented below. No global CSS reset is included.

## Accessibility and ARIA

Bindings provide roles, state attributes, generated ID relationships, and keyboard behavior. Use native buttons, inputs, selects, labels, and dialogs in the documented markup: ARIA supplements their built-in semantics. Layout components such as Aspect Ratio and Card do not need additional interactive roles.

| Component family                        | Accessibility behavior                                                                             |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Accordion, Collapsible, Navigation Menu | Expanded state and trigger-to-panel relationships; keyboard disclosure buttons                     |
| Dropdown Menu, Context Menu, Menubar    | Named menu relationships, disabled actions, keyboard navigation, Escape focus restoration          |
| Combobox, Command                       | Listbox relationships, active descendant, selected/disabled options                                |
| Date Picker, Date Range, Date Time      | Named calendar dialog linked to its trigger, expanded state, named day buttons and selection state |
| Dialog, Modal                           | Native modal behavior, trigger popup/expanded state, generated controlled-dialog ID                |
| Tabs                                    | Tablist, selected tab, roving focus, tab-to-panel labeling                                         |
| Button, Button Group, Toggle, Toolbar   | Pressed/checked/busy state as appropriate; button groups and toolbars use one tab stop             |
| Input, Select, Radio Group, Label       | Native form semantics; invalid state and optional linked live validation messages                  |
| Carousel                                | Named region, slide position labels, previous/next labels, live updates paused during autoplay     |
| Tooltip, Notifications                  | Tooltip description relationship; polite notification announcements                                |
| Avatar, Meter, Progress, Separator      | Named fallback, measurement/progress values, indeterminate state, decorative or semantic separator |

**Your markup supplies the names.** Give controls visible text or a `<label>`. Name dialogs with `aria-labelledby` pointing to their visible heading; name tablists, toolbars, navigation regions, meters, and progress indicators with `aria-label` or `aria-labelledby`. Keep generated IDs intact. Menus and calendars receive a name from their trigger; name the trigger meaningfully. Use `aria-describedby` for supplementary help, not as a replacement for a label.

For input errors, use the new `errorMessage` binding on a mounted element with `x-ref="error"`. It generates a unique ID, announces validation messages politely, and is included in the control's description when invalid. Set `describedBy` to preserve additional help-text IDs:

```html
<div x-data="ghostInput({ required: true, describedBy: 'email-help' })">
  <label for="contact-email">Email</label>
  <input id="contact-email" type="email" x-bind="control" />
  <p id="email-help">We will send your receipt here.</p>
  <span class="ghost-error" x-ref="error" x-bind="errorMessage"></span>
</div>
```

Keep the error element mounted so live announcements work. Context-menu targets support click, Enter, Space, right-click, and Shift + F10; bind the target to a noninteractive container and avoid nested interactive controls. Tooltip descriptions are connected even before the tooltip opens.

The tests check reference IDs, names in example markup, state updates, and keyboard focus in Alpine/jsdom. These checks are not a screen-reader certification; verify your final content and layout with keyboard and assistive technology. Guidance follows the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/).

## Themes

Import `ghost-components/styles.css` and set `data-ghost-theme` on the `.ghost` wrapper. Choose `light`, `dark`, or `auto` (follows the operating system). Without the attribute, the default is light. Theme changes take effect immediately through CSS, including native form controls and date/time fields.

```html
<div class="ghost" data-ghost-theme="dark">
  <!-- Your components -->
</div>
```

Set the attribute dynamically to switch themes. With Alpine:

```html
<div class="ghost" x-data="{ theme: 'auto' }" :data-ghost-theme="theme">
  <select x-model="theme" aria-label="Theme">
    <option value="auto">System</option>
    <option value="light">Light</option>
    <option value="dark">Dark</option>
  </select>
  <!-- Your components -->
</div>
```

Customize tokens on the same wrapper with a class or inline style. Defaults have low specificity, so your class overrides them regardless of stylesheet order. Each `.ghost` wrapper establishes its own defaults: place its theme attribute and overrides on that wrapper. A nested `data-ghost-theme` creates an independent theme region; ordinary descendants inherit their region's tokens. Keep popups inside the region so they inherit its theme.

```css
.my-brand {
  --ghost-accent: #087e8b;
  --ghost-on-accent: #ffffff;
  --ghost-focus: #20b8c6;
  --ghost-radius: 0.75rem;
  --ghost-font: 'Inter', system-ui, sans-serif;
}
```

```html
<div class="ghost my-brand" data-ghost-theme="light">...</div>
```

| Tokens (all prefixed with `--ghost-`)                                   | Controls                                                           |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `accent`, `on-accent`                                                   | Selected controls and their text                                   |
| `background`, `surface`, `ink`, `muted`                                 | Page canvas, component surfaces, primary and secondary text        |
| `border`, `hover`, `soft`                                               | Outlines, hover fills, highlighted options and date ranges         |
| `danger`, `focus`                                                       | Validation errors and keyboard focus rings                         |
| `switch-track`, `switch-thumb`                                          | Inactive toggle track and thumb                                    |
| `tooltip-background`, `tooltip-text`                                    | Tooltip surface and text                                           |
| `backdrop`, `shadow-color`                                              | Dialog backdrop and popup shadows                                  |
| `radius`, `radius-panel`, `radius-card`, `radius-dialog`, `radius-item` | Corner radii for controls, popups, cards, dialogs, and small items |
| `font`                                                                  | Component font family                                              |

`background` is available for your page canvas; the library does not paint the wrapper background. For example, use `body { background: var(--ghost-background); }` when the body is the themed wrapper. Choose foreground/background token pairs with readable contrast. The example page includes a System/Light/Dark selector.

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

| Import / path                      | Provider              | Main options                                                                               | Bindings                                                                            |
| ---------------------------------- | --------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `combobox`                         | `ghostCombobox`       | `items`, `value: null`, `disabled: false`                                                  | `root`, `control`, `listbox`, `option(item, index)`                                 |
| `accordion`                        | `ghostAccordion`      | `value: []`, `multiple: false`                                                             | `trigger(key, disabled?)`, `panel(key)`                                             |
| `button`                           | `ghostButton`         | `disabled: false`, `loading: false`, `pressed: null`                                       | `control`                                                                           |
| `modal`                            | `ghostModal`          | `open: false`, `dismissible: true`                                                         | `trigger`, `panel`, `closeButton`                                                   |
| `carousel`                         | `ghostCarousel`       | `count: 0`, `value: 0`, `loop: true`, `interval: 0`                                        | `root`, `track`, `slide(index)`, `previousButton`, `nextButton`, `indicator(index)` |
| `tabs`                             | `ghostTabs`           | `value: null`, `orientation: 'horizontal'`, `manual: false`                                | `list`, `tab(key, disabled?)`, `panel(key)`                                         |
| `notifications`                    | `ghostNotifications`  | `duration: 5000`, `max: 5`, `stacked: true`, `visible: 3`, `expanded: false`               | `root`, `region`, `notification(id)`                                                |
| `toggle`                           | `ghostToggle`         | `value: false`, `disabled: false`                                                          | `control`                                                                           |
| `tooltip`                          | `ghostTooltip`        | `delay: 200`                                                                               | `root`, `trigger`, `content`                                                        |
| `radioGroup` / `radio-group`       | `ghostRadioGroup`     | `value: null`, `name: null`, `disabled: false`                                             | `option(key, disabled?)`                                                            |
| `card`                             | `ghostCard`           | `selected: false`, `disabled: false`                                                       | `panel`, `control`                                                                  |
| `buttonGroup` / `button-group`     | `ghostButtonGroup`    | `value: null`, `multiple: false`, `disabled: false`, `orientation: 'horizontal'`           | `group`, `item(key, disabled?)`                                                     |
| `input`                            | `ghostInput`          | `value: ''`, `disabled: false`, `required: false`, `validate: null`                        | `control`                                                                           |
| `select`                           | `ghostSelect`         | `value: ''`, `multiple: false`, `disabled: false`, `required: false`                       | `control`                                                                           |
| `dialog`                           | `ghostDialog`         | `open: false`, `dismissible: true`                                                         | `trigger`, `panel`, `closeButton`                                                   |
| `datePicker` / `date-picker`       | `ghostDatePicker`     | `value: ''`, `min: ''`, `max: ''`, `locale: 'en-US'`, `weekStartsOn: 0`, `disabled: false` | `root`, `trigger`, `calendar`, `day(date)`                                          |
| `dateRange` / `date-range`         | `ghostDateRange`      | `value: { start: "", end: "" }`, plus date picker options                                  | `root`, `trigger`, `calendar`, `day(date)`                                          |
| `dateTime` / `date-time`           | `ghostDateTime`       | `value: ""` (local date/time), plus date picker options                                    | `root`, `trigger`, `calendar`, `day(date)`, `timeControl`, `confirmButton`          |
| `command`                          | `ghostCommand`        | `items, value, disabled`                                                                   | `root, control, listbox, option(item, index)`                                       |
| `dropdownMenu / dropdown-menu`     | `ghostDropdownMenu`   | `items, disabled`                                                                          | `root, trigger, menu, item(item, index)`                                            |
| `contextMenu / context-menu`       | `ghostContextMenu`    | `items, disabled`                                                                          | `root, trigger, menu, item(item, index)`                                            |
| `menubar`                          | `ghostMenubar`        | `menus, disabled`                                                                          | `root, bar, menuTrigger(index), menu, item(item, index)`                            |
| `navigationMenu / navigation-menu` | `ghostNavigationMenu` | `value, disabled`                                                                          | `root, trigger(key), panel(key), link`                                              |
| `pagination`                       | `ghostPagination`     | `total, pageSize, value, siblings, disabled`                                               | `root, page(number), previousButton, nextButton`                                    |
| `toolbar`                          | `ghostToolbar`        | `orientation, disabled`                                                                    | `root, item(key, disabled?)`                                                        |
| `aspectRatio / aspect-ratio`       | `ghostAspectRatio`    | `ratio`                                                                                    | `root`                                                                              |
| `avatar`                           | `ghostAvatar`         | `src, alt`                                                                                 | `root, image, fallback`                                                             |
| `collapsible`                      | `ghostCollapsible`    | `open, disabled`                                                                           | `root, trigger, panel`                                                              |
| `label`                            | `ghostLabel`          | `for`                                                                                      | `label, control`                                                                    |
| `meter`                            | `ghostMeter`          | `value, min, max, valueText`                                                               | `root, indicator`                                                                   |
| `progress`                         | `ghostProgress`       | `value, max, valueText`                                                                    | `root, indicator`                                                                   |
| `separator`                        | `ghostSeparator`      | `orientation, decorative`                                                                  | `root`                                                                              |
| `checkbox`                         | `ghostCheckbox`       | `value: false`, `indeterminate: false`, `disabled: false`, `required: false`               | `control`                                                                           |
| `popover`                          | `ghostPopover`        | `open: false`, `disabled: false`                                                           | `root`, `trigger`, `panel`, `closeButton`                                           |
| `slider`                           | `ghostSlider`         | `value: 0`, `min: 0`, `max: 100`, `step: 1`, `disabled: false`, `orientation`, `valueText` | `root`, `control`, `indicator`, `thumb`                                             |
| `pinInput` / `pin-input`           | `ghostPinInput`       | `length: 6`, `value: ''`, `disabled: false`, `type: 'text'`, `mask: false`, `numeric`      | `root`, `input(index)`, `hiddenInput`                                               |
| `ratingGroup` / `rating-group`     | `ghostRatingGroup`    | `value: 0`, `max: 5`, `disabled: false`, `readOnly: false`, `allowClear: true`             | `root`, `item(rating)`                                                              |
| `linkPreview` / `link-preview`     | `ghostLinkPreview`    | `openDelay: 300`, `closeDelay: 150`, `disabled: false`                                     | `root`, `trigger`, `content`                                                        |

### Aspect Ratio, Avatar, and Collapsible

`aspectRatio` / `ghostAspectRatio({ ratio: 1 })` binds `root` to a container using CSS `aspect-ratio`. The ratio must be positive and finite (for example `16 / 9`). Optional `.ghost-aspect-ratio` styles crop direct image/video children with `object-fit: cover`. Give the container a width.

`avatar` / `ghostAvatar({ src: '', alt: '' })` exposes `root`, `image`, and `fallback`. Bind `image` to an `<img x-ref="image">` and `fallback` to a sibling containing initials or other fallback content. With the optional `.ghost-avatar` class, add `data-avatar-fallback` to the fallback element. Provide meaningful `alt` for a named avatar, or empty alt for decorative imagery. The fallback is shown while loading and on failure; it carries the same accessible name as the image. Changing `src` reloads the image. `status` is `idle`, `loading`, `loaded`, or `error`; `ghost:avatar-status-change` emits `{ status }` when loading succeeds or fails. Cached images are checked on initialization.

`collapsible` / `ghostCollapsible({ open: false, disabled: false })` provides `root`, `trigger`, and `panel`. Use a native button for the trigger and `x-cloak` on the panel. `toggle()` respects disabled state and emits `ghost:collapsible-change` with `{ open }`. Native Enter/Space activation toggles the panel, and generated IDs connect the trigger to its content.

### Label

`label` / `ghostLabel({ for: null })` connects a native `<label x-bind="label">` and form element with `x-bind="control"`. A unique field ID is generated unless `for` specifies an existing control ID. When labeling an existing control, bind only the label. The browser handles focus and activation; no click simulation is needed. Keep `ghostLabel` on a shared wrapper, and keep control IDs unique.

### Meter and Progress

`meter` / `ghostMeter({ value: 0, min: 0, max: 100, valueText: null })` represents a measurement within a known range. Bind `root` to a named container and `indicator` to its fill. `currentValue` clamps to the bounds; `percentage` is normalized to 0–100. Initial values must be finite with `min < max`.

`progress` / `ghostProgress({ value: null, max: 100, valueText: null })` represents task completion. Null means indeterminate; a number is clamped to 0–max. `state` is `indeterminate`, `loading`, or `complete`. Indeterminate progress omits `aria-valuenow`; the optional CSS animates its fill and respects reduced motion. Bind `root` and `indicator` as for Meter. `max` must be positive and finite.

Give both components an `aria-label` or `aria-labelledby` on the root. Use `valueText` for a meaningful unit description when a number alone is insufficient. Update `value` directly as your data changes, preserving valid bounds; these display components do not emit change events. Keep labels outside the indicator and provide a separate live status message if announcements are needed.

### Separator

`separator` / `ghostSeparator({ orientation: 'horizontal', decorative: true })` exposes `root`. Decorative separators are hidden from assistive technology. Set `decorative: false` to expose the separator role and orientation. The optional `.ghost-separator` styles support horizontal and vertical separators; a vertical separator stretches in a flex row.

### Command

`command` / `ghostCommand({ items, value: null, disabled: false })` provides an inline searchable command list. Items are strings, numbers, or `{ value, label, disabled? }` objects with unique values. Bind `root` on a wrapper, `control` on a labeled input, and `listbox` on a named list with `x-ref="listbox"`. Render `filteredItems` with `option(item, index)` and show your empty state when the list is empty. Up/Down navigate enabled results; Enter selects; Escape clears the query. `choose(item)` emits `ghost:command-select` with `{ value, item }`. Handle this event in your app to execute the action. The component stays inline; use a dialog to build a modal command palette.

### Dropdown menu and context menu

`dropdownMenu` / `ghostDropdownMenu({ items, disabled: false })` accepts the same item format as Command. Bind `root` on a positioned wrapper, `trigger` on a button with `x-ref="trigger"`, and `menu` on a named popup with `x-ref="menu"`. Render buttons using `item(item, index)`. `show(last?)`, `close(restoreFocus?)`, `move(1 | -1)`, `setItems(items)`, and `choose(item)` control the menu. Up/Down wrap through enabled actions, Home/End jump, typing finds labels, and Escape restores trigger focus. Tab closes the menu and continues normal tab navigation. Outside focus/click dismisses without moving focus. Empty menus focus their panel.

`contextMenu` / `ghostContextMenu` shares those options and bindings. Its `trigger` is a focusable button-like target region, opened by click, Enter, Space, right-click, the Context Menu key, or Shift + F10. `showAt(x, y)` opens at viewport coordinates and constrains the popup to the viewport. Give both the region and menu accessible descriptions. Click activation also supports touch users.

Selection emits `ghost:dropdown-menu-select` or `ghost:context-menu-select`, with `{ value, item }`. These are flat action menus; nested submenus and checkbox/radio menu items are not included.

### Menubar

`menubar` / `ghostMenubar({ menus, disabled: false })` takes `{ value, label, disabled?, items }` entries. Bind `root` to a wrapper, `bar` to a named row with `x-ref="bar"`, and `menuTrigger(index)` to each menu button. Render one shared `menu` with `x-ref="menu"`, using the current `items` and `item(item, index)` bindings. Left/Right switch menus; Home/End navigate top-level buttons; Up/Down open first/last items. Menu action navigation follows the dropdown behavior. Escape returns focus to the active menu button. `openMenu(index, last?)` and `moveMenu(step, open?)` are available programmatically. Selection emits `ghost:menubar-select` with `{ value, item }`; `activeMenu` identifies the source menu.

### Navigation menu

`navigationMenu` / `ghostNavigationMenu({ value: null, disabled: false })` uses disclosure buttons and ordinary links. Bind `root` to a named `<nav>`, `trigger(key, disabled?)` to buttons, `panel(key)` to their link containers, and `link` to anchors. Keep links' actual `href` attributes. `toggle(key)` opens/closes a panel; `close(restoreFocus?)` dismisses it. Left/Right/Home/End move between triggers, Down opens and focuses the first link, and Escape closes and restores focus. Tab follows document order. `ghost:navigation-menu-change` emits `{ value }`, where null means closed. This component preserves link semantics rather than applying application-menu roles.

### Pagination

`pagination` / `ghostPagination({ total: 0, pageSize: 10, value: 1, siblings: 1, disabled: false })` uses one-based page numbers. `total` is the item count; `pageSize` must be a positive integer. `pages` contains numbers and `'ellipsis'` markers; use the loop index as the key and render ellipses as noninteractive text. Bind `root` to the navigation wrapper, `page(number)` to page buttons, and `previousButton`/`nextButton` to navigation buttons. `go(number)`, `previous()`, and `next()` emit `ghost:pagination-change` with `{ value }` only when the page changes. `currentPage` clamps the displayed page if `total` shrinks; empty results display page 1 with navigation disabled. Fetch or slice your data in the application. Update `total` and `pageSize` with valid values; use `currentPage` when reading the effective page.

### Toolbar

`toolbar` / `ghostToolbar({ orientation: 'horizontal', disabled: false })` provides a named `root` toolbar and `item(key, disabled?)` bindings for buttons. It has one tab stop; arrows follow the orientation and Home/End jump to the ends while skipping disabled buttons. Attach application actions with `@click`. The toolbar handles focus only; toggle state and actions belong to your buttons. Item keys must be unique and stable.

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

Call `push(message, { type, duration })` to get a notification ID. `dismiss(id)`, `clear()`, `pause(id)`, `resume(id)`, `pauseAll()`, `resumeAll()`, `expand()`, and `collapse()` manage the toast deck. A zero duration stays until dismissed. By default, toasts render as a stacked deck (`stacked: true`) showing the newest `visible` (default `3`) cards layered in front, with older cards tucked behind (`data-hidden`). Hovering or focusing the `region` expands the stack into a full list (`data-expanded`) and pauses auto-dismissal timers; leaving collapses the stack and restarts the timers. Pressing Escape inside the region dismisses the front toast. Set `stacked: false` for a flat list. Exceeding `max` removes the oldest item. Use `x-text` for messages.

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

### Date and time

Register `dateTime` from `ghost-components` or the default export from `ghost-components/date-time`, then use `ghostDateTime()`. `value` is a local `YYYY-MM-DDTHH:mm` string (for example `2026-09-29T14:30`), or empty. It carries no timezone or UTC conversion. Invalid initial values become empty.

It shares the date picker's calendar bindings, keyboard navigation, locale, and inclusive **date-only** `min`/`max` bounds. `choose(date)` selects a draft date and focuses the time field; `setTime('14:30')` updates the draft time. Bind `timeControl` to a labeled native input with `x-ref="time"`. The browser supplies the time UI with minute precision.

Bind `confirmButton` to an Apply button. `canConfirm` requires a valid date and time; `confirm()` commits the combined value, closes the popup, restores trigger focus, and emits `ghost:date-time-change` with `{ value }`. Enter in the time field also confirms. Escape, Cancel (`close()`), and outside dismissal leave the committed value unchanged; reopening restores its date and time. `clear()` empties the value and emits the same event. Use a hidden input bound to `value` for form submission. The complete example is in `examples/index.html`.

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
npm run dev   # http://127.0.0.1:4173/docs/ and /examples/ (override with PORT)
npm run build # distribution files in dist/ and GitHub Pages assets in docs/
```

`docs/index.html` provides the interactive documentation site ready to deploy to GitHub Pages (via `.github/workflows/pages.yml`), and `llms.txt` (also copied to `docs/llms.txt` during build) provides a single-file reference of all 38 components for AI coding agents.

The DOM tests run actual Alpine against the complete example page in jsdom. Native dialog methods are stubbed there because jsdom doesn't implement the browser top layer; focus containment should also be checked in a real browser. The library uses standard Alpine expression evaluation and is not specifically tested with Alpine's CSP build.

ISC licensed.

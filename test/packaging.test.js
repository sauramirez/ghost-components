import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import postcss from 'postcss';
import { createRequire } from 'node:module';

test('ESM and CommonJS root and individual entry points are usable', async () => {
  const require = createRequire(import.meta.url);
  for (const path of [
    'ghost-components',
    'ghost-components/combobox',
    'ghost-components/date-picker',
    'ghost-components/date-range',
    'ghost-components/date-time',
    'ghost-components/aspect-ratio',
    'ghost-components/avatar',
    'ghost-components/collapsible',
    'ghost-components/label',
    'ghost-components/meter',
    'ghost-components/progress',
    'ghost-components/separator',

    'ghost-components/command',
    'ghost-components/context-menu',
    'ghost-components/dropdown-menu',
    'ghost-components/menubar',
    'ghost-components/navigation-menu',
    'ghost-components/pagination',
    'ghost-components/toolbar',

    'ghost-components/modal',
    'ghost-components/checkbox',
    'ghost-components/link-preview',
    'ghost-components/pin-input',
    'ghost-components/popover',
    'ghost-components/rating-group',
    'ghost-components/slider',
  ]) {
    assert.equal(typeof (await import(path)).default, 'function');
    assert.equal(typeof require(path).default, 'function');
  }
});

test('esbuild removes unused components from named root imports', async () => {
  const result = await build({
    stdin: {
      contents: 'import { toggle } from "ghost-components"; globalThis.install = toggle;',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: 'esm',
    minify: true,
    metafile: true,
  });
  const code = result.outputFiles[0].text;
  assert.match(code, /ghostToggle/);
  for (const name of [
    'ghostCombobox',
    'ghostAccordion',
    'ghostDatePicker',
    'ghostDateRange',
    'ghostDateTime',
    'ghostAspectRatio',
    'ghostAvatar',
    'ghostCollapsible',
    'ghostLabel',
    'ghostMeter',
    'ghostProgress',
    'ghostSeparator',

    'ghostCommand',
    'ghostContextMenu',
    'ghostDropdownMenu',
    'ghostMenubar',
    'ghostNavigationMenu',
    'ghostPagination',
    'ghostToolbar',

    'ghostNotifications',
    'ghostDialog',
    'ghostCarousel',
    'ghostCheckbox',
    'ghostLinkPreview',
    'ghostPinInput',
    'ghostPopover',
    'ghostRatingGroup',
    'ghostSlider',
  ])
    assert.ok(!code.includes(name), name);
  assert.ok(code.length < 1500, `Toggle-only output unexpectedly large: ${code.length} bytes`);
  assert.ok(
    !Object.keys(result.metafile.inputs).some((path) => path.includes('node_modules/alpinejs')),
  );
});

test('individual subpath imports produce the same small bundle', async () => {
  const result = await build({
    stdin: {
      contents: 'import toggle from "ghost-components/toggle"; globalThis.install = toggle;',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    minify: true,
    format: 'esm',
  });
  assert.ok(result.outputFiles[0].text.length < 1500);
});

test('public stylesheet contains compiled UnoCSS component and state rules', async () => {
  const css = await readFile(new URL(import.meta.resolve('ghost-components/styles.css')), 'utf8');
  assert.doesNotMatch(css, /@apply|@unocss/);
  const rules = new Map();
  postcss.parse(css).walkRules((rule) => {
    const declarations = {};
    rule.walkDecls((decl) => {
      declarations[decl.prop] = decl.value;
    });
    for (const selector of rule.selectors) rules.set(selector, declarations);
  });
  assert.equal(rules.get('.ghost-stack').display, 'grid');
  assert.equal(rules.get('.ghost-stack').gap, '0.75rem');
  assert.equal(rules.get('.ghost-calendar-grid [data-in-range]')['border-radius'], '0');
  assert.equal(rules.get('.ghost-accordion-trigger')['border-bottom-width'], '1px');
  assert.equal(
    rules.get(".ghost-switch[aria-checked='true']")['background-color'],
    'var(--ghost-accent)',
  );
  assert.equal(
    rules.get('.ghost-notifications[data-stacked]:not([data-expanded]) > .ghost-notification')[
      'grid-area'
    ],
    '1 / 1',
  );
});

test('themes expose matching palettes and components use runtime tokens', async () => {
  const css = await readFile(new URL(import.meta.resolve('ghost-components/styles.css')), 'utf8');
  const root = postcss.parse(css);
  const palettes = {};
  root.walkRules((rule) => {
    if (
      rule.selector === ':where(.ghost, [data-ghost-theme])' ||
      rule.selector === ":where([data-ghost-theme='dark'])" ||
      rule.selector === ":where([data-ghost-theme='auto'])"
    ) {
      const tokens = {};
      rule.walkDecls((decl) => {
        tokens[decl.prop] = decl.value;
      });
      if (!tokens['--ghost-ink']) return;
      palettes[rule.selector] = tokens;
      if (rule.selector.includes("'auto'")) {
        assert.equal(rule.parent.params, '(prefers-color-scheme: dark)');
      }
    }
  });
  const light = palettes[':where(.ghost, [data-ghost-theme])'];
  const dark = palettes[":where([data-ghost-theme='dark'])"];
  assert.equal(light['color-scheme'], 'light');
  assert.equal(dark['color-scheme'], 'dark');
  assert.deepEqual(dark, palettes[":where([data-ghost-theme='auto'])"]);
  for (const name of Object.keys(dark)) assert.ok(name in light, name);
  root.walkDecls((decl) => {
    for (const match of decl.value.matchAll(/var\((--ghost-[\w-]+)/g)) {
      assert.ok(match[1] in light, `Missing default for ${match[1]}`);
    }
    if (
      !decl.prop.startsWith('--') &&
      decl.parent.type === 'rule' &&
      decl.parent.selector.startsWith('.ghost')
    ) {
      assert.doesNotMatch(
        decl.value,
        /#[0-9a-f]{3,8}\b|rgb\(/i,
        'Component color should use a theme token',
      );
    }
  });
  const dialog = root.nodes.find((node) => node.selector === '.ghost-dialog');
  assert.ok(
    dialog.nodes.some(
      (decl) => decl.prop === 'background-color' && decl.value === 'var(--ghost-surface)',
    ),
  );
});

test('selected hover states keep matching foregrounds and backgrounds', async () => {
  const css = await readFile(new URL(import.meta.resolve('ghost-components/styles.css')), 'utf8');
  const rules = new Map();
  postcss.parse(css).walkRules((rule) => {
    const declarations = {};
    rule.walkDecls((decl) => {
      declarations[decl.prop] = decl.value;
    });
    for (const selector of rule.selectors) rules.set(selector, declarations);
  });
  for (const selector of [
    ".ghost-button[aria-pressed='true']:hover:not(:disabled)",
    ".ghost-calendar-grid [aria-pressed='true']:hover",
  ]) {
    assert.equal(rules.get(selector)['background-color'], 'var(--ghost-accent)');
    assert.equal(rules.get(selector).color, 'var(--ghost-on-accent)');
  }
  assert.equal(rules.get('.ghost-calendar-grid [data-in-range]:hover').color, 'var(--ghost-ink)');
  assert.equal(rules.get('.ghost-field::placeholder').color, 'var(--ghost-muted)');
  assert.equal(rules.get('.ghost-field::placeholder').opacity, '1');
  assert.equal(rules.get('.ghost button').cursor, 'pointer');
  assert.equal(rules.get('.ghost textarea').color, 'inherit');
  assert.equal(rules.get(':where(.ghost, [data-ghost-theme])').color, 'var(--ghost-ink)');
});

test('llms.txt and built GitHub Pages assets cover all 38 components', async () => {
  const llms = await readFile('llms.txt', 'utf8');
  const docsLlms = await readFile('docs/llms.txt', 'utf8');
  assert.equal(llms, docsLlms);
  for (const provider of [
    'ghostAccordion',
    'ghostAspectRatio',
    'ghostAvatar',
    'ghostButton',
    'ghostButtonGroup',
    'ghostCard',
    'ghostCarousel',
    'ghostCheckbox',
    'ghostCollapsible',
    'ghostCombobox',
    'ghostCommand',
    'ghostContextMenu',
    'ghostDatePicker',
    'ghostDateRange',
    'ghostDateTime',
    'ghostDialog',
    'ghostDropdownMenu',
    'ghostInput',
    'ghostLabel',
    'ghostLinkPreview',
    'ghostMenubar',
    'ghostMeter',
    'ghostModal',
    'ghostNavigationMenu',
    'ghostNotifications',
    'ghostPagination',
    'ghostPinInput',
    'ghostPopover',
    'ghostProgress',
    'ghostRadioGroup',
    'ghostRatingGroup',
    'ghostSelect',
    'ghostSeparator',
    'ghostSlider',
    'ghostTabs',
    'ghostToggle',
    'ghostToolbar',
    'ghostTooltip',
  ]) {
    assert.ok(llms.includes(provider), `llms.txt missing ${provider}`);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';

test('ESM and CommonJS root and individual entry points are usable', async () => {
  const require = createRequire(import.meta.url);
  for (const path of [
    'ghost-components',
    'ghost-components/combobox',
    'ghost-components/date-picker',
    'ghost-components/date-range',
    'ghost-components/modal',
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
    'ghostNotifications',
    'ghostDialog',
    'ghostCarousel',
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

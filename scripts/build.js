import { build } from 'esbuild';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

import { compileStyles } from './styles.js';

await mkdir('dist', { recursive: true });
// Only remove generated outputs, never source files.
for (const file of await readdir('dist')) {
  if (/\.(?:js|cjs|map)$/.test(file)) await rm(`dist/${file}`);
}
const names = [
  'index',
  'aspect-ratio',
  'avatar',
  'collapsible',
  'label',
  'meter',
  'progress',
  'separator',

  'command',
  'context-menu',
  'dropdown-menu',
  'menubar',
  'navigation-menu',
  'pagination',
  'toolbar',

  'accordion',
  'button',
  'button-group',
  'card',
  'carousel',
  'combobox',
  'date-picker',
  'date-range',
  'date-time',
  'dialog',
  'input',
  'modal',
  'notifications',
  'radio-group',
  'select',
  'tabs',
  'toggle',
  'tooltip',
];
const common = {
  entryPoints: names.map((name) => `src/${name}.js`),
  bundle: true,
  outdir: 'dist',
  target: 'es2020',
  sourcemap: true,
  external: ['alpinejs'],
  logLevel: 'info',
};
// Preserve module boundaries for downstream bundlers, without generated bare imports.
await build({
  ...common,
  entryPoints: [...common.entryPoints, 'src/utils.js'],
  bundle: false,
  external: [],
  format: 'esm',
});
await build({ ...common, format: 'cjs', outExtension: { '.js': '.cjs' } });
for (const minify of [false, true]) {
  await build({
    entryPoints: ['src/cdn.js'],
    outfile: `dist/cdn${minify ? '.min' : ''}.js`,
    bundle: true,
    format: 'iife',
    target: 'es2020',
    minify,
    sourcemap: true,
  });
}

await writeFile('dist/styles.css', await compileStyles('src/styles.css', 'dist/styles.css'));

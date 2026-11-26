import { context } from 'esbuild';
import { copyFile } from 'node:fs/promises';
import { stylesPlugin } from './styles.js';

await copyFile('llms.txt', 'docs/llms.txt');

const ctx = await context({
  entryPoints: {
    '.demo/app': 'examples/main.js',
    'docs/app': 'examples/main.js',
  },
  outdir: '.',
  bundle: true,
  format: 'esm',
  sourcemap: true,
  plugins: [stylesPlugin()],
  alias: { 'ghost-components': './src/index.js' },
});
await ctx.watch();
const server = await ctx.serve({
  servedir: '.',
  host: '127.0.0.1',
  port: Number(process.env.PORT || 4173),
});
console.log(`Documentation: http://127.0.0.1:${server.port}/docs/`);
console.log(`Component examples: http://127.0.0.1:${server.port}/examples/`);

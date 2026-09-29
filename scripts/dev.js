import { context } from 'esbuild';
import { stylesPlugin } from './styles.js';

const ctx = await context({
  entryPoints: ['examples/main.js'],
  outfile: '.demo/app.js',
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
console.log(`Component examples: http://127.0.0.1:${server.port}/examples/`);

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import postcss from 'postcss';
import config from '../postcss.config.js';

export async function compileStyles(from, to) {
  const result = await postcss(config.plugins).process(await readFile(from, 'utf8'), {
    from,
    to,
    map: false,
  });
  for (const warning of result.warnings()) console.warn(warning.toString());
  return result.css;
}

export function stylesPlugin() {
  return {
    name: 'ghost-unocss',
    setup(build) {
      build.initialOptions.alias = {
        ...build.initialOptions.alias,
        'ghost-components/styles.css': resolve('src/styles.css'),
      };
      build.onLoad({ filter: /[/\\]src[/\\]styles\.css$/ }, async ({ path }) => ({
        contents: await compileStyles(path, resolve('.demo/app.css')),
        loader: 'css',
        watchFiles: [path, resolve('uno.config.js')],
      }));
    },
  };
}

// Puts the design system into the files a page loads: one stylesheet for every page, one for the landing page and one for the guides.
import {copyFileSync, existsSync, readFileSync, writeFileSync} from 'node:fs';
import {buildSync} from 'esbuild';
import {css} from './tokens.mjs';
import {own} from '../paths.mjs';

const here = new URL('./', import.meta.url);
// A new component is one name in one of these rows.
export const sheets = {
  base: ['box', 'rays', 'button', 'theme', 'copy', 'header', 'footer', 'dialog'],
  home: ['patch', 'viewport', 'tabs', 'compare', 'features', 'strip', 'terminal', 'card', 'command', 'flight'],
  docs: ['sidebar', 'contents', 'finder', 'article', 'snippet', 'table', 'connected', 'map', 'pager'],
};
const read = path => { const file = new URL(path, here); return existsSync(file) ? readFileSync(file, 'utf8') : ''; };
export function stylesheet(name) {
  const parts = sheets[name].map(component => read(`components/${component}/${component}.css`));
  return [...(name === 'base' ? [css(), read('base.css')] : []), ...parts, name === 'base' ? '' : read(`pages/${name}.css`)].join('\n');
}
// The packages are installed beside the site or in the folder above it.
const module_ = file => [own('node_modules/' + file), own('../node_modules/' + file)].find(existsSync) ?? own('node_modules/' + file);
export function design(output) {
  for (const name of Object.keys(sheets)) writeFileSync(`${output}/${name}.css`, stylesheet(name));
  // The page scripts are bundled, so a first visit asks for one file. The flight player loads only when somebody enters a world.
  for (const name of ['home', 'docs']) buildSync({entryPoints: [own(`static/${name}.mjs`)], outfile: `${output}/${name}.mjs`, bundle: true, format: 'esm', target: 'es2022', charset: 'utf8',
    external: ['./play.mjs', './worlds/*'], allowOverwrite: true, logLevel: 'warning'});
  for (const [module, file, short] of [['@fontsource-variable/mona-sans', 'mona-sans-latin-standard-normal', 'mona'], ['@fontsource/monaspace-neon', 'monaspace-neon-latin-400-normal', 'neon']]) {
    copyFileSync(module_(`${module}/files/${file}.woff2`), `${output}/${short}.woff2`);
    copyFileSync(module_(`${module}/LICENSE`), `${output}/${short}-license.txt`);
  }
}

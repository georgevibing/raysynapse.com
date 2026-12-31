// The site is made from the renderer's repository (its guides, their pictures and its version) and from the folder of
// finished games that this repository builds. Everything that reads one of them asks here where it is.
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export const own = file => resolve(import.meta.dirname, file);
const beside = own('raysynapse');
const root = resolve(process.env.RAYSYNAPSE_DIR ?? (existsSync(beside) ? beside : own('..')));
export const code = (file = '') => {
  if (!existsSync(resolve(root, 'docs/map.mjs'))) throw new Error(`${root} is not the RaySynapse repository. Fetch it with pnpm content, or set RAYSYNAPSE_DIR to it.`);
  return resolve(root, file);
};
export const load = file => import(pathToFileURL(code(file)).href);
export const games = resolve(process.env.RAYSYNAPSE_GAMES ?? resolve(root, 'out/games'));

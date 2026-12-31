// Storybook shows every part of the site on its own. It reads the same modules and styles as the site build,
// asks no other server for anything and reports nothing.
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sheets} from '../../design/bundle.mjs';

const at = path => fileURLToPath(new URL(path, import.meta.url));
const root = at('../../../'), design = at('../../design/');
// The files that the site build puts beside its stylesheets.
const beside = {
  'mona.woff2': '@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2',
  'neon.woff2': '@fontsource/monaspace-neon/files/monaspace-neon-latin-400-normal.woff2',
};
// virtual:site gives the stylesheets of the site as text, in the order of bundle.mjs.
function site() {
  const name = 'virtual:site';
  return {
    name: 'raysynapse-site', enforce: 'pre',
    resolveId: id => id === name ? '\0' + name : undefined,
    load(id) {
      if (id !== '\0' + name) return;
      const lines = [], parts = {};
      const add = (group, path) => { if (existsSync(path)) { parts[group].push('c' + lines.length); lines.push(`import c${lines.length} from ${JSON.stringify(path + '?inline')};`); } };
      for (const [group, components] of Object.entries(sheets)) {
        parts[group] = [];
        if (group === 'base') add(group, design + 'base.css');
        for (const component of components) add(group, `${design}components/${component}/${component}.css`);
        if (group !== 'base') add(group, `${design}pages/${group}.css`);
      }
      return lines.join('\n') + '\n' + Object.entries(parts).map(([group, names]) => `export const ${group} = [${names.join(', ')}].join('\\n');`).join('\n');
    },
    transform(code, id) {
      if (!/\.css(?:\?|$)/.test(id) || !id.startsWith(design)) return;
      return code.replace(/url\((["']?)(mona\.woff2|neon\.woff2|mark\.svg)\1\)/g, (all, quote, file) =>
        `url(${JSON.stringify(beside[file] ? root + 'node_modules/' + beside[file] : at('../../static/' + file))})`);
    },
  };
}
const picture = (from, to) => ({from: root + from, to: '/media/' + to});

export default {
  stories: ['../../design/**/*.stories.mjs', '../*.mdx'],
  // The names as the sidebar shows them. What is not named follows by its file.
  storySorts: [{order: ['Read me', 'Foundations', ['Light', 'Colour', 'Type', 'Space and bend', 'Motion', 'Signal', 'Signs'], 'Components', 'Landing', 'Guides']}],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/html-vite',
  features: {sidebarOnboardingChecklist: false},
  core: {disableTelemetry: true, disableWhatsNewNotifications: true},
  staticDirs: [
    {from: '../../media', to: '/media'},
    // Pictures that the site takes from the examples.
    picture('examples/meridian/windows.png', 'meridian-d3d12.png'), picture('examples/meridian/web.png', 'meridian-webgpu.png'),
    picture('examples/game/salute.png', 'night-shift-salute.png'), picture('examples/game/counter.png', 'night-shift-counter.png'),
  ].filter(({from}) => from.startsWith('..') || existsSync(from)),
  viteFinal: config => ({...config, plugins: [site(), ...(config.plugins ?? [])],
    server: {...config.server, fs: {...config.server?.fs, allow: [root]}}, build: {...config.build, chunkSizeWarningLimit: 4000}}),
};

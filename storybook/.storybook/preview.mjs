import {css} from '../../design/tokens.mjs';
import * as site from 'virtual:site';
import {theme} from './theme.mjs';

// A story gets the stylesheets of the page it belongs to, as on the site. Stories stand in their own frame in the
// documentation, so the site's rules never reach Storybook's own pages.
function dress(sheet) {
  let style = document.getElementById('site');
  if (!style) { style = document.createElement('style'); style.id = 'site'; document.head.append(style); }
  const text = [css(), site.base, site[sheet]].join('\n');
  if (style.textContent !== text) style.textContent = text;
}
const page = (story, {title, globals, parameters}) => {
  const root = document.documentElement;
  dress(parameters.sheet ?? (title.startsWith('Guides') ? 'docs' : 'home'));
  root.lang = 'en';
  root.classList.add('js');
  if (globals.theme === 'system') delete root.dataset.theme; else root.dataset.theme = globals.theme;
  return story();
};
const screen = (name, width, height) => ({name, styles: {width: width + 'px', height: height + 'px'}});

export default {
  tags: ['autodocs'],
  decorators: [page],
  initialGlobals: {theme: 'dark'},
  globalTypes: {
    theme: {description: 'Paper or black', toolbar: {title: 'Theme', icon: 'mirror', dynamicTitle: true, items: [
      {value: 'light', title: 'Light: ink on paper', icon: 'sun'}, {value: 'dark', title: 'Dark: light on black', icon: 'moon'}, {value: 'system', title: 'As the system asks', icon: 'browser'}]}},
  },
  parameters: {
    layout: 'padded',
    backgrounds: {disabled: true},
    controls: {expanded: true, matchers: {}},
    docs: {theme, story: {inline: false, height: '320px'}, codePanel: true},
    viewport: {options: {
      narrow: screen('Narrowest phone, or 400% zoom', 320, 640), phone: screen('Phone', 390, 844),
      tablet: screen('Tablet', 820, 1100), laptop: screen('Laptop', 1280, 800), wide: screen('Wide screen', 1680, 1000)}},
    // The add-on leaves WCAG 2.2 out unless it is named. A violation is an error, not a hint.
    a11y: {test: 'error', options: {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']}}},
  },
};

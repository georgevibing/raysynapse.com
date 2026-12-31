// Storybook's own pages and controls in the colours and type of the site.
import {create} from 'storybook/theming';
import {color} from '../../design/tokens.mjs';
import mona from '../../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2?url';
import neon from '../../../node_modules/@fontsource/monaspace-neon/files/monaspace-neon-latin-400-normal.woff2?url';

for (const [name, url, more] of [['Mona', mona, {weight: '200 900', stretch: '75% 125%'}], ['Neon', neon, {}]])
  if (![...document.fonts].some(font => font.family.replaceAll('"', '') === name)) document.fonts.add(new FontFace(name, `url(${url})`, {...more, display: 'swap'}));
const at = matchMedia('(prefers-color-scheme: dark)').matches ? 1 : 0, of = name => color[name][at];
export const theme = create({base: at ? 'dark' : 'light', brandTitle: 'RaySynapse design', brandUrl: './', colorPrimary: of('signal'), colorSecondary: of('signal'),
  appBg: of('raised'), appContentBg: of('ground'), appPreviewBg: of('ground'), appBorderColor: of('line'), appBorderRadius: 10,
  textColor: of('ink'), textMutedColor: of('quiet'), textInverseColor: of('ground'), barTextColor: of('quiet'), barSelectedColor: of('signal'), barHoverColor: of('ink'), barBg: of('ground'),
  inputBg: of('ground'), inputBorder: of('edge'), inputTextColor: of('ink'), fontBase: 'Mona, system-ui, sans-serif', fontCode: 'Neon, ui-monospace, monospace'});

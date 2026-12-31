import {about} from '../../foundations/story.mjs';
import {brand} from '../header/header.mjs';

export default {title: 'Components/Footer', parameters: {layout: 'fullscreen', ...about(
  'The same footer closes every page: who makes it, and the few places a reader looks for at the end.',
  ['`foot(root)` in `layout.mjs` builds it, because it names the release.'], ['Do not add a column. A new page belongs in the map of the guides.'])}};
const column = (title, ...links) => `<div><h2>${title}</h2>${links.map(link => `<a href="#">${link}</a>`).join('')}</div>`;
export const Footer = {render: () => `<footer class="foot"><div>${brand('#')}<p>An open-source renderer for real-time 3D games. MIT licensed.</p></div>
${column('Use it', 'Make a game', 'Guides', 'API reference', 'Build with an agent')}${column('See it', 'Games and examples', 'Model viewer', 'All features')}${column('Project', 'GitHub', 'Privacy', 'Credits')}</footer>`};

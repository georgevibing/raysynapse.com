import {about, live, says} from '../../foundations/story.mjs';
import {near} from '../box/near.client.mjs';
import {pager} from './pager.mjs';

const before = {href: '#', label: 'A sky with weather'}, after = {href: '#', label: 'Ambient occlusion'}, show = (a, b) => live(`<div style="max-width:720px">${pager(a, b)}</div>`, near);
export default {title: 'Guides/Previous and next', parameters: about('The guide before and the guide after, in the order of the map.', ['At the very end of a guide, after the connected guides.'], ['Do not use it for steps inside one page.'])};
export const Both = {render: () => show(before, after)};
export const First = {name: 'First guide', parameters: says('The box for the next guide keeps its side.'), render: () => show(undefined, after)};

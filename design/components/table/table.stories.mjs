import {about, live, says} from '../../foundations/story.mjs';
import {table} from './table.mjs';
import {tables} from './table.client.mjs';

const make = (head, rows) => table(`<table><thead><tr>${head.map(cell => `<th>${cell}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
const work = (html, width) => live(`<div class="heading"><h2>Quality tiers</h2></div>${html}`, root => { root.style.maxWidth = width; tables(root); });
const tiers = [['Low', 'One 512² map', 'None', 'Manual', '1280 × 720 cap'], ['Medium', 'Three 1024² cascades to 40 m', '<a href="#">Probes</a>', 'Automatic', 'Glass, cloth, skin and hair'], ['High', 'Four 1024² cascades to 80 m', 'Probes', 'Automatic', '<code>q.sceneSamples = 4;</code>']];
const head = ['Tier', 'Sun shadows', 'Bounce light', 'Exposure', 'Materials'];
export default {title: 'Guides/Table', parameters: about(
  'A table keeps whole words in its own frame. When it is wider than the column it scrolls there and the page stays still.',
  ['Put what a reader looks for in the first column. It stays in place while the others pass.', 'Keep a cell to a phrase. Numbers line up by themselves.'],
  ['Do not use a table for layout or for two short lists.', 'Do not shrink the text to make a table fit.'])};
export const Fits = {render: () => work(make(head, tiers), '780px')};
export const Phone = {name: 'On a phone', parameters: says('The first column is pinned, the far edge fades, and the frame takes the focus with the name of its heading.'), render: () => work(make(head, tiers), '350px')};
export const Numbers = {render: () => work(make(['Pass', 'Low', 'High'], [['Shadows', '0.41 ms', '1.92 ms'], ['Fog', '0.00 ms', '0.68 ms'], ['Resolve', '0.17 ms', '0.31 ms']]), '520px')};

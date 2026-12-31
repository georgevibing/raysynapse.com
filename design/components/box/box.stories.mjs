import {about, live, says, sheet} from '../../foundations/story.mjs';
import {excite, light} from './box.client.mjs';
import {near} from './near.client.mjs';

export default {title: 'Components/Box', parameters: about(
  'Everything that holds something else is a box: a picture, a command, a menu. At rest its border is almost invisible. A signal shows that it just formed or just changed.',
  ['`box` for the outline, `box raised` for a filled surface.', '`data-near` on boxes in a group, so their borders pick up the light of the pointer.', '`data-synapse` with an element of the class `inside`, for a box that forms when the reader reaches it.'],
  ['Do not put a box round text alone. Space does that better.', 'Do not nest more than one box inside another.'])};
const words = (title, text) => `<b style="font-weight:560">${title}</b><p style="color:var(--quiet);margin-top:6px">${text}</p>`;
const styles = sheet('.boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.boxes .box{padding:24px;font-size:var(--t-small)}');

export const Resting = {render: () => `${styles}<div class="boxes"><div class="box">${words('Outline', 'On the page.')}</div><div class="box raised">${words('Raised', 'One step off the page.')}</div></div>`};
export const PickingUpLight = {name: 'Picking up light', parameters: says('Move the pointer between the boxes. Only a pointer that hovers does this, and it says nothing that a reader without one would miss.'),
  render: () => live(`${styles}<div class="boxes">${['One', 'Two', 'Three', 'Four'].map(name => `<div class="box" data-near>${words(name, 'The border close to the pointer is lit.')}</div>`).join('')}</div>`, near)};
export const Forming = {parameters: says('The first time a box is reached. Without the script what is inside is simply there.'),
  render: () => live(`${styles}<div class="boxes" style="max-width:460px"><div class="box" data-synapse><div class="inside">${words('Now you see it', 'The content starts to show 130 ms after the signal arrives.')}</div></div></div><p style="margin-top:18px"><button class="btn small" type="button">Form it again</button></p>`, root => {
    const box = root.querySelector('.box'), form = () => light(box, {at: .05});
    root.querySelector('button').onclick = () => { box.classList.remove('lit'); void box.offsetWidth; form(); };
    form();
  })};
export const Answering = {parameters: says('The signal comes from the side of the button that caused it.'),
  render: () => live(`${styles}<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><button class="btn small" type="button">From the left</button><div class="box" style="padding:26px 40px">It ends up here</div><button class="btn small" type="button">From the right</button></div>`, root => {
    for (const button of root.querySelectorAll('button')) button.onclick = () => excite(root.querySelector('.box'), {from: button});
  })};

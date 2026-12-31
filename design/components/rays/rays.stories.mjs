import {about, live, says, sheet} from '../../foundations/story.mjs';
import {near} from '../box/near.client.mjs';
import {court} from '../viewport/viewport.mjs';
import {pour} from './rays.client.mjs';

export default {title: 'Components/Light from a picture', parameters: about(
  'The picture in a box lights what is round it. A rim like cut glass runs round the box under the pointer, in the colours of its own picture. On the first screen the sun of the scene falls out of the frame.',
  ['`data-near` on a box is enough. The first `img` in it that has not the class `off` gives the colour.', 'A box without a picture shines in the colour of the lamp.', '`pour()` for the one large frame of a page.'],
  ['Do not pour light from more than one frame on a page.', 'Do not choose a colour by hand. If the colour is wrong, the picture is.', 'Nothing may be said by the light alone. Without WebGPU a box shows a plain line instead.'])};
const styles = sheet('.lit-boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:36px;padding:36px}.lit-boxes a{display:block;overflow:hidden;text-decoration:none}.lit-boxes img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}.lit-boxes b{display:block;padding:16px 18px;font-weight:560}');
const box = ([name, src]) => `<a class="box" data-near href="#">${src ? `<img src="${src}" width="800" height="450" alt="">` : ''}<b>${name}</b></a>`;
const boxes = (list, work = near) => live(`${styles}<div class="lit-boxes">${list.map(box).join('')}</div>`, root => { root.addEventListener('click', event => event.preventDefault()); work(root); });
const tall = text => ({docs: {...says(text).docs, story: {height: '420px'}}});

export const Boxes = {name: 'Under the pointer', parameters: tall('Move into a box. Light comes in where the pointer did, runs both ways round, meets and goes on round while the pointer stays.'),
  render: () => boxes([['Meridian', '/media/court/small/11111.webp'], ['The Drowned Choir', '/media/choir-small.webp'], ['Blue Meridian', '/media/meridian-small.webp']])};
export const Lamp = {name: 'Without a picture', parameters: says('A box of words takes the light of the lamp.'), render: () => boxes([['Guides'], ['Examples']])};
export const Keyboard = {parameters: tall('The box with the focus is lit as well. The ring stays, because it is what shows the focus.'),
  render: Boxes.render, play: ({canvasElement}) => { setTimeout(() => canvasElement.querySelector('a')?.focus({focusVisible: true}), 300); }};
const windowed = much => live(`${sheet('.room{position:relative;isolation:isolate;overflow:clip;padding:110px 60px 190px}.room .box{max-width:520px;margin:auto;overflow:hidden}.room img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover}')}<div class="room"><div class="box dark"><img src="/media/court/${much ? '1' : '0'}1111.webp" width="1440" height="900" alt="A stone court with a great lens under an arch"></div></div>`,
  root => { const section = root.querySelector('.room'), frame = root.querySelector('.box'); pour({section, frame, sun: court.sun.falls, calm: () => section.getBoundingClientRect().bottom}).show(frame.querySelector('img'), much); });
export const Window = {name: 'A frame that pours', parameters: {docs: {...says('The sun of the scene falls out of the frame, in the direction it has there.').docs, story: {height: '640px'}}}, render: () => windowed(1)};
export const NoSun = {name: 'The same frame without its sun', parameters: {docs: {...says('No sun in the picture, so none outside. The rest of the picture still glows.').docs, story: {height: '640px'}}}, render: () => windowed(0)};

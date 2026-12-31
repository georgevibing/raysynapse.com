import {about, live, says} from '../../foundations/story.mjs';
import {button, round} from '../button/button.mjs';

export default {title: 'Components/Dialog', parameters: about(
  'A dialog lies over the page and keeps the focus until it is closed. It opens in 200 ms where the reader is looking and leaves in 140 ms.',
  ['For something that needs the whole attention: the film, a flight, the search.', 'Use the `dialog` element and `showModal()`. The browser keeps the focus in and gives it back.'],
  ['Not for a message. Write it where it belongs in the page.', 'No signal here: a dialog answers a press or a key, so it has to be there at once.'])};
export const Dialog = {parameters: says('Escape closes it, and so does a press beside it.'), render: () => live(`${button('Open the dialog')}<dialog aria-labelledby="said" style="width:min(460px,92vw)"><div style="padding:28px"><h2 id="said" style="font-size:var(--t-h3);font-weight:560">Leave the flight?</h2>
<p style="color:var(--quiet);margin:10px 0 22px">The world stops drawing. You can come back at any time.</p><div class="actions">${button('Leave', {main: true})}${button('Stay')}</div></div></dialog>`, root => {
  const dialog = root.querySelector('dialog');
  root.querySelector('.btn').onclick = () => dialog.showModal();
  for (const close of dialog.querySelectorAll('button')) close.onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
})};
export const WithAClose = {name: 'With a picture', render: () => live(`${button('Open the picture')}<dialog aria-label="The Drowned Choir" style="width:min(860px,94vw);overflow:hidden"><img src="media/choir-small.webp" width="960" height="540" alt="A shaft of daylight in a flooded cathedral with stained-glass windows"><div style="position:absolute;right:12px;top:12px">${round('Close the picture', 'close')}</div></dialog>`, root => {
  const dialog = root.querySelector('dialog');
  root.querySelector('.btn').onclick = () => dialog.showModal();
  dialog.querySelector('button').onclick = () => dialog.close();
})};

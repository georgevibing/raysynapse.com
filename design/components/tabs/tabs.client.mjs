import {excite} from '../box/box.client.mjs';
// A choice sends light from the tab into the command it brought up.
export function tabs(root = document) {
  for (const box of root.querySelectorAll('.install')) box.addEventListener('change', event => {
    const label = event.target.closest('label');
    const command = [...(label?.nextElementSibling.querySelectorAll('.command') ?? [])].find(one => getComputedStyle(one).visibility !== 'hidden');
    if (command) excite(command, {from: label});
  });
}

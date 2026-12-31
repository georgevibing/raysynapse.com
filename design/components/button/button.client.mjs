import {excite} from '../box/box.client.mjs';
// The button takes the pointer's light on the side where the pointer came in. One listener serves every button.
export function buttons(root = document) {
  root.addEventListener('pointerover', event => {
    const button = event.target.closest?.('.btn,.circle');
    if (event.pointerType !== 'mouse' || !button || button.contains(event.relatedTarget)) return;
    excite(button, {point: [event.clientX, event.clientY], time: 200});
  });
}

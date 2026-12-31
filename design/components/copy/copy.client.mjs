import {excite} from '../box/box.client.mjs';
// Copy takes the lines beside the button. A signal leaves the button and runs round the box it copied, once.
// time is how long the signal takes. The guides ask for a short one.
export function copies(root = document, {time} = {}) {
  root.addEventListener('click', async event => {
    const button = event.target.closest?.('button.copy');
    if (!button) return;
    const box = button.closest('.box') ?? button.parentElement, said = button.querySelector('span'), source = box.querySelector('pre');
    const lines = [...source.querySelectorAll('.ln')], text = lines.length ? lines.map(line => line.textContent).join('\n') : source.textContent;
    try {
      await navigator.clipboard.writeText(text);
      said.textContent = 'Copied';
      button.classList.add('done');
      excite(box, {from: button, time});
    } catch { said.textContent = 'Select the lines to copy'; }
    clearTimeout(button.back);
    button.back = setTimeout(() => { said.textContent = 'Copy'; button.classList.remove('done'); }, 1800);
  });
}

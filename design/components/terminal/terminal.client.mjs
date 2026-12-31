import {still} from '../box/box.client.mjs';
// Hide the answer until it is run(). Without a call everything simply stays there.
export function terminal(figure) {
  const typed = figure.querySelector('.typed'), text = typed.textContent;
  if (still.matches) return {run() {}};
  const shown = document.createElement('span'), caret = document.createElement('span'), rest = document.createElement('span');
  caret.className = 'caret'; rest.className = 'rest'; rest.textContent = text;
  typed.replaceChildren(shown, caret, rest);
  figure.classList.add('waiting');
  let started = false;
  return {run() {
    if (started) return;
    started = true;
    let count = 0;
    const key = setInterval(() => {
      shown.textContent = text.slice(0, ++count);
      rest.textContent = text.slice(count);
      if (count < text.length) return;
      clearInterval(key);
      setTimeout(() => { typed.textContent = text; figure.classList.add('ran'); figure.classList.remove('waiting'); }, 180);
    }, 26);
  }};
}
// Each element with data-points lights the parts of the answer that carry the same name.
export function ties(root, figure) {
  for (const word of root.querySelectorAll('[data-points]')) {
    const parts = figure.querySelectorAll(`[data-tie="${word.dataset.points}"]`);
    const show = on => { for (const part of parts) part.classList.toggle('shown', on); };
    word.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(true); });
    word.addEventListener('pointerleave', () => show(false));
  }
}

import {excite, still} from '../box/box.client.mjs';
// Pointing at a guide sends a signal from this page along its line, and the box answers.
export function connected() {
  const nav = document.querySelector('.connected');
  if (!nav) return;
  const lines = nav.querySelector('.lines');
  let now;
  const mark = (box, on) => { for (const line of lines.querySelectorAll(`[data-to="${box.dataset.to}"]`)) line.classList.toggle('on', on); };
  async function send(box) {
    if (now === box) return;
    if (now) mark(now, false);
    now = box;
    mark(box, true);
    if (still.matches || !lines.checkVisibility()) return;
    const line = lines.querySelector(`path[data-to="${box.dataset.to}"]:not(.end)`), pulse = line.cloneNode();
    pulse.setAttribute('class', 'pulse');
    lines.append(pulse);
    await pulse.animate([{strokeDashoffset: .3}, {strokeDashoffset: -1}], {duration: 150, easing: 'ease-out', fill: 'both'}).finished.catch(() => {});
    pulse.remove();
    const r = box.getBoundingClientRect(), left = box.parentElement.classList.contains('left');
    if (now === box) excite(box, {point: [left ? r.right : r.left, r.top + r.height / 2], time: 200});
  }
  const stop = box => { mark(box, false); if (now === box) now = undefined; };
  for (const box of nav.querySelectorAll('a')) {
    box.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') send(box); });
    box.addEventListener('pointerleave', () => { if (box !== document.activeElement) stop(box); });
    box.addEventListener('focus', () => { if (box.matches(':focus-visible')) send(box); });
    box.addEventListener('blur', () => stop(box));
  }
}

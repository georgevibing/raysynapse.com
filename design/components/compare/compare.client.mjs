import {still} from '../box/box.client.mjs';
// Drag anywhere on the picture, or use the arrow keys. Returns hint(), which moves the beam once to show that it can.
export function compare(figure) {
  const pair = figure.querySelector('.pair'), range = pair.querySelector('input');
  let touched = false, speed = 0, place = 50, dying = 0;
  // The beam leans, so it travels a little past each edge to clear the picture.
  function cut(value) {
    place = Math.max(0, Math.min(100, value));
    pair.style.setProperty('--cut', (-8 + place * 1.16).toFixed(2) + '%');
    pair.classList.toggle('far-left', place < 24);
    pair.classList.toggle('far-right', place > 76);
  }
  function die() {
    speed *= .88;
    if (speed < .02) speed = 0;
    pair.style.setProperty('--speed', speed.toFixed(3));
    dying = speed ? requestAnimationFrame(die) : 0;
  }
  function brighten(distance) {
    if (still.matches) return;
    speed = Math.min(1, Math.max(speed, Math.abs(distance) / 5));
    dying ||= requestAnimationFrame(die);
  }
  function follow(event) {
    const box = pair.getBoundingClientRect(), before = place;
    cut((event.clientX - box.left) / box.width * 100);
    range.value = place;
    brighten(place - before);
    if (!still.matches) pair.style.setProperty('--pull', Math.max(-7, Math.min(7, (before - place) * 2.4)).toFixed(1) + 'px');
  }
  range.addEventListener('input', () => { touched = true; const before = place; cut(+range.value); brighten(place - before); });
  pair.addEventListener('pointerdown', event => {
    if (event.button) return;
    touched = true;
    pair.setPointerCapture(event.pointerId);
    pair.classList.add('held');
    follow(event);
  });
  pair.addEventListener('pointermove', event => { if (pair.hasPointerCapture(event.pointerId)) follow(event); });
  for (const end of ['pointerup', 'pointercancel']) pair.addEventListener(end, () => { pair.classList.remove('held'); pair.style.setProperty('--pull', '0px'); });
  return {hint() {
    if (touched || still.matches) return;
    const stops = [50, 34, 64, 50], each = 560, began = performance.now(), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    requestAnimationFrame(function step(now) {
      if (touched) return;
      const at = Math.max(0, Math.min(stops.length - 1, (now - began) / each)), leg = Math.min(stops.length - 2, Math.floor(at)), before = place;
      cut(stops[leg] + (stops[leg + 1] - stops[leg]) * ease(at - leg));
      brighten((place - before) * 1.6);
      range.value = place;
      if (at < stops.length - 1) requestAnimationFrame(step);
    });
  }};
}

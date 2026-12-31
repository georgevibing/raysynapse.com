// Signals and the boxes they reach.
export const still = matchMedia('(prefers-reduced-motion: reduce)');
const SVG = 'http://www.w3.org/2000/svg';
const style = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Where a point of the window meets the border: a share of the way round, clockwise from the top left.
export function meet(box, x, y) {
  const r = box.getBoundingClientRect(), w = r.width, h = r.height;
  const bend = Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0, w / 2, h / 2);
  const px = Math.max(0, Math.min(w, x - r.left)), py = Math.max(0, Math.min(h, y - r.top));
  const arc = Math.PI * bend / 2, across = w - 2 * bend, down = h - 2 * bend, round = 2 * (across + down) + 4 * arc;
  const along = (v, length) => Math.max(0, Math.min(length, v - bend));
  const way = [[py, along(px, across)], [w - px, across + arc + along(py, down)],
    [h - py, across + down + 2 * arc + across - along(px, across)], [px, 2 * across + down + 3 * arc + down - along(py, down)]]
    .sort((a, b) => a[0] - b[0])[0][1];
  return round ? way / round : 0;
}
const middle = element => { const r = element.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// Send a signal round a box. It starts at a share of the border, at a point, or on the side nearest an element.
// Resolves when the two halves have met. A new signal replaces the one still running.
const running = new WeakMap();
export function excite(box, {at, point, from, time} = {}) {
  if (still.matches || !box.isConnected) return Promise.resolve();
  const w = box.offsetWidth, h = box.offsetHeight;
  if (!w || !h) return Promise.resolve();
  running.get(box)?.remove();
  const start = at ?? (point ? meet(box, ...point) : from ? meet(box, ...middle(from)) : 0);
  // A pulse has a speed, so a larger box takes longer, within reason.
  const run = time ?? Math.max(240, Math.min(480, (w + h) * .42));
  const bend = Math.min(parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0, h / 2);
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'trace');
  svg.setAttribute('aria-hidden', 'true');
  const eased = style('--ease-conduct') || 'ease-out';
  const strokes = ['halo', 'core'].map(name => {
    const rect = document.createElementNS(SVG, 'rect');
    for (const [key, value] of Object.entries({class: name, x: .5, y: .5, width: w - 1, height: h - 1, rx: Math.max(0, bend - .5), pathLength: 1})) rect.setAttribute(key, value);
    svg.append(rect);
    return rect;
  });
  box.append(svg);
  running.set(box, svg);
  // One dash grows out of the arrival point in both directions and closes exactly opposite.
  const runs = strokes.map(rect => rect.animate(
    [{strokeDasharray: '0 1', strokeDashoffset: 1 - start}, {strokeDasharray: '1 0', strokeDashoffset: 1.5 - start}], {duration: run, easing: eased, fill: 'both'}));
  svg.animate([{opacity: 1}, {opacity: 0}], {duration: 380, delay: run * .8, easing: 'ease-out', fill: 'forwards'}).finished
    .then(() => { svg.remove(); if (running.get(box) === svg) running.delete(box); }, () => {});
  return runs[1].finished.then(() => {}, () => {});
}
// Light a box for the first time: the border forms, and what is inside starts to show on the way.
export function light(box, how = {}) {
  if (box.classList.contains('lit')) return Promise.resolve();
  const done = excite(box, how);
  setTimeout(() => box.classList.add('lit'), still.matches ? 0 : 130);
  return done;
}

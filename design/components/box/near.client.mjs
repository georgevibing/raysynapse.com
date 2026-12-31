// One listener for the whole page. Boxes near the pointer are told where it is, so their borders can pick up its light.
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reach = 150;
let boxes = [], frame = 0, x = 0, y = 0;
const seen = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    boxes = boxes.filter(box => box !== target);
    if (isIntersecting) boxes.push(target); else target.classList.remove('near');
  }
});
function shine() {
  frame = 0;
  // Read every place first, then write, so the page is laid out once.
  const places = boxes.map(box => box.getBoundingClientRect());
  boxes.forEach((box, i) => {
    const r = places[i], near = x > r.left - reach && x < r.right + reach && y > r.top - reach && y < r.bottom + reach;
    box.classList.toggle('near', near);
    if (near) { box.style.setProperty('--x', (x - r.left).toFixed(0) + 'px'); box.style.setProperty('--y', (y - r.top).toFixed(0) + 'px'); }
  });
}
export function near(root = document) {
  for (const box of root.querySelectorAll('[data-near]')) seen.observe(box);
}
addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !fine.matches || !boxes.length) return;
  x = event.clientX; y = event.clientY;
  frame ||= requestAnimationFrame(shine);
}, {passive: true});
document.documentElement.addEventListener('pointerleave', () => boxes.forEach(box => box.classList.remove('near')));

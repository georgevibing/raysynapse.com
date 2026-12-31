// The header gets a ground once the page moves under it, and a small screen gets a menu.
export function header() {
  const top = document.querySelector('.top'), menu = top.querySelector('.menu'), links = top.querySelector('#links');
  if (!top.classList.contains('solid')) {
    let waiting = false;
    const stick = () => { waiting = false; top.classList.toggle('stuck', scrollY > 12); };
    addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(stick); } }, {passive: true});
    stick();
  }
  if (!menu) return;
  const open = show => { links.classList.toggle('open', show); menu.setAttribute('aria-expanded', show); };
  menu.addEventListener('click', () => open(!links.classList.contains('open')));
  document.addEventListener('click', event => { if (!menu.contains(event.target)) open(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && links.classList.contains('open')) { open(false); menu.focus(); } });
}

import {excite, still} from '../box/box.client.mjs';

// The worlds of the first screen. A scene that is not here opens by its address, see flight.client.mjs.
export const worlds = ['choir', 'heliopause', 'meridian'];
export const names = ['The Drowned Choir', 'Heliopause', 'Blue Meridian'];
const fine = matchMedia('(hover: hover) and (pointer: fine)');
// A short silent preview is welcome only where motion and data are.
export const canPreview = () => !still.matches && !navigator.connection?.saveData &&
  !['slow-2g', '2g', '3g'].includes(navigator.connection?.effectiveType);

// Runs the frame. busy() says whether something else, such as the reel, covers the page.
// The hero element sends "world" when another world is chosen: detail has its index, id and the thumbnail it came from.
export function viewport({busy = () => false} = {}) {
  const $ = selector => document.querySelector(selector);
  const hero = $('.hero'), frame = $('.viewport'), screen = $('.screen'), depth = $('.depth'), motion = $('#motion'), name = $('#name');
  const buttons = [...document.querySelectorAll('.thumb')], backgrounds = [...document.querySelectorAll('.back')], previews = new Map();
  let current = 0, playing = false, inView = true, auto, chosen = false, over = false;

  // The worlds take turns until the visitor picks one. The turn waits while the page is busy elsewhere.
  const hold = () => hero.classList.toggle('held', playing || over || !inView || document.hidden || busy() || hero.matches(':focus-within'));
  const endTour = () => hero.classList.remove('touring');
  function update() {
    const label = (playing ? 'Pause' : 'Play') + ' scene preview', index = current;
    motion.title = label;
    motion.setAttribute('aria-label', label);
    motion.classList.toggle('running', playing);
    hold();
    const visible = playing && inView && !document.hidden && !busy();
    for (const [i, clip] of previews) {
      if (!visible || i !== index) clip.pause();
      clip.classList.toggle('show', i === index && clip.readyState >= 2);
    }
    if (!visible) return;
    if (!previews.has(index)) {
      const clip = document.createElement('video');
      clip.className = 'preview';
      clip.muted = clip.playsInline = clip.loop = true;
      clip.setAttribute('aria-hidden', 'true');
      clip.dataset.id = worlds[index];
      clip.onplaying = () => clip.classList.toggle('show', index === current);
      clip.src = 'media/' + worlds[index] + '-flight.mp4';
      screen.append(clip);
      previews.set(index, clip);
    }
    const clip = previews.get(index);
    clip.play().catch(error => {
      if (error.name === 'AbortError' || current !== index || clip !== previews.get(index)) return;
      clip.remove();
      previews.delete(index);
      playing = false;
      update();
    });
  }
  function play(on) { clearTimeout(auto); playing = on; update(); }
  function loadStill(index) {
    const image = backgrounds[index];
    if (image.dataset.srcset) { image.srcset = image.dataset.srcset; delete image.dataset.srcset; }
  }
  function select(index) {
    const last = current;
    current = (index + worlds.length) % worlds.length;
    if (current === last) return;
    const mine = current, incoming = backgrounds[current];
    loadStill(current);
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', i === current);
      backgrounds[i].setAttribute('aria-hidden', i !== current);
    });
    name.textContent = names[current];
    name.classList.remove('swap');
    void name.offsetWidth;
    name.classList.add('swap');
    excite(frame, {from: buttons[current]});
    hero.dispatchEvent(new CustomEvent('world', {detail: {index: current, id: worlds[current], from: buttons[current]}}));
    const arrive = () => {
      if (current !== mine) return;
      backgrounds.forEach((image, i) => { if (i !== mine && i !== last) image.classList.remove('shown'); image.classList.remove('enter'); });
      incoming.classList.add('shown');
      void incoming.offsetWidth;
      incoming.classList.add('enter');
    };
    // Wait a moment for the full picture, so the change does not uncover a blurred one.
    Promise.race([incoming.decode?.().catch(() => {}), new Promise(done => setTimeout(done, 450))]).then(arrive);
    update();
  }
  for (const image of backgrounds) image.addEventListener('animationend', () => {
    image.classList.remove('enter');
    if (image === backgrounds[current]) backgrounds.forEach(other => other.classList.toggle('shown', other === image));
  });
  motion.onclick = () => { chosen = true; endTour(); play(!playing); };
  buttons.forEach((button, i) => {
    button.onclick = () => { endTour(); select(i); };
    button.onpointerenter = button.onfocus = () => loadStill(i);
    // The line under the current world has run out: show the next one.
    button.addEventListener('animationend', event => { if (event.pseudoElement === '::after' && hero.classList.contains('touring')) select(i + 1); });
  });
  frame.addEventListener('pointerenter', () => { over = true; hold(); });
  frame.addEventListener('pointerleave', () => { over = false; hold(); });
  hero.addEventListener('focusin', hold);
  hero.addEventListener('focusout', () => setTimeout(hold));
  still.addEventListener('change', () => { if (still.matches) play(false); });
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }).observe(frame);
  document.addEventListener('visibilitychange', update);

  // The picture leans a little away from the pointer, like a view through a window. Resting on it starts the silent preview.
  let x = 0, y = 0, aimX = 0, aimY = 0, moving = 0, bounds;
  const drift = () => {
    x += (aimX - x) * .09; y += (aimY - y) * .09;
    depth.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    moving = Math.abs(aimX - x) + Math.abs(aimY - y) > .05 ? requestAnimationFrame(drift) : 0;
  };
  const aim = (a, b) => { aimX = a; aimY = b; moving ||= requestAnimationFrame(drift); };
  screen.addEventListener('pointerenter', () => { bounds = screen.getBoundingClientRect(); });
  screen.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    if (canPreview() && !chosen && !auto) auto = setTimeout(() => play(true), 700);
    if (!fine.matches || still.matches) return;
    bounds ??= screen.getBoundingClientRect();
    aim(-((event.clientX - bounds.left) / bounds.width - .5) * bounds.width * .034, -((event.clientY - bounds.top) / bounds.height - .5) * bounds.height * .034);
  });
  screen.addEventListener('pointerleave', () => aim(0, 0));
  addEventListener('resize', () => { bounds = null; });

  // The arrow keys and a swipe change the world, except in the install box, where they choose a language or scroll a command.
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]') || scrollY > innerHeight / 2) return;
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || event.target.closest?.('.install,input')) return;
    event.preventDefault();
    endTour();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (buttons.includes(document.activeElement)) buttons[current].focus();
  });
  let start;
  frame.addEventListener('touchstart', event => { start = event.touches[0]; }, {passive: true});
  frame.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(event.changedTouches[0].clientY - start.clientY) * 2)) { endTour(); select(current + (dx < 0 ? 1 : -1)); }
    start = null;
  });
  return {hero, frame, select, endTour, update, hold, get current() { return current; },
    // The first light has reached the frame: its border forms and the picture comes up. how says where the light arrived.
    light(how) { if (frame.classList.contains('lit')) return Promise.resolve(); frame.classList.add('lit'); return excite(frame, how); }};
}

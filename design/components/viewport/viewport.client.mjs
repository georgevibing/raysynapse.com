import {excite, still} from '../box/box.client.mjs';
import {patch} from '../patch/patch.client.mjs';
import {pour} from '../rays/rays.client.mjs';
import {court} from './viewport.mjs';

// The pictures of the first screen: a game that the cables take apart, then the worlds that open as a flight.
// A scene that is not here opens by its address, see flight.client.mjs.
export const worlds = ['court', 'choir', 'heliopause', 'meridian'];
export const names = [court.name, 'The Drowned Choir', 'Heliopause', 'Blue Meridian'];
const fine = matchMedia('(hover: hover) and (pointer: fine)');
// A short silent preview is welcome only where motion and data are.
export const canPreview = () => !still.matches && !navigator.connection?.saveData &&
  !['slow-2g', '2g', '3g'].includes(navigator.connection?.effectiveType);

// Runs the frame. busy() says whether something else, such as the reel, covers the page.
// The hero element sends "world" when another world is chosen: detail has its index, id and the thumbnail it came from.
export function viewport({busy = () => false} = {}) {
  const $ = selector => document.querySelector(selector);
  const hero = $('.hero'), frame = $('.viewport'), screen = $('.screen'), depth = $('.depth'), motion = $('#motion'), name = $('#name'), about = $('#about');
  const dock = $('.dock'), controls = $('.controls'), media = $('.frame').getAttribute('src').replace(/[^/]*$/, '');
  let current = 0, playing = false, inView = true, auto, chosen = false;
  // The picture that is there lights the page round it.
  const glow = pour({section: hero, frame, sun: court.sun.falls, calm: () => dock.getBoundingClientRect().bottom - 26});
  const cables = patch({frame, court: $('.court'), dock, media, position: court.position, seen: (image, parts) => { if (!current) glow.show(image, court.sun.much(parts)); }});
  const buttons = [...document.querySelectorAll('.thumb')], backgrounds = [...document.querySelectorAll('.back')], previews = new Map();

  function update() {
    const label = (playing ? 'Pause' : 'Play') + ' scene preview', index = current;
    motion.title = label;
    motion.setAttribute('aria-label', label);
    motion.classList.toggle('running', playing);
    const visible = playing && current > 0 && inView && !document.hidden && !busy();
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
    about.textContent = buttons[current].dataset.about;
    cables.away(current > 0);
    controls.classList.toggle('away', !current);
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
      if (mine) glow.show(incoming);
    };
    // Wait a moment for the full picture, so the change does not uncover a blurred one.
    Promise.race([incoming.decode?.().catch(() => {}), new Promise(done => setTimeout(done, 450))]).then(arrive);
    update();
  }
  for (const image of backgrounds) image.addEventListener('animationend', () => {
    image.classList.remove('enter');
    if (image === backgrounds[current]) backgrounds.forEach(other => other.classList.toggle('shown', other === image));
  });
  motion.onclick = () => { chosen = true; play(!playing); };
  buttons.forEach((button, i) => {
    button.onclick = () => select(i);
    button.onpointerenter = button.onfocus = () => loadStill(i);
  });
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
    if (current && canPreview() && !chosen && !auto) auto = setTimeout(() => play(true), 700);
    if (!fine.matches || still.matches) return;
    bounds ??= screen.getBoundingClientRect();
    aim(-((event.clientX - bounds.left) / bounds.width - .5) * bounds.width * .034, -((event.clientY - bounds.top) / bounds.height - .5) * bounds.height * .034);
  });
  screen.addEventListener('pointerleave', () => aim(0, 0));
  addEventListener('resize', () => { bounds = null; });

  // The arrow keys change the picture from the small pictures, and anywhere on the first screen once a world is chosen.
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]') || scrollY > innerHeight / 2) return;
    if (!['ArrowRight', 'ArrowLeft'].includes(event.key) || event.target.closest?.('.install,input') || (!current && !buttons.includes(event.target))) return;
    event.preventDefault();
    select(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (buttons.includes(document.activeElement)) buttons[current].focus();
  });
  let start;
  frame.addEventListener('touchstart', event => { start = event.touches[0]; }, {passive: true});
  frame.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(event.changedTouches[0].clientY - start.clientY) * 2)) select(current + (dx < 0 ? 1 : -1));
    start = null;
  });
  return {hero, frame, cables, select, update, get current() { return current; },
    // The first light has reached the frame: its border forms and the picture comes up. how says where the light arrived.
    light(how) { if (frame.classList.contains('lit')) return Promise.resolve(); frame.classList.add('lit'); return excite(frame, how); }};
}

import {names, worlds} from '../viewport/viewport.client.mjs';
// Scenes that open by their address alone.
export const guests = {flats: 'Salt Flats'};
const $ = selector => document.querySelector(selector);

// view is the frame of the first screen: it says which world is chosen and rests while something covers the page.
export function flight(view) {
  const film = $('#film'), modal = $('#flight'), video = film.querySelector('video'), canvas = modal.querySelector('canvas'), status = $('#status');
  for (const dialog of [film, modal]) dialog.querySelector('.close').onclick = () => dialog.close();
  function showFilm() {
    film.showModal();
    view.update();
    video.src = 'media/raysynapse.mp4';
    video.play().catch(() => {});
  }
  $('#watch').onclick = showFilm;
  film.onclose = () => { video.pause(); video.removeAttribute('src'); video.load(); view.update(); };
  film.onclick = event => { if (event.target === film) film.close(); };

  let session;
  function stop() {
    session?.abort();
    session = null;
    if (document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(() => {});
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    $('.hud').hidden = $('.touch').hidden = true;
    canvas.style.visibility = 'hidden';
  }
  modal.onclose = () => {
    stop();
    view.update();
    const url = new URL(location.href);
    url.searchParams.delete('world');
    url.searchParams.delete('variant');
    history.replaceState(null, '', url);
  };
  async function enter(id = worlds[view.current], name = names[view.current]) {
    view.endTour();
    const {signal} = session = new AbortController();
    modal.showModal();
    view.update();
    const url = new URL(location.href);
    url.searchParams.set('world', id);
    history.replaceState(null, '', url);
    $('.flight-id strong').textContent = name;
    modal.style.backgroundImage = `url("media/${id}.webp")`;
    status.textContent = 'Preparing ' + name + '…';
    function failed(error) {
      if (signal.aborted) return;
      console.error(error);
      stop();
      status.textContent = 'This flight needs WebGPU. Try a current desktop browser with hardware acceleration, or watch the recorded flight.';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn go';
      button.textContent = 'Watch reel';
      button.onclick = () => { modal.close(); showFilm(); };
      status.append(button);
    }
    try {
      const {play} = await import('./play.mjs');
      if (!signal.aborted) await play(id, signal, failed);
    } catch (error) { failed(error); }
  }
  $('#enter').onclick = () => enter();
  // An address can name a world. Returns whether it did.
  const asked = new URLSearchParams(location.search).get('world'), linked = worlds.indexOf(asked);
  if (linked !== -1) { view.select(linked); enter(); return true; }
  if (Object.hasOwn(guests, asked)) { enter(asked, guests[asked]); return true; }
  return false;
}

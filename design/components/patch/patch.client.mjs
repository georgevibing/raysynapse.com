import {excite, still} from '../box/box.client.mjs';
import {Cable} from './cable.mjs';
import {code, source} from './patch.mjs';

const SVG = 'http://www.w3.org/2000/svg';
const draw = (name, set, parent) => { const node = document.createElementNS(SVG, name); for (const key in set) node.setAttribute(key, set[key]); parent.append(node); return node; };
const wait = time => new Promise(done => setTimeout(done, time));
// Where each cable leaves the frame, beside its jack, so that every one hangs in its own curve.
const aside = [-22, 16, -12, 20, -18];

// Runs the cables of one frame. frame is the box, court holds the pictures and media is their folder.
// seen(image, parts) hears which picture is coming up and which parts it has.
export function patch({frame, court, dock, media, position = '50% 50%', seen = () => {}}) {
  const root = dock.querySelector('.patch'), svg = root.querySelector('.cables'), whole = court.querySelector('.frame');
  const buttons = [...root.querySelectorAll('.switch')], every = buttons.length, on = new Set(buttons.map(button => +button.dataset.digit));
  const pictures = new Map(), thrifty = Boolean(navigator.connection?.saveData);
  let top = null, turn = 0, begun = 0, playing = [], drawing = 0, last = 0, hand = null;

  // The pictures. Each is a real frame with exactly these parts, so nothing is mixed in the page.
  function load(name) {
    if (!pictures.has(name)) {
      const image = new Image(), {src, srcset} = source(media, name);
      Object.assign(image, {alt: '', sizes: whole.sizes, srcset, src});
      image.style.objectPosition = position;
      pictures.set(name, image.decode().then(() => image, () => { pictures.delete(name); return null; }));
    }
    return pictures.get(name);
  }
  const lay = image => { const layer = image.cloneNode(); court.append(layer); return layer; };
  // Show the frame with the parts that are on. x is where the cable enters. Light spreads from there, or drains back into it.
  async function show(x, more) {
    const mine = ++turn, image = await load(code(on, every));
    if (!image || mine < begun) return;
    begun = mine;
    if (still.matches || x === undefined) { finish(); replace(lay(image)); seen(top, on); return; }
    if (!more) finish();                          // What drains must be the picture on top.
    const w = court.offsetWidth, h = court.offsetHeight, far = Math.ceil(Math.hypot(Math.max(x, w - x), h));
    const timing = {duration: more ? 560 : 420, easing: more ? 'cubic-bezier(.3,.1,.3,1)' : 'cubic-bezier(.5,0,.3,1)', fill: 'both'};
    const open = [{clipPath: `circle(0px at ${x}px ${h}px)`}, {clipPath: `circle(${far}px at ${x}px ${h}px)`}];
    const old = top, layer = lay(image);
    if (!more && old) court.insertBefore(layer, old);
    top = layer;
    seen(top, on);
    const front = document.createElement('i');
    front.className = 'front';
    Object.assign(front.style, {width: 2 * far + 'px', height: 2 * far + 'px', left: x - far + 'px', top: h - far + 'px'});
    court.append(front);
    const grown = [{transform: 'scale(0)', opacity: .9}, {transform: 'scale(1)', opacity: .15}];
    const moves = [(more || !old ? layer : old).animate(more || !old ? open : open.toReversed(), timing), front.animate(more ? grown : grown.toReversed(), timing)];
    const run = {end() { for (const move of moves) move.cancel(); front.remove(); playing = playing.filter(other => other !== run); if (top === layer) replace(layer); }};
    playing.push(run);
    moves[0].finished.then(() => run.end(), () => {});
  }
  function replace(layer) { top = layer; for (const other of [...court.querySelectorAll('img:not(.frame)')]) if (other !== layer) other.remove(); }
  function finish() { for (const run of [...playing]) run.end(); }

  // The cables.
  const wires = buttons.map((button, i) => {
    const group = draw('g', {}, svg), lines = ['halo', 'sheath', 'core', 'pulse'].map(name => draw('path', {class: name}, group)), pulse = lines[3];
    pulse.setAttribute('pathLength', 1);
    const port = draw('rect', {class: 'port', width: 14, height: 5, rx: 1.5}, svg), plug = draw('g', {class: 'plug'}, svg);
    draw('rect', {class: 'tip', x: -1, y: -2, width: 8, height: 4, rx: 1.5}, plug);
    draw('rect', {class: 'body', x: -19, y: -5.5, width: 19, height: 11, rx: 3}, plug);
    draw('rect', {class: 'grip', x: -34, y: -18, width: 48, height: 36}, plug);
    const wire = {i, digit: +button.dataset.digit, button, group, lines, pulse, port, plug, cable: null};
    button.addEventListener('click', () => toggle(wire));
    const lean = way => () => { if (still.matches) return; wire.cable.lean = way; wire.cable.touch(); run(); };
    button.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') lean(1)(); ready(wire); });
    button.addEventListener('pointerleave', lean(0));
    button.addEventListener('focus', () => ready(wire));
    plug.addEventListener('pointerdown', event => grab(event, wire));
    // A finger taps the plug. A mouse can also carry it.
    plug.addEventListener('click', () => { if (!wire.carried) toggle(wire); wire.carried = false; });
    return wire;
  });
  // Fetch the picture that a press would show.
  const ready = wire => { const next = new Set(on); next.has(wire.digit) ? next.delete(wire.digit) : next.add(wire.digit); if (!thrifty) load(code(next, every)); };
  function place() {
    const box = root.getBoundingClientRect(), wide = Math.min(1, box.width / 620);
    if (!box.width) return;
    for (const wire of wires) {
      const jack = wire.button.querySelector('.jack').getBoundingClientRect(), x = jack.left + jack.width / 2 - box.left, y = jack.top + jack.height / 2 - box.top;
      const from = [x + aside[wire.i % aside.length] * wide, 2], to = [x, y - 4];
      wire.x = from[0];
      wire.port.setAttribute('x', from[0] - 7);
      wire.port.setAttribute('y', -1);
      if (wire.cable) wire.cable.place(from, to); else { wire.cable = new Cable(from, to); wire.cable.seated = () => arrive(wire); }
      if (still.matches) wire.cable.settle();
      paint(wire);
    }
    run();
  }
  function paint({cable, lines, plug}) {
    const d = cable.path();
    for (const line of lines) line.setAttribute('d', d);
    plug.setAttribute('transform', `translate(${cable.end.x.toFixed(1)} ${cable.end.y.toFixed(1)}) rotate(${cable.angle().toFixed(1)})`);
  }
  function tick(now) {
    const seconds = Math.min(.05, (now - last) / 1000 || 1 / 60);
    let busy = false;
    last = now;
    for (const wire of wires) if (wire.cable.advance(seconds)) { paint(wire); busy = true; }
    drawing = busy ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!drawing) { last = performance.now(); drawing = requestAnimationFrame(tick); } };
  const live = (wire, yes) => { for (const node of [wire.group, wire.button]) node.classList.toggle('live', yes); };
  const across = wire => { const a = root.getBoundingClientRect(), b = court.getBoundingClientRect(); return a.left + wire.x - b.left; };

  // The plug is in. A pulse runs up the cable, and the part of the picture opens where it enters.
  async function arrive(wire) {
    live(wire, true);
    on.add(wire.digit);
    load(code(on, every));
    const x = across(wire);
    if (!still.matches) await wire.pulse.animate([{strokeDasharray: '.35 2', strokeDashoffset: -1, opacity: 1}, {strokeDasharray: '.35 2', strokeDashoffset: .35, opacity: 1}], {duration: 130}).finished.catch(() => {});
    if (!on.has(wire.digit)) return;
    const box = frame.getBoundingClientRect();
    frame.classList.add('lit');
    excite(frame, {point: [root.getBoundingClientRect().left + wire.x, box.bottom], time: 460});
    show(x, true);
  }
  function set(wire, yes, side) {
    wire.button.setAttribute('aria-checked', yes);
    if (yes === wire.cable.plugged) return;
    wire.cable.lean = 0;
    if (yes) {
      wire.cable.plug();
      if (still.matches) { wire.cable.settle(); paint(wire); arrive(wire); return; }
    } else {
      wire.cable.pull(side ?? (wire.i % 2 ? 1 : -1));
      live(wire, false);
      if (on.delete(wire.digit)) show(across(wire), false);
      if (still.matches) { wire.cable.settle(); paint(wire); }
    }
    run();
  }
  const toggle = wire => { wire.touched = true; set(wire, wire.button.getAttribute('aria-checked') !== 'true'); };

  // Carry a plug with the mouse. Near its jack it goes in by itself.
  function grab(event, wire) {
    if (event.pointerType === 'touch' || event.button || still.matches) return;
    event.preventDefault();
    hand = {wire, x: event.clientX, y: event.clientY};
    wire.plug.setPointerCapture(event.pointerId);
    const move = event => {
      const box = root.getBoundingClientRect(), {cable} = wire;
      if (!wire.carried && Math.hypot(event.clientX - hand.x, event.clientY - hand.y) < 5) return;
      wire.carried = true;
      wire.plug.classList.add('held');
      let x = event.clientX - box.left, y = event.clientY - box.top + 8;
      const far = Math.hypot(x - cable.from[0], y - cable.from[1]), most = cable.reach * 1.35;
      if (far > most) { x = cable.from[0] + (x - cable.from[0]) * most / far; y = cable.from[1] + (y - cable.from[1]) * most / far; }
      const near = Math.hypot(x - cable.jack[0], y - cable.jack[1]);
      if (cable.plugged && near > 16) set(wire, false, Math.sign(x - cable.jack[0]) || 1);
      if (!cable.plugged) { cable.hand = near < 14 ? [...cable.jack] : [x, y]; cable.touch(); run(); }
    };
    const drop = () => {
      const {cable} = wire;
      for (const [name, act] of [['pointermove', move], ['pointerup', drop], ['pointercancel', drop]]) wire.plug.removeEventListener(name, act);
      wire.plug.classList.remove('held');
      const at = cable.hand;
      hand = cable.hand = null;
      if (at && Math.hypot(at[0] - cable.jack[0], at[1] - cable.jack[1]) < 30) set(wire, true);
      cable.touch(); run();
    };
    wire.carried = false;
    for (const [name, act] of [['pointermove', move], ['pointerup', drop], ['pointercancel', drop]]) wire.plug.addEventListener(name, act);
  }
  // The pointer brushes the cables on its way.
  dock.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || hand || still.matches || !event.movementX) return;
    const box = root.getBoundingClientRect();
    for (const {cable} of wires) cable.strum(event.clientX - box.left, event.clientY - box.top, event.movementX * .35);
    run();
  });
  new ResizeObserver(place).observe(root);
  place();

  // Everything is in, at once.
  function settle() {
    for (const wire of wires) { wire.button.setAttribute('aria-checked', true); on.add(wire.digit); live(wire, true); wire.cable.plugged = true; wire.cable.settle(); paint(wire); }
    if (!top) { top = lay(whole); top.className = ''; top.alt = ''; }
    seen(top, on);
    frame.classList.add('awake', 'lit');
  }
  return {
    // The page opens on a dark frame. When it is in view the cables go in one after another, from left to right.
    async wake() {
      if (still.matches || thrifty) return settle();
      const steps = [new Set(), ...wires.map((_, i) => new Set(wires.slice(0, i + 1).map(wire => wire.digit)))].map(set => code(set, every));
      const all = await Promise.race([Promise.all(steps.map(load)), wait(4000)]);
      if (!all?.every(Boolean)) return settle();
      top = lay(all[0]);
      on.clear();
      seen(top, on);
      for (const {button} of wires) button.setAttribute('aria-checked', false);
      frame.classList.add('awake');
      await new Promise(seen => new IntersectionObserver((entries, eye) => { if (entries.some(entry => entry.isIntersecting)) { eye.disconnect(); seen(); } }, {threshold: .6}).observe(frame));
      await wait(260);
      for (const wire of wires) { if (!wire.touched) set(wire, true); await wait(290); }
    },
    settle,
    // Another picture took the frame, or this one is back.
    away(yes) { root.classList.toggle('away', yes); if (!yes) { place(); if (top) seen(top, on); } },
  };
}

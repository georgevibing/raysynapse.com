import {ramp} from '../../light.mjs';
import {still} from '../box/box.client.mjs';
import {isDark} from '../theme/theme.client.mjs';
import {margin, numbers, pack, pouring, rim as edge, way} from './rays.mjs';

// WebGPU draws the light. Without it, or on a device that would draw it on the processor, a box keeps its plain line.
const root = document.documentElement, levels = [[64, 40], [32, 20], [16, 10], [8, 5], [4, 2], [2, 1], [1, 1]];
const follow = (from, to, dt, speed) => to + (from - to) * Math.exp(-dt * speed);
let asked = null, gpu = null;
export const shining = () => Boolean(gpu);
const begin = () => asked ??= prepare().catch(() => null);
async function prepare() {
  if (!navigator.gpu || matchMedia('(forced-colors: active)').matches) return null;
  const adapter = await navigator.gpu.requestAdapter({powerPreference: 'low-power'});
  if (!adapter || adapter.isFallbackAdapter || adapter.info?.isFallbackAdapter) return null;
  const device = await adapter.requestDevice(), format = navigator.gpu.getPreferredCanvasFormat();
  const pipe = code => { const module = device.createShaderModule({code}); return device.createRenderPipelineAsync({layout: 'auto', vertex: {module}, fragment: {module, targets: [{format}]}}); };
  const [pour, rim] = await Promise.all([pipe(pouring), pipe(edge)]);
  device.lost.then(() => { gpu = null; root.classList.remove('rays'); things.clear(); for (const canvas of document.querySelectorAll('.ray')) canvas.remove(); });
  gpu = {device, format, pipes: {pour, rim}, sampler: device.createSampler({magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear'})};
  root.classList.add('rays');
  return gpu;
}

// One clock for everything that shines. It stops when nothing changes, so a page at rest costs nothing.
const things = new Set();
let frame = 0, last = 0;
function wake() {
  if (frame || document.hidden || !gpu) return;
  if (performance.now() - last > 80) last = performance.now() - 16;
  frame = requestAnimationFrame(time => {
    frame = 0;
    const dt = Math.min(.05, Math.max(.001, (time - last) / 1000));
    last = time;
    let more = false;
    for (const thing of [...things]) more = thing.step(dt) || more;
    if (more) wake();
  });
}
document.addEventListener('visibilitychange', wake);
addEventListener('themechange', wake);
addEventListener('resize', wake);

// A picture as small as light needs it. A large one takes long to decode, so its copy is made on the side before it is needed.
const small = new WeakMap();
function copy(image) {
  if (!small.has(image)) small.set(image, (async () => {
    await image.decode();
    const box = image.getBoundingClientRect(), {naturalWidth: w, naturalHeight: h} = image, scale = Math.max(box.width / w, box.height / h) || 1;
    const [x, y] = getComputedStyle(image).objectPosition.split(' ').map(part => parseFloat(part) / 100), across = Math.min(w, box.width / scale || w), down = Math.min(h, box.height / scale || h);
    return createImageBitmap(image, (w - across) * x, (h - down) * y, across, down, {resizeWidth: levels[0][0], resizeHeight: levels[0][1], resizeQuality: 'high'});
  })().catch(() => { small.delete(image); return null; }));
  return small.get(image);
}

class Surface {
  constructor(kind, parent) {
    const {device, format, pipes, sampler} = gpu;
    this.pipe = pipes[kind];
    this.canvas = Object.assign(document.createElement('canvas'), {className: 'ray ' + kind});
    this.canvas.setAttribute('aria-hidden', 'true');
    parent.append(this.canvas);
    this.context = this.canvas.getContext('webgpu');
    this.context.configure({device, format, alphaMode: 'premultiplied'});
    this.buffer = device.createBuffer({size: numbers * 4, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST});
    this.pictures = [0, 1].map(() => device.createTexture({size: levels[0], mipLevelCount: levels.length, format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT}));
    const group = (was, now) => device.createBindGroup({layout: this.pipe.getBindGroupLayout(0), entries: [{binding: 0, resource: {buffer: this.buffer}}, {binding: 1, resource: sampler}, {binding: 2, resource: was.createView()}, {binding: 3, resource: now.createView()}]});
    this.groups = [group(this.pictures[1], this.pictures[0]), group(this.pictures[0], this.pictures[1])];
    this.side = 0;
  }
  // Take a new picture. The last one stays, so one can turn into the other. Without a picture the lamp shines.
  take(bitmap) {
    this.own = Boolean(bitmap);
    this.side ^= 1;
    let above = bitmap;
    levels.forEach(([w, h], mipLevel) => {
      const sheet = new OffscreenCanvas(w, h), pen = sheet.getContext('2d');
      pen.imageSmoothingQuality = 'high';
      if (above) pen.drawImage(above, 0, 0, w, h); else { pen.fillStyle = ramp[5]; pen.fillRect(0, 0, w, h); }
      gpu.device.queue.copyExternalImageToTexture({source: sheet}, {texture: this.pictures[this.side], mipLevel}, [w, h]);
      above = sheet;
    });
  }
  draw(w, h, density, values) {
    const size = [w, h].map(length => Math.max(1, Math.round(length * density))), {device} = gpu;
    if (this.canvas.width !== size[0] || this.canvas.height !== size[1]) [this.canvas.width, this.canvas.height] = size;
    device.queue.writeBuffer(this.buffer, 0, pack({size, page: [w, h], paper: !isDark(), prism: 1, own: this.own, ...values}));
    const encoder = device.createCommandEncoder(), pass = encoder.beginRenderPass({colorAttachments: [{view: this.context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0]}]});
    pass.setPipeline(this.pipe);
    pass.setBindGroup(0, this.groups[this.side]);
    pass.draw(3);
    pass.end();
    device.queue.submit([encoder.finish()]);
  }
}

// The light round one box. floor is what stays when nothing is in the box.
class Rim {
  constructor(floor = 0) { Object.assign(this, {surface: new Surface('rim', document.body), floor, level: 0, mixed: 1, time: 9, start: 0, on: false, x: -900, y: -900, px: -900, py: -900}); things.add(this); }
  enter(box, bitmap, x, y) {
    const other = this.box !== box;
    if (other || this.level < .02) this.surface.take(bitmap);
    if (other || this.level < .35) { const r = box.getBoundingClientRect(); this.time = 0; this.start = way(r.width, r.height, x - r.left, y - r.top); }
    Object.assign(this, {box, on: true, x, y, px: x, py: y});
    wake();
  }
  leave() { this.on = false; wake(); }
  step(dt) {
    const {surface: {canvas}, box} = this, goal = this.on ? 1 : this.floor, b = box?.isConnected && box.getBoundingClientRect();
    if (!b || !b.width || (!goal && this.level < .004)) { this.level = 0; canvas.style.visibility = 'hidden'; return false; }
    this.time += dt;
    this.level = still.matches ? goal : follow(this.level, goal, dt, this.on ? 16 : 6.5);
    if (Math.abs(this.level - goal) < .003) this.level = goal;
    this.px = follow(this.px, this.x, dt, 11);
    this.py = follow(this.py, this.y, dt, 11);
    this.mixed = Math.min(1, this.mixed + dt / .55);
    // The line lies on the middle of the border. The canvas never reaches past the page, or the page would scroll sideways.
    const w = b.width - 1, h = b.height - 1, left = b.left + scrollX, page = root.clientWidth, before = Math.max(0, Math.min(margin, left)), after = Math.max(0, Math.min(margin, page - left - b.width)), high = Math.min(margin, b.top + scrollY);
    const wide = b.width + before + after, tall = b.height + high + margin, round = 2 * (w + h), run = Math.max(.42, Math.min(.78, round / 3000)), quiet = still.matches || !this.on && this.floor > 0;
    const share = quiet ? 1 : Math.min(1, this.time / run), gone = Math.max(0, this.time - run * .82), style = getComputedStyle(box);
    canvas.style.visibility = 'visible';
    if (this.wide !== wide || this.tall !== tall) { this.wide = wide; this.tall = tall; canvas.style.width = wide + 'px'; canvas.style.height = tall + 'px'; }
    canvas.style.transform = `translate(${left - before}px,${b.top + scrollY - high}px)`;
    this.surface.draw(wide, tall, Math.min(devicePixelRatio, 2), {box: [before + .5, high + .5, w, h], bend: ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(corner => Math.max(.01, (parseFloat(style[`border${corner}Radius`]) || 0) - .5)),
      pointer: [this.px - b.left + before, this.py - b.top + high], start: this.start, front: (1 - (1 - share) ** 2.4) * (round / 2 + 60), glint: (this.start + round / 2 + gone * Math.max(170, round / 8.5)) % round,
      tail: quiet ? 0 : Math.min(1, gone / .35), level: this.level, mixed: 1 - (1 - this.mixed) ** 3, rest: .34});
    return this.on && !still.matches || this.level !== goal || this.mixed < 1;
  }
}

// Boxes share three rims, so one can fade while the next lights up.
const rims = [], known = new WeakSet(), pictureOf = box => box.querySelector('img:not(.off)');
let active = null, wanted = null;
async function enter(box, x, y) {
  if (active?.box === box && active.on) { active.x = x; active.y = y; return; }
  if (wanted?.box === box) { Object.assign(wanted, {x, y}); return; }
  const mine = wanted = {box, x, y}, image = pictureOf(box), [ready, bitmap] = await Promise.all([begin(), image && copy(image)]);
  if (wanted !== mine) return;
  wanted = null;
  if (!ready || !gpu) return;
  active?.leave();
  active = rims.find(one => one.box === box) ?? rims.find(one => !one.level) ?? (rims.length < 3 ? rims[rims.push(new Rim()) - 1] : rims.toSorted((a, b) => a.level - b.level)[0]);
  active.enter(box, bitmap, mine.x, mine.y);
}
function leave(box) {
  if (wanted?.box === box) wanted = null;
  if (active?.box === box) { active.leave(); active = null; }
}
// The copies for boxes that come into view are made one after the other, while the page has nothing else to do.
const idle = () => new Promise(done => window.requestIdleCallback ? requestIdleCallback(done, {timeout: 900}) : setTimeout(done, 60));
let line = Promise.resolve();
const coming = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) if (isIntersecting) {
    coming.unobserve(target);
    const image = pictureOf(target);
    image.loading = 'eager';
    line = line.then(idle).then(() => copy(image));
  }
}, {rootMargin: '200px'});
// Without a pointer the picture in the middle of the screen is the one that is lit.
const middle = matchMedia('(hover: none)').matches && new IntersectionObserver(entries => {
  for (const {target, isIntersecting, boundingClientRect: r} of entries) if (isIntersecting) enter(target, r.left + r.width * .3, r.bottom); else leave(target);
}, {rootMargin: '-46% 0px'});
// Ask for the device when a pointer first moves, so it is there when the pointer reaches a box.
let waiting = false;
function expect() { if (!waiting) { waiting = true; addEventListener('pointermove', event => { if (event.pointerType !== 'touch') begin(); }, {once: true, passive: true}); } }

// Give a box a rim of light under the pointer and with the focus of the keyboard.
export function rim(box) {
  if (known.has(box)) return;
  known.add(box);
  expect();
  const at = event => { if (event.pointerType !== 'touch') enter(box, event.clientX, event.clientY); };
  box.addEventListener('pointerenter', at);
  box.addEventListener('pointermove', at, {passive: true});
  box.addEventListener('pointerleave', () => leave(box));
  box.addEventListener('focusin', event => { if (event.target.matches(':focus-visible')) { const r = box.getBoundingClientRect(); enter(box, r.left, r.top + r.height / 2); } });
  box.addEventListener('focusout', () => leave(box));
  if (navigator.gpu && pictureOf(box)) { coming.observe(box); if (middle) middle.observe(box); }
}

// Let the picture of a frame light the section it stands in. sun is the direction in which its light falls.
// The light keeps quiet from calm() down, where names stand. show(image, much) tells which picture is there and how much sun it has.
export function pour({section, frame: box, sun, calm = () => box.getBoundingClientRect().bottom}) {
  known.add(box);
  const length = Math.hypot(...sun), aim = {level: 0, mixed: 1, x: 0, to: 0, much: 0, goal: 0};
  let sky = null, glass = null, newest = 0, shown = null;
  aim.step = dt => {
    if (!section.isConnected) { things.delete(aim); things.delete(glass); glass.surface.canvas.remove(); return false; }
    const a = section.getBoundingClientRect(), b = box.getBoundingClientRect();
    aim.level = still.matches ? 1 : follow(aim.level, 1, dt, 5);
    aim.mixed = still.matches ? 1 : Math.min(1, aim.mixed + dt / .6);
    aim.x = still.matches ? 0 : follow(aim.x, aim.to, dt, 4);
    aim.much = still.matches ? aim.goal : follow(aim.much, aim.goal, dt, 5);
    if (b.bottom < -300) return false;
    sky.draw(a.width, a.height, Math.min(1, 1100 / a.width) * Math.min(devicePixelRatio, 1.5), {box: [b.left - a.left, b.top - a.top, b.width, b.height], bend: [14, 14, 14, 14], pointer: [aim.x * .32, 0],
      sun: sun.map(part => part / length), level: aim.level, mixed: 1 - (1 - aim.mixed) ** 3, shafts: aim.much, calm: calm() - a.top});
    return aim.mixed < 1 || aim.level < .996 || Math.abs(aim.x - aim.to) > .002 || Math.abs(aim.much - aim.goal) > .003;
  };
  section.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || still.matches || !glass) return;
    const b = box.getBoundingClientRect(), {clientX: x, clientY: y} = event, inside = x > b.left - 40 && x < b.right + 40 && y > b.top - 40 && y < b.bottom + 40;
    aim.to = Math.max(-1, Math.min(1, (x - b.left) / b.width * 2 - 1));
    if (inside && !glass.on) Object.assign(glass, {px: x, py: y, time: 9});
    Object.assign(glass, {x, y, on: inside});
    wake();
  }, {passive: true});
  section.addEventListener('pointerleave', () => { aim.to = 0; if (glass) glass.leave(); });
  return {
    async show(image, much = 0) {
      const mine = ++newest, [ready, bitmap] = await Promise.all([begin(), copy(image)]);
      if (mine !== newest || !ready || !gpu || !bitmap || !section.isConnected) return;
      aim.goal = much;
      if (!sky) {
        sky = new Surface('pour', section);
        glass = Object.assign(new Rim(.2), {box});
        for (const surface of [sky, glass.surface]) surface.take(bitmap);
        new ResizeObserver(wake).observe(section);
        things.add(aim);
      } else if (shown !== image) aim.mixed = glass.mixed = 0;
      if (shown !== image) for (const surface of [sky, glass.surface]) surface.take(bitmap);
      shown = image;
      wake();
    },
  };
}

import {wgsl} from '../../light.mjs';

// Light that a picture gives to what is round it. The colour is read from the picture, so every box glows in its own.
// Where a picture is black its mean colour helps out, and a box without one takes the light of the lamp.

// What a shader is told, in this order. Each name takes 1, 2 or 4 numbers, and the order keeps them where WGSL wants them.
export const fields = [['size', 2], ['page', 2], ['box', 4], ['bend', 4], ['pointer', 2], ['sun', 2], ['start', 1], ['front', 1], ['glint', 1], ['tail', 1],
  ['level', 1], ['mixed', 1], ['paper', 1], ['prism', 1], ['shafts', 1], ['calm', 1], ['rest', 1], ['own', 1]];
export const numbers = fields.reduce((sum, [, count]) => sum + count, 0);
export function pack(values) {
  return new Float32Array(fields.flatMap(([name, count]) => { const value = [values[name] ?? 0].flat(); return Array.from({length: count}, (_, i) => +(value[i] ?? 0)); }));
}
// How far round a box a point is, in pixels, clockwise from the upper left corner. The point counts for the side it is nearest to.
export function way(w, h, x, y) {
  const px = Math.max(0, Math.min(w, x)), py = Math.max(0, Math.min(h, y));
  return [[py, px], [w - px, w + py], [h - py, 2 * w + h - px], [px, 2 * (w + h) - py]].sort((a, b) => a[0] - b[0])[0][1];
}
export const margin = 72;     // How far the light of a rim reaches out of its box.
const steps = 12, taps = 5;   // Fixed, so a shader can never run long.

const common = /* wgsl */`${wgsl}
struct U { ${fields.map(([name, count]) => `${name}: ${count > 1 ? `vec${count}f` : 'f32'}`).join(', ')} }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var smp: sampler;
@group(0) @binding(2) var was: texture_2d<f32>;
@group(0) @binding(3) var now: texture_2d<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u)); return vec4f(p * 2. - 1., 0., 1.); }
fn hash(p: vec2f) -> f32 { var q = fract(vec3f(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
fn soft(x: f32) -> f32 { let i = floor(x); let f = fract(x); return mix(hash(vec2f(i, 3.)), hash(vec2f(i + 1., 3.)), f * f * (3. - 2. * f)); }
fn luma(c: vec3f) -> f32 { return dot(c, vec3f(.25, .6, .15)); }
fn seen(uv: vec2f, blur: f32) -> vec3f { let at = clamp(uv, vec2f(.03), vec2f(.97)); return mix(textureSampleLevel(was, smp, at, blur).rgb, textureSampleLevel(now, smp, at, blur).rgb, u.mixed); }
// Distance to the border, negative inside. Every corner has its own bend.
fn border(p: vec2f) -> f32 {
  let h = u.box.zw * .5; let d = p - u.box.xy - h; let side = select(u.bend.xw, u.bend.yz, d.x > 0.); let r = select(side.x, side.y, d.y > 0.);
  let q = abs(d) - h + r; return min(max(q.x, q.y), 0.) + length(max(q, vec2f(0.))) - r;
}
fn near(p: vec2f) -> vec2f { return clamp((p - u.box.xy) / u.box.zw, vec2f(0.), vec2f(1.)); }
// The hue of light that left the picture. Warm light turns to amber as it gets weaker, because dim yellow reads as olive.
fn hue(c: vec3f) -> vec3f {
  let top = max(c.r, max(c.g, c.b)); let low = min(c.r, min(c.g, c.b));
  let pure = pow(c / max(top, .001), mix(vec3f(1.9, 1.05, 1.), vec3f(1.15, 1.95, 1.85), smoothstep(-.06, .10, c.r - c.b)));
  return mix(exposed(3., 0.), pure, smoothstep(.04, .2, top) * smoothstep(.02, .2, (top - low) / max(top, .001)));
}
// On black, light adds. On white it takes away, like ink. line is how much of a drawn line this is.
fn shown(light: vec3f, line: f32, at: vec2f) -> vec4f {
  let l = 1. - exp(-light); let dither = (hash(at) + hash(at + 31.) - 1.) / 255.;
  if (u.paper < .5) { return vec4f(max(l + dither, vec3f(0.)), 0.); }
  let top = max(l.r, max(l.g, l.b)); let t = clamp(1. - (vec3f(top) - l) * 1.15 - top * (.03 + line * .42) + dither, vec3f(0.), vec3f(1.));
  let a = 1. - min(t.r, min(t.g, t.b)); return vec4f(t - (1. - a), a);
}`;

// The frame as a window: a soft glow round it, and the sun of the scene falling out of it in the direction it has there.
export const pouring = `${common}
@fragment fn fs(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let p = at.xy / u.size * u.page; let away = border(p); if (away < -4.) { return vec4f(0.); }
  let d = max(away, 0.); let grain = hash(at.xy + 7.); let wide = u.box.z;
  var glow = vec3f(0.);
  for (var i = 0; i < ${taps}; i++) { let turn = 6.283 * (f32(i) + grain) / ${taps}.; glow += seen(near(p + vec2f(cos(turn), sin(turn)) * (12. + d * .7)), 2.6) / ${taps}.; }
  var light = mix(glow, hue(glow) * luma(glow), .8) * (exp(-d / (wide * .03)) * .10 + exp(-d / (wide * .13)) * .30);
  // From here back along the rays to the edge of the frame. A ray that misses the frame brings nothing.
  var sum = vec3f(0.); let side = vec2f(-u.sun.y, u.sun.x);
  for (var i = 0; i < ${steps}; i++) {
    let l = (f32(i) + grain) / ${steps}.; let turn = (l - .5) * .085; let r = u.sun * cos(turn) + side * sin(turn);
    let a = (u.box.xy - p) / -r; let b = (u.box.xy + u.box.zw - p) / -r; let enter = max(min(a.x, b.x), min(a.y, b.y)); let leave = min(max(a.x, b.x), max(a.y, b.y));
    if (leave > max(enter, 0.)) {
      let t = max(enter, 0.); let foot = p - r * t; let c = seen((foot - r * min(leave - t, 60.) - u.box.xy) / u.box.zw, 1.6); let across = dot(foot, side); let much = luma(c);
      let beam = smoothstep(.34, .80, soft(across / 52. + u.pointer.x + 3.) * .6 + soft(across / 17. - u.pointer.x * 1.7 + 40.) * .4);
      let split = mix(vec3f(1.), clamp(1.6 - abs(vec3f(l) - vec3f(.12, .5, .88)) * 3.2, vec3f(0.), vec3f(2.)), u.prism * .55);
      sum += mix(c, vec3f(1.12, .74, .40) * much, .72) * much * beam * split * exp(-t / (wide * .36)) * smoothstep(0., 40., leave - t);
    }
  }
  light += sum / ${steps}. * 2.5 * u.shafts * mix(1., .6, u.paper);
  // Names stand under the frame and words beside it. The light gives way to them, and no edge shows where.
  let calm = max(smoothstep(u.calm - 120., u.calm, p.y), 1. - smoothstep(20., 110., p.y)); light = mix(light, light * .16 / (.16 + light), calm);
  light *= mix(.45, 1., smoothstep(u.box.x - 170., u.box.x - 10., p.x)) * smoothstep(0., 190., u.page.y - p.y) * u.level;
  return shown(light * 1.25, 0., at.xy);
}`;

// The rim of a box, like cut glass. Light comes in at start and runs both ways to front. Then a glint goes on round.
export const rim = `${common}
fn wrap(d: f32, round: f32) -> f32 { return d - round * floor(d / round); }
@fragment fn fs(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let p = at.xy / u.size * u.page; let away = border(p); let d = abs(away); if (away < -56. || away > ${margin - 1}.) { return vec4f(0.); }
  let w = u.box.z; let h = u.box.w; let q = near(p) * u.box.zw; let round = 2. * (w + h);
  let sides = vec4f(q.y, w - q.x, h - q.y, q.x); let least = min(min(sides.x, sides.y), min(sides.z, sides.w));
  var s = round - q.y; if (least == sides.x) { s = q.x; } else if (least == sides.y) { s = w + q.y; } else if (least == sides.z) { s = 2. * w + h - q.x; }
  let ahead = wrap(s - u.start, round); let far = min(ahead, round - ahead);
  // Red lags a little and blue leads, as in a prism. It shows only where the light has a tip.
  let split = vec3f(-1., 0., 1.) * 15. * u.prism; let front = vec3f(u.front) + split; let reached = smoothstep(vec3f(0.), vec3f(46.), front - far);
  let head = exp(-pow((vec3f(far) - front) / 30., vec3f(2.))) * smoothstep(1., .82, u.front / (round * .5)) * step(1., u.front);
  let behind = vec3f(wrap(u.glint - s + 90., round) - 90.) + split * 1.3; let glint = exp(-max(behind, vec3f(0.)) / round * 9.) * smoothstep(vec3f(-62.), vec3f(10.), behind) * u.tail;
  let from_pointer = u.box.xy + q - u.pointer; let close = exp(-dot(from_pointer, from_pointer) / 22500.);
  // In a small box every side is close, so it needs less.
  let power = (reached * (u.rest + close * .55) + head * 1.5 + glint * 1.05) * u.level * mix(.42, 1., smoothstep(500., 1500., round));
  let c = seen(near(p), 2.6); let tint = select(exposed(2.3, 0.), hue(c + seen(vec2f(.5), 6.) * .6), u.own > .5); let base = tint * (.55 + .45 * luma(c)); let inside = select(1., .55, away < 0.);
  let line = 1. - smoothstep(.55, 1.35, d); let halo = exp(-d / 5.) * .30 + exp(-d / 17.) * .15 * smoothstep(${margin}., 24., away) + exp(-d / 34.) * .05 * smoothstep(${margin}., 40., away);
  return shown(base * power * (line * 1.7 + halo * inside) + power * power * mix(tint, vec3f(1.), .7) * line * .55, line, at.xy);
}`;

// All colour on the site comes from one lamp, seen at different exposures.
// Linear light goes through a film curve and comes out as a display colour: cobalt when it is faint,
// then azure, ice and white. The stylesheet, the pictures in the page and the scripts share these numbers.
export const lamp = [.13, .345, 1.06];
export const toe = [.55, .235, .02];  // The dark end of the curve. It keeps faint light blue and lets it reach true black.
export const spill = .12;             // How far bright light leans to white.

const encode = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
const decode = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;

// The colour of the lamp at an exposure in stops: 0 is a mid azure, each step doubles the light.
export function expose(stops) {
  const gain = 2 ** stops, light = lamp.map(c => c * gain), mean = (light[0] + light[1] + light[2]) / 3;
  return light.map(c => c + (mean - c) * spill * Math.min(1, gain / 8))
    .map((c, i) => c * c / (c + toe[i])).map(c => encode(1 - Math.exp(-c)));
}
export const hex = rgb => '#' + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');

// --light-1 is the faintest step that still reads as light, --light-9 is white-hot.
export const steps = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
export const ramp = steps.map(stops => hex(expose(stops)));

// WCAG contrast between two colours written as #rgb or #rrggbb.
export function contrast(a, b) {
  const [x, y] = [a, b].map(color => {
    const full = color.length === 4 ? color.replace(/[0-9a-f]/gi, '$&$&') : color;
    const [r, g, bl] = [1, 3, 5].map(i => decode(parseInt(full.slice(i, i + 2), 16) / 255));
    return .2126 * r + .7152 * g + .0722 * bl;
  }).sort((p, q) => q - p);
  return (x + .05) / (y + .05);
}

// The same curve for a shader. e is the amount of light, h is 1 on a display that can go brighter than white.
export const wgsl = `
fn encoded(x: vec3f) -> vec3f { return select(1.055 * pow(x, vec3f(1. / 2.4)) - .055, x * 12.92, x <= vec3f(.0031308)); }
fn exposed(e: f32, h: f32) -> vec3f {
  var c = vec3f(${lamp.join(', ')}) * e;
  c += ((c.r + c.g + c.b) / 3. - c) * ${spill} * min(1., e / 8.);
  c = c * c / (c + vec3f(${toe.join(', ')}));
  return encoded(1. - exp(-c)) + h * log2(max(c, vec3f(1.))) * .18;
}`;

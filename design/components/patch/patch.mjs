// Cables that hang from a frame. Each brings one part of the picture, and its switch pulls the plug.
// switches is a list of [name, digit]. The digit is the place of the part in the name of a picture: 10110.webp has
// the first, third and fourth part. every is how many parts there are.
export const code = (on, every) => Array.from({length: every}, (_, digit) => +on.has(digit)).join('');
export const source = (media, name) => ({src: `${media}${name}.webp`, srcset: `${media}small/${name}.webp 720w, ${media}${name}.webp 1440w`});
export const patch = (switches, {label = 'Parts of the picture'} = {}) => `<div class="patch" role="group" aria-label="${label}">
<svg class="cables" aria-hidden="true"></svg>
${switches.map(([name, digit]) => `<button type="button" role="switch" aria-checked="true" class="switch" data-digit="${digit}"><i class="jack"></i>${name}</button>`).join('')}
</div>`;
// The whole picture is in the page. The script lays the others over it.
export const frame = ({media, every, alt, sizes, position = '50% 50%'}) => {
  const {src, srcset} = source(media, '1'.repeat(every));
  return `<img class="frame" src="${src}" srcset="${srcset}" sizes="${sizes}" width="1440" height="900" fetchpriority="high" alt="${alt}" style="object-position:${position}">`;
};

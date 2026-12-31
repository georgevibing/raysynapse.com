import {icon} from '../icon/icon.mjs';
// One frame from edge to edge. small and large are the same picture at two widths.
export const strip = ({href, small, large, alt, line, width = 1920, height = 1080}) =>
  `<a class="wide dark" href="${href}"><img src="${small}" srcset="${small} 960w, ${large} ${width}w" sizes="100vw" width="${width}" height="${height}" loading="lazy" alt="${alt}">
<p class="box">${line}${icon('arrow')}</p></a>`;

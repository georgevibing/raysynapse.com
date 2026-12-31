import {icon} from '../icon/icon.mjs';
const attributes = map => Object.entries(map).filter(([, value]) => value !== undefined && value !== false)
  .map(([name, value]) => value === true ? ' ' + name : ` ${name}="${value}"`).join('');
// A link when it has an address, a button when it does something here.
export function button(label, {href, sign, main, small, ...rest} = {}) {
  const kind = ['btn', main && 'go', small && 'small'].filter(Boolean).join(' '), inside = (sign ? icon(sign) + ' ' : '') + label;
  return href ? `<a class="${kind}" href="${href}"${attributes(rest)}>${inside}</a>` : `<button class="${kind}" type="button"${attributes(rest)}>${inside}</button>`;
}
export const round = (label, sign, rest = {}) => `<button class="circle" type="button" aria-label="${label}"${attributes(rest)}>${[sign].flat().map(icon).join('')}</button>`;
export const more = (label, href) => `<a class="more" href="${href}">${label}</a>`;
export const actions = (...items) => `<div class="actions">${items.join('')}</div>`;

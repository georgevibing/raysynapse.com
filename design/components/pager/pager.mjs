import {icon} from '../icon/icon.mjs';
// The guide before and the guide after, in the order of the map. Each is {href, label} or nothing at either end.
export function pager(before, after) {
  const box = (page, rel, word, sign) => page ? `<a class="box ${rel}" data-near rel="${rel}" href="${page.href}">${rel === 'prev' ? icon(sign) : ''}<span><small>${word}</small> ${page.label}</span>${rel === 'next' ? icon(sign) : ''}</a>` : '<span></span>';
  return before || after ? `<nav class="pager" aria-label="Previous and next guide">${box(before, 'prev', 'Previous', 'prev')}${box(after, 'next', 'Next', 'next')}</nav>` : '';
}

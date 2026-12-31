import {scrollers} from '../article/scroller.client.mjs';
// The name of a table is the heading it stands under.
function heading(element) {
  for (let at = element.closest('.table'); at; at = at.previousElementSibling) {
    const found = at.matches('.heading,h1') ? at : null;
    if (found) return (found.querySelector('h2,h3,h4') ?? found).textContent.trim();
  }
  return document.querySelector('h1')?.textContent.trim() ?? '';
}
export function tables(root = document) {
  scrollers(root.querySelectorAll('.table>.fades'), 'region', element => `Table: ${heading(element)}, scrolls sideways`, (element, wide) => {
    // Pinning a wide first column would leave no room for the others. The size is read now and the class is set later.
    const pinned = wide && element.querySelector('th,td').offsetWidth < element.clientWidth * .46;
    return () => element.classList.toggle('pinned', pinned);
  });
}

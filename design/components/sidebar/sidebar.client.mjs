const narrow = matchMedia('(max-width: 820px)');
// Leaves the place of the list in this page's history entry for the next page. Nothing is stored on the device.
export function leavePlace() {
  const list = document.querySelector('#chapters');
  if (!list?.clientHeight) return;
  try { navigation.updateCurrentEntry({state: {...navigation.currentEntry.getState(), list: {top: list.scrollTop, open: [...list.querySelectorAll('details')].map(group => group.open)}}}); } catch { /* An older browser brings the current guide into view instead. */ }
}
export function sidebar() {
  const list = document.querySelector('#chapters'), button = document.querySelector('#nav');
  if (!list) return;
  document.addEventListener('click', event => { if (event.target.closest('a[href]')) leavePlace(); }, {capture: true});
  if (!button) return;
  // On a small screen the list is a sheet over the page. What lies under it cannot be reached while it is open.
  const under = () => document.querySelectorAll('main,.foot,.skip');
  function open(show, back = true) {
    if (show === list.classList.contains('open')) return;
    list.classList.toggle('open', show);
    button.setAttribute('aria-expanded', show);
    button.setAttribute('aria-label', show ? 'Close guides menu' : 'Guides menu');
    for (const part of under()) part.inert = show;
    if (show) {
      const here = list.querySelector('[aria-current]') ?? list.querySelector('a');
      here.scrollIntoView({block: 'center', behavior: 'instant'});
      here.focus({preventScroll: true});
    } else if (back) button.focus();
  }
  button.addEventListener('click', () => open(!list.classList.contains('open')));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open]')) open(false); });
  narrow.addEventListener('change', () => { if (!narrow.matches) open(false, false); });
}
